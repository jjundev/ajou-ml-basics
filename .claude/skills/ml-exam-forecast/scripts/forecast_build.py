"""Render only the English problem workbook and the bilingual explanation."""
from pathlib import Path
import re
import shutil
import uuid

from forecast_scope import IDS, SKILLS, read, resolve, sha, dump
from exam_adapter import assemble_cards, load_exam_source, tool_hashes, parse, markup_resources
from english_source import load_english_problems, english_digests, KOREAN
from english_pdf import build_problems
from mpe_contract import initial_reviews, validate_fragment, validate_reviews, payload_hash
from mpe_render import build_explanation, artifact_hashes, check_artifacts, names, md_name
from mpe_types import Artifacts
from review_pdf_publish import publish_files
from check_exam import validate_browser_report

PDF_REPORT = '.pack/evidence/pdf-review.json'
BROWSER = '.pack/evidence/browser-check.json'
REVIEW = '.pack/evidence/review.json'
DELIVERY = '.pack/delivery.json'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def tools(repo):
    result = tool_hashes(repo)
    for p in (SKILLS / 'ml-exam-forecast/scripts').glob('*.py'):
        result[p.name] = sha(p)
    return result


def check_variation(cfg, originals):
    """Reject exact reprints, including renumbered copies with a new title."""
    def signature(conditions, ask):
        return tuple(' '.join(parse(field).text().split()) for field in (conditions, ask))

    seen = {}
    for problem in originals:
        key = signature(problem.conditions_html, problem.ask_html)
        require(key not in seen, problem.card.id + ': 회차 안에 중복 문항이 있습니다.')
        seen[key] = problem.card.id
    for old in cfg.output.parent.glob('*/.pack/delivery.json'):
        folder = old.parent.parent
        match = re.fullmatch(r'예상문제_(\d+)회', folder.name)
        if not match or int(match[1]) >= cfg.round_number:
            continue
        for card in (old.parent/'cards').glob('p*.html'):
            doc = parse(card.read_text(encoding='utf-8'))
            fields = [next(doc.find_all(lambda n: attr in n.attrs), None)
                      for attr in ('data-english-conditions', 'data-english-ask')]
            if all(fields):
                key = tuple(' '.join(field.text().split()) for field in fields)
                require(key not in seen, f'{seen.get(key)}: {folder.name} {card.stem}과 동일한 문제입니다.')


def inputs(cfg):
    pack = load_exam_source(cfg.assembled, cfg.blueprint, cfg.repo, cfg)
    originals = load_english_problems(cfg.assembled, cfg.blueprint, cfg.repo, cfg)
    check_variation(cfg, originals)
    fragments = {i: (cfg.private / 'explanations' / (i+'.html')).read_text(encoding='utf-8') for i in IDS}
    for problem in pack.problems:
        fragment = fragments[problem.id]
        errors = validate_fragment(problem, fragment)
        require(not errors, ' / '.join(errors))
        require(any(parse(fragment).find_all(lambda n: n.attrs.get('data-problem-panel') == 'provenance')),
                problem.id + ': 출제 근거 패널 필요')
        text = parse(problem.original_html + problem.conditions_html + fragment).text()
        require(not re.search(r'row\s+gradients?|gradients?\s+(?:as |are )?row vectors?|행\s*gradient|gradient[은는]?\s*행벡터',
                              text, re.I), problem.id + ': 열 gradient 관례를 확인하세요.')
    return pack, originals, fragments


def references(cfg, fragments):
    paths = [cfg.blueprint, cfg.assembled]
    paths.extend(resolve(cfg.repo, s['path']) for s in read(cfg.blueprint)['sources'])
    paths.extend(cfg.private / 'cards' / (i+'.html') for i in IDS)
    markup = [cfg.assembled.read_text(encoding='utf-8'), *fragments.values()]
    paths.extend(Path(p) for p in markup_resources(markup, cfg.output, cfg.repo))
    return {p.relative_to(cfg.repo).as_posix(): sha(p) for p in paths}


def build(cfg, explain=False):
    repo = cfg.repo
    if explain:
        delivery = read(cfg.output / DELIVERY)
        for key in (cfg.pdf_name, PDF_REPORT, '.pack/blueprint.json', '.pack/'+cfg.assembled.name,
                    *('.pack/cards/'+pid+'.html' for pid in IDS)):
            require(sha(cfg.output / key) == delivery['files'][key], '문제지 또는 원고 변경: '+key)
    else:
        require(not (cfg.output / DELIVERY).exists(), '이미 발행된 회차입니다.')
        assemble_cards(cfg.private / 'cards', cfg.assembled, cfg)

    pack, originals, fragments = inputs(cfg)
    hashes = tools(repo)
    refs = references(cfg, fragments)
    # Same path depth as 시험대비/range/round so relative vendor URLs work offline.
    run = canonical_run(repo, 'tmp/forecast-' + uuid.uuid4().hex[:12], must_exist=False)
    run.mkdir(parents=True, exist_ok=False)
    stage = run / 'stage'
    if explain:
        pdf = cfg.output / cfg.pdf_name
        report = read(cfg.output / PDF_REPORT)
    else:
        pdf, report = build_problems(repo, originals, run / 'render', cfg)
        report.update(status='awaiting_visual_review', visual_review=dict(reviewer='', pages=[], evidence=''),
                      source_sha256=pack.sha256, english_digests=english_digests(originals),
                      pdf_sha256=sha(pdf), logical_count=len(originals), subpart_count=20)
    art = build_explanation(pack, fragments, stage, repo, forecast_pages=report['pages'])
    if explain:
        shutil.copyfile(pdf, stage / cfg.pdf_name)
    else:
        pdf.rename(stage / cfg.pdf_name)
    dump(stage / PDF_REPORT, report)
    review = initial_reviews(pack, fragments)
    review.update(artifact_hashes=artifact_hashes(art), references=refs, pdf_sha256=report['pdf_sha256'])
    dump(stage / REVIEW, review)
    require(tools(repo) == hashes and refs == references(cfg, fragments), '빌드 중 입력 변경')
    dump(run / 'run.json', dict(out=cfg.output.relative_to(repo).as_posix(), tools=hashes,
                               explain=explain, pdf_sha256=report['pdf_sha256'], input_hash=review['input_hash'],
                               references=refs, artifacts=review['artifact_hashes']))
    return dict(run=run, html=art.html, pdf=stage/cfg.pdf_name, review=stage/REVIEW, pdf_review=stage/PDF_REPORT)


def canonical_run(repo, value, must_exist=True):
    path = (repo / value).resolve()
    require(path.parent == repo / 'tmp' and re.fullmatch(r'forecast-[0-9a-f]{12}', path.name),
            '잘못된 작업 폴더')
    if must_exist:
        require(path.is_dir(), '작업 폴더 없음')
    return path


def validate_pdf(cfg, root, pack, originals):
    import pymupdf
    from build_review_pdf import _verify_pdf
    pdf = root / cfg.pdf_name
    report = read(root / PDF_REPORT)
    require(report['status'] == 'pass' and report['errors'] == [] and report['logical_count'] == 10
            and report['subpart_count'] == 20 and report['source_sha256'] == pack.sha256
            and report['english_digests'] == english_digests(originals) and report['pdf_sha256'] == sha(pdf),
            'PDF 검토 누락 또는 문제지 변경')
    _verify_pdf(pdf, report['page_count'], 'video-16x9')
    with pymupdf.open(pdf) as doc:
        nums = list(range(1, len(doc)+1))
        visual = report['visual_review']
        require(visual['pages'] == nums and all(isinstance(visual[k], str) and visual[k].strip()
                for k in ('reviewer','evidence')), 'PDF 전체 페이지 육안 검수 필요')
        pages = report['pages']
        require(set(pages) == set(IDS) and all(pages.values()) and
                [n for i in IDS for n in pages[i]] == nums and
                report['page_ids'] == [i if j == 1 else f'{i}-c{j}' for i in IDS
                                       for j, _ in enumerate(pages[i], 1)], 'PDF 페이지 순서 불일치')
        text = ' '.join(' '.join(p.get_text() for p in doc).split())
        require(not KOREAN.search(text) and 'column vectors' in text and '100 points' in text,
                '영어 시험 지시사항 확인 필요')
    return report


def validate(cfg, root, index=None):
    pack, originals, fragments = inputs(cfg)
    require({p.name for p in root.iterdir()} == {cfg.html_name, cfg.pdf_name, '.pack'},
            '공개 산출물은 문제지와 해설만 허용됩니다.')
    require(not list((root / '.pack').rglob('*.pdf')), '내부 답안 PDF 생성 금지')
    refs = references(cfg, fragments)
    report = validate_pdf(cfg, root, pack, originals)
    from urllib.parse import unquote
    doc = parse((root/cfg.html_name).read_text(encoding='utf-8'))
    links = [unquote(a.attrs['href']) for a in doc.find_all(
        lambda n: n.tag == 'a' and n.parent and 'panel-meta' in n.parent.classes)]
    require(links == [cfg.pdf_name + '#page=' + str(report['pages'][i][0]) for i in IDS],
            '해설과 문제지 페이지 연결 불일치')
    _, figures, data = names(pack)
    manifest = root / data / 'manifest.json'
    meta = read(manifest)
    require(meta['input_hash'] == payload_hash(pack, fragments), '해설 원고 변경')
    owned = {cfg.html_name, md_name(pack)}
    for name in meta['files']:
        require((name in owned or name.startswith((data+'/', figures+'/'))) and
                (root/name).resolve().is_relative_to(root), '해설 파일 경로 오류')
    require(owned <= set(meta['files']), '해설 파일 누락')
    art = Artifacts(root/cfg.html_name, root/md_name(pack), manifest,
                    tuple(root/k for k in meta['files']) + (manifest,))
    review = read(root / REVIEW)
    require(review['references'] == refs and review['pdf_sha256'] == report['pdf_sha256']
            and review['artifact_hashes'] == artifact_hashes(art), '검토한 출처 또는 결과가 변경됐습니다.')
    if index:
        require(index['tools'] == tools(cfg.repo) and index['references'] == refs and
                index['pdf_sha256'] == report['pdf_sha256'] and index['artifacts'] == review['artifact_hashes']
                and index['input_hash'] == review['input_hash'], '빌드 이후 변경됨. 다시 검토하세요.')
    errors = check_artifacts(pack, art) + validate_reviews(pack, fragments, review)
    errors += validate_browser_report(read(root/BROWSER), art.html)
    require(not errors, ' / '.join(errors))
    files = {p.relative_to(root).as_posix(): sha(p) for p in art.files}
    files.update({k: sha(root/k) for k in (cfg.pdf_name, REVIEW, PDF_REPORT, BROWSER)})
    return files, refs


def delivery(cfg, files):
    private = [cfg.blueprint, cfg.assembled]
    private.extend(cfg.private / folder / (i+'.html') for folder in ('cards','explanations') for i in IDS)
    return dict(logical_count=10, subpart_count=20, total_points=100,
                files={**files, **{p.relative_to(cfg.output).as_posix(): sha(p) for p in private}})


def check(cfg):
    files, _ = validate(cfg, cfg.output)
    require(read(cfg.output/DELIVERY) == delivery(cfg, files), '최종 파일 목록 또는 해시 불일치')
    return dict(status='pass', errors=[], html=cfg.output/cfg.html_name, pdf=cfg.output/cfg.pdf_name)


def publish(cfg, run, index):
    stage = run/'stage'
    files, refs = validate(cfg, stage, index)
    require(not list(cfg.private.rglob('*.pdf')), '내부 답안 PDF 생성 금지')
    expected = {cfg.repo/k: v for k, v in refs.items()}
    if index['explain']:
        for key in (cfg.pdf_name, PDF_REPORT):
            require(files[key] == sha(cfg.output/key), '해설 수정 중 문제지 변경 금지')
            expected[cfg.output/key] = files[key]
    else:
        require({p.name for p in cfg.output.iterdir()} == {'.pack'} and not (cfg.output/DELIVERY).exists(),
                '이미 발행됐거나 다른 파일이 있습니다.')
    record = delivery(cfg, files)
    dump(stage/DELIVERY, record)
    mapping = {cfg.output/name: stage/name for name in [*files, DELIVERY]
               if not (index['explain'] and name in (cfg.pdf_name, PDF_REPORT))}
    expected.update({cfg.output/k: v for k, v in record['files'].items() if k not in files})
    publish_files(mapping, run/'backup', expected_hashes=expected)
    return check(cfg)

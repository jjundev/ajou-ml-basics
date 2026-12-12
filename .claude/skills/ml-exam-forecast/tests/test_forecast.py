"""Synthetic, disposable exam. No published course files or approvals used."""
from pathlib import Path
import shutil
import sys
import pytest

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from forecast_scope import STYLE, initialize, target, normalize, read, dump, sha
from forecast_build import build, publish, check, REVIEW, PDF_REPORT, BROWSER
from forecast_cli import main


@pytest.fixture
def repo(tmp_path):
    for file in [*STYLE.values(), 'STT/1028 머러기.md', 'STT/1202 머러기.md','STT/1019 머러기.md']:
        dest = tmp_path / file
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT/file, dest)
    return tmp_path


def test_range_round_trip(repo):
    one = initialize(repo, '1028 ~ 1202')
    assert one['dates'] == ['stt1028','stt1202']
    assert target(repo, one['out']).slug == '01'
    assert target(repo, initialize(repo, '1028-1202')['out']).slug == '02'
    assert target(repo, initialize(repo, '1028~1028')['out']).slug == '01'
    assert read(one['blueprint'])['slug'] == '01'
    with pytest.raises(ValueError, match='STT'):
        initialize(repo, '1029~1030')
    for bad in ('','1028','1131-1201','1202~1028','1010/1111','0229~0305'):
        with pytest.raises(ValueError):
            normalize(bad)


def author(repo):
    cfg = target(repo, initialize(repo, '1028~1202')['out'])
    bp = read(cfg.blueprint)
    for n,q in enumerate(bp['questions'], 1):
        q.update(topic='PCA',origin_kind='lecture_variant',origin_ref='STT 1028',assumptions='unit vector',
                 goal='projection',variation='data',difficulty_reason='one dot product',
                 given_formula='none',course_evidence=[dict(source='stt1028',location='10행')],
                 rubric=dict(a='component',b='norm'))
        card = f"""<article class="card" id="p{n}" data-source="EXAM Problem {n}" data-origin-kind="lecture_variant" data-origin-ref="STT 1028">
<h3>{n}. 성분</h3><div class="problem"><div class="conditions"><p>벡터 $({n},0)$</p></div>
<div class="ask"><ol type="a"><li>첫 성분은?</li><li>길이는?</li></ol></div></div>
<div class="original"><h4 data-english-title>Vector {n}</h4><div data-english-conditions>Consider $({n},0)$.</div>
<div data-english-ask><ol type="a"><li data-english-part="a">Find the first component.</li><li data-english-part="b">Compute the norm.</li></ol></div></div>
<div class="hint"></div><div class="solution"><ol class="steps"><li>test-only-secret</li></ol><div class="answer">{n}</div></div></article>"""
        (cfg.private / f'cards/p{n}.html').write_text(card, encoding='utf-8')
        parts = f'<p data-subpart="a">(a) {n}</p><p data-subpart="b">(b) {n}</p>'
        fragment = ''.join(f'<div class="layer {cls}" data-explanation="{key}"><h4>{key}</h4>{body}</div>'
                           for cls,key,body in [('eli5','understand','성분을 봐요.'),('formal','recall','내적을 써요.'),
                                                ('formal','start','첫 성분'),('formal','solve',parts),('formal','verify',parts),
                                                ('warn','pitfall','부호'),('formal','retry','<ul><li>확인</li></ul>')])
        fragment += f"""<div class="sum" hidden><div class="summary-group"><h4>최종 답</h4><p>(a) {n}</p><p>(b) {n}</p></div></div>
<div data-problem-panel="provenance">강의 예제</div><div data-problem-panel="terms" data-summary-terms>벡터</div>"""
        (cfg.private / f'explanations/p{n}.html').write_text(fragment, encoding='utf-8')
    dump(cfg.blueprint,bp)
    return cfg


def test_provenance_and_shape(repo):
    cfg = author(repo)
    bp = read(cfg.blueprint)
    assert not cfg.validate_blueprint(bp)
    q = bp['questions'][0]
    q['course_evidence'][0]['source'] = 'exam'
    q['subparts'].append('c')
    bp['sources'][0]['path'] = 'STT/1019 머러기.md'
    assert len(cfg.validate_blueprint(bp)) >= 3


def test_cli_and_previous_round_duplicate(repo):
    from forecast_build import inputs
    from exam_adapter import assemble_cards
    cfg = author(repo)
    assert main(['add-source','--repo',str(repo),'--out',str(cfg.output),'--id','off',
                 '--path','STT/1019 머러기.md']) == 1
    assemble_cards(cfg.private/'cards',cfg.assembled,cfg)
    inputs(cfg)
    dump(cfg.private/'delivery.json',{})
    second = author(repo)
    bp = read(second.blueprint)
    for q in bp['questions']:
        q['previous_difference'] = 'renamed only'
    dump(second.blueprint, bp)
    assemble_cards(second.private/'cards',second.assembled,second)
    with pytest.raises(ValueError,match='동일한'):
        inputs(second)


def test_publish_and_explain_only(repo,monkeypatch):
    import pymupdf
    import build_exam
    import forecast_build
    import browser_check
    monkeypatch.setattr(build_exam,'build_base',lambda *a: pytest.fail('answer PDF path called'))
    shutil.copytree(ROOT/'assets/vendor',repo/'assets/vendor')
    assets = '.agents/skills/ml-review-pack/assets'
    shutil.copytree(ROOT/assets,repo/assets)
    cfg = author(repo)
    result = build(cfg)
    run = result['run']
    stage = run/'stage'
    with pymupdf.open(result['pdf']) as doc:
        text = ' '.join(' '.join(p.get_text() for p in doc).split())
        assert len(doc) == 10 and 'test-only-secret' not in text
        assert 'column vectors' in text and 'Midterm' not in text
    assert list(run.rglob('*.pdf')) == [result['pdf']]
    assert main(['publish','--repo',str(repo),'--run',str(run)]) == 1
    assert not (cfg.output/cfg.html_name).exists()
    report = read(stage/PDF_REPORT)
    report.update(status='pass',visual_review=dict(reviewer='fixture',pages=list(range(1,11)),evidence='test'))
    dump(stage/PDF_REPORT,report)
    browser_check.run_check(result['html'],stage/BROWSER,run/'shots')
    review = read(stage/REVIEW)
    for key in ('source_visual','content','independent','browser'):
        entry = review[key]
        for row in [entry,*entry.get('items',{}).values()]:
            row.update(status='pass',reviewer='fixture',evidence='test',method='exact',conclusion='test')
    dump(stage/REVIEW,review)
    assert publish(cfg,run,read(run/'run.json'))['status']=='pass'
    assert target(repo,cfg.output/cfg.html_name) == cfg
    monkeypatch.setattr(forecast_build,'build_problems',lambda *a: pytest.fail('PDF rebuilt'))
    digest = sha(cfg.output/cfg.pdf_name)
    first = cfg.private / 'explanations/p1.html'
    first.write_text(first.read_text(encoding='utf-8').replace('첫 성분','처음 성분'), encoding='utf-8')
    again = build(cfg,explain=True)
    assert read(again['review'])['content']['status']=='not_run'
    assert digest == sha(cfg.output/cfg.pdf_name)
    with pytest.raises(ValueError,match='원고 변경'):
        check(cfg)
    (cfg.output/'unexpected.pdf').write_bytes(b'test')
    with pytest.raises(ValueError,match='공개'):
        check(cfg)

from mpe_review_policy import POLICY_VERSION
"""Structural checks do not claim mathematical or visual correctness."""
import hashlib
import json
import math
import re
from collections import Counter
from urllib.parse import urlsplit
from mpe_shared import Node, parse, math_delimiter_errors, deriv_row_errors

KEYS = ('understand', 'recall', 'start', 'solve', 'verify', 'pitfall', 'retry')

def payload_hash(pack, fragments):
    payload = {'source_sha256': pack.sha256, 'fragments': fragments}
    return hashlib.sha256(json.dumps(payload, ensure_ascii=False, sort_keys=True,
                                    separators=(',', ':')).encode('utf-8')).hexdigest()

def markup_errors(root, allow_summary=False):
    errors = []
    for node in root.find_all(lambda n: True):
        summary = allow_summary and node.parent is root and node.tag == 'div' and 'sum' in node.classes
        if node.tag in ('details', 'script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'link', 'meta', 'base'):
            errors.append(f'허용하지 않는 태그: {node.tag}')
        if 'hidden' in node.attrs and not summary:
            errors.append('본문 숨김 금지')
        for key, value in node.attrs.items():
            if key.startswith('on') or key in ('style', 'srcdoc'):
                errors.append(f'허용하지 않는 속성: {key}')
            if key in ('href', 'src', 'xlink:href'):
                scheme = urlsplit(''.join(value.split())).scheme.lower()
                if scheme and scheme not in ('http', 'https'):
                    errors.append(f'허용하지 않는 URL: {key}')
    return errors

def _body_text(node):
    """Exclude headings even when authors wrap them in layout containers."""
    if isinstance(node, str):
        return node
    if node.tag in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
        return ''
    return ''.join(_body_text(child) for child in node.children)

SUBPART_MARK = re.compile(r'(?<![\w)])\([a-h]\)(?=\s)')  # '(a)를'처럼 본문 참조는 제외

def _strip_math(text):
    return re.sub(r'\$\$.+?\$\$|\$.+?\$', '', text, flags=re.S)

def answer_summary_errors(summaries):
    """요약 답 묶음은 '최종 답' 제목과 소문항별 문단을 써요."""
    errors = []
    for summary in summaries:
        for group in summary.find_all(lambda n: n.tag == 'div' and 'summary-group' in n.classes):
            heads = [n for n in group.children if isinstance(n, Node) and n.tag == 'h4']
            title = heads[0].text().strip() if heads else ''
            if title == '핵심 답':
                errors.append("요약 답 묶음 제목은 '최종 답'으로 써요")
            if title not in ('핵심 답', '최종 답'):
                continue
            for para in (n for n in group.children if isinstance(n, Node) and n.tag == 'p'):
                if len(SUBPART_MARK.findall(_strip_math(para.text()))) > 1:
                    errors.append('최종 답은 소문항((a), (b) …)마다 <p>를 나눠요')
                    break
    return errors

def validate_fragment(problem, fragment):
    root = parse(fragment)
    errors = markup_errors(root, allow_summary=True)
    panels = list(root.find_all(lambda n: 'data-problem-panel' in n.attrs))
    panel_counts = Counter(n.attrs['data-problem-panel'] for n in panels)
    if any(key not in ('provenance', 'terms') or count != 1 for key, count in panel_counts.items()):
        errors.append('문제 패널은 provenance/terms를 각각 최대 한 번 작성하세요')
    if any(n.parent is not root or not _body_text(n).strip() for n in panels):
        errors.append('문제 패널은 내용이 있는 직계 영역이어야 해요')
    if panel_counts['terms'] != 1:
        errors.append('용어 패널(data-problem-panel="terms")을 한 번 작성하세요')
    sections = list(root.find_all(lambda n: 'data-explanation' in n.attrs))
    counts = Counter(n.attrs['data-explanation'] for n in sections)
    omit_retry = any(node.parent is root and node.attrs['data-explanation'] == 'pitfall'
                     and 'data-omit-retry' in node.attrs for node in sections)
    expected_sections = KEYS[:-1] if omit_retry else KEYS
    if counts != Counter(expected_sections):
        errors.append('설명 구역을 각각 한 번 작성하세요. 필요 구역: ' + '/'.join(expected_sections))
    if tuple(n.attrs['data-explanation'] for n in sections) != expected_sections:
        errors.append('설명 구역 순서는 ' + '/'.join(expected_sections) + '여야 해요')
    for node in sections:
        if node.attrs['data-explanation'] == 'recall':
            body = _body_text(node)
            if not body.strip():
                errors.append('recall: 제목 외에 단서·개념·공식·적용 조건 설명이 필요해요')
        if node.parent is not root or 'layer' not in node.classes or not node.text().strip():
            errors.append('설명 구역은 내용이 있는 직계 layer여야 해요')
        if node.attrs['data-explanation'] in ('solve', 'verify'):
            items = list(node.find_all(lambda n: 'data-subpart' in n.attrs))
            if Counter(n.attrs['data-subpart'] for n in items) != Counter(problem.subparts) or any(not n.text().strip() for n in items):
                errors.append(f"{node.attrs['data-explanation']}: 모든 소문항 풀이·검산을 각각 한 번 작성하세요")
        if node.attrs['data-explanation'] == 'retry':
            items = list(node.find_all(lambda n: n.tag == 'li'))
            if not 1 <= len(items) <= 3 or any(not n.text().strip() for n in items):
                errors.append('retry: 비어 있지 않은 재풀이 항목 1~3개 필요')
    if not all(any(layer in node.classes for node in sections) for layer in ('eli5', 'formal', 'warn')):
        errors.append('eli5/formal/warn 설명 층 필요')
    summaries = list(root.find_all(lambda n: 'sum' in n.classes))
    if len(summaries) != 1 or summaries[0].parent is not root or 'hidden' not in summaries[0].attrs or not summaries[0].text().strip():
        errors.append('직계 sum[hidden] 요약 하나 필요')
    errors.extend(answer_summary_errors(summaries))
    errors.extend(math_delimiter_errors(root.text()))
    errors.extend(deriv_row_errors(fragment))
    for deriv in root.find_all(lambda n: n.tag == 'ol' and 'deriv' in n.classes):
        rows = (n for n in deriv.children if isinstance(n, Node) and n.tag == 'li')
        for row in rows:
            parts = [n for n in row.children if isinstance(n, Node)]
            equations = [n for n in parts if 'deriv-eq' in n.classes]
            if len(equations) != 1 or not re.search(r'\$\$.+?\$\$', equations[0].text(), re.S):
                errors.append('식 줄에 디스플레이 수식을 담은 직계 .deriv-eq 하나가 필요해요')
            notes = [n for n in parts if 'deriv-why' in n.classes]
            if len(notes) != 1:
                errors.append('식 줄에 직계 .deriv-why 주석 하나가 필요해요')
                continue
            children = notes[0].children
            paragraph = next((n for n in children if isinstance(n, Node) and n.tag == 'p'), None)
            if paragraph is None or not paragraph.text().strip():
                errors.append('.deriv-why의 첫 <p>에 주석을 작성하세요')
            if any(isinstance(n, str) and n.strip() for n in children):
                errors.append('.deriv-why의 주석 텍스트는 <p> 안에 작성하세요')
    return [f'{problem.id}: {e}' for e in errors]

def initial_reviews(pack, fragments):
    keys = [f'{p.id}:{s}' for p in pack.problems for s in p.subparts]
    pending = {'status': 'not_run', 'reviewer': '', 'evidence': ''}
    return {'review_policy_version': POLICY_VERSION, 'input_hash': payload_hash(pack, fragments), 'references': [],
            'source_visual': dict(pending), 'browser': dict(pending),
            'content': {**pending, 'items': {k: dict(pending) for k in keys}},
            'independent': {**pending, 'items': {k: {**pending, 'method': '', 'conclusion': ''} for k in keys}}}

def validate_reviews(pack, fragments, reviews):
    errors = []
    if not isinstance(reviews, dict):
        return ['검토 기록은 JSON 객체여야 해요']
    if reviews.get('review_policy_version') != POLICY_VERSION:
        errors.append('검토 기준 변경: 현재 기준으로 실제 검토가 필요해요')
    if reviews.get('input_hash') != payload_hash(pack, fragments):
        errors.append('입력·조각 hash가 검토와 달라요')
    expected = {f'{p.id}:{s}' for p in pack.problems for s in p.subparts}
    def check(entry, label):
        if not isinstance(entry, dict):
            errors.append(f'{label}: 검토 없음')
            return False
        if entry.get('status') != 'pass' or any(not isinstance(entry.get(k), str) or not entry[k].strip() for k in ('reviewer', 'evidence')):
            errors.append(f'{label}: 실제 검토 pass/reviewer/evidence 필요')
        return True
    for kind in ('source_visual', 'content', 'independent', 'browser'):
        entry = reviews.get(kind)
        if not check(entry, kind) or kind not in ('content', 'independent'):
            continue
        items = entry.get('items', {})
        if not isinstance(items, dict) or set(items) != expected:
            errors.append(f'{kind}: 모든 문항/소문항 검토 필요')
            continue
        for key, item in items.items():
            if not check(item, key) or kind != 'independent':
                continue
            if item.get('method') not in ('exact', 'symbolic', 'numerical', 'proof', 'qualitative') or not isinstance(item.get('conclusion'), str) or not item['conclusion'].strip():
                errors.append(f'{key}: 검증 방법·결론 필요')
            if item.get('method') == 'numerical':
                tolerance, residual = item.get('tolerance'), item.get('residual')
                if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in (tolerance, residual)) or not 0 <= residual <= tolerance or tolerance <= 0:
                    errors.append(f'{key}: 유한한 tolerance>0 및 0<=residual<=tolerance 필요')
    if set(fragments) != {p.id for p in pack.problems}:
        errors.append('문항별 설명 조각 집합 불일치')
    return errors

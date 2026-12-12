"""Scope, source roles and the forecast-only blueprint contract."""
from collections import Counter
from dataclasses import dataclass, replace
from datetime import datetime
from pathlib import Path
import json
import re
import sys

SKILLS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SKILLS / 'ml-midterm/scripts'))
from exam_config import ExamConfig, canonical_path, nfc
from exam_adapter import resolve, sha
from mpe_render import dump

STYLE = {
    'analysis': '시험결과/중간고사/중간고사_출제경향과_교재대조.md',
    'exam': '시험결과/중간고사/.pack/transcript.json',
    'grading': '시험결과/중간고사/1109 머러기.md',
}
IDS = [f'p{i}' for i in range(1, 11)]
LEVELS = ['basic'] * 2 + ['standard'] * 5 + ['application'] * 3


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def normalize(value):
    match = re.fullmatch(r'\s*([0-9]{4})\s*[~-]\s*([0-9]{4})\s*', value)
    if not match:
        raise ValueError('수업 범위를 입력하세요. 예: 1028~1202')
    start, end = match.groups()
    for date in (start, end):
        try:
            datetime.strptime('2026' + date, '%Y%m%d')
        except ValueError:
            raise ValueError('유효하지 않은 수업 날짜: ' + date) from None
    if start > end:
        raise ValueError('시작일이 종료일보다 늦습니다.')
    return f'{start}-{end}'


def lectures(repo, span):
    dates = {}
    for file in sorted(resolve(repo, 'STT').glob('*.md')):
        match = re.fullmatch(r'([0-9]{4}) 머러기\.md', nfc(file.name))
        if match and span[:4] <= match[1] <= span[-4:]:
            dates['stt' + match[1]] = file.relative_to(repo).as_posix()
    if not dates:
        raise ValueError(f'{span} 범위에 수업 STT가 없습니다.')
    return dates


def source(repo, key, path, role):
    file = resolve(repo, path)
    return dict(id=key, path=file.relative_to(repo).as_posix(), role=role, sha256=sha(file))


@dataclass(frozen=True)
class Forecast(ExamConfig):
    span: str

    instructions = (
        '10 questions, 100 points. Parts (a) and (b) are worth 5 points each. '
        'Show your steps and use exact values. Vectors and gradients are column vectors. '
        'Jacobian rows index outputs and columns index inputs. The second parameter of '
        'a univariate Gaussian is its variance.'
    )

    @property
    def range_(self):
        return self.span

    @property
    def slug(self):
        return f'{self.round_number:02d}'

    @property
    def stem(self):
        return f'예상문제_{self.span}_{self.slug}'

    @property
    def pdf_name(self):
        return f'문제지_{self.span}_{self.slug}.pdf'

    @property
    def html_name(self):
        return f'문제해설_{self.span}_{self.slug}.html'

    @property
    def title_ko(self):
        return f'머신러닝기초 {self.span} 예상문제 {self.round_number}회'

    @property
    def section_en(self):
        return f'Practice Exam {self.slug} ({self.span})'

    @property
    def title_en(self):
        return 'Introduction to Machine Learning - ' + self.section_en

    @property
    def profile(self):
        return replace(super().profile, name='forecast',
                       filename_re=r'예상문제_(\d{4}-\d{4})_(\d{2,})\.html',
                       stem_fmt='예상문제_{range}_{slug}')

    @property
    def private(self):
        return self.output / '.pack'

    @property
    def blueprint(self):
        return self.private / 'blueprint.json'

    @property
    def assembled(self):
        return self.private / (self.stem + '.html')

    def validate_blueprint(self, bp):
        errors = []
        if (bp['schema_version'], bp['style'], bp['range'], bp['slug']) != (2, 'forecast', self.span, self.slug):
            errors.append('출제표 범위 또는 회차 불일치')
        dates = lectures(self.repo, self.span)
        required = {**dates, **STYLE}
        records = {s['id']: s for s in bp['sources']}
        if len(records) != len(bp['sources']) or not required.keys() <= records.keys():
            errors.append('필수 출처 누락 또는 중복')
        for key, s in records.items():
            role = 'style' if key in STYLE else 'lecture' if key in dates else 'material'
            file = resolve(self.repo, s['path'])
            if key in required and file != resolve(self.repo, required[key]):
                errors.append('기준 출처 불일치: ' + key)
            if role == 'material' and nfc(file.relative_to(self.repo).parts[0]) not in ('강의노트','교과서','과제'):
                errors.append('보조 자료 범위 오류: ' + key)
            if s != source(self.repo, key, s['path'], role):
                errors.append('출처 내용 또는 역할 변경: ' + key)
        questions = bp['questions']
        if [q['id'] for q in questions] != IDS or Counter(q['level'] for q in questions) != Counter(LEVELS):
            errors.append('p1–p10 및 난도 2/5/3 확인')
        for q in questions:
            pid = q['id']
            if q['subparts'] != ['a', 'b'] or q['points'] != [5, 5]:
                errors.append(pid + ': (a), (b) 각 5점 필요')
            if q['origin_kind'] not in ('homework_variant','textbook_variant','lecture_variant','theory_application'):
                errors.append(pid + ': 출제 유형 누락')
            fields = ['topic','origin_ref','assumptions','goal','variation','difficulty_reason','given_formula']
            if self.round_number > 1:
                fields.append('previous_difference')
            if any(not str(q.get(k) or '').strip() for k in fields):
                errors.append(pid + ': 출제 근거·변형·난도 설명 누락')
            if set(q['rubric']) != {'a','b'} or not all(str(x or '').strip() for x in q['rubric'].values()):
                errors.append(pid + ': 필수 답안 요소 누락')
            evidence = q['course_evidence']
            if not evidence or any(r['source'] not in dates or not r.get('location') for r in evidence):
                errors.append(pid + ': 범위 안 STT 근거 필요')
            if any(r['source'] not in records or r['source'] in STYLE or not r.get('location') for r in q['theory_refs']):
                errors.append(pid + ': 이론 출처 확인 필요')
            if q['origin_kind'] in ('homework_variant','textbook_variant') and not q['theory_refs']:
                errors.append(pid + ': 과제·교재 문항 위치 필요')
        return errors


def target(repo, path):
    path = resolve(repo, path)
    out = path.parent if path.is_file() else path
    match = re.fullmatch(r'예상문제_(\d{2,})회', nfc(out.name))
    if not match:
        raise ValueError('예상문제 회차 폴더나 문제해설 HTML을 지정하세요.')
    cfg = Forecast(repo, out, int(match[1]), normalize(out.parent.name))
    if cfg.output != canonical_path(repo, f'시험대비/{cfg.span}/예상문제_{cfg.slug}회'):
        raise ValueError('회차 경로 불일치')
    if path.is_file() and nfc(path.name) != cfg.html_name:
        raise ValueError('해설 HTML이 아닙니다.')
    return cfg


def initialize(repo, value):
    span = normalize(value)
    dates = lectures(repo, span)
    sources = [source(repo, k, p, 'lecture') for k, p in dates.items()]
    sources += [source(repo, k, p, 'style') for k, p in STYLE.items()]
    folder = canonical_path(repo, '시험대비/' + span)
    previous = [int(m[1]) for p in folder.iterdir() if p.is_dir()
                and (m := re.fullmatch(r'예상문제_(\d+)회', nfc(p.name)))] if folder.exists() else []
    number = max(previous, default=0) + 1
    cfg = Forecast(repo, folder / f'예상문제_{number:02d}회', number, span)
    cfg.output.mkdir(parents=True, exist_ok=False)
    for name in ('cards','explanations'):
        (cfg.private / name).mkdir(parents=True)
    questions = [dict(id=pid, level=level, subparts=['a','b'], points=[5,5],
                      origin_kind='', origin_ref='', topic='', goal='', assumptions='',
                      variation='', previous_difference='', difficulty_reason='', given_formula='',
                      course_evidence=[], theory_refs=[], rubric={'a':'','b':''})
                 for pid, level in zip(IDS, LEVELS)]
    dump(cfg.blueprint, dict(schema_version=2, style='forecast', range=span, slug=cfg.slug,
                             sources=sources, questions=questions))
    return dict(out=cfg.output, dates=list(dates), blueprint=cfg.blueprint, previous=sorted(previous))

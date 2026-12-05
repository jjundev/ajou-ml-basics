import json,hashlib,sys,re
from pathlib import Path
sys.path.insert(0,'.claude/skills/ml-problem-explain/scripts')
from mpe_rerender import reference_dependencies, verified_references
repo=Path('.').resolve(); W=Path(sys.argv[1]).resolve(); rv=W/'review.json'; d=json.load(open(rv,encoding='utf-8'))
sha=lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
refs=['복습노트/1102/.pack/복습문제_1102_PCA.cards.json','복습노트/1102/복습문제_1102_PCA-문제.pdf','교과서/Mathematics_for_Machine_Learning.pdf',
 '강의노트/Lecture05_PCA_Part1_rev.pdf','강의노트/Lecture06_PCA_Part2.pdf','복습노트/1102/정리노트_1102_PCA.html','복습노트/1102/문제설명_1102_PCA.html','복습노트/1102/.pack/문제설명_1102_PCA.md',
 '.claude/skills/ml-problem-explain/SKILL.md','.claude/skills/ml-problem-explain/references/authoring.md','.claude/skills/ml-problem-explain/references/verification.md',
 '.claude/skills/ml-review-pack/references/problem-solving-depth.md','.claude/skills/ml-review-pack/references/learner-reasoning-patterns.md','.claude/skills/ml-review-pack/references/vector-derivative-convention.md',
 '.claude/skills/ml-note-audit/references/audit-brief.md']
paths=[(repo/r).resolve() for r in refs]
deps=[]
for p in paths:
    for dep in reference_dependencies(p,repo):
        if dep.resolve() not in paths and dep.resolve() not in deps: deps.append(dep.resolve())
d['references']=[{'path':str(p),'sha256':sha(p)} for p in paths+deps]
ok=verified_references(d['references'],str(repo),repo)[1]; print('refs',len(d['references']),'deps',len(deps),'verified',ok)
RV='redo1205 author agent (Claude, ml-problem-explain redo-1102)'
d['source_visual']={'status':'pass','reviewer':RV,'evidence':'evidence/redo1205_source_visual.md; evidence/redo1205_problem_pdf-01..10.png(복습문제_1102_PCA-문제.pdf 10쪽 전부 렌더링·육안 대조), evidence/redo1205_mml_p113/114/117/118/123/124/143/144(MML Example 4.5/4.6/4.8/4.11, Exercise 4.1/4.3/4.5/4.6/4.7/4.11). 10문항 조건·행렬·소문항 수·원문 인용이 source.json과 일치, 그림 없음.'}
br='evidence/redo1205_browser_check.js + redo1205_browser_results.json: Node require("playwright") Chromium, 127.0.0.1:8702, 1280x900/1024x900/1023x900/375x812 × light/dark, 10문항 전부. issues=[]: 콘솔·KaTeX 오류 0, 실패·외부 요청 0, 문서 가로 넘침 0, table-wrap 넘침 0, ol.deriv 행별 식1+주석 비어있지 않음·겹침 0·넘침 0(deriv-gen의 의도된 16px 배경 bleed 제외), 구역 순서 understand→pitfall, final-answer가 solve 마지막, 본문 details·retry 0, 우측 .sum 1개·용어가 맨 아래·문항 이동 시 용어 전환, 우측 h3 중복 0, TOC aria-current=현재 문항, .toc-mark 우측 단일 열(≥1024), 1024 목차·문제 패널 기본 열림/1023 닫힘, 원문 탭 표시, pager 다음/이전(#p1↔#p2). 375 light/dark 스크린샷과 p3(c) 역할 분해 줄(375/1280) 육안 확인; 375의 x2\' 긴 식은 안내 문구 있는 국소 이동(기존 식).'
d['browser']={'status':'pass','reviewer':RV,'evidence':br}
items=json.load(open(W/'evidence/redo1205_content_items.json',encoding='utf-8'))
assert set(items)==set(d['content']['items'])
for k,v in items.items(): d['content']['items'][k]={'status':'pass','reviewer':RV,'evidence':v}
d['content'].update(status='pass',reviewer=RV,evidence='evidence/redo1205_rule_checklist.md(문항×새 규칙 7개), evidence/redo1205_handedit_port.md, RUN/audit.md(Critical1·Important6 모두 수정, 미해결0), evidence/redo1205_math_check.py/.txt(SymPy 41항목 PASS), evidence/redo1205_check_vector_derivatives.txt(pass, 미분 문항 없음), evidence/redo1205_independent/(블라인드 결과: 답 일치, P9(c) D 열 순서만 상이—설명은 열 순서·D 순서 대응을 명시). 구역 순서·최종 답 위치·요약/용어/MD 일치 확인. 답 변경 없음.')
json.dump(d,open(rv,'w',encoding='utf-8'),ensure_ascii=False,indent=2)

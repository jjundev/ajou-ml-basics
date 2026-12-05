# 1205 요약 패널 '최종 답' 정리

- 변경: 요약(.sum) 묶음 제목 '핵심 답' → '최종 답', 소문항 표지((a)→(b))마다 <p> 분리. 스킬 규칙 authoring.md·계약 검사 mpe_contract.answer_summary_errors 추가에 맞춤.
- 불변량: 변경 전후 조각에서 공백·<p> 태그를 제거하고 제목만 맞추면 바이트 동일(스크립트 assert). .sum 밖 본문·최종 답 구역·문제 패널·용어 변경 없음.
- 바뀐 조각 수: 8

```diff
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p1.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p1.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p1.html	2026-12-05 02:12:09.204769931 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p1.html	2026-12-05 02:12:09.294202542 +0000
@@ -58,7 +58,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\pi_k^{\text{new}}=N_k/N$에서 $N$은 관측 수 $7$이에요. 표 전체의 열 합 $\sum_k N_k=N$이라 합은 항상 $1$이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$N=7$을 놓고 $\pi_1^{\text{new}}=2.058/7$부터 나눠요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $(0.294,\,0.287,\,0.419)$, (b) 합은 $1$이고 $\frac{1}{3}$보다 커진 것은 성분 $3$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $(0.294,\,0.287,\,0.419)$,</p><p>(b) 합은 $1$이고 $\frac{1}{3}$보다 커진 것은 성분 $3$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>각 값에 $7$을 곱하면 주어진 $N_k$가 반올림 오차 안에서 복원돼요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>분모에 $K=3$이 아닌 관측 수 $N=7$을 써야 해요. (b)는 $N_k\gt\frac{7}{3}$이면 커짐, 작으면 줄어듦으로 판정해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p2.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p2.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p2.html	2026-12-05 02:12:09.204814054 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p2.html	2026-12-05 02:12:09.295667827 +0000
@@ -67,7 +67,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$N_k$는 표의 열 합이고, $\mu_k^{\text{new}}=\frac{1}{N_k}\sum_n r_{nk}x_n$은 가중치 $r_{nk}/N_k$로 낸 가중 평균이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>열 $1$의 $0$이 아닌 칸으로 $N_1=1+1+\frac{1}{2}$부터 더해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $N_k=\left(\frac{5}{2},2,\frac{5}{2}\right)$, (b) $\mu_k^{\text{new}}=(-2.6,\,0.25,\,4.4)=\left(-\frac{13}{5},\frac{1}{4},\frac{22}{5}\right)$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $N_k=\left(\frac{5}{2},2,\frac{5}{2}\right)$,</p><p>(b) $\mu_k^{\text{new}}=(-2.6,\,0.25,\,4.4)=\left(-\frac{13}{5},\frac{1}{4},\frac{22}{5}\right)$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>열 합의 합이 $7$이고, 가중 편차 합 $\sum_n r_{nk}(x_n-\mu_k^{\text{new}})=0$이 성립해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>분모는 칸 수 $3$이나 전체 $7$이 아니라 열 합 $N_k$예요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p3.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p3.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p3.html	2026-12-05 02:12:09.204835155 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p3.html	2026-12-05 02:12:09.296977326 +0000
@@ -56,7 +56,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mu_k^{\text{new}}=\frac{1}{N_k}\sum_n r_{nk}x_n$에서 분자와 분모 모두 열 $k$의 책임도를 써요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>열 $1$의 $0$이 아닌 칸으로 $N_1=1.0+1.0+0.057+0.001$을 먼저 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $(-2.70,\,-0.40,\,3.70)$, (b) 이동 거리는 $(1.30,\,0.40,\,4.30)$으로 성분 $3$이 최대예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $(-2.70,\,-0.40,\,3.70)$,</p><p>(b) 이동 거리는 $(1.30,\,0.40,\,4.30)$으로 성분 $3$이 최대예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\sum_k N_k=7$이고, 반올림 전 값으로도 이동 거리 순서가 같아요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>작은 책임도($0.001$, $0.066$)도 분자·분모에 모두 포함해야 해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p4.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p4.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p4.html	2026-12-05 02:12:09.204850709 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p4.html	2026-12-05 02:12:09.298266153 +0000
@@ -56,7 +56,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>1차원 가중 분산 $(\sigma_k^{\text{new}})^2=\frac{1}{N_k}\sum_n r_{nk}(x_n-\mu_k^{\text{new}})^2$이에요. 편차는 새 평균에서 재요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>성분 $1$의 $0$이 아닌 칸 편차 $-0.3,\,0.2,\,1.7,\,2.7$을 제곱해 $r_{n1}$과 곱해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 새 분산 $(0.15,\,0.44,\,1.53)$, (b) 성분 $1$·$3$은 줄고 성분 $2$는 커졌어요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 새 분산 $(0.15,\,0.44,\,1.53)$,</p><p>(b) 성분 $1$·$3$은 줄고 성분 $2$는 커졌어요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>각 분산이 해당 성분의 최대 편차 제곱보다 작고, 반올림 전 값으로도 증감이 같아요.</p></div>
   <div class="summary-group"><h4>교과서와의 차이</h4><p>교과서의 성분 $1$ 값 $0.14$는 반올림 전 책임도 기준이고, 표의 $r_{41}=0.001$로 계산하면 $0.15$예요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p5.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p5.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p5.html	2026-12-05 02:12:09.204866338 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p5.html	2026-12-05 02:12:09.299402079 +0000
@@ -68,7 +68,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$p(x)=\sum_k\pi_k\mathcal{N}(x\mid\mu_k,\sigma_k^2)$에서 앞 계수가 가중치, 세로선 뒤 둘째 값이 분산이라 $\sigma_k=\sqrt{\sigma_k^2}$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$0.29+0.28+0.43$과 성분별 초기→수렴 비교표를 먼저 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 합 $1$, $\sigma_k\approx(0.24,\,0.50,\,1.28)$, (b) 평균 최대 이동은 성분 $3$($4.36$), 분산 증가는 성분 $2$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 합 $1$, $\sigma_k\approx(0.24,\,0.50,\,1.28)$,</p><p>(b) 평균 최대 이동은 성분 $3$($4.36$), 분산 증가는 성분 $2$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>구한 표준편차를 제곱하면 반올림 오차 범위에서 주어진 분산과 일치해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>둘째 값이 분산이므로 표준편차를 구할 때 제곱근을 취하고, 비교는 분산끼리 해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p6.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p6.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p6.html	2026-12-05 02:12:09.204885834 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p6.html	2026-12-05 02:12:09.301197591 +0000
@@ -87,7 +87,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>연쇄법칙 $\frac{\partial L}{\partial\boldsymbol{\theta}}=\frac{\partial L}{\partial\mathbf{e}}\frac{\partial\mathbf{e}}{\partial\boldsymbol{\theta}}$에서 스칼라 미분은 행벡터($1\times N$), 야코비안은 출력×입력($N\times D$)이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$L=\sum_n e_n^2$와 $e_n=y_n-\sum_d\Phi_{nd}\theta_d$를 성분으로 펼쳐요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $-2\mathbf{e}^\top\boldsymbol{\Phi}$, (b) 차원은 차례로 $1\times N$, $N\times D$, $1\times D$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $-2\mathbf{e}^\top\boldsymbol{\Phi}$,</p><p>(b) 차원은 차례로 $1\times N$, $N\times D$, $1\times D$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$N=D=1$이면 $-2(y-\phi\theta)\phi$가 되고, 곱 $(1\times N)(N\times D)$의 안쪽 $N$이 맞아요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>행벡터 관례이므로 전치된 열벡터 $-2\boldsymbol{\Phi}^\top\mathbf{e}$($D\times1$)와 구분해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p7.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p7.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p7.html	2026-12-05 02:12:09.204908375 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p7.html	2026-12-05 02:12:09.302909350 +0000
@@ -56,7 +56,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>1차원 가중 분산 $\frac{1}{N_k}\sum_n r_{nk}(x_n-\mu_k^{\text{new}})^2$에서 $r_{nk}\neq0$인 $3$개 관측만 남겨 분수로 계산해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>성분 $1$($\mu_1^{\text{new}}=-\frac{13}{5}$)의 편차 $-\frac{7}{5},\,\frac{3}{5},\,\frac{8}{5}$부터 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\left(\frac{36}{25},\,\frac{19}{16},\,\frac{56}{25}\right)$, (b) 성분 $1$·$3$은 줄고 성분 $2$는 커졌어요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\left(\frac{36}{25},\,\frac{19}{16},\,\frac{56}{25}\right)$,</p><p>(b) 성분 $1$·$3$은 줄고 성분 $2$는 커졌어요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>같은 가중치의 제곱의 평균 − 평균의 제곱으로도 성분 $2$가 $\frac{19}{16}$으로 일치해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>반만 맡은 관측에 $\frac{1}{2}$을 곱하고, 분모는 칸 수 $3$이 아니라 $N_k$로 나눠요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p8.html tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p8.html
--- tmp/ml-problem-explain/redo-1116-20261205/backups/pre-final-answer/explanations/p8.html	2026-12-05 02:12:09.204925898 +0000
+++ tmp/ml-problem-explain/redo-1116-20261205/review-1116-EM_Algorithm/explanations/p8.html	2026-12-05 02:12:09.305429370 +0000
@@ -113,7 +113,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>(a) $u=\mathbf{t}^\top\mathbf{t}$ 연쇄법칙과 행벡터 미분 $2\mathbf{t}^\top$, (b) $\operatorname{tr}(\mathbf{A}\mathbf{X}\mathbf{B})$를 삼중합으로 펼쳐 $X_{pq}$로 편미분해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>(a)는 $u=\sum_d t_d^2$, (b)는 $g=\sum_i (\mathbf{A}\mathbf{X}\mathbf{B})_{ii}$를 먼저 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\frac{2\cos(\log(\mathbf{t}^\top\mathbf{t}))}{\mathbf{t}^\top\mathbf{t}}\mathbf{t}^\top$($1\times D$), (b) $\mathbf{A}^\top\mathbf{B}^\top$($E\times F$)이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\frac{2\cos(\log(\mathbf{t}^\top\mathbf{t}))}{\mathbf{t}^\top\mathbf{t}}\mathbf{t}^\top$($1\times D$),</p><p>(b) $\mathbf{A}^\top\mathbf{B}^\top$($E\times F$)이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>1차원으로 줄이면 1변수 미분과 일치하고, 행렬 미분은 $\mathbf{X}$와 같은 $E\times F$ 모양이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>행벡터 미분이므로 $\mathbf{t}^\top$로 끝나고, 행렬 미분은 $\mathbf{B}\mathbf{A}$가 아닌 $\mathbf{A}^\top\mathbf{B}^\top$이에요.</p></div>
 </div>
```

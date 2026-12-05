# 1205 요약 패널 '최종 답' 정리

- 변경: 요약(.sum) 묶음 제목 '핵심 답' → '최종 답', 소문항 표지((a)→(b))마다 <p> 분리. 스킬 규칙 authoring.md·계약 검사 mpe_contract.answer_summary_errors 추가에 맞춤.
- 불변량: 변경 전후 조각에서 공백·<p> 태그를 제거하고 제목만 맞추면 바이트 동일(스크립트 assert). .sum 밖 본문·최종 답 구역·문제 패널·용어 변경 없음.
- 바뀐 조각 수: 8

```diff
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p1.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p1.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p1.html	2026-12-05 02:12:09.196662849 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p1.html	2026-12-05 02:12:09.285292888 +0000
@@ -59,7 +59,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>복원추출은 두 뽑기가 독립이라 순서 확률을 곱하고, 같은 $X$의 배타적 순서는 더해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>네 순서 $(B,B), (U,B), (B,U), (U,U)$의 곱을 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $P(X=0,1,2)=(0.49,0.42,0.09)$예요. (b) 합은 $1$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $P(X=0,1,2)=(0.49,0.42,0.09)$예요.</p><p>(b) 합은 $1$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$(0.7+0.3)^2=0.49+0.42+0.09=1$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$X=1$에서 $(U,B)$와 $(B,U)$ 두 순서를 빠뜨리지 않아요(한 순서만 쓰면 합 $0.79$). 합이 $1$이 아니면 순서 표를 다시 점검해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p2.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p2.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p2.html	2026-12-05 02:12:09.196714906 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p2.html	2026-12-05 02:12:09.286175155 +0000
@@ -47,7 +47,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>주변확률은 행·열 합을 전체 $N$으로 나누고, 조건부확률은 결합확률을 조건의 주변확률로 나눠요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>전체 $N=90$, $x_3$열 합 $18$, $y_2$행 합 $30$을 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\frac{1}{5}, \frac{1}{3}$이고, (b) 교차 빈도 $6$을 각 조건 빈도($18, 30$)로 나눈 값은 $\frac{1}{3}, \frac{1}{5}$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\frac{1}{5}, \frac{1}{3}$이고,</p><p>(b) 교차 빈도 $6$을 각 조건 빈도($18, 30$)로 나눈 값은 $\frac{1}{3}, \frac{1}{5}$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\frac{1}{5}\cdot\frac{1}{3}=\frac{1}{3}\cdot\frac{1}{5}=\frac{6}{90}$으로 결합확률이 일치해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\mid$ 오른쪽이 조건이므로 분모($18$ vs $30$)를 서로 바꾸지 않아요(바꾸면 $\frac{1}{5}$로 틀림).</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p3.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p3.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p3.html	2026-12-05 02:12:09.196735796 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p3.html	2026-12-05 02:12:09.287103027 +0000
@@ -45,7 +45,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>결합 밀도는 닫힌 등고선 중심 수, 주변 밀도는 1차원 곡선의 극댓점 수로 봉우리를 읽어요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>가운데 등고선 중심과 위($X_1$)·오른쪽($X_2$) 곡선의 돌출부를 세어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 결합 밀도 2개. (b) $X_1$ 2개(같음), $X_2$ 1개(다름).</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 결합 밀도 2개.</p><p>(b) $X_1$ 2개(같음), $X_2$ 1개(다름).</p></div>
   <div class="summary-group"><h4>검산</h4><p>범례의 검은 별($*$)이 가운데 2개, $X_1$ 2개, $X_2$ 1개예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>주변 밀도는 한 축으로 눌러 모은 옆모습이라 봉우리가 합쳐질 수 있어요. 보라색 원(평균)과 빨간 사각형(중앙값)은 봉우리가 아니에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p4.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p4.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p4.html	2026-12-05 02:12:09.196753494 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p4.html	2026-12-05 02:12:09.288226994 +0000
@@ -47,7 +47,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>질량함수 $p(x\mid\mu)=\mu^x(1-\mu)^{1-x}$와 기댓값 $E[X]=\sum_x x\,p(x\mid\mu)$를 써요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mu=0.7$에서 $x=0,1$을 대입해 두 확률을 먼저 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $p(0\mid\mu)=0.3$, $p(1\mid\mu)=0.7$이에요. (b) $E[X]=0.7$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $p(0\mid\mu)=0.3$, $p(1\mid\mu)=0.7$이에요.</p><p>(b) $E[X]=0.7$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>확률 합은 $0.3+0.7=1$이고 $E[X]=\mu=0.7$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>두 상태의 확률이 다르므로 단순 평균 $0.5$가 아니에요. 단순 평균은 $\mu=0.5$일 때만 맞아요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p5.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p5.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p5.html	2026-12-05 02:12:09.196769746 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p5.html	2026-12-05 02:12:09.289353093 +0000
@@ -62,7 +62,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$F_X(t)=\int_{-\infty}^t f_X(u)\,du$이며 $u\lt 0$에서 밀도가 $0$이라 하한이 $0$이에요. $t$는 고정 상한, $u$는 적분 변수예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$0\le t\le 1$에서 $F_X(t)=\int_0^t 3u^2\,du$를 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $F_X(t)=t^3$ ($0\le t\le 1$), (b) $P(X\le\frac{1}{2})=\frac{1}{8}$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $F_X(t)=t^3$ ($0\le t\le 1$),</p><p>(b) $P(X\le\frac{1}{2})=\frac{1}{8}$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$F_X'(t)=3t^2$, $F_X(0)=0$, $F_X(1)=1$이고 남은 구간 $\frac{7}{8}$과 합이 $1$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>밀도 높이 $f_X(\frac{1}{2})=\frac{3}{4}$가 아니라 적분 면적 $F_X(\frac{1}{2})=\frac{1}{8}$이 확률이에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p6.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p6.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p6.html	2026-12-05 02:12:09.196789334 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p6.html	2026-12-05 02:12:09.290639135 +0000
@@ -62,7 +62,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>혼합 밀도는 세 정규밀도 $\mathcal{N}(x\mid\mu_k,\sigma_k^2)$에 가중치 $\frac{1}{3}$을 곱해 더해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$p(x)=\frac{1}{3}\sum_{k=1}^3\mathcal{N}(x\mid\mu_k,\sigma_k^2)$에 $x=0$을 대입해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $p(0)\approx 0.2974$예요. (b) $x=0$에서 가장 큰 가중 성분은 성분 2예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $p(0)\approx 0.2974$예요.</p><p>(b) $x=0$에서 가장 큰 가중 성분은 성분 2예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$q_2(0)\approx 0.297354$이고 꼬리 성분 1·3 합이 $4.64\times 10^{-5}$라 반올림하면 $0.2974$예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>분모 $\sqrt{2\pi\sigma_k^2}$에 분산 $\sigma_k^2$을 쓰고(표준편차를 넣으면 $p(0)\approx0.1989$로 틀림), 합산 후 마지막에 반올림해요. 가중치가 같을 때만 성분 밀도끼리 바로 비교해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p7.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p7.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p7.html	2026-12-05 02:12:09.196806920 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p7.html	2026-12-05 02:12:09.291855868 +0000
@@ -78,7 +78,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>책임도 $r_k(x)=\frac{q_k(x)}{\sum_{j=1}^3 q_j(x)}$는 가중 밀도를 같은 $x$의 혼합 밀도 $p(x)$로 나눈 사후확률이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$x=-1, 2$별로 세 가중 밀도 $q_k(x)$와 합 $p(x)$를 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $-1$: $(0.057,0.943,0.000)$, $2$: $(0.000,0.066,0.934)$. (b) 차례로 성분 2, 성분 3이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $-1$: $(0.057,0.943,0.000)$, $2$: $(0.000,0.066,0.934)$.</p><p>(b) 차례로 성분 2, 성분 3이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>두 관측값 모두 반올림 합이 $1.000$이고 가중 밀도 $q_k$ 순위와 일치해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>분모는 같은 관측값의 합만 쓰고, 평균 거리만 보지 말고 분산도 함께 반영해요($x=2$는 평균이 가까운 성분 2가 아니라 성분 3).</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p8.html tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p8.html
--- tmp/ml-problem-explain/redo-1111-20261205/backups/pre-final-answer/explanations/p8.html	2026-12-05 02:12:09.196823842 +0000
+++ tmp/ml-problem-explain/redo-1111-20261205/review-1111-Gaussian_Mixture_Models/explanations/p8.html	2026-12-05 02:12:09.293044263 +0000
@@ -60,7 +60,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$N_k=\sum_{n=1}^7 r_{nk}$는 책임도 행렬의 열 합이고, 총합은 전체 관측 수 $7$이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>정의 $N_1=\sum_{n=1}^7 r_{n1}$대로 1열 일곱 항을 적고 $0$인 항을 떼어 $1.0+1.0+0.057+0.001$을 더해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $(N_1,N_2,N_3)=(2.058,2.008,2.934)$예요. (b) 성분 3이 가장 커요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $(N_1,N_2,N_3)=(2.058,2.008,2.934)$예요.</p><p>(b) 성분 3이 가장 커요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$2.058+2.008+2.934=7.000$으로 전체 관측 수 $7$과 일치해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>행 합은 $1$이지만 열 합 $N_k$는 관측 수를 세므로 $1$보다 클 수 있어요. 하드 카운트(성분 1·2 모두 $2$개)와 달리 $N_k$는 몫까지 더해요.</p></div>
 </div>
```

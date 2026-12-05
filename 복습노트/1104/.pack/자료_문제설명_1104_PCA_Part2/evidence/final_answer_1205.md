# 1205 요약 패널 '최종 답' 정리

- 변경: 요약(.sum) 묶음 제목 '핵심 답' → '최종 답', 소문항 표지((a)→(b))마다 <p> 분리. 스킬 규칙 authoring.md·계약 검사 mpe_contract.answer_summary_errors 추가에 맞춤.
- 불변량: 변경 전후 조각에서 공백·<p> 태그를 제거하고 제목만 맞추면 바이트 동일(스크립트 assert). .sum 밖 본문·최종 답 구역·문제 패널·용어 변경 없음.
- 바뀐 조각 수: 10

```diff
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p1.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p1.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p1.html	2026-12-05 02:12:09.189647843 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p1.html	2026-12-05 02:12:09.269595734 +0000
@@ -53,7 +53,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\lambda_m$은 $m$번째 주성분 방향의 분산이고 $V_M=\sum_{m=1}^{M}\lambda_m$이에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$V_M=V_{M-1}+\lambda_M$으로 마지막 항만 분리해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $V_M-V_{M-1}=\lambda_M$이에요. (b) 앞쪽 고윳값이 크고 빠르게 감소해 처음 몇 개를 추가할 때 크게 늘고 뒤에서는 완만하게 늘어요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $V_M-V_{M-1}=\lambda_M$이에요.</p><p>(b) 앞쪽 고윳값이 크고 빠르게 감소해 처음 몇 개를 추가할 때 크게 늘고 뒤에서는 완만하게 늘어요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>시작 높이 약 46이 $\lambda_1$과 같고, 50칸 증가량도 $[0,50]$ 약 370 vs $[150,200]$ 약 20이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>오른쪽 높이는 누적합, 왼쪽 점 높이는 한 칸 증분이에요. 높이가 가장 큰 $M=200$ 칸도 증가량은 $1$ 미만이에요. $V_M$은 비율이 아니라 분산의 합이에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p10.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p10.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p10.html	2026-12-05 02:12:09.189798340 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p10.html	2026-12-05 02:12:09.271375761 +0000
@@ -92,7 +92,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mathbf x=\sum c_i\mathbf v_i$($c_i=\mathbf v_i^\top\mathbf x$)와 $\mathbf A^\top\mathbf A\mathbf v_i=\sigma_i^2\mathbf v_i$, $\mathbf v_i^\top\mathbf v_j=\delta_{ij}$를 써요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\|\mathbf A\mathbf x\|_2^2=\mathbf x^\top(\mathbf A^\top\mathbf A\mathbf x)$에 $\mathbf x=\sum c_j\mathbf v_j$를 넣어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\|\mathbf A\mathbf x\|_2^2=\sum\sigma_i^2 c_i^2$. (b) $\sigma_i^2\le\sigma_1^2$로 $\le\sigma_1^2\|\mathbf x\|_2^2$. (c) $\mathbf x=\mathbf v_1$에서 등호. (d) 상한 $\sigma_1$에 $\mathbf v_1$이 도달해 최댓값은 $\sigma_1$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\|\mathbf A\mathbf x\|_2^2=\sum\sigma_i^2 c_i^2$.</p><p>(b) $\sigma_i^2\le\sigma_1^2$로 $\le\sigma_1^2\|\mathbf x\|_2^2$.</p><p>(c) $\mathbf x=\mathbf v_1$에서 등호.</p><p>(d) 상한 $\sigma_1$에 $\mathbf v_1$이 도달해 최댓값은 $\sigma_1$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>정규직교성·$c_i^2\ge0$·$\|\mathbf x\|_2&gt;0$과 $\mathbf A\mathbf v_1=\sigma_1\mathbf u_1$로 상한과 도달을 확인해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>상한만으로는 부족하며 등호 조건($\sigma_i&lt;\sigma_1$이면 $c_i=0$)을 역대입한 도달 벡터 $\mathbf v_1$이 필요해요. 직교 합은 제곱합으로 계산하고, 비대칭 행렬에서는 $\sigma_1\ne\max|\lambda_i|$일 수 있어요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p2.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p2.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p2.html	2026-12-05 02:12:09.189822012 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p2.html	2026-12-05 02:12:09.272891235 +0000
@@ -50,7 +50,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>점의 좌표는 $\mathbf z_n=\mathbf B^\top\mathbf x_n\in\mathbb R^2$이고, 분리는 경계 겹침, 분산은 각 집단 중심에서의 퍼짐으로 읽어요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>파란 점(0)과 주황 점(1)의 위치·경계 겹침과 각 무리의 가로·세로 폭을 읽어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 경계에 일부 겹침이 있으나 비교적 뚜렷하게 나뉘어요. (b) 숫자 0 집단이 더 넓게 퍼져 집단 안의 분산이 더 커요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 경계에 일부 겹침이 있으나 비교적 뚜렷하게 나뉘어요.</p><p>(b) 숫자 0 집단이 더 넓게 퍼져 집단 안의 분산이 더 커요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>빨간 안내선이 왼쪽 1·오른쪽 0 영역과 맞고, 파란 무리는 밀집 영역 자체도 훨씬 넓어요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>집단 내 분산은 외곽점 범위가 아니라 중심에서의 퍼짐으로 판단하며(범위 10·분산 9 vs 범위 8·분산 16), 2차원 사영 평면에서의 관찰이에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p3.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p3.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p3.html	2026-12-05 02:12:09.189840829 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p3.html	2026-12-05 02:12:09.274417479 +0000
@@ -74,7 +74,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>복원은 $\tilde{\mathbf x}=\bar{\mathbf x}+\mathbf B\mathbf B^\top(\mathbf x-\bar{\mathbf x})$, 학습 평균 제곱 복원오차는 $J_M^\star=\sum_{i=M+1}^{D}\lambda_i$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$J_{784}^\star=\sum_{i=785}^{784}\lambda_i=0$과 $J_{500}^\star=\sum_{i=501}^{784}\lambda_i$를 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $M$이 늘수록 흐릿한 8에서 필체와 세부가 선명해져 500개에서 원본과 거의 같아요. (b) $J_{784}^\star=0$이고 $\mathbf B\mathbf B^\top=\mathbf I_{784}$로 $\tilde{\mathbf x}=\mathbf x$예요. (c) 400개 이후 $J_{500}^\star\approx 0$이고 그림의 테스트 4장도 버린 성분이 작아 거의 완벽히 복원돼요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $M$이 늘수록 흐릿한 8에서 필체와 세부가 선명해져 500개에서 원본과 거의 같아요.</p><p>(b) $J_{784}^\star=0$이고 $\mathbf B\mathbf B^\top=\mathbf I_{784}$로 $\tilde{\mathbf x}=\mathbf x$예요.</p><p>(c) 400개 이후 $J_{500}^\star\approx 0$이고 그림의 테스트 4장도 버린 성분이 작아 거의 완벽히 복원돼요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\tilde{\mathbf x}-\mathbf x=(\mathbf B\mathbf B^\top-\mathbf I_{784})(\mathbf x-\bar{\mathbf x})=\mathbf 0$이고, $0\le J_{550}^\star\le J_{500}^\star\le J_{450}^\star$예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>완전 복원(784)과 근사(500), 학습 평균 오차와 테스트 사례 관찰을 구별해요. 학습에서 분산 0인 픽셀에 획이 있는 테스트 이미지는 500개로 되살릴 수 없어요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p4.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p4.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p4.html	2026-12-05 02:12:09.189860086 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p4.html	2026-12-05 02:12:09.276345312 +0000
@@ -83,7 +83,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mathbf A^\top\mathbf A=\mathbf V(\mathbf\Sigma^\top\mathbf\Sigma)\mathbf V^\top$이고 $\sigma_i&gt;0$일 때 $\mathbf u_i=\mathbf A\mathbf v_i/\sigma_i$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf A^\top\mathbf A=\begin{bmatrix}1&1&0\\1&2&1\\0&1&1\end{bmatrix}$과 $\det(\mathbf A^\top\mathbf A-\lambda\mathbf I)=0$으로 시작해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 고윳값 $3,1,0$, $\mathbf v_1=\frac{1}{\sqrt6}(1,2,1)^\top$, $\mathbf v_2=\frac{1}{\sqrt2}(1,0,-1)^\top$, $\mathbf v_3=\frac{1}{\sqrt3}(1,-1,1)^\top$. (b) $\sigma_1=\sqrt3,\sigma_2=1$, $\mathbf\Sigma=\begin{bmatrix}\sqrt3&0&0\\0&1&0\end{bmatrix}$. (c) $\mathbf U=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$. (d) $2\times2$, $2\times3$, $3\times3$이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 고윳값 $3,1,0$, $\mathbf v_1=\frac{1}{\sqrt6}(1,2,1)^\top$, $\mathbf v_2=\frac{1}{\sqrt2}(1,0,-1)^\top$, $\mathbf v_3=\frac{1}{\sqrt3}(1,-1,1)^\top$.</p><p>(b) $\sigma_1=\sqrt3,\sigma_2=1$, $\mathbf\Sigma=\begin{bmatrix}\sqrt3&0&0\\0&1&0\end{bmatrix}$.</p><p>(c) $\mathbf U=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$.</p><p>(d) $2\times2$, $2\times3$, $3\times3$이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\sigma_1\mathbf u_1\mathbf v_1^\top+\sigma_2\mathbf u_2\mathbf v_2^\top=\mathbf A$이고 두 군 모두 정규직교예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\sigma_i=\sqrt{\lambda_i}$($\lambda_i&gt;0$), $\mathbf u_i$ 부호는 $\mathbf v_i$에 연동하고(따로 구한 $-\mathbf u_2$로는 $\mathbf A$가 복원되지 않음) $\mathbf\Sigma$의 0열을 보존해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p5.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p5.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p5.html	2026-12-05 02:12:09.189886700 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p5.html	2026-12-05 02:12:09.278074776 +0000
@@ -83,7 +83,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$i$번째 층 $\sigma_i\mathbf u_i\mathbf v_i^\top$의 $j$번째 열은 $\sigma_i v_{i,j}\mathbf u_i$이고, 오차는 $\|\mathbf A-\hat{\mathbf A}(2)\|_F^2=\sigma_3^2$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\sigma_1 v_{1,3}=9.6438\times(-0.1811)\approx -1.7465$를 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $(1.1719,1.2570,0.1640,0.2646)^\top$. (b) $(1.0246,-0.0250,4.9727,4.0280)^\top$으로 $(1,0,5,4)^\top$과 거의 같음. (c) $\sigma_3^2/134\approx 0.37\%$라 버려도 돼요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $(1.1719,1.2570,0.1640,0.2646)^\top$.</p><p>(b) $(1.0246,-0.0250,4.9727,4.0280)^\top$으로 $(1,0,5,4)^\top$과 거의 같음.</p><p>(c) $\sigma_3^2/134\approx 0.37\%$라 버려도 돼요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>교과서 (4.100b)·(4.102)와 반올림 범위 내 일치하고 $\sum\sigma_i^2\approx 134.000$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>열 추출에 $\sigma_i$와 $\mathbf v_i$의 성분을 곱하고, 오차 비율은 제곱노름 $\sigma_3^2$과 $134$로 계산해요(제곱 없는 $\sigma_3/\sum\sigma_i\approx4.2\%$는 틀린 비율).</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p6.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p6.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p6.html	2026-12-05 02:12:09.189907127 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p6.html	2026-12-05 02:12:09.279534905 +0000
@@ -59,7 +59,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>사영은 $\rho\circ\rho=\rho$를 만족하는 선형사상이에요. 선형성으로 합성 괄호를 전개해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$(I-\pi)\big((I-\pi)(\mathbf x)\big)=(I-\pi)\big(\mathbf x-\pi(\mathbf x)\big)$를 적어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 선형성과 $\pi^2=\pi$로 $(\mathrm{id}_V-\pi)^2=\mathrm{id}_V-\pi$. (b) $\rho=\mathrm{id}_V-\pi$에 (a)를 적용해 $\mathrm{id}_V-\rho=\pi$도 사영이에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 선형성과 $\pi^2=\pi$로 $(\mathrm{id}_V-\pi)^2=\mathrm{id}_V-\pi$.</p><p>(b) $\rho=\mathrm{id}_V-\pi$에 (a)를 적용해 $\mathrm{id}_V-\rho=\pi$도 사영이에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>기저 없이 선형성·멱등성만 썼고, (b)는 (a)에 새 사영 $\rho$를 대입한 것이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>교차항 $-2\pi$를 빼먹지 않고($I^2-\pi^2$ 전개는 $\pi=2I$에서 틀림), 사영의 합·차가 늘 사영인 것은 아니며, 양방향을 분리해 보여요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p7.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p7.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p7.html	2026-12-05 02:12:09.189924043 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p7.html	2026-12-05 02:12:09.281354389 +0000
@@ -85,7 +85,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mathbf A\mathbf A^\top=\mathbf U(\mathbf\Sigma\mathbf\Sigma^\top)\mathbf U^\top$이고 $\sigma_i&gt;0$이면 $\mathbf v_i=\mathbf A^\top\mathbf u_i/\sigma_i$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf A\mathbf A^\top=\begin{bmatrix}17&8\\8&17\end{bmatrix}$의 특성방정식을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\sigma_1=5,\sigma_2=3$, $\mathbf u_1=\frac{1}{\sqrt2}(1,1)^\top$, $\mathbf u_2=\frac{1}{\sqrt2}(1,-1)^\top$. (b) $\mathbf v_1=\frac{1}{\sqrt2}(1,1,0)^\top$, $\mathbf v_2=\frac{1}{3\sqrt2}(1,-1,4)^\top$. (c) $\mathbf v_3=\frac13(2,-2,-1)^\top$. (d) $\mathbf A\mathbf v_3=\mathbf 0$으로 $\mathbf\Sigma$의 0열과 일치해요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\sigma_1=5,\sigma_2=3$, $\mathbf u_1=\frac{1}{\sqrt2}(1,1)^\top$, $\mathbf u_2=\frac{1}{\sqrt2}(1,-1)^\top$.</p><p>(b) $\mathbf v_1=\frac{1}{\sqrt2}(1,1,0)^\top$, $\mathbf v_2=\frac{1}{3\sqrt2}(1,-1,4)^\top$.</p><p>(c) $\mathbf v_3=\frac13(2,-2,-1)^\top$.</p><p>(d) $\mathbf A\mathbf v_3=\mathbf 0$으로 $\mathbf\Sigma$의 0열과 일치해요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$5\mathbf u_1\mathbf v_1^\top+3\mathbf u_2\mathbf v_2^\top=\mathbf A$이고 $\mathbf V$가 정규직교행렬이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\mathbf v_1,\mathbf v_2$는 $\mathbf u_i$와 부호를 맞추고(따로 고른 $-\mathbf v_2$면 두 행이 뒤바뀜), $\mathbf v_3$는 직교 조건으로 구해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p8.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p8.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p8.html	2026-12-05 02:12:09.189941956 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p8.html	2026-12-05 02:12:09.283002985 +0000
@@ -73,7 +73,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mathbf A^\top\mathbf A=\mathbf V(\mathbf\Sigma^\top\mathbf\Sigma)\mathbf V^\top$, $\mathbf u_i=\mathbf A\mathbf v_i/\sigma_i$, $\mathbf A\mathbf A^\top\mathbf u_i=\sigma_i^2\mathbf u_i$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf A^\top\mathbf A=\begin{bmatrix}5&3\\3&5\end{bmatrix}$의 특성방정식을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 고윳값 $8,2$, $\mathbf V=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$. (b) $\sigma_1=2\sqrt2,\sigma_2=\sqrt2$, $\mathbf U=\begin{bmatrix}1&0\\0&-1\end{bmatrix}$. (c) $\mathbf A\mathbf A^\top=\operatorname{diag}(8,2)$라 $\mathbf u_i$는 고윳값 $\sigma_i^2$의 고유벡터가 맞아요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 고윳값 $8,2$, $\mathbf V=\frac{1}{\sqrt2}\begin{bmatrix}1&1\\1&-1\end{bmatrix}$.</p><p>(b) $\sigma_1=2\sqrt2,\sigma_2=\sqrt2$, $\mathbf U=\begin{bmatrix}1&0\\0&-1\end{bmatrix}$.</p><p>(c) $\mathbf A\mathbf A^\top=\operatorname{diag}(8,2)$라 $\mathbf u_i$는 고윳값 $\sigma_i^2$의 고유벡터가 맞아요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf U\mathbf\Sigma\mathbf V^\top=\mathbf A$이고 $\mathbf U(\mathbf\Sigma\mathbf\Sigma^\top)\mathbf U^\top=\mathbf A\mathbf A^\top$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\mathbf u_i$ 부호는 $\mathbf v_i$와 연동하고, $\sigma_i$는 $\mathbf A$ 자체가 아니라 $\mathbf A^\top\mathbf A$ 고윳값의 제곱근이에요(비대칭인 이 $\mathbf A$는 실수 고윳값이 없음).</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p9.html tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p9.html
--- tmp/ml-problem-explain/redo-1104-20261205/backups/pre-final-answer/explanations/p9.html	2026-12-05 02:12:09.189962308 +0000
+++ tmp/ml-problem-explain/redo-1104-20261205/review-1104-PCA_Part2/explanations/p9.html	2026-12-05 02:12:09.284380254 +0000
@@ -75,7 +75,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>랭크 1 근사는 $\mathbf A_1=\sigma_1\mathbf u_1\mathbf v_1^\top$이고 오차는 $\|\mathbf A-\mathbf A_1\|_F^2=\sigma_2^2$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf A\mathbf A^\top=\begin{bmatrix}17&8\\8&17\end{bmatrix}$의 특성방정식 $(17-\lambda)^2-64=0$을 풀어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\sigma_1=5$, $\mathbf u_1=\frac{1}{\sqrt2}(1,1)^\top$, $\mathbf v_1=\frac{1}{\sqrt2}(1,1,0)^\top$. (b) $\mathbf A_1=\frac52\begin{bmatrix}1&1&0\\1&1&0\end{bmatrix}$. (c) $\|\mathbf A-\mathbf A_1\|_F^2=9=\sigma_2^2$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\sigma_1=5$, $\mathbf u_1=\frac{1}{\sqrt2}(1,1)^\top$, $\mathbf v_1=\frac{1}{\sqrt2}(1,1,0)^\top$.</p><p>(b) $\mathbf A_1=\frac52\begin{bmatrix}1&1&0\\1&1&0\end{bmatrix}$.</p><p>(c) $\|\mathbf A-\mathbf A_1\|_F^2=9=\sigma_2^2$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf A_1\perp\mathbf A-\mathbf A_1$인 직교 분해라 $\|\mathbf A\|_F^2=34=25+9=\|\mathbf A_1\|_F^2+\|\mathbf A-\mathbf A_1\|_F^2$예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\sigma_1$을 꼭 곱하고, 제곱합 $9$를 $\sigma_2^2$과 비교해요.</p></div>
 </div>
```

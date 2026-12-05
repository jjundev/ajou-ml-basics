# 1205 요약 패널 '최종 답' 정리

- 변경: 요약(.sum) 묶음 제목 '핵심 답' → '최종 답', 소문항 표지((a)→(b))마다 <p> 분리. 스킬 규칙 authoring.md·계약 검사 mpe_contract.answer_summary_errors 추가에 맞춤.
- 불변량: 변경 전후 조각에서 공백·<p> 태그를 제거하고 제목만 맞추면 바이트 동일(스크립트 assert). .sum 밖 본문·최종 답 구역·문제 패널·용어 변경 없음.
- 바뀐 조각 수: 10

```diff
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p1.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p1.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p1.html	2026-12-05 02:12:09.181623098 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p1.html	2026-12-05 02:12:09.249476011 +0000
@@ -115,7 +115,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$(\mathbf{A}-\lambda\mathbf{I})\mathbf{x}=\mathbf{0}$에 $\mathbf{x}\neq\mathbf{0}$인 해가 있으려면 $\det(\mathbf{A}-\lambda\mathbf{I})=0$이어야 해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\det\begin{bmatrix}5-\lambda & 4\\1 & 2-\lambda\end{bmatrix}=0$을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 역행렬이 있으면 $\mathbf{x}=\mathbf{0}$뿐이라 $\det=0$. (b) $p_{\mathbf{A}}(\lambda)=(\lambda-6)(\lambda-1)$, $\lambda=6,1$. (c) $E_6=\operatorname{span}[[4,1]^\top]$, $E_1=\operatorname{span}[[1,-1]^\top]$. (d) 점곱 $3\neq 0$이라 비직교.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 역행렬이 있으면 $\mathbf{x}=\mathbf{0}$뿐이라 $\det=0$.</p><p>(b) $p_{\mathbf{A}}(\lambda)=(\lambda-6)(\lambda-1)$, $\lambda=6,1$.</p><p>(c) $E_6=\operatorname{span}[[4,1]^\top]$, $E_1=\operatorname{span}[[1,-1]^\top]$.</p><p>(d) 점곱 $3\neq 0$이라 비직교.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\operatorname{tr}(\mathbf{A})=7=6+1$, $\det(\mathbf{A})=6=6\cdot 1$, $\mathbf{A}[4,1]^\top=6[4,1]^\top$, $\mathbf{A}[1,-1]^\top=[1,-1]^\top$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>점곱 $0$이면 직교, 아니면 비직교로 판정해요. 비대칭 행렬에서는 서로 다른 고윳값의 고유벡터가 직교하지 않을 수 있어요. $\lambda$는 대각에서만 빼요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p10.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p10.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p10.html	2026-12-05 02:12:09.181663375 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p10.html	2026-12-05 02:12:09.250896137 +0000
@@ -90,7 +90,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>결합법칙 $(\mathbf{A}\mathbf{A}^\top)(\mathbf{A}\mathbf{x})=\mathbf{A}(\mathbf{A}^\top\mathbf{A}\mathbf{x})$와 고유벡터의 비영 조건($\mathbf{v}\neq\mathbf{0}$)을 써요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf{A}(\mathbf{A}^\top\mathbf{A}\mathbf{x})=\mathbf{A}(\lambda\mathbf{x})$를 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\mathbf{A}\mathbf{A}^\top(\mathbf{A}\mathbf{x})=\lambda(\mathbf{A}\mathbf{x})$. (b) $\mathbf{A}^\top\mathbf{A}(\mathbf{A}^\top\mathbf{u})=\lambda(\mathbf{A}^\top\mathbf{u})$. (c) $\lambda\neq 0$이어야 $\mathbf{A}\mathbf{x},\mathbf{A}^\top\mathbf{u}\neq\mathbf{0}$이 보장돼요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\mathbf{A}\mathbf{A}^\top(\mathbf{A}\mathbf{x})=\lambda(\mathbf{A}\mathbf{x})$.</p><p>(b) $\mathbf{A}^\top\mathbf{A}(\mathbf{A}^\top\mathbf{u})=\lambda(\mathbf{A}^\top\mathbf{u})$.</p><p>(c) $\lambda\neq 0$이어야 $\mathbf{A}\mathbf{x},\mathbf{A}^\top\mathbf{u}\neq\mathbf{0}$이 보장돼요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>차원 $(m\times m)(m\times 1)$, $(n\times n)(n\times 1)$ 일치. 반례 $\mathbf{A}=[1,0]$에서 고윳값 $0$은 $\mathbf{A}^\top\mathbf{A}$에만 있어요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>반드시 왼쪽에 곱하고 비영벡터 조건을 확인해요. 공유가 보장되는 범위는 0이 아닌 고윳값이에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p2.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p2.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p2.html	2026-12-05 02:12:09.181695386 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p2.html	2026-12-05 02:12:09.252398827 +0000
@@ -83,7 +83,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>근의 겹침 횟수는 특성다항식의 지수로, 고유공간 차원은 $(\mathbf{A}-\lambda\mathbf{I})\mathbf{x}=\mathbf{0}$의 자유변수 수로 구해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\det\begin{bmatrix}3-\lambda & 1\\0 & 3-\lambda\end{bmatrix}=(3-\lambda)^2=0$을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\lambda=3$, 두 번 겹침. (b) $E_3=\operatorname{span}[[1,0]^\top]$. (c) $\dim E_3=1$.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\lambda=3$, 두 번 겹침.</p><p>(b) $E_3=\operatorname{span}[[1,0]^\top]$.</p><p>(c) $\dim E_3=1$.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf{A}[1,0]^\top=3[1,0]^\top$, $\operatorname{rank}(\mathbf{A}-3\mathbf{I})=1\implies \dim E_3=2-1=1$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>근의 겹침 수(2)와 고유공간 차원(1)이 다를 수 있어요. 둘째 행 $0=0$은 자유변수 조건이에요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p3.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p3.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p3.html	2026-12-05 02:12:09.181709730 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p3.html	2026-12-05 02:12:09.255126276 +0000
@@ -123,7 +123,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>대칭행렬의 서로 다른 고윳값은 자동 직교하고, 같은 고유공간 안에서는 $c=\frac{\mathbf{x}_1^\top\mathbf{x}_2}{\mathbf{x}_1^\top\mathbf{x}_1}$로 Gram-Schmidt 직교화해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$x_1+x_2+x_3=0$에서 자유변수 $(x_2,x_3)=(1,0),(0,1)$로 $\mathbf{x}_1,\mathbf{x}_2$를 잡아요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\mathbf{x}_1=[-1,1,0]^\top$, $\mathbf{x}_2=[-1,0,1]^\top$, $\mathbf{x}_3=[1,1,1]^\top$. (b) $\mathbf{x}_3$만 직교, $\mathbf{x}_1^\top\mathbf{x}_2=1$. (c) $\mathbf{x}_1'=[-1,1,0]^\top$, $\mathbf{x}_2'=[-1/2,-1/2,1]^\top$. (d) 세 쌍 점곱 모두 0.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\mathbf{x}_1=[-1,1,0]^\top$, $\mathbf{x}_2=[-1,0,1]^\top$, $\mathbf{x}_3=[1,1,1]^\top$.</p><p>(b) $\mathbf{x}_3$만 직교, $\mathbf{x}_1^\top\mathbf{x}_2=1$.</p><p>(c) $\mathbf{x}_1'=[-1,1,0]^\top$, $\mathbf{x}_2'=[-1/2,-1/2,1]^\top$.</p><p>(d) 세 쌍 점곱 모두 0.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf{A}\mathbf{x}_2'=3\mathbf{x}_2'$, $\mathbf{x}_3^\top\mathbf{x}_2'=0-c\cdot 0=0$, $\|\mathbf{x}_2\|^2=\frac12+\frac32$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>분모 $\mathbf{x}_1^\top\mathbf{x}_1=\|\mathbf{x}_1\|^2=2$는 그림자 길이와 단위 방향에서 한 번씩 나눈 것이라 빠뜨리지 않고, 같은 고유공간 벡터만 선형결합해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p4.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p4.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p4.html	2026-12-05 02:12:09.181724342 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p4.html	2026-12-05 02:12:09.257163155 +0000
@@ -122,7 +122,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>실대칭행렬은 단위 고유벡터를 열로 모은 직교행렬 $\mathbf{P}$로 $\mathbf{A}=\mathbf{P}\mathbf{D}\mathbf{P}^\top$ 분해돼요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\det\begin{bmatrix}7/2-\lambda & -1/2\\-1/2 & 7/2-\lambda\end{bmatrix}=0$을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\lambda_1=4, \lambda_2=3$. (b) $\mathbf{p}_1=\frac{1}{\sqrt2}[1,-1]^\top$, $\mathbf{p}_2=\frac{1}{\sqrt2}[1,1]^\top$. (c) $\mathbf{P}^\top\mathbf{P}=\mathbf{I}\implies\mathbf{P}^{-1}=\mathbf{P}^\top$. (d) $\mathbf{A}=\mathbf{P}\operatorname{diag}(4,3)\mathbf{P}^\top$.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\lambda_1=4, \lambda_2=3$.</p><p>(b) $\mathbf{p}_1=\frac{1}{\sqrt2}[1,-1]^\top$, $\mathbf{p}_2=\frac{1}{\sqrt2}[1,1]^\top$.</p><p>(c) $\mathbf{P}^\top\mathbf{P}=\mathbf{I}\implies\mathbf{P}^{-1}=\mathbf{P}^\top$.</p><p>(d) $\mathbf{A}=\mathbf{P}\operatorname{diag}(4,3)\mathbf{P}^\top$.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf{P}\mathbf{D}\mathbf{P}^\top=\frac12\begin{bmatrix}7 & -1\\-1 & 7\end{bmatrix}=\mathbf{A}$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\mathbf{P}$의 열 순서와 $\mathbf{D}$의 고윳값 순서를 맞추고, 노름 $\sqrt2$ 정규화를 빠뜨리지 않아요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p5.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p5.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p5.html	2026-12-05 02:12:09.181738436 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p5.html	2026-12-05 02:12:09.258528041 +0000
@@ -62,7 +62,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>1행 여인수 전개 부호는 $+,-,+$예요. 정방행렬에서 $\det(\mathbf{A})=0$이면 열들은 일차독립이 아니에요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$1\det\begin{bmatrix}4&6\\2&4\end{bmatrix}-3\det\begin{bmatrix}2&6\\0&4\end{bmatrix}+5\det\begin{bmatrix}2&4\\0&2\end{bmatrix}$를 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\det(\mathbf{A})=0$. (b) $\det(\mathbf{A})=0$이므로 세 열은 일차독립이 아니에요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\det(\mathbf{A})=0$.</p><p>(b) $\det(\mathbf{A})=0$이므로 세 열은 일차독립이 아니에요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>행연산 시 3행이 $\mathbf{0}$이 되고, $\mathbf{a}_1-2\mathbf{a}_2+\mathbf{a}_3=\mathbf{0}$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>둘째 여인수 부호는 음수이고, 쌍별로 비례하지 않아도 셋은 종속일 수 있어요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p6.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p6.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p6.html	2026-12-05 02:12:09.181755175 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p6.html	2026-12-05 02:12:09.260228364 +0000
@@ -91,7 +91,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\det(\mathbf{M}-\lambda\mathbf{I})=0$과 $(\mathbf{M}-\lambda\mathbf{I})\mathbf{x}=\mathbf{0}$으로 고유공간을 구하고, 직교는 점곱 0으로 판정해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\det(\mathbf{A}-\lambda\mathbf{I})=(1-\lambda)^2=0$을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $E_1(\mathbf{A})=\operatorname{span}[[0,1]^\top]$. (b) $E_2(\mathbf{B})=\operatorname{span}[[1,2]^\top]$, $E_{-3}(\mathbf{B})=\operatorname{span}[[-2,1]^\top]$. (c) 점곱 0으로 직교.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $E_1(\mathbf{A})=\operatorname{span}[[0,1]^\top]$.</p><p>(b) $E_2(\mathbf{B})=\operatorname{span}[[1,2]^\top]$, $E_{-3}(\mathbf{B})=\operatorname{span}[[-2,1]^\top]$.</p><p>(c) 점곱 0으로 직교.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf{A}[0,1]^\top=[0,1]^\top$, $\mathbf{B}[1,2]^\top=2[1,2]^\top$, $\mathbf{B}[-2,1]^\top=-3[-2,1]^\top$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$x_1=0$이면 $x_2$가 자유변수예요. 실대칭행렬에서 서로 다른 고윳값의 고유벡터는 직교해요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p7.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p7.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p7.html	2026-12-05 02:12:09.182178031 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p7.html	2026-12-05 02:12:09.263325158 +0000
@@ -69,7 +69,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>대각화는 일차독립 고유벡터 $n$개 존재 여부, 가역성은 $\det(\mathbf{M})\neq 0$ 여부로 각각 판정해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf{M}_3,\mathbf{M}_4$의 고유공간 차원과 네 행렬의 $ad-bc$를 구해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 대각화 가능: $\mathbf{M}_1,\mathbf{M}_2$, 불가: $\mathbf{M}_3,\mathbf{M}_4$. (b) 가역: $\mathbf{M}_1,\mathbf{M}_3$, 비가역: $\mathbf{M}_2,\mathbf{M}_4$.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 대각화 가능: $\mathbf{M}_1,\mathbf{M}_2$, 불가: $\mathbf{M}_3,\mathbf{M}_4$.</p><p>(b) 가역: $\mathbf{M}_1,\mathbf{M}_3$, 비가역: $\mathbf{M}_2,\mathbf{M}_4$.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\operatorname{rank}(\mathbf{M}_3-\mathbf{I})=\operatorname{rank}(\mathbf{M}_4)=1\implies$ 고유공간 차원 1. 대각 곱으로 $\det=1,0,1,0$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>$\det=0$이어도 대각화될 수 있고($\mathbf{M}_2$), 가역이어도 대각화되지 않을 수 있어요($\mathbf{M}_3$).</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p8.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p8.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p8.html	2026-12-05 02:12:09.182204313 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p8.html	2026-12-05 02:12:09.264733918 +0000
@@ -105,7 +105,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>실수 대각화는 실수 고윳값의 고유공간 차원 합이 행렬 크기 $n$과 같을 때 가능해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf{A}_1-\lambda\mathbf{I}$는 3행으로 전개하고, $\mathbf{A}_2-\lambda\mathbf{I}$는 상삼각 대각 곱을 써요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $E_1=\operatorname{span}[[-3,1,0]^\top]$, $E_5=\operatorname{span}[[1,1,0]^\top]$. (b) 합 $2\lt 3$으로 불가. (c) $E_0$(3차원), $E_1$(1차원). (d) 합 $4=4$로 가능.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $E_1=\operatorname{span}[[-3,1,0]^\top]$, $E_5=\operatorname{span}[[1,1,0]^\top]$.</p><p>(b) 합 $2\lt 3$으로 불가.</p><p>(c) $E_0$(3차원), $E_1$(1차원).</p><p>(d) 합 $4=4$로 가능.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\operatorname{rank}(\mathbf{A}_1-\mathbf{I})=2\implies\dim E_1=1$. $\mathbf{A}_2$의 네 기저로 만든 $\mathbf{P}$는 $\det\mathbf{P}=-1\neq 0$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>근의 겹침 수 대신 자유변수 수로 차원을 구해요. $x_3,x_4$처럼 식에 없는 변수도 자유변수예요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p9.html tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p9.html
--- tmp/ml-problem-explain/redo-1102-20261205/backups/pre-final-answer/explanations/p9.html	2026-12-05 02:12:09.182217824 +0000
+++ tmp/ml-problem-explain/redo-1102-20261205/review-1102-PCA/explanations/p9.html	2026-12-05 02:12:09.267991808 +0000
@@ -93,7 +93,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>실수 대각화에는 실수 고윳값과 $\sum\dim E_\lambda=n$이 필요해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\det(\mathbf{A}_1-\lambda\mathbf{I})=\lambda^2-4\lambda+8=0$을 세워요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 판별식 $-16\lt 0$이라 실수 대각화 불가. (b) $E_1=\operatorname{span}[[3,-1,3]^\top]$, $E_2=\operatorname{span}[[2,1,0]^\top,[2,0,1]^\top]$. (c) 가능, $\mathbf{D}=\operatorname{diag}(1,2,2)$, 기저 $[3,-1,3]^\top,[2,1,0]^\top,[2,0,1]^\top$.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 판별식 $-16\lt 0$이라 실수 대각화 불가.</p><p>(b) $E_1=\operatorname{span}[[3,-1,3]^\top]$, $E_2=\operatorname{span}[[2,1,0]^\top,[2,0,1]^\top]$.</p><p>(c) 가능, $\mathbf{D}=\operatorname{diag}(1,2,2)$, 기저 $[3,-1,3]^\top,[2,1,0]^\top,[2,0,1]^\top$.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\mathbf{A}_2$ 곱으로 세 고유벡터 확인, $\operatorname{tr}(\mathbf{A}_2)=5=1+2+2$, $\det(\mathbf{P})=-1\neq 0$.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>고윳값 2가 중근이어도 $\dim E_2=2$이면 대각화돼요. $\mathbf{P}$의 열 순서와 $\mathbf{D}$의 대각 순서를 일치시켜요.</p></div>
 </div>
```

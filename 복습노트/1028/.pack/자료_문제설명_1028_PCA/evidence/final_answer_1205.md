# 1205 요약 패널 '최종 답' 정리

- 변경: 요약(.sum) 묶음 제목 '핵심 답' → '최종 답', 소문항 표지((a)→(b))마다 <p> 분리. 스킬 규칙 authoring.md·계약 검사 mpe_contract.answer_summary_errors 추가에 맞춤.
- 불변량: 변경 전후 조각에서 공백·<p> 태그를 제거하고 제목만 맞추면 바이트 동일(스크립트 assert). .sum 밖 본문·최종 답 구역·문제 패널·용어 변경 없음.
- 바뀐 조각 수: 5

```diff
diff -ru tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p1.html tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p1.html
--- tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p1.html	2026-12-05 02:12:09.173721757 +0000
+++ tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p1.html	2026-12-05 02:12:09.236671951 +0000
@@ -65,7 +65,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>표준기저에서는 성분이 곧 계수예요. 정규직교 기저 $\mathbf{B}$에 대한 code는 $\mathbf{z}=\mathbf{B}^\top\mathbf{x}$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$[4,-7]^\top=c_1\mathbf{e}_1+c_2\mathbf{e}_2$의 성분을 맞춰 계수를 읽어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\mathbf{x}=4\mathbf{e}_1-7\mathbf{e}_2$ (b) $\tilde{\mathbf{x}}=0\,\mathbf{e}_1+z\,\mathbf{e}_2$, $z=\mathbf{e}_2^\top\tilde{\mathbf{x}}$만 저장 (c) $U=\operatorname{span}[\mathbf{e}_2]$ (d) $\dim(U)=1$.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\mathbf{x}=4\mathbf{e}_1-7\mathbf{e}_2$</p><p>(b) $\tilde{\mathbf{x}}=0\,\mathbf{e}_1+z\,\mathbf{e}_2$, $z=\mathbf{e}_2^\top\tilde{\mathbf{x}}$만 저장</p><p>(c) $U=\operatorname{span}[\mathbf{e}_2]$</p><p>(d) $\dim(U)=1$.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$4\mathbf{e}_1-7\mathbf{e}_2=\mathbf{x}$, $\mathbf{e}_2 z=\tilde{\mathbf{x}}$이고 $\mathbf{e}_1\notin U$, $\mathbf{e}_2\in U$예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>주변 공간 차원($2$)과 부분공간 차원($1$)을 구별하고, $\mathbf{x}\notin U$이므로 $-7$을 code로 쓰지 않아요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p2.html tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p2.html
--- tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p2.html	2026-12-05 02:12:09.173764542 +0000
+++ tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p2.html	2026-12-05 02:12:09.239429591 +0000
@@ -50,7 +50,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>$\mathbf{B}^\top\mathbf{B}$의 $(i,j)$ 칸은 $\mathbf{b}_i^\top\mathbf{b}_j$이고, 정규직교 기저는 기저이면서 $\mathbf{B}^\top\mathbf{B}=\mathbf{I}$예요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>네 칸을 $\mathbf{b}_i^\top\mathbf{b}_j$로 적고 $\frac{1}{25}$을 묶어 정수로 계산해요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\mathbf{B}^\top\mathbf{B}=\mathbf{I}$ (b) 직교($0$), 길이 $1$, 일차독립($\dim\mathbb{R}^2=2$)이라 정규직교 기저예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\mathbf{B}^\top\mathbf{B}=\mathbf{I}$</p><p>(b) 직교($0$), 길이 $1$, 일차독립($\dim\mathbb{R}^2=2$)이라 정규직교 기저예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\frac{1}{25}\begin{bmatrix}3&amp;4\\4&amp;-3\end{bmatrix}^2=\mathbf{I}$이고 기저·직교·정규화 조건이 모두 맞아요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>직교 기저와 달리 길이 $1$($\frac{1}{5}$ 정규화)이 필요하며, 내적 시 계수는 $\frac{1}{25}$이 돼요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p3.html tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p3.html
--- tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p3.html	2026-12-05 02:12:09.173777263 +0000
+++ tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p3.html	2026-12-05 02:12:09.244020885 +0000
@@ -47,7 +47,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>좌표는 선형결합의 계수예요. 정규화 여부는 $\mathbf{b}_i^\top\mathbf{b}_i=1$로 판정해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\lambda_1[1,-1]^\top+\lambda_2[1,1]^\top=[5,1]^\top$의 성분을 맞춰요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) 좌표는 $[2,3]^\top$이에요. (b) 두 벡터 모두 길이가 $\sqrt{2}$예요.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) 좌표는 $[2,3]^\top$이에요.</p><p>(b) 두 벡터 모두 길이가 $\sqrt{2}$예요.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$2\mathbf{b}_1+3\mathbf{b}_2=[5,1]^\top$이에요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>직교해도 길이가 1이 아니면 $\mathbf{B}^\top\mathbf{x}$로 좌표를 바로 읽을 수 없어요. 좌표는 $\mathbf{b}_i^\top\mathbf{x}/\|\mathbf{b}_i\|^2$이고, $\|\mathbf{b}_i\|$ 하나는 그림자 길이, 다른 하나는 $\mathbf{b}_i$ 배수로 바꾸는 데 써요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p4.html tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p4.html
--- tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p4.html	2026-12-05 02:12:09.173788113 +0000
+++ tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p4.html	2026-12-05 02:12:09.245621025 +0000
@@ -52,7 +52,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>대칭행렬의 이차형식 $\mathbf{x}^\top\mathbf{A}\mathbf{x}$를 완전제곱으로 바꿔 모든 $\mathbf{x}\ne\mathbf{0}$에서 양수인지 판정해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$\mathbf{A}_1\mathbf{x}$를 구한 뒤 $\mathbf{x}^\top$를 곱해 펼치고 $(2x_1+x_2)^2$으로 묶어요.</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $(2x_1+x_2)^2+2x_2^2$, 양의 정부호 (b) $(2x_1+x_2)^2-x_2^2$, $\mathbf{x}=[1,-2]^\top$에서 $-4&lt;0$이라 양의 정부호 아님.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $(2x_1+x_2)^2+2x_2^2$, 양의 정부호</p><p>(b) $(2x_1+x_2)^2-x_2^2$, $\mathbf{x}=[1,-2]^\top$에서 $-4&lt;0$이라 양의 정부호 아님.</p></div>
   <div class="summary-group"><h4>검산</h4><p>두 식을 다시 펼치면 원식과 같고 $\mathbf{A}_2[1,-2]^\top=[0,2]^\top$에서 점곱이 $-4$예요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>교차항은 비대각 성분의 $2$배($4x_1x_2$)이며, 비음수 성분이나 표본점 양수로 양의 정부호를 판정하지 않아요.</p></div>
 </div>
diff -ru tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p5.html tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p5.html
--- tmp/ml-problem-explain/redo-1028-20261205/backups/pre-final-answer/explanations/p5.html	2026-12-05 02:12:09.173799503 +0000
+++ tmp/ml-problem-explain/redo-1028-20261205/review-1028-PCA/explanations/p5.html	2026-12-05 02:12:09.247603685 +0000
@@ -70,7 +70,7 @@
 <div class="sum" hidden>
   <div class="summary-group"><h4>떠올릴 개념·공식</h4><p>일차독립 기저 $\mathbf{B}$에서 정규방정식 $\mathbf{B}^\top\mathbf{B}\boldsymbol{\lambda}=\mathbf{B}^\top\mathbf{x}$로 사영 $\pi_U(\mathbf{x})=\mathbf{B}\boldsymbol{\lambda}$와 거리 $\|\mathbf{x}-\pi_U(\mathbf{x})\|$를 구해요.</p></div>
   <div class="summary-group"><h4>첫 줄</h4><p>$c_1\mathbf{u}_1+\dots+c_4\mathbf{u}_4=\mathbf{0}$의 비자명해 $c_3[1,2,1,-1]^\top$에서 $\mathbf{u}_4=\mathbf{u}_1+2\mathbf{u}_2+\mathbf{u}_3$을 찾아 빼요(피벗 1·2·3열의 원래 벡터가 기저).</p></div>
-  <div class="summary-group"><h4>핵심 답</h4><p>(a) $\boldsymbol{\lambda}=[-3,4,1]^\top$, $\pi_U(\mathbf{x})=[1,-5,-1,-2,3]^\top$ (b) $d(\mathbf{x},U)=2\sqrt{15}$ (c) 잔차 $\mathbf{r}=[-2,-4,0,6,-2]^\top$는 $\mathbf{u}_1\text{–}\mathbf{u}_4$와 모두 직교.</p></div>
+  <div class="summary-group"><h4>최종 답</h4><p>(a) $\boldsymbol{\lambda}=[-3,4,1]^\top$, $\pi_U(\mathbf{x})=[1,-5,-1,-2,3]^\top$</p><p>(b) $d(\mathbf{x},U)=2\sqrt{15}$</p><p>(c) 잔차 $\mathbf{r}=[-2,-4,0,6,-2]^\top$는 $\mathbf{u}_1\text{–}\mathbf{u}_4$와 모두 직교.</p></div>
   <div class="summary-group"><h4>검산</h4><p>$\boldsymbol{\lambda}$가 정규방정식을 만족하고, $100=40+60$ 피타고라스 관계와 $\mathbf{r}^\top\mathbf{u}_4=0$이 성립해요.</p></div>
   <div class="summary-group"><h4>조건·구분</h4><p>종속 열 포함 시 $\mathbf{B}^\top\mathbf{B}$가 특이행렬이고, 무작위 3열이나 사다리꼴 열이 아니라 피벗 열의 원래 벡터를 고르며, 비정규직교 기저라 $\boldsymbol{\lambda}\ne\mathbf{B}^\top\mathbf{x}$이며 계수와 사영벡터·거리 제곱을 구별해요.</p></div>
 </div>
```

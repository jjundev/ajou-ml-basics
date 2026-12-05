# 1116 EM_Algorithm 원천 대조 (source_visual, redo 2026-12-05)

- 문제 PDF `복습노트/1116/복습문제_1116_EM_Algorithm-문제.pdf`(8쪽)를 새로 렌더링(`redo1205_source-pages/page-1.png`~`page-8.png`, 80dpi)해 각 쪽을 직접 보고 `source.json` 문항과 대조함.
- MML(`교과서/Mathematics_for_Machine_Learning.pdf`) 텍스트 대조: PDF 359쪽 Example 11.2 책임도 행렬(1.0/0.057/0.943/0.001/0.999/0.066/0.934)과 $N_k=(2.058,2.008,2.934)$, “soft assignment” 표현; PDF 361쪽 Example 11.3 $\mu:-4\to-2.7, 0\to-0.4, 8\to3.7$. Example 11.4의 $\sigma_1^2\to0.14$는 반올림 전 책임도 기준(해설 P4가 이미 명시).
- 결과: 8문항 조건·표·식·소문항 전부 일치(pass). 그림 없음, 표 4개(P2·P3·P4·P7, 7행×4열) 셀 값 일치.

| 문항 | PDF 쪽 | 대조 결과 |
|---|---|---|
| P1 | 1 | $N=7$, $\pi_k=\frac13$, $N_k=(2.058,2.008,2.934)$, $\pi_k^{\text{new}}=N_k/N$, (a)(b) 일치 |
| P2 | 2 | $x=-4,-2,-1,0,2,4,6$, 분수 책임도 표, 평균 갱신식, (a)(b) 일치 |
| P3 | 3 | $x=-3,-2.5,-1,0,2,4,5$, $\mu=(-4,0,8)$, 반올림 표, (a) 둘째 자리 (b) 이동 거리 일치 |
| P4 | 4 | $N_k$, $\mu^{\text{new}}=(-2.7,-0.4,3.7)$, $\sigma^2=(1,0.2,3)$, 분산 갱신식, (a)(b) 일치 |
| P5 | 5 | 수렴 GMM 세 항(0.29/−2.75/0.06, 0.28/−0.50/0.25, 0.43/3.64/1.63), 둘째 값=분산 안내, 초기값, (a)(b) 일치 |
| P6 | 6 | $\boldsymbol\theta\in\mathbb R^D$, $\mathbf y\in\mathbb R^N$, $\boldsymbol\Phi\in\mathbb R^{N\times D}$, $L=\|\mathbf e\|^2$, 행벡터·$(i,j)=\partial e_i/\partial\theta_j$ 관례, (a)(b) 일치 |
| P7 | 7 | P2 표, $N=(\frac52,2,\frac52)$, $\mu^{\text{new}}=(-\frac{13}5,\frac14,\frac{22}5)$, $\sigma^2=(2,\frac12,3)$, (a) 기약분수 (b) 일치 |
| P8 | 8 | $f=\sin(\log(\mathbf t^\top\mathbf t))$, $g=\operatorname{tr}(\mathbf{AXB})$, 크기 $D,E,F$, $\mathbf t\neq\mathbf0$, 행벡터·행렬 미분 관례, (a)(b)(c) 일치 |

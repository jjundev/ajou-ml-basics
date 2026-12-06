"""1118 자작 예상문제 정답 검산 (fractions + math). 중간고사 난이도 개정판."""
from fractions import Fraction as F
import math

# P1: 밀도 표 -> 책임도 -> N_k -> 새 혼합비
pi = [F(1, 4), F(3, 4)]
phi = [[F(6, 10), F(2, 10)], [F(9, 10), F(1, 10)], [F(1, 10), F(3, 10)], [F(2, 10), F(6, 10)]]
r = [[pi[k] * row[k] / sum(pi[j] * row[j] for j in range(2)) for k in range(2)] for row in phi]
assert r == [[F(1, 2), F(1, 2)], [F(3, 4), F(1, 4)], [F(1, 10), F(9, 10)], [F(1, 10), F(9, 10)]]
assert all(sum(row) == 1 for row in r)
Nk = [sum(row[k] for row in r) for k in range(2)]
assert Nk == [F(29, 20), F(51, 20)] and sum(Nk) == 4
new = [n / 4 for n in Nk]
assert new == [F(29, 80), F(51, 80)] and sum(new) == 1 and new[0] > pi[0] and new[1] < pi[1]
print("P1", r, Nk, new)

# P2: N=10, K=2. 정상점 식에 pi_k를 곱하면 N_k + lambda*pi_k = 0, 두 식의 합에서 lambda = -10.
# (1) 임의의 양수 밀도와 혼합비에서 항등식 sum_n pi_k*phi_nk/f_n = N_k, N_1+N_2 = N 을 정확히 확인.
import random
random.seed(1118)
for _ in range(200):
    p1 = F(random.randint(1, 99), 100)
    pp = [p1, 1 - p1]
    ph = [[F(random.randint(1, 50), 10), F(random.randint(1, 50), 10)] for _ in range(10)]
    f = [pp[0] * row[0] + pp[1] * row[1] for row in ph]
    rr = [[pp[k] * ph[n][k] / f[n] for k in range(2)] for n in range(10)]
    NN = [sum(rr[n][k] for n in range(10)) for k in range(2)]
    for k in range(2):
        assert pp[k] * sum(ph[n][k] / f[n] for n in range(10)) == NN[k]
    assert sum(NN) == 10
# (2) lambda: (N_1+N_2) + lambda*(pi_1+pi_2) = 0 -> 10 + lambda = 0
lam = -F(10) / 1
assert 10 + lam * 1 == 0 and lam == -10
# (3) N_1=4 -> N_2=6, pi_k = -N_k/lambda
N1 = F(4); N2 = 10 - N1
assert N2 == 6
pnew = [-N1 / lam, -N2 / lam]
assert pnew == [F(2, 5), F(3, 5)] and sum(pnew) == 1
# (4) 정상점(EM 고정점)에서 실제로 sum_n phi_nk/f_n = 10 = -lambda 인지 수치 확인
p = [0.3, 0.7]
phf = [[float(v) for v in row] for row in ph]
for _ in range(20000):
    q = [[p[k] * row[k] / (p[0] * row[0] + p[1] * row[1]) for k in range(2)] for row in phf]
    p = [sum(row[k] for row in q) / 10 for k in range(2)]
g = [sum(row[k] / (p[0] * row[0] + p[1] * row[1]) for row in phf) for k in range(2)]
assert all(abs(v - 10) < 1e-6 for v in g), g
# (5) 한 번으로 끝나지 않음: P1 표에서 갱신 후 책임도를 다시 계산하면 N_k가 달라진다.
r2 = [[new[k] * row[k] / sum(new[j] * row[j] for j in range(2)) for k in range(2)] for row in phi]
Nk2 = [sum(row[k] for row in r2) for k in range(2)]
assert Nk2 != Nk
print("P2", lam, N2, pnew, "refit N_k", Nk2)

# P3: 밀도비 e^{-2x}, rho=(2, 1/2)
def npdf(x, m):
    return math.exp(-(x - m) ** 2 / 2) / math.sqrt(2 * math.pi)
for x in (-1.3, 0.0, 0.7, -math.log(2) / 2, math.log(2) / 2):
    assert abs(npdf(x, -1) / npdf(x, 1) - math.exp(-2 * x)) < 1e-12
assert abs(math.exp(-2 * (-math.log(2) / 2)) - 2) < 1e-12 and abs(math.exp(-2 * (math.log(2) / 2)) - 0.5) < 1e-12
pi3 = [F(1, 3), F(2, 3)]
rho = [F(2), F(1, 2)]
r1 = [pi3[0] * q / (pi3[0] * q + pi3[1]) for q in rho]
assert r1 == [F(1, 2), F(1, 5)]
r2c = [1 - v for v in r1]
assert r2c == [F(1, 2), F(4, 5)]
N1 = sum(r1); N2 = sum(r2c)
assert (N1, N2) == (F(7, 10), F(13, 10)) and N1 + N2 == 2 and (N1 / 2, N2 / 2) == (F(7, 20), F(13, 20))
assert pi3[0] * 2 == pi3[1] * 1  # pi_k*phi_k(x_1)이 같다
print("P3", rho, r1, N1, N2, N1 / 2, N2 / 2)

# P4
pi4 = [F(1, 2), F(1, 3), F(1, 6)]
def pz(z):
    out = F(1)
    for a, b in zip(pi4, z):
        out *= a ** b
    return out
zs = [(1, 0, 0), (0, 1, 0), (0, 0, 1)]
assert [pz(z) for z in zs] == pi4 and pz((0, 1, 0)) == F(1, 3) and sum(pz(z) for z in zs) == 1
dens = [F(1, 10), F(3, 10), F(9, 10)]
joint = [a * b for a, b in zip(pi4, dens)]
px = sum(joint)
post = [j / px for j in joint]
assert joint == [F(1, 20), F(1, 10), F(3, 20)] and px == F(3, 10) and post == [F(1, 6), F(1, 3), F(1, 2)]
assert sum(post) == 1 and pi4.index(max(pi4)) == 0 and post.index(max(post)) == 2
print("P4", joint, px, post)

# P5
pi5 = [F(1, 4), F(3, 4)]
phi5 = [[F(1), F(1, 3)], [F(1, 2), F(1, 2)], [F(1, 4), F(1, 4)]]
marg = [sum(pi5[k] * row[k] for k in range(2)) for row in phi5]
assert marg == [F(1, 2), F(1, 2), F(1, 4)]
obs = marg[0] * marg[1] * marg[2]
assert obs == F(1, 16) and abs(math.log(obs) + 4 * math.log(2)) < 1e-12
z = [0, 1, 1]
sel = [pi5[k] * phi5[n][k] for n, k in enumerate(z)]
assert sel == [F(1, 4), F(3, 8), F(3, 16)]
comp = sel[0] * sel[1] * sel[2]
assert comp == F(9, 512) and comp < obs and obs == F(32, 512)
assert all(s <= m for s, m in zip(sel, marg))
print("P5", marg, obs, sel, comp)

# P6
zlab = [1, 1, 1, 2, 2]
M = [zlab.count(1), zlab.count(2)]
assert M == [3, 2]
pim = [F(m, 5) for m in M]
assert pim == [F(3, 5), F(2, 5)] and sum(pim) == 1
rh = [(1, 0) if zz == 1 else (0, 1) for zz in zlab]
assert rh == [(1, 0), (1, 0), (1, 0), (0, 1), (0, 1)]
Nh = [sum(row[k] for row in rh) for k in range(2)]
assert Nh == M and [F(n, 5) for n in Nh] == pim
# 주어진 공식 확인: M1 log p + M2 log(1-p)의 최대가 p=3/5
best = max((3 * math.log(q / 1000) + 2 * math.log(1 - q / 1000), q) for q in range(1, 1000))
assert best[1] == 600
print("P6", M, pim, rh, Nh)

# P7
L = [-31.20, -24.85, -24.31, -24.305, -24.304]
d = [round(abs(L[t] - L[t - 1]), 3) for t in range(1, 5)]
assert d == [6.35, 0.54, 0.005, 0.001]
stop = next(t for t in range(1, 5) if abs(L[t] - L[t - 1]) < 0.01)
assert stop == 3 and -22.10 > L[3]
print("P7", d, stop)
print("ALL OK")

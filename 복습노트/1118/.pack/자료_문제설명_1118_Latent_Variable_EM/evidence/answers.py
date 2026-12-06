"""1118 자작 예상문제 정답 검산 (fractions + sympy)."""
from fractions import Fraction as F
from itertools import product
import math

# P1
pi = [F(1, 4), F(3, 4)]
phi = [[F(6, 10), F(2, 10)], [F(9, 10), F(1, 10)], [F(1, 10), F(3, 10)], [F(2, 10), F(6, 10)]]
r = [[pi[k] * row[k] / sum(pi[j] * row[j] for j in range(2)) for k in range(2)] for row in phi]
assert r == [[F(1, 2), F(1, 2)], [F(3, 4), F(1, 4)], [F(1, 10), F(9, 10)], [F(1, 10), F(9, 10)]]
assert all(sum(row) == 1 for row in r)
Nk = [sum(row[k] for row in r) for k in range(2)]
assert Nk == [F(29, 20), F(51, 20)] and sum(Nk) == 4
new = [n / 4 for n in Nk]
assert new == [F(29, 80), F(51, 80)] and sum(new) == 1 and new[0] > pi[0]
print("P1", r, Nk, new)

# P2: 수치로 정상점 조건 확인 (증명 자체는 기호 유도). 고정점 pi에서 N_k/N = pi_k 이면 편미분+lambda=0
# P1 표에서 EM을 충분히 반복해 고정점을 찾고 sum_n phi_nk/f_n = N 을 확인한다.
p = [0.25, 0.75]
ph = [[float(v) for v in row] for row in phi]
for _ in range(5000):
    rr = [[p[k] * row[k] / sum(p[j] * row[j] for j in range(2)) for k in range(2)] for row in ph]
    p = [sum(row[k] for row in rr) / 4 for k in range(2)]
g = [sum(row[k] / sum(p[j] * row[j] for j in range(2)) for row in ph) for k in range(2)]
assert all(abs(v - 4) < 1e-6 for v in g), g  # sum_n phi_nk/f_n = N = -lambda
print("P2 fixed point", p, g)

# P3
def npdf(x, m):
    return math.exp(-(x - m) ** 2 / 2) / math.sqrt(2 * math.pi)
for x in (-1.3, 0.0, 0.7):
    assert abs(npdf(x, -1) / npdf(x, 1) - math.exp(-2 * x)) < 1e-12
pi3 = [F(1, 3), F(2, 3)]
rho = [F(2), F(1, 2)]  # e^{-2x} at x=-ln2/2, +ln2/2
assert abs(math.exp(-2 * (-math.log(2) / 2)) - 2) < 1e-12 and abs(math.exp(-2 * (math.log(2) / 2)) - 0.5) < 1e-12
r1 = [pi3[0] * q / (pi3[0] * q + pi3[1]) for q in rho]
assert r1 == [F(1, 2), F(1, 5)]
N1 = sum(r1); N2 = 2 - N1
assert (N1, N2) == (F(7, 10), F(13, 10)) and (N1 / 2, N2 / 2) == (F(7, 20), F(13, 20))
print("P3", r1, N1, N2, N1 / 2, N2 / 2)

# P4
pi4 = [F(1, 2), F(1, 3), F(1, 6)]
def pz(z):
    out = F(1)
    for a, b in zip(pi4, z):
        out *= a ** b
    return out
zs = [(1, 0, 0), (0, 1, 0), (0, 0, 1)]
assert [pz(z) for z in zs] == pi4 and sum(pz(z) for z in zs) == 1
dens = [F(1, 10), F(3, 10), F(9, 10)]
joint = [a * b for a, b in zip(pi4, dens)]
px = sum(joint)
post = [j / px for j in joint]
assert joint == [F(1, 20), F(1, 10), F(3, 20)] and px == F(3, 10) and post == [F(1, 6), F(1, 3), F(1, 2)]
print("P4", joint, px, post)

# P5
pi5 = [F(1, 4), F(3, 4)]
phi5 = [[F(1), F(1, 3)], [F(1, 2), F(1, 2)], [F(1, 4), F(1, 4)]]
marg = [sum(pi5[k] * row[k] for k in range(2)) for row in phi5]
assert marg == [F(1, 2), F(1, 2), F(1, 4)]
obs = marg[0] * marg[1] * marg[2]
assert obs == F(1, 16)
z = [0, 1, 1]
comp = F(1)
for n, k in enumerate(z):
    comp *= pi5[k] * phi5[n][k]
assert comp == F(9, 512)
ppart = pi5[0] * pi5[1] * pi5[1]; fpart = phi5[0][0] * phi5[1][1] * phi5[2][1]
assert (ppart, fpart) == (F(9, 64), F(1, 8)) and ppart * fpart == comp and comp < obs
total = F(0)
for zz in product(range(2), repeat=3):
    t = F(1)
    for n, k in enumerate(zz):
        t *= pi5[k] * phi5[n][k]
    total += t
assert total == obs and comp / obs == F(9, 32)
print("P5", marg, obs, comp, ppart, fpart, comp / obs)

# P6
zlab = [1, 1, 1, 2, 2]; xs = [-2, 0, 1, 3, 5]
M = [zlab.count(1), zlab.count(2)]
assert M == [3, 2]
pim = [F(m, 5) for m in M]
assert pim == [F(3, 5), F(2, 5)]
# 수치 확인: M1 log p + M2 log(1-p) 최대가 p=3/5
best = max((3 * math.log(q / 1000) + 2 * math.log(1 - q / 1000), q) for q in range(1, 1000))
assert best[1] == 600
print("P6", M, pim)

# P7
L = [-31.20, -24.85, -24.31, -24.305, -24.304]
d = [round(abs(L[t] - L[t - 1]), 3) for t in range(1, 5)]
assert d == [6.35, 0.54, 0.005, 0.001]
stop = next(t for t in range(1, 5) if abs(L[t] - L[t - 1]) < 0.01)
assert stop == 3 and -22.10 > L[3]
print("P7", d, stop)
print("ALL OK")

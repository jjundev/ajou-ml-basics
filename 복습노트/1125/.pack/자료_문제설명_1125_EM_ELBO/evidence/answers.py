"""1125 forecast problems: independent recomputation of every numeric answer."""
from fractions import Fraction as F
from math import log, isclose, exp

L2, L3 = log(2), log(3)
ok = []


def check(name, cond):
    ok.append(bool(cond))
    print(('OK  ' if cond else 'FAIL') + ' ' + name)


# P1
phi = [F(3, 4), F(1, 4)]
pi_t = [F(1, 2), F(1, 2)]
joint = [a * b for a, b in zip(pi_t, phi)]
r = [j / sum(joint) for j in joint]
check('P1 r', r == [F(3, 4), F(1, 4)])
Q1 = lambda p: sum(float(w) * log(float(pk * f)) for w, pk, f in zip(r, p, phi))
const = 0.75 * L3 - 2 * L2
check('P1 Q form', isclose(Q1([F(2, 5), F(3, 5)]), 0.75 * log(0.4) + 0.25 * log(0.6) + const))
grid = max((Q1([F(i, 1000), 1 - F(i, 1000)]), i) for i in range(1, 1000))
check('P1 argmax 3/4', grid[1] == 750)
inc = Q1([F(3, 4), F(1, 4)]) - Q1(pi_t)
check('P1 increase', isclose(inc, 0.75 * L3 - L2) and inc > 0 and isclose(inc, 0.25 * log(27 / 16)))
check('P1 Q old/new', isclose(Q1(pi_t), 0.75 * L3 - 3 * L2) and isclose(Q1([F(3, 4), F(1, 4)]), 1.5 * L3 - 4 * L2))

# P2
x = [F(0), F(1), F(4)]
r1 = [F(1), F(1, 2), F(0)]
r2 = [1 - a for a in r1]
N1, N2 = sum(r1), sum(r2)
mu1 = sum(a * b for a, b in zip(r1, x)) / N1
mu2 = sum(a * b for a, b in zip(r2, x)) / N2
check('P2 N', (N1, N2) == (F(3, 2), F(3, 2)))
check('P2 mu', (mu1, mu2) == (F(1, 3), F(3)))
check('P2 stationarity', sum(a * (b - mu1) for a, b in zip(r1, x)) == 0 and sum(a * (b - mu2) for a, b in zip(r2, x)) == 0)

# P3
jt = [F(1, 4), F(1, 8), F(1, 8)]
px = sum(jt)
post = [j / px for j in jt]
check('P3 px, post', px == F(1, 2) and post == [F(1, 2), F(1, 4), F(1, 4)])


def elbo(q):
    return sum(float(a) * log(float(j / a)) for a, j in zip(q, jt) if a > 0)


def kl(q):
    return sum(float(a) * log(float(a / p)) for a, p in zip(q, post) if a > 0)


qA, qB = [F(1), F(0), F(0)], post
check('P3 qA', isclose(elbo(qA), -2 * L2) and isclose(kl(qA), L2) and isclose(elbo(qA) + kl(qA), log(float(px))))
check('P3 qB', isclose(elbo(qB), -L2) and abs(kl(qB)) < 1e-15)

# P5
ph = [F(1), F(1, 2)]
p0 = [F(1, 3), F(2, 3)]
j0 = [a * b for a, b in zip(p0, ph)]
q = [j / sum(j0) for j in j0]
check('P5 q', q == [F(1, 2), F(1, 2)] and sum(j0) == F(2, 3))
E = lambda p: sum(float(a) * log(float(pk * f / a)) for a, pk, f in zip(q, p, ph))
lp = lambda p: log(float(sum(pk * f for pk, f in zip(p, ph))))
check('P5 tight', isclose(E(p0), lp(p0)) and isclose(lp(p0), L2 - L3))
p1 = q
check('P5 new', isclose(E(p1), -0.5 * L2) and isclose(lp(p1), L3 - 2 * L2) and sum(a * b for a, b in zip(p1, ph)) == F(3, 4))
check('P5 chain', lp(p0) < E(p1) < lp(p1))
check('P5 gaps 8<9', F(2, 3) ** 2 < F(1, 2) and F(1, 2) < F(3, 4) ** 2)
grid = max((sum(float(a) * log(float(pk)) for a, pk in zip(q, [F(i, 1000), 1 - F(i, 1000)])), i) for i in range(1, 1000))
check('P5 M-step argmax', grid[1] == 500)

# P6
xx = 1 - 0.5 * L3


def r1f(x_, s2):
    a = exp(-(x_ - 0) ** 2 / (2 * s2))
    b = exp(-(x_ - 2) ** 2 / (2 * s2))
    return a / (a + b)


check('P6 formula', all(isclose(r1f(t, s), 1 / (1 + exp((2 * t - 2) / s))) for t in (-1, 0.3, 1.7) for s in (1, 0.5, 0.2)))
check('P6 values', isclose(r1f(xx, 1), 0.75) and isclose(r1f(xx, 0.5), 0.9))
check('P6 limit', r1f(xx, 0.01) > 1 - 1e-12 and isclose(r1f(1.0, 0.01), 0.5))

# P7
xs = [F(0), F(1), F(5), F(8)]
mu = [F(2), F(6)]
assign = [0 if abs(v - mu[0]) < abs(v - mu[1]) else 1 for v in xs]
check('P7 assign', assign == [0, 0, 1, 1] and all(abs(v - mu[0]) != abs(v - mu[1]) for v in xs))
hard = [sum(v for v, a in zip(xs, assign) if a == k) / assign.count(k) for k in (0, 1)]
check('P7 hard', hard == [F(1, 2), F(13, 2)])
s1 = [F(1), F(9, 10), F(1, 10), F(0)]
s2 = [1 - a for a in s1]
soft = [sum(a * v for a, v in zip(s, xs)) / sum(s) for s in (s1, s2)]
check('P7 soft', soft == [F(7, 10), F(63, 10)] and sum(s1) == 2 and sum(s2) == 2)

print('ALL OK' if all(ok) else 'SOME FAIL')

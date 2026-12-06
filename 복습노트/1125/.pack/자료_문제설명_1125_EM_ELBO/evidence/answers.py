"""1125 forecast problems (midterm-level revision): independent recomputation of every numeric answer."""
from fractions import Fraction as F
from math import log, isclose, exp, sqrt

L2, L3 = log(2), log(3)
ok = []


def check(name, cond):
    ok.append(bool(cond))
    print(('OK  ' if cond else 'FAIL') + ' ' + name)


# P1: responsibilities, A and B, new mixing weights
phi = [F(3, 4), F(1, 4)]
pi_t = [F(1, 2), F(1, 2)]
joint = [a * b for a, b in zip(pi_t, phi)]
r = [j / sum(joint) for j in joint]
check('P1 joint 3/8, 1/8, sum 1/2', joint == [F(3, 8), F(1, 8)] and sum(joint) == F(1, 2))
check('P1 r = (3/4, 1/4)', r == [F(3, 4), F(1, 4)])
Q1 = lambda p: sum(float(w) * log(float(pk * f)) for w, pk, f in zip(r, p, phi))
C = 0.75 * log(0.75) + 0.25 * log(0.25)
check('P1 A=3/4, B=1/4 (Q form at two points)', all(
    isclose(Q1([F(i, 10), 1 - F(i, 10)]), 0.75 * log(i / 10) + 0.25 * log(1 - i / 10) + C) for i in (2, 4, 7)))
grid = max((Q1([F(i, 1000), 1 - F(i, 1000)]), i) for i in range(1, 1000))
check('P1 argmax pi = (3/4, 1/4)', grid[1] == 750)
check('P1 given fact a log p1 + b log p2 max at p1=a', all(
    max((float(a) * log(i / 1000) + float(1 - a) * log(1 - i / 1000), i) for i in range(1, 1000))[1] == a * 1000
    for a in (F(1, 4), F(1, 2), F(3, 4), F(9, 10))))

# P2: N_k, J(mu1), dJ/dmu1, mu1, mu2
x = [F(0), F(1), F(4)]
r1 = [F(1), F(1, 2), F(0)]
r2 = [1 - a for a in r1]
N1, N2 = sum(r1), sum(r2)
check('P2 N = (3/2, 3/2)', (N1, N2) == (F(3, 2), F(3, 2)))
J = lambda m: -F(1, 2) * sum(a * (b - m) ** 2 for a, b in zip(r1, x))
Jform = lambda m: -F(1, 2) * (m ** 2 + F(1, 2) * (1 - m) ** 2)
check('P2 J form', all(J(F(t, 7)) == Jform(F(t, 7)) for t in range(-5, 9)))
dJ = lambda m: sum(a * (b - m) for a, b in zip(r1, x))
check('P2 dJ = 1/2 - 3/2 mu1', all(dJ(F(t, 7)) == F(1, 2) - F(3, 2) * F(t, 7) for t in range(-5, 9)))
h = F(1, 10 ** 6)
check('P2 dJ matches finite difference', all(
    abs((J(F(t, 7) + h) - J(F(t, 7) - h)) / (2 * h) - dJ(F(t, 7))) < F(1, 10 ** 9) for t in range(-5, 9)))
mu1 = F(1, 2) / F(3, 2)
mu2 = sum(a * b for a, b in zip(r2, x)) / N2
check('P2 mu1 = 1/3 (root, maximum)', dJ(mu1) == 0 and mu1 == F(1, 3) and J(mu1) > J(mu1 + F(1, 5)) and J(mu1) > J(mu1 - F(1, 5)))
check('P2 mu2 = 3', mu2 == 3)
check('P2 update formula gives same mu1', sum(a * b for a, b in zip(r1, x)) / N1 == mu1)


def elbo(q, jt):
    return sum(float(a) * log(float(j / a)) for a, j in zip(q, jt) if a > 0)


def kl(q, post):
    return sum(float(a) * log(float(a / p)) for a, p in zip(q, post) if a > 0)


# P3: p(x), posterior, ELBO and KL of q_A
jt = [F(1, 4), F(1, 8), F(1, 8)]
px = sum(jt)
post = [j / px for j in jt]
check('P3 p(x) = 1/2, posterior (1/2, 1/4, 1/4)', px == F(1, 2) and post == [F(1, 2), F(1, 4), F(1, 4)])
check('P3 log p = -log 2', isclose(log(float(px)), -L2))
qA = [F(1), F(0), F(0)]
check('P3 ELBO(qA) = -2 log 2', isclose(elbo(qA, jt), -2 * L2))
check('P3 KL(qA) = log 2', isclose(kl(qA, post), L2))
check('P3 sum = log p', isclose(elbo(qA, jt) + kl(qA, post), log(float(px))))

# P4: identity gives KL; E-step picks the posterior
j4 = [F(1, 8), F(1, 16), F(1, 16)]
p4 = sum(j4)
post4 = [j / p4 for j in j4]
check('P4 p(x) = 1/4, log p = -2 log 2', p4 == F(1, 4) and isclose(log(float(p4)), -2 * L2))
q4A = [F(1, 2), F(1, 4), F(1, 4)]
q4B = [F(0), F(1, 2), F(1, 2)]
check('P4 ratios 1/4 and 1/8', all(j / a == F(1, 4) for j, a in zip(j4, q4A)) and all(j / a == F(1, 8) for j, a in zip(j4[1:], q4B[1:])))
check('P4 ELBO(qA) = -2 log 2, KL = 0', isclose(elbo(q4A, j4), -2 * L2) and abs(log(float(p4)) - elbo(q4A, j4)) < 1e-12)
check('P4 ELBO(qB) = -3 log 2, KL = log 2', isclose(elbo(q4B, j4), -3 * L2) and isclose(log(float(p4)) - elbo(q4B, j4), L2))
check('P4 identity KL equals definition KL', abs(kl(q4A, post4)) < 1e-12 and isclose(kl(q4B, post4), L2))
check('P4 qA is the posterior', post4 == q4A)

# P5: one EM round
ph = [F(1), F(1, 2)]
p0 = [F(1, 3), F(2, 3)]
j0 = [a * b for a, b in zip(p0, ph)]
q = [j / sum(j0) for j in j0]
check('P5 q = (1/2, 1/2), p = 2/3', q == [F(1, 2), F(1, 2)] and sum(j0) == F(2, 3))
E = lambda p: sum(float(a) * log(float(pk * f / a)) for a, pk, f in zip(q, p, ph))
lp = lambda p: log(float(sum(pk * f for pk, f in zip(p, ph))))
check('P5 ELBO(q, pi_t) = log p = log(2/3)', isclose(E(p0), lp(p0)) and isclose(lp(p0), log(2 / 3)))
p1 = q
check('P5 ELBO(q, pi_new) = (1/2) log(1/2) = log(1/sqrt2)', isclose(E(p1), 0.5 * log(0.5)) and isclose(E(p1), log(1 / sqrt(2))))
check('P5 log p new = log(3/4)', sum(a * b for a, b in zip(p1, ph)) == F(3, 4) and isclose(lp(p1), log(0.75)))
check('P5 1/sqrt2 ~ 0.71 and order 2/3 < 1/sqrt2 < 3/4', round(1 / sqrt(2), 2) == 0.71 and 2 / 3 < 1 / sqrt(2) < 3 / 4)
check('P5 chain', lp(p0) < E(p1) < lp(p1))
grid = max((sum(float(a) * log(float(pk)) for a, pk in zip(q, [F(i, 1000), 1 - F(i, 1000)])), i) for i in range(1, 1000))
check('P5 M-step argmax = q', grid[1] == 500)

# P6: responsibilities harden as the variance shrinks
xx = 1 - 0.5 * L3


def r1f(x_, s2):
    a = exp(-(x_ - 0) ** 2 / (2 * s2))
    b = exp(-(x_ - 2) ** 2 / (2 * s2))
    return a / (a + b)


check('P6 given formula equals the GMM posterior', all(
    isclose(r1f(t, s), 1 / (1 + exp((2 * t - 2) / s))) for t in (-1, 0.3, 1.7) for s in (1, 0.5, 0.2)))
check('P6 2x-2 = -ln 3', isclose(2 * xx - 2, -L3))
check('P6 r1 = 3/4 and 9/10', isclose(r1f(xx, 1), 0.75) and isclose(r1f(xx, 0.5), 0.9))
check('P6 limit 1, nearer mean is mu1', r1f(xx, 0.01) > 1 - 1e-12 and abs(xx - 0) < abs(xx - 2))

# P7: hard vs soft mean update
xs = [F(0), F(1), F(5), F(8)]
mu = [F(2), F(6)]
assign = [0 if abs(v - mu[0]) < abs(v - mu[1]) else 1 for v in xs]
check('P7 assign, no ties', assign == [0, 0, 1, 1] and all(abs(v - mu[0]) != abs(v - mu[1]) for v in xs))
hard = [sum(v for v, a in zip(xs, assign) if a == k) / assign.count(k) for k in (0, 1)]
check('P7 hard = (1/2, 13/2)', hard == [F(1, 2), F(13, 2)])
s1 = [F(1), F(9, 10), F(1, 10), F(0)]
s2 = [1 - a for a in s1]
soft = [sum(a * v for a, v in zip(s, xs)) / sum(s) for s in (s1, s2)]
check('P7 soft = (7/10, 63/10), N = (2, 2)', soft == [F(7, 10), F(63, 10)] and sum(s1) == 2 and sum(s2) == 2)
check('P7 soft mu1 > hard mu1', soft[0] > hard[0])

print('ALL OK' if all(ok) else 'SOME FAIL')

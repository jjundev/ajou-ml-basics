"""1202 forecast problems: independent recomputation of every numeric answer."""
from fractions import Fraction as F
from itertools import product
from math import isclose, sqrt

ok = []


def check(name, cond):
    ok.append(bool(cond))
    print(('OK  ' if cond else 'FAIL') + ' ' + name)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))


def norm2(a):
    return dot(a, a)


# P1: hyperplane in R^3
w, b = (2, -1, 2), -3
g = lambda x: dot(w, x) + b
a, c = (1, 1, 1), (0, -3, 0)
check('P1 a,c on H', g(a) == 0 and g(c) == 0)
check('P1 diff', sub(a, c) == (1, 4, 1) and dot(w, sub(a, c)) == 0)
check('P1 w^T a = 3', dot(w, a) == 3)
check('P1 halfspaces', (g((3, 0, 0)), g((0, 0, 0)), g((2, 1, 0))) == (3, -3, 0))

# P2: signed score
g2 = lambda x: x[0] - 2 * x[1] + 1
pts = [((3, 1), 1), ((1, 2), -1), ((1, 1), -1), ((0, 2), 1)]
gs = [g2(x) for x, _ in pts]
ts = [y * g2(x) for x, y in pts]
check('P2 g', gs == [2, -2, 0, -3])
check('P2 t', ts == [2, 2, 0, -3])
check('P2 flipped t', [-t for t in ts] == [-2, -2, 0, 3])
pred3 = 1 if gs[2] >= 0 else -1
check('P2 tie -> +1 is wrong although t=0>=0', pred3 != pts[2][1] and ts[2] >= 0)

# P3: parallel lines 5x1+12x2-12=0 and =13
w3, b3, r3 = (5, 12), -12, 13
check('P3 norm', norm2(w3) == 169)
i2_0, i2_r = F(12, 12), F(25, 12)
i1_0, i1_r = F(12, 5), F(25, 5)
check('P3 intercept gaps', i2_r - i2_0 == F(13, 12) and i1_r - i1_0 == F(13, 5))
x0 = (F(0), F(1))
foot = tuple(p + F(r3, 169) * q for p, q in zip(x0, w3))
check('P3 foot', foot == (F(5, 13), F(25, 13)) and dot(w3, foot) + b3 == 13)
check('P3 distance 1', norm2(sub(foot, x0)) == 1)
check('P3 cos', F(13, 12) * F(12, 13) == 1 and F(13, 5) * F(5, 13) == 1)

# P4: numeric instance of the proof
w4, b4, r4 = (2, -1, 2), -3, 6
x0 = (F(1), F(1), F(1))
x1s = tuple(p + F(r4, norm2(w4)) * q for p, q in zip(x0, w4))
check('P4 x1*', x1s == (F(7, 3), F(1, 3), F(7, 3)) and dot(w4, x1s) + b4 == 6)
check('P4 distance 2', norm2(sub(x1s, x0)) == 4)
other = (F(3), F(0), F(0))  # another point on H_6: 6-3=3? no -> use (4,-1,0): 8+1-3=6
other = (F(4), F(-1), F(0))
check('P4 other point longer', dot(w4, other) + b4 == 6 and norm2(sub(other, x0)) == 14 and 14 > 4)

# data for P5-P7
X = [(3, 1), (2, 4), (-1, -2), (-4, -3)]
Y = [1, 1, -1, -1]

# P5: boundary 3x1+4x2-1
w5, b5 = (3, 4), -1
t5 = [y * (dot(w5, x) + b5) for x, y in zip(X, Y)]
check('P5 t', t5 == [12, 21, 12, 25])
check('P5 dist', [F(t, 5) for t in t5] == [F(12, 5), F(21, 5), F(12, 5), F(5)])
for cc, mt, nw in ((2, 24, 10), (F(1, 5), F(12, 5), 1)):
    tt = [y * (dot([cc * v for v in w5], x) + cc * b5) for x, y in zip(X, Y)]
    check(f'P5 scale {cc}', min(tt) == mt and F(mt) / nw == F(12, 5))

# P6: F1 upper bound and optimum
d2 = {(i, j): norm2(sub(X[i], X[j])) for i in (0, 1) for j in (2, 3)}
check('P6 pair dist^2', d2 == {(0, 2): 25, (0, 3): 65, (1, 2): 45, (1, 3): 85})
ws, bs, rs = (F(4, 5), F(3, 5)), F(-1, 2), F(5, 2)
check('P6 unit', norm2(ws) == 1)
t6 = [y * (dot(ws, x) + bs) for x, y in zip(X, Y)]
check('P6 margins', t6 == [F(5, 2), F(7, 2), F(5, 2), F(11, 2)] and min(t6) == rs)
# brute-force: no unit normal on a fine grid beats 5/2
best = 0.0
for k in range(36000):
    from math import cos, sin, pi
    th = 2 * pi * k / 36000
    u = (cos(th), sin(th))
    pos = min(dot(u, x) for x, y in zip(X, Y) if y == 1)
    neg = max(dot(u, x) for x, y in zip(X, Y) if y == -1)
    best = max(best, (pos - neg) / 2)
check('P6 brute-force max margin 5/2', isclose(best, 2.5, abs_tol=1e-6))

# P7: F2 solution
w7 = tuple(v / rs for v in ws)
b7 = bs / rs
check('P7 w,b', w7 == (F(8, 25), F(6, 25)) and b7 == F(-1, 5))
check('P7 norm', norm2(w7) == F(4, 25) and F(1, 2) * norm2(w7) == F(2, 25))
t7 = [y * (dot(w7, x) + b7) for x, y in zip(X, Y)]
check('P7 constraints', t7 == [1, F(7, 5), 1, F(11, 5)])
check('P7 margin back', isclose(1 / sqrt(norm2(w7)), 2.5))
check('P7 same line', tuple(25 * v for v in w7) == (8, 6) and 25 * b7 == -5)
check('P7 nonconvex midpoint', isclose(sqrt(0.5 ** 2 + 0.5 ** 2), 1 / sqrt(2)))
# F2 optimality sanity: any feasible (w,b) on a grid has objective >= 2/25
bestobj = None
for i, j, k in product(range(-40, 41), repeat=3):
    wv, bv = (F(i, 50), F(j, 50)), F(k, 20)
    if all(y * (dot(wv, x) + bv) >= 1 for x, y in zip(X, Y)):
        o = F(1, 2) * norm2(wv)
        bestobj = o if bestobj is None or o < bestobj else bestobj
check('P7 grid objective >= 2/25', bestobj is not None and bestobj >= F(2, 25))

# auxiliary numbers used in the explanations
check('aux P1 verify', dot(w, sub((2, 1, 0), a)) == 0 and dot(w, sub((3, 0, 0), a)) == 3 and dot(w, sub((0, 0, 0), a)) == -3)
check('aux P5/P6 midpoint on both boundaries', 3 * 1 + 4 * F(-1, 2) - 1 == 0 and dot(ws, (1, F(-1, 2))) + bs == 0)
pr = [F(dot((3, 4), x), 5) for x in X]
check('aux P6 margin of normal (3,4)/5', pr == [F(13, 5), F(22, 5), F(-11, 5), F(-24, 5)] and (pr[0] - pr[2]) / 2 == F(12, 5))
# P6 pitfall: +1 (0,0); -1 (2,0),(0,2)
Xp, Yp = [(0, 0), (2, 0), (0, 2)], [1, -1, -1]
wc, bc = (-1, 0), 1
check('aux P6 pitfall candidate infeasible', Yp[0] * (dot(wc, Xp[0]) + bc) == 1 and Yp[1] * (dot(wc, Xp[1]) + bc) == 1 and Yp[2] * (dot(wc, Xp[2]) + bc) == -1)
bestp = 0.0
for k in range(36000):
    th = 2 * pi * k / 36000
    u = (cos(th), sin(th))
    bestp = max(bestp, (min(dot(u, x) for x, y in zip(Xp, Yp) if y == 1) - max(dot(u, x) for x, y in zip(Xp, Yp) if y == -1)) / 2)
check('aux P6 pitfall true margin 1/sqrt2', isclose(bestp, 1 / sqrt(2), abs_tol=1e-6))
check('aux P7 same line', tuple(10 * v for v in ws) == (8, 6) and 10 * bs == -5)

print('ALL OK' if all(ok) else 'SOME FAIL')

"""1202 forecast problems (midterm-level revision): independent recomputation of every numeric answer."""
from fractions import Fraction as F
from itertools import product
from math import cos, isclose, pi, sin, sqrt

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
check('P1(a) a,c on H', g(a) == 0 and g(c) == 0)
check('P1(a) diff and orthogonality', sub(a, c) == (1, 4, 1) and dot(w, sub(a, c)) == 0)
check('P1(b) values 3,-3,0', (g((3, 0, 0)), g((0, 0, 0)), g((2, 1, 0))) == (3, -3, 0))

# P2: signed score with tie -> +1
g2 = lambda x: x[0] - 2 * x[1] + 1
pts = [((3, 1), 1), ((1, 2), -1), ((1, 1), -1), ((0, 2), 1)]
pred = lambda s: 1 if s >= 0 else -1
gs = [g2(x) for x, _ in pts]
ts = [y * g2(x) for x, y in pts]
check('P2(a) g', gs == [2, -2, 0, -3])
check('P2(a) t', ts == [2, 2, 0, -3])
check('P2(a) correct = x1,x2', [pred(s) == y for s, (_, y) in zip(gs, pts)] == [True, True, False, False])
check('P2(b) only x3 has t>=0 and is wrong', [n + 1 for n, (s, (_, y)) in enumerate(zip(gs, pts)) if y * s >= 0 and pred(s) != y] == [3])
check('P2(b) flipped t', [y * -g2(x) for x, y in pts] == [-2, -2, 0, 3])
check('P2(b) flipped: only x4 correct', [pred(-s) == y for s, (_, y) in zip(gs, pts)] == [False, False, False, True])

# P3: parallel lines 5x1+12x2-12=0 and =13
w3, b3, r3 = (5, 12), -12, 13
check('P3(a) r, norm, distance', r3 == 13 - 0 and norm2(w3) == 169 and F(r3, 13) == 1)
i2_0 = F(0 - b3, 12)
i2_r = F(13 - b3, 12)
check('P3(b) x2 intercepts 1 and 25/12', i2_0 == 1 and i2_r == F(25, 12))
check('P3(b) gap 13/12 > 1', i2_r - i2_0 == F(13, 12) and F(13, 12) > 1)
check('P3(b) x2 axis not parallel to normal', 0 * 12 - 1 * 5 != 0)
check('P3(b) gap times cos = shortest', F(13, 12) * F(12, 13) == 1)

# P4: numeric parallel hyperplanes in R^3
w4, b4, r4 = (2, -1, 2), -3, 6
x0 = (F(1), F(1), F(1))
check('P4(a) x0 on H0', dot(w4, x0) + b4 == 0)
check('P4(a) norm 3, distance 2', norm2(w4) == 9 and F(r4, 3) == 2)
x1s = tuple(p + F(r4, norm2(w4)) * q for p, q in zip(x0, w4))
check('P4(b) x1*', x1s == (F(7, 3), F(1, 3), F(7, 3)))
check('P4(b) x1* on Hr', dot(w4, x1s) + b4 == 6)
check('P4(b) diff and length 2', sub(x1s, x0) == (F(4, 3), F(-2, 3), F(4, 3)) and norm2(sub(x1s, x0)) == 4)

# data for P5-P6
X = [(3, 1), (2, 4), (-1, -2), (-4, -3)]
Y = [1, 1, -1, -1]

# P5: boundary 3x1+4x2-1
w5, b5 = (3, 4), -1
t5 = [y * (dot(w5, x) + b5) for x, y in zip(X, Y)]
check('P5(a) t', t5 == [12, 21, 12, 25])
check('P5(a) min t 12, min dist 12/5', min(t5) == 12 and norm2(w5) == 25 and min(F(t, 5) for t in t5) == F(12, 5))
t5b = [y * (dot((6, 8), x) - 2) for x, y in zip(X, Y)]
check('P5(b) scaled t', t5b == [24, 42, 24, 50] and min(t5b) == 24)
check('P5(b) scaled norm 10, min dist 12/5', norm2((6, 8)) == 100 and F(min(t5b), 10) == F(12, 5))

# P6: two unit-normal candidates for Formulation 1
wA, bA = (F(3, 5), F(4, 5)), F(-1, 5)
wB, bB = (F(4, 5), F(3, 5)), F(-1, 2)
check('P6(a) both unit', norm2(wA) == 1 and norm2(wB) == 1)
tA = [y * (dot(wA, x) + bA) for x, y in zip(X, Y)]
tB = [y * (dot(wB, x) + bB) for x, y in zip(X, Y)]
check('P6(a) A scores and margin', tA == [F(12, 5), F(21, 5), F(12, 5), F(5)] and min(tA) == F(12, 5))
check('P6(b) B scores and margin', tB == [F(5, 2), F(7, 2), F(5, 2), F(11, 2)] and min(tB) == F(5, 2))
check('P6(b) B better', min(tB) > min(tA) and F(25, 10) > F(24, 10))
# brute force on P5/P6 data: no unit normal beats 5/2, so candidate B is optimal
best = 0.0
for k in range(36000):
    th = 2 * pi * k / 36000
    u = (cos(th), sin(th))
    pos = min(dot(u, x) for x, y in zip(X, Y) if y == 1)
    neg = max(dot(u, x) for x, y in zip(X, Y) if y == -1)
    best = max(best, (pos - neg) / 2)
check('P6 brute-force max margin 5/2', isclose(best, 2.5, abs_tol=1e-6))

# P7: own data set (separate from P6 so P7 does not reveal P6(b))
X7 = [(2, 2), (4, 1), (0, 0), (-1, -2)]
Y7 = [1, 1, -1, -1]
# F1 optimum w*=(1,1)/sqrt2, b*=-sqrt2, r*=sqrt2; store everything times sqrt2
ws_s2, bs_s2, rs_s2 = (1, 1), -2, 2
check('P7 given w* is unit', norm2(ws_s2) == 2)
scores_s2 = [y * (dot(ws_s2, x) + bs_s2) for x, y in zip(X7, Y7)]
check('P7 given F1 scores (x sqrt2) min = r* (x sqrt2)', min(scores_s2) == rs_s2)
best7 = 0.0
for k in range(36000):
    th = 2 * pi * k / 36000
    u = (cos(th), sin(th))
    pos = min(dot(u, x) for x, y in zip(X7, Y7) if y == 1)
    neg = max(dot(u, x) for x, y in zip(X7, Y7) if y == -1)
    best7 = max(best7, (pos - neg) / 2)
check('P7 brute-force max margin sqrt2', isclose(best7, sqrt(2), abs_tol=1e-6))
w7 = tuple(F(v, rs_s2) for v in ws_s2)
b7 = F(bs_s2, rs_s2)
check('P7(a) w,b', w7 == (F(1, 2), F(1, 2)) and b7 == -1)
check('P7(a) norm^2 1/2 and objective 1/4', norm2(w7) == F(1, 2) and F(1, 2) * norm2(w7) == F(1, 4))
t7 = [y * (dot(w7, x) + b7) for x, y in zip(X7, Y7)]
check('P7(b) constraints', t7 == [1, F(3, 2), 1, F(5, 2)] and all(t >= 1 for t in t7))
check('P7(b) tight points x1,x3', [n + 1 for n, t in enumerate(t7) if t == 1] == [1, 3])
check('P7(b) 1/norm = r* = sqrt2', isclose(1 / sqrt(norm2(w7)), sqrt(2)))
# KKT: w'' = sum a_n y_n x_n with a1 = a3 = 1/4 >= 0, sum a_n y_n = 0
a7 = [F(1, 4), 0, F(1, 4), 0]
check('P7 KKT certificate', tuple(sum(a * y * x[i] for a, y, x in zip(a7, Y7, X7)) for i in range(2)) == w7 and sum(a * y for a, y in zip(a7, Y7)) == 0)
# F2 optimality sanity: any feasible (w,b) on a grid has objective >= 1/4
bestobj = None
for i, j, k in product(range(-40, 41), repeat=3):
    wv, bv = (F(i, 40), F(j, 40)), F(k, 20)
    if all(y * (dot(wv, x) + bv) >= 1 for x, y in zip(X7, Y7)):
        o = F(1, 2) * norm2(wv)
        bestobj = o if bestobj is None or o < bestobj else bestobj
check('P7 grid objective >= 1/4', bestobj is not None and bestobj >= F(1, 4))

# auxiliary numbers used in the explanations
check('aux P1 other point on H', g((1, -1, 0)) == 0 and dot(w, sub((1, -1, 0), a)) == 0)
check('aux P1 pitfall: b sign', dot(w, (3, 0, 0)) == 6 and dot(w, (0, 0, 0)) == 0)
check('aux P3 x1 intercept gap 13/5', F(25, 5) - F(12, 5) == F(13, 5) and F(13, 5) * F(5, 13) == 1)
check('aux P4 other point on Hr is farther', dot(w4, (4, -1, 0)) + b4 == 6 and norm2(sub((4, -1, 0), x0)) == 14 and 14 > 4)
check('aux P4 pitfall coefficient r/|w| gives 12', dot(w4, tuple(p + F(6, 3) * q for p, q in zip(x0, w4))) + b4 == 18)
check('aux P5 scale 1/5 gives unit normal and t=distance', norm2((F(3, 5), F(4, 5))) == 1 and min(tA) == F(12, 5))
check('aux P6 midpoints on boundaries', dot(wA, (1, F(-1, 2))) + bA == 0 and dot(wB, (1, F(-1, 2))) + bB == 0)
check('aux P7 same line as F1', tuple(2 * v for v in w7) == (1, 1) and 2 * b7 == -2 and ws_s2 == (1, 1) and bs_s2 == -2)
check('aux P1 verify: w.a = w.c = 3 and s-a orthogonal', dot(w, a) == 3 and dot(w, c) == 3 and sub((2, 1, 0), a) == (1, 0, -1) and dot(w, (1, 0, -1)) == 0)
foot3 = (F(0) + F(5, 13), F(1) + F(12, 13))
check('aux P3 verify: unit-normal step lands on Hr', foot3 == (F(5, 13), F(25, 13)) and dot(w3, foot3) + b3 == 13 and norm2(sub(foot3, (0, 1))) == 1)
check('aux P4 verify: diff = (2/3)w, pitfall point (5,-1,5)', sub(x1s, x0) == tuple(F(2, 3) * v for v in w4) and tuple(p + 2 * q for p, q in zip(x0, w4)) == (5, -1, 5))
check('aux P5 verify: four distances', [F(t, 5) for t in t5] == [F(12, 5), F(21, 5), F(12, 5), F(5)])
check('aux P6 pitfall: non-unit (3,4),-1 gives 12 > 5/2 but 12/5 < 5/2', min(t5) == 12 and 12 > F(5, 2) and F(12, 5) < F(5, 2))
check('aux P7 verify: F1 scores / sqrt2', [F(t, 2) for t in scores_s2] == t7 and scores_s2 == [2, 3, 2, 5])

print('ALL OK' if all(ok) else 'SOME FAIL')

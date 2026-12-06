"""1130 forecast problems (midterm-level revision): independent recomputation of every numeric answer."""
from fractions import Fraction as F
from itertools import product
from math import isclose, sqrt, cos, sin, pi

ok = []


def check(name, cond):
    ok.append(bool(cond))
    print(('OK  ' if cond else 'FAIL') + ' ' + name)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def norm(a):
    return sqrt(float(dot(a, a)))


# P1
w, b = (2, -1, 2), -3
pts = [((3, 1, 2), 1), ((0, 1, 1), -1), ((1, 2, 1), 1)]
g = [dot(w, x) + b for x, _ in pts]
t = [y * gi for (_, y), gi in zip(pts, g)]
check('P1(a) g', g == [6, -2, -1])
check('P1(a) t', t == [6, 2, -1])
check('P1(b) norm', dot(w, w) == 9)
check('P1(b) dist', [F(abs(gi), 3) for gi in g] == [F(2), F(2, 3), F(1, 3)])
w2, b2 = tuple(2 * a for a in w), 2 * b
g2 = [dot(w2, x) + b2 for x, _ in pts]
check('P1(b) scaled t', [y * gi for (_, y), gi in zip(pts, g2)] == [12, 4, -2])
check('P1(b) scaled dist', [F(abs(gi), 6) for gi in g2] == [F(2), F(2, 3), F(1, 3)])

# P2
p, q, s = (1, 2), (3, -2), (2, 0)
d = (q[0] - p[0], q[1] - p[1])
check('P2(a) q-p', d == (2, -4))
w2c = F(-2 * d[0], d[1])  # 2*d0 + w2*d1 = 0
w = (2, w2c)
check('P2(a) w2', w2c == 1 and dot(w, d) == 0)
b = -dot(w, p)
check('P2(a) b', b == -4 and dot(w, q) + b == 0)
check('P2(b) origin', dot(w, (0, 0)) + b == -4)
check('P2(b) s on H', dot(w, s) + b == 0)
sp = (s[0] - p[0], s[1] - p[1])
check('P2(b) s-p orthogonal', sp == (1, -2) and dot(w, sp) == 0)

# P3
w, b, r = (1, 2, 2), -3, 6
x0 = (1, 1, 0)
check('P3(a) x0 on H0', dot(w, x0) + b == 0)
ww = dot(w, w)
check('P3(a) norm, distance', ww == 9 and F(r, 3) == 2)
x1 = tuple(F(a) + F(r, ww) * c for a, c in zip(x0, w))
check('P3(b) x1*', F(r, ww) == F(2, 3) and x1 == (F(5, 3), F(7, 3), F(4, 3)))
check('P3(b) x1* on Hr', dot(w, x1) + b == r)
diff = tuple(a - c for a, c in zip(x1, x0))
check('P3(b) length', diff == (F(2, 3), F(4, 3), F(4, 3)) and dot(diff, diff) == 4)
# given fact: no pair of points on the two planes is closer than 2 (grid sample)
best = min(
    norm((F(6 + 3 - 2 * a - 2 * c) - F(3 - 2 * e - 2 * u), a - e, c - u))
    for a, c, e, u in product([F(i, 2) for i in range(-6, 7)], repeat=4))
check('P3 given fact sample', best >= 2 - 1e-12)

# P4
w = (4, 3)
data = [((4, 3), 1), ((5, 5), 1), ((-3, -1), -1), ((-4, -3), -1)]
gA = [dot(w, x) - 20 for x, _ in data]
gB = [dot(w, x) - 5 for x, _ in data]
check('P4(a) gA', gA == [5, 15, -35, -45] and all(y * v > 0 for (_, y), v in zip(data, gA)))
check('P4(a) gB', gB == [20, 30, -20, -30] and all(y * v > 0 for (_, y), v in zip(data, gB)))
dA, dB = [F(abs(v), 5) for v in gA], [F(abs(v), 5) for v in gB]
check('P4(a) dist', dA == [1, 3, 7, 9] and dB == [4, 6, 4, 6] and min(dA) == 1 and min(dB) == 4)
new = (3, 2)
check('P4(b) new point', new == (4 - 1, 3 - 1) and dot(w, new) - 20 == -2 and dot(w, new) - 5 == 13)
check('P4(b) compare', dot((-1, -1), (-1, -1)) == 2 and 1 < sqrt(2) < 4)
# moving x1 by less than 4 in any direction keeps g_B positive
x = (4, 3)
check('P4(b) B cannot flip', all(
    4 * (x[0] + 3.999 * cos(a)) + 3 * (x[1] + 3.999 * sin(a)) - 5 > 0
    for a in [k * pi / 180 for k in range(360)]))

# P5
data = [((3, 4), 1), ((6, 5), 1), ((-5, -2), -1), ((-4, -5), -1)]
w, b = (F(4, 5), F(3, 5)), F(1, 5)
check('P5(a) unit', dot(w, w) == 1)
ts = [y * (dot(w, x) + b) for x, y in data]
check('P5(a) scores, r', ts == [5, 8, 5, 6] and min(ts) == 5)
d13 = (data[0][0][0] - data[2][0][0], data[0][0][1] - data[2][0][1])
check('P5(b) x1-x3', d13 == (8, 6) and dot(d13, d13) == 100)
check('P5(b) bound', F(10, 2) == 5 and min(ts) == 5)
# given inequality and the optimum: brute force over unit normals
bestr = 0
viol = 0
for k in range(36000):
    a = 2 * pi * k / 36000
    u = (cos(a), sin(a))
    pos = min(dot(u, x) for x, y in data if y == 1)
    neg = max(dot(u, x) for x, y in data if y == -1)
    bestr = max(bestr, (pos - neg) / 2)
    # largest r allowed by constraints 1 and 3 alone is (u.x1 - u.x3)/2 <= |x1-x3|/2
    viol += (dot(u, d13) > 10 + 1e-9)
check('P5(b) brute max margin', viol == 0 and isclose(bestr, 5, abs_tol=1e-6) and bestr <= 5 + 1e-9)

# P6
w, b, r = (F(5, 13), F(12, 13)), F(-1), F(2)
pts = [((3, 2), 1), ((-5, 1), -1)]
check('P6(a) unit', dot(w, w) == 1)
t1 = [y * (dot(w, x) + b) for x, y in pts]
check('P6(a) scores', t1 == [2, 2] and all(v >= r for v in t1))
w2, b2 = tuple(a / r for a in w), b / r
check('P6(b) w2, b2', w2 == (F(5, 26), F(6, 13)) and b2 == F(-1, 2))
t2 = [y * (dot(w2, x) + b2) for x, y in pts]
check('P6(b) scores', t2 == [1, 1])
check('P6(b) objective', dot(w2, w2) == F(1, 4) and dot(w2, w2) / 2 == F(1, 8) == 1 / (2 * r * r))
# a data set exists for which the given F1 solution is optimal: add (-9,7,+1) on the margin
full = pts + [((-9, 7), 1)]
bestr = 0
for k in range(72000):
    a = 2 * pi * k / 72000
    u = (cos(a), sin(a))
    pos = min(dot(u, x) for x, y in full if y == 1)
    neg = max(dot(u, x) for x, y in full if y == -1)
    bestr = max(bestr, (pos - neg) / 2)
# three support vectors make the optimum a kink in the angle, so the grid only gets within O(step)
check('P6 premise realizable', min(y * (dot(w, x) + b) for x, y in full) == r and 2 - 2e-3 <= bestr <= 2 + 1e-9)

# P7
X = [(3, 1), (5, 1), (-1, -1)]
cands = [(F(1), F(-1)), (F(1, 2), F(-1, 2)), (F(1, 4), F(-1, 4))]
sc = [[y * (w * x + b) for x, y in X] for w, b in cands]
check('P7(a) boundary', all(-b / w == 1 for w, b in cands))
check('P7(a) scores', sc == [[2, 4, 2], [1, 2, 1], [F(1, 2), 1, F(1, 2)]])
check('P7(a) objective', [w * w / 2 for w, _ in cands][:2] == [F(1, 2), F(1, 8)])
grid = [(F(i, 20), F(j, 20)) for i in range(-80, 81) for j in range(-80, 81)]
feas = [(w, b) for w, b in grid if all(y * (w * x + b) >= 1 for x, y in X)]
check('P7(b) w >= 1/2', min(w for w, _ in feas) == F(1, 2))
check('P7(b) optimum, margin', min(feas, key=lambda z: z[0] ** 2) == (F(1, 2), F(-1, 2)) and 1 / abs(F(1, 2)) == 2)
check('P7(b) distances', abs(3 - 1) == 2 and abs(-1 - 1) == 2)
X4 = X + [(-2, 1)]
check('P7(b) infeasible with x4', not [1 for w, b in grid if all(y * (w * x + b) >= 1 for x, y in X4)])
check('P7(b) arrangement', -2 < -1 < 3)

# Auxiliary numbers quoted in the explanation fragments (verify / pitfall sections)
check('EX P1 foot of perpendicular', dot((2, -1, 2), (F(5, 3), F(5, 3), F(2, 3))) - 3 == 0)
check('EX P2 wrong normal', (dot((2, -4), (1, 2)), dot((2, -4), (3, -2))) == (-6, 14))
w3 = (1, 2, 2)
check('EX P3 other point', dot(w3, (7, 1, 0)) - 3 == 6 and dot((6, 0, 0), (6, 0, 0)) == 36)
check('EX P3 wrong multiple', dot(w3, (3, 5, 4)) - 3 == 18)
check('EX P4 line gap', F(20 - 5, 5) == 3 and [b_ - a_ for a_, b_ in zip(dA, dB)] == [3, 3, -3, -3])
check('EX P4 score change', dot((4, 3), (-1, -1)) == -7 and 5 - 7 == -2 and 20 - 7 == 13)
check('EX P4 other direction', dot((4, 3), (5, 2)) - 20 == 6 and dot((1, -1), (1, -1)) == 2)
w5, b5 = (F(4, 5), F(3, 5)), F(1, 5)
check('EX P5 midpoint', dot(w5, (-1, 1)) + b5 == 0)
check('EX P5 middle value', dot(w5, (8, 6)) == 10)
w6, w62 = (F(5, 13), F(12, 13)), (F(5, 26), F(6, 13))
check('EX P6 gap', dot(w6, (8, 1)) == 4)
check('EX P6 same boundary', tuple(13 * a for a in w6) + (13 * F(-1),) == tuple(26 * a for a in w62) + (26 * F(-1, 2),) == (5, 12, -13))
check('EX P6 b not divided', dot(w62, (3, 2)) - 1 == F(1, 2))
check('EX P7 infeasible candidate objective', F(1, 4) ** 2 / 2 == F(1, 32))
check('EX P7 width', 3 - (-1) == 4)

print('ALL OK' if all(ok) else 'SOME FAIL', len(ok))

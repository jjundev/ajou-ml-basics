"""1130 forecast problems: independent recomputation of every numeric answer."""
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
check('P1 g', g == [6, -2, -1])
check('P1 t', t == [6, 2, -1])
check('P1 norm', dot(w, w) == 9)
check('P1 dist', [F(abs(gi), 3) for gi in g] == [F(2), F(2, 3), F(1, 3)])
w2, b2 = tuple(2 * a for a in w), 2 * b
g2 = [dot(w2, x) + b2 for x, _ in pts]
check('P1 scaled t', [y * gi for (_, y), gi in zip(pts, g2)] == [12, 4, -2])
check('P1 scaled dist', [F(abs(gi), 6) for gi in g2] == [F(2), F(2, 3), F(1, 3)])

# P2
pa, pb = (1, 2), (3, -2)
d = (pb[0] - pa[0], pb[1] - pa[1])
w = (2, 1)
check('P2 diff', d == (2, -4) and dot(w, d) == 0)
b = -dot(w, pa)
check('P2 b', b == -4 and dot(w, pb) + b == 0)
check('P2 origin', dot(w, (0, 0)) + b == -4)

# P3
w, b, r = (1, 2, 2), -3, 6
x0 = (1, 1, 0)
check('P3 x0 on H0', dot(w, x0) + b == 0)
ww = dot(w, w)
x1 = tuple(F(a) + F(r, ww) * c for a, c in zip(x0, w))
check('P3 x1*', x1 == (F(5, 3), F(7, 3), F(4, 3)) and dot(w, x1) + b == r)
diff = tuple(a - c for a, c in zip(x1, x0))
check('P3 distance', dot(diff, diff) == 4 and F(r) / 3 == 2)
# any other pair is not shorter (grid sample on both planes)
best = min(
    norm((F(6 + 3 - 2 * p - 2 * q) - F(3 - 2 * s - 2 * u), p - s, q - u))
    for p, q, s, u in product([F(i, 2) for i in range(-6, 7)], repeat=4))
check('P3 lower bound sample', best >= 2 - 1e-12)

# P4
w = (4, 3)
data = [((4, 3), 1), ((5, 5), 1), ((-3, -1), -1), ((-4, -3), -1)]
gA = [dot(w, x) - 20 for x, _ in data]
gB = [dot(w, x) - 5 for x, _ in data]
check('P4 gA', gA == [5, 15, -35, -45] and all(y * v > 0 for (_, y), v in zip(data, gA)))
check('P4 gB', gB == [20, 30, -20, -30] and all(y * v > 0 for (_, y), v in zip(data, gB)))
check('P4 dist', [F(abs(v), 5) for v in gA] == [1, 3, 7, 9] and [F(abs(v), 5) for v in gB] == [4, 6, 4, 6])
new = (3, 2)
check('P4 new', dot(w, new) - 20 == -2 and dot(w, new) - 5 == 13)
check('P4 radius', 1 < sqrt(2) < 4)
# claim: g(x)>0, |delta|<g/|w| => g(x+delta)>0 (sample directions for line B at x1)
x = (4, 3)
check('P4 claim sample', all(
    4 * (x[0] + 3.999 * cos(a)) + 3 * (x[1] + 3.999 * sin(a)) - 5 > 0
    for a in [k * pi / 180 for k in range(360)]))

# P5
data = [((3, 4), 1), ((6, 5), 1), ((-5, -2), -1), ((-4, -5), -1)]
d13 = (8, 6)
check('P5 pair', (data[0][0][0] - data[2][0][0], data[0][0][1] - data[2][0][1]) == d13 and dot(d13, d13) == 100)
w, b = (F(4, 5), F(3, 5)), F(1, 5)
ts = [y * (dot(w, x) + b) for x, y in data]
check('P5 scores', ts == [5, 8, 5, 6] and dot(w, w) == 1)
# brute force over unit normals: best centred margin never exceeds 5
bestr = 0
for k in range(36000):
    a = 2 * pi * k / 36000
    u = (cos(a), sin(a))
    pos = min(dot(u, x) for x, y in data if y == 1)
    neg = max(dot(u, x) for x, y in data if y == -1)
    bestr = max(bestr, (pos - neg) / 2)
check('P5 brute max margin', isclose(bestr, 5, abs_tol=1e-6) and bestr <= 5 + 1e-9)

# P6
w, b, r = (F(5, 13), F(12, 13)), F(-1), F(2)
check('P6 unit', dot(w, w) == 1)
w2, b2 = tuple(a / r for a in w), b / r
check('P6 w2', w2 == (F(5, 26), F(6, 13)) and b2 == F(-1, 2))
check('P6 norm, obj', dot(w2, w2) == F(1, 4) and dot(w2, w2) / 2 == F(1, 8))
check('P6 boundary', tuple(13 * a for a in w) + (13 * b,) == tuple(26 * a for a in w2) + (26 * b2,) == (5, 12, -13))

# P7
X = [(3, 1), (5, 1), (-1, -1)]
cands = [(F(1), F(-1)), (F(1, 2), F(-1, 2)), (F(1, 4), F(-1, 4))]
sc = [[y * (w * x + b) for x, y in X] for w, b in cands]
check('P7 scores', sc == [[2, 4, 2], [1, 2, 1], [F(1, 2), 1, F(1, 2)]])
check('P7 objective', [w * w / 2 for w, _ in cands] == [F(1, 2), F(1, 8), F(1, 32)])
check('P7 boundary', all(-b / w == 1 for w, b in cands))
grid = [(F(i, 20), F(j, 20)) for i in range(-80, 81) for j in range(-80, 81)]
feas = [(w, b) for w, b in grid if all(y * (w * x + b) >= 1 for x, y in X)]
check('P7 optimum', min(feas, key=lambda p: p[0] ** 2) == (F(1, 2), F(-1, 2)) and min(w for w, _ in feas) == F(1, 2))
X4 = X + [(-2, 1)]
check('P7 infeasible with x4', not [1 for w, b in grid if all(y * (w * x + b) >= 1 for x, y in X4)])

print('ALL OK' if all(ok) else 'SOME FAIL', len(ok))

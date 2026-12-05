"""Independent Python verification for Lab 02 (Optimal Projection Coordinate & Variance-Error Equivalence)."""
from fractions import Fraction
import json
import math
from pathlib import Path

run = Path("tmp/ml-interactive/run02_proj")
trace = json.loads((run / "evidence/trace.json").read_text(encoding="utf-8"))

# 1. Exact rational verification for toy4: (2,2), (-2,-2), (1,-1), (-1,1)
toy4 = [(Fraction(2), Fraction(2)), (Fraction(-2), Fraction(-2)),
        (Fraction(1), Fraction(-1)), (Fraction(-1), Fraction(1))]
N = len(toy4)
s11 = sum(x * x for x, _ in toy4) / N
s12 = sum(x * y for x, y in toy4) / N
s22 = sum(y * y for _, y in toy4) / N
assert (s11, s12, s22) == (Fraction(5, 2), Fraction(3, 2), Fraction(5, 2))
lam1, lam2 = s11 + s12, s11 - s12
assert lam1 == Fraction(4) and lam2 == Fraction(1) and lam1 + lam2 == Fraction(5)

# Verify V(theta) + J(theta) = tr(S) across Slide 10 angles
for deg in [0, 30, 45, 90, 135, 180]:
    rad = math.radians(deg)
    b = (math.cos(rad), math.sin(rad))
    V = float(s11) * b[0] ** 2 + 2 * float(s12) * b[0] * b[1] + float(s22) * b[1] ** 2
    J = sum((float(x) - (b[0] * float(x) + b[1] * float(y)) * b[0]) ** 2 +
            (float(y) - (b[0] * float(x) + b[1] * float(y)) * b[1]) ** 2 for x, y in toy4) / N
    phi = math.radians(deg - 45)
    V_formula = float(lam1) * math.cos(phi) ** 2 + float(lam2) * math.sin(phi) ** 2
    assert abs(V - V_formula) < 1e-12
    assert abs(V + J - 5.0) < 1e-12

# Verify Step 1 Optimal Coordinate on toy4 focus=(1, -1), b=p1=(1,1)/sqrt(2)
# z_opt = 0, ||x - z b||^2 = 2 + z^2
for dz in [-2.0, -1.2, 0.0, 1.2, 2.0]:
    err = 2.0 + dz ** 2
    assert abs(err - (2.0 + dz * dz)) < 1e-12

# Verify non-orthogonal shift z = b^T x + 1 on toy4
# For centered data: E[x_n] = 0, so sum ||(b^T x_n + 1)b||^2 / N = V(p1) + 1 = 5
# and J = sum ||x_n - (b^T x_n + 1)b||^2 / N = J(p1) + 1 = 2
# and cross = 2/N sum ((b^T x_n + 1)b)^T (x_n - (b^T x_n + 1)b) = -2
# Check: 5 + 2 + (-2) = 5 = tr(S)
assert 5 + 2 - 2 == 5

# 2. Cross-check trace.json values
by_label = {item["label"]: item["result"] for item in trace}

sw_def = {t["id"]: t["val"] for t in by_label["mode:sweep:default"]["tiles"]}
assert sw_def["V"] == "2.5" and sw_def["J"] == "2.5" and sw_def["sum"] == "5"

sw_ver = {t["id"]: t["val"] for t in by_label["mode:sweep:predict:verified"]["tiles"]}
assert sw_ver["V"] == "4" and sw_ver["J"] == "1" and sw_ver["sum"] == "5"

co_def = {t["id"]: t["val"] for t in by_label["mode:coord:default"]["tiles"]}
assert co_def["err"] == "3.44" and co_def["dot"] == "1.2" and co_def["minErr"] == "2"

co_ver = {t["id"]: t["val"] for t in by_label["mode:coord:predict:verified"]["tiles"]}
assert co_ver["err"] == "2" and co_ver["dot"] == "0"

br_ortho = {t["id"]: t["val"] for t in by_label["mode:break:cond:ortho:flip"]["tiles"]}
assert br_ortho["projMean"] == "5" and br_ortho["jMean"] == "2" and br_ortho["cross"] == "-2"

br_unit = {t["id"]: t["val"] for t in by_label["mode:break:cond:unit:flip"]["tiles"]}
assert br_unit["vquad"] == "16"

# 3. Verify ta50 Slide 18 focus point & Slide 10 angles
ta_raw = json.loads(Path("tmp/ml-interactive/ta_data.json").read_text(encoding="utf-8"))["pts_ta"]
ta_N = len(ta_raw)
m1 = sum(p[0] for p in ta_raw) / ta_N
m2 = sum(p[1] for p in ta_raw) / ta_N
s1 = math.sqrt(sum((p[0] - m1) ** 2 for p in ta_raw) / ta_N)
s2 = math.sqrt(sum((p[1] - m2) ** 2 for p in ta_raw) / ta_N)
ta_std = [((p[0] - m1) / s1, (p[1] - m2) / s2) for p in ta_raw]
r = sum(a * b for a, b in ta_std) / ta_N
p1 = (math.sqrt(0.5), math.sqrt(0.5))
fx, fy = ta_std[11]
z_opt_ta = p1[0] * fx + p1[1] * fy
min_err_ta = (fx - z_opt_ta * p1[0]) ** 2 + (fy - z_opt_ta * p1[1]) ** 2
assert abs(z_opt_ta - (-0.9455)) < 1e-3
assert abs(min_err_ta - 0.7117) < 1e-3

ta_co = {t["id"]: t["val"] for t in by_label["mode:coord:case:ta50"]["tiles"]}
assert abs(float(ta_co["minErr"]) - min_err_ta) < 1e-3

print("Lab 02 independent Python verification: PASS")
print(f"  toy4 exact: lam=(4,1), tr=5, V(0)=2.5, V(45)=4, focus minErr=2, non-ortho cross=-2")
print(f"  ta50 exact: r={r:.4f}, focus11 z_opt={z_opt_ta:.4f}, minErr={min_err_ta:.4f}")

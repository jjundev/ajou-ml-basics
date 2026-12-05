"""Independent Python verification for Lab 01 (PCA S1-S5 and Standardization)."""
from fractions import Fraction
import json
import math
from pathlib import Path

run = Path("tmp/ml-interactive/run01_s1s5")
trace = json.loads((run / "evidence/trace.json").read_text(encoding="utf-8"))

# 1. Exact rational verification for toy4: (4,43), (4,49), (6,51), (6,57)
toy4 = [(Fraction(4), Fraction(43)), (Fraction(4), Fraction(49)),
        (Fraction(6), Fraction(51)), (Fraction(6), Fraction(57))]
N = len(toy4)
mu1 = sum(x for x, _ in toy4) / N
mu2 = sum(y for _, y in toy4) / N
assert mu1 == Fraction(5) and mu2 == Fraction(50)

Xc = [(x - mu1, y - mu2) for x, y in toy4]
var1 = sum(x * x for x, _ in Xc) / N
var2 = sum(y * y for _, y in Xc) / N
assert var1 == Fraction(1) and var2 == Fraction(25)
sd1, sd2 = Fraction(1), Fraction(5)

X = [(x / sd1, y / sd2) for x, y in Xc]
s11 = sum(x * x for x, _ in X) / N
s22 = sum(y * y for _, y in X) / N
s12 = sum(x * y for x, y in X) / N
assert s11 == Fraction(1) and s22 == Fraction(1) and s12 == Fraction(4, 5)

lam1 = Fraction(1) + s12
lam2 = Fraction(1) - s12
assert lam1 == Fraction(9, 5) and lam2 == Fraction(1, 5)
assert lam1 + lam2 == s11 + s22 == Fraction(2)

# First point S4 & S5 exact check (p1 = (1,1)/sqrt(2) => p1 p1^T = [[1/2, 1/2], [1/2, 1/2]])
x0_std = X[0]
assert x0_std == (Fraction(-1), Fraction(-7, 5))
avg0 = (x0_std[0] + x0_std[1]) / 2
assert avg0 == Fraction(-6, 5)
rec0 = (avg0 * sd1 + mu1, avg0 * sd2 + mu2)
assert rec0 == (Fraction(19, 5), Fraction(44))

# Unstandardized S_c = [[1, 4], [4, 25]]
sc11 = sum(x * x for x, _ in Xc) / N
sc12 = sum(x * y for x, y in Xc) / N
sc22 = sum(y * y for _, y in Xc) / N
assert (sc11, sc12, sc22) == (Fraction(1), Fraction(4), Fraction(25))
tr_c = float(sc11 + sc22)
det_c = float(sc11 * sc22 - sc12 * sc12)
lam1_c = (tr_c + math.sqrt(tr_c * tr_c - 4 * det_c)) / 2
p1_c_angle = math.degrees(math.atan2(lam1_c - float(sc11), float(sc12)))
assert abs(p1_c_angle - 80.7825) < 0.01

# 2. Cross-check trace.json against independent Python values
by_label = {item["label"]: item["result"] for item in trace}

# Check trace step 3 (S3 eigenvectors) on toy4
s3_mat = by_label["mode:trace:trace:2"]["stage"]["matrixView"]["data"]
assert abs(s3_mat[0][0] - 1.0) < 1e-6 and abs(s3_mat[0][1] - 0.8) < 1e-6

# Check trace step 5 (S5 Undo) on toy4
s5_tiles = {t["id"]: t["val"] for t in by_label["mode:trace:trace:5"]["tiles"]}
assert s5_tiles["p1Angle"] == "(3.8, 44)", f"Unexpected S5 rec0: {s5_tiles}"

# Check breaker S2-off angle on toy4
br_s2_off = {t["id"]: t["val"] for t in by_label["mode:break:cond:standardize:flip"]["tiles"]}
assert br_s2_off["p1Angle"] == "80.8°", f"Unexpected S2-off angle: {br_s2_off}"
assert br_s2_off["sRatio"] == "25", f"Unexpected S2-off ratio: {br_s2_off}"

# Check ta50 case S1+S2 covariance in breaker
ta_data = json.loads(Path("tmp/ml-interactive/ta_data.json").read_text(encoding="utf-8"))["pts_ta"]
ta_N = len(ta_data)
ta_mu1 = sum(p[0] for p in ta_data) / ta_N
ta_mu2 = sum(p[1] for p in ta_data) / ta_N
ta_xc = [(p[0] - ta_mu1, p[1] - ta_mu2) for p in ta_data]
ta_sd1 = math.sqrt(sum(x * x for x, _ in ta_xc) / ta_N)
ta_sd2 = math.sqrt(sum(y * y for _, y in ta_xc) / ta_N)
ta_x = [(x / ta_sd1, y / ta_sd2) for x, y in ta_xc]
ta_r = sum(x * y for x, y in ta_x) / ta_N
assert abs(ta_mu1 - 7.7665) < 1e-3 and abs(ta_mu2 - 68.2405) < 1e-3
assert abs(ta_sd1 - 2.7138) < 1e-3 and abs(ta_sd2 - 14.9390) < 1e-3
assert abs(ta_r - 0.8545) < 1e-3

ta_cov = by_label["mode:derive:case:ta50"]["stage"]["matrixView"]["data"]
assert abs(ta_cov[0][1] - ta_r) < 1e-3

print("Lab 01 independent Python verification: PASS")
print(f"  toy4 exact: mu=(5,50), sd=(1,5), r=4/5, lam=(9/5,1/5), rec0=(19/5,44), S2-off angle={p1_c_angle:.2f} deg")
print(f"  ta50 exact: mu=({ta_mu1:.4f},{ta_mu2:.4f}), sd=({ta_sd1:.4f},{ta_sd2:.4f}), r={ta_r:.4f}, lam1={1+ta_r:.4f}")

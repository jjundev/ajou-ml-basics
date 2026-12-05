"""Independent Python verification for Lab 03 (MNIST Encoder/Decoder & M Tradeoff)."""
from fractions import Fraction
import json
from pathlib import Path

run = Path("tmp/ml-interactive/run03_mnist")
trace = json.loads((run / "evidence/trace.json").read_text(encoding="utf-8"))

# 1. Exact rational verification for patch100 (D=100, 20 border pixels always 0, blocks of 10)
blocks = [
    Fraction(4, 10), Fraction(2, 10), Fraction(15, 100), Fraction(1, 10),
    Fraction(5, 100), Fraction(4, 100), Fraction(3, 100), Fraction(3, 100),
    Fraction(0), Fraction(0),
]
# Verify non-increasing
for i in range(len(blocks) - 1):
    assert blocks[i] >= blocks[i + 1]
lam_patch = [b for b in blocks for _ in range(10)]
assert len(lam_patch) == 100
tr_patch = sum(lam_patch)
assert tr_patch == Fraction(10)

expected_patch = {
    10: (Fraction(6), Fraction(40)),
    30: (Fraction(5, 2), Fraction(75)),
    50: (Fraction(1), Fraction(90)),
    70: (Fraction(3, 10), Fraction(97)),
    90: (Fraction(0), Fraction(100)),
}
for M, (exp_j, exp_pct) in expected_patch.items():
    j_m = sum(lam_patch[M:])
    kept_pct = sum(lam_patch[:M]) * 100 / tr_patch
    assert j_m == exp_j and kept_pct == exp_pct

# Diminishing marginal decrease per +20
drops_patch = [
    sum(lam_patch[10:30]),
    sum(lam_patch[30:50]),
    sum(lam_patch[50:70]),
    sum(lam_patch[70:90]),
]
assert drops_patch == [Fraction(7, 2), Fraction(3, 2), Fraction(7, 10), Fraction(3, 10)]
for i in range(len(drops_patch) - 1):
    assert drops_patch[i] > drops_patch[i + 1]

# 2. Exact TA Slide 16 & Slide 20 MNIST checks
mnist_table = [
    (10, 26.9873, 48.8, 1.3, 7840),
    (30, 14.2071, 73.1, 3.8, 23520),
    (50, 9.2455, 82.5, 6.4, 39200),
    (70, 6.6447, 87.4, 8.9, 54880),
    (90, 5.0717, 90.4, 11.5, 70560),
]
tr_mnist = 52.717
for M, j_m, kp, comp, mults in mnist_table:
    assert round((tr_mnist - j_m) / tr_mnist * 100, 1) == kp
    assert round(M / 784 * 100, 1) == comp
    assert 784 * M == mults

# Diminishing marginal decreases on Slide 16: 12.780 -> 4.962 -> 2.601 -> 1.573
mnist_drops = [round(mnist_table[i][1] - mnist_table[i + 1][1], 3) for i in range(4)]
assert mnist_drops == [12.780, 4.962, 2.601, 1.573]

# 3. Cross-check trace.json values
by_label = {item["label"]: item["result"] for item in trace}

tr_def = {t["id"]: t["val"] for t in by_label["mode:tradeoff:default"]["tiles"]}
assert tr_def["jm"] == "2.5" and tr_def["kept"] == "75%" and tr_def["mults"] == "3000"

tr_ver = {t["id"]: t["val"] for t in by_label["mode:tradeoff:predict:verified"]["tiles"]}
assert tr_ver["jm"] == "1" and tr_ver["kept"] == "90%" and tr_ver["mults"] == "5000"

mn_case = {t["id"]: t["val"] for t in by_label["mode:tradeoff:case:mnist784"]["tiles"]}
assert mn_case["jm"] == "14.2071" and mn_case["kept"] == "73.1%" and mn_case["mults"] == "23520"

# Sign flip invariance: mean0x negates exactly
br_def = {t["id"]: t["val"] for t in by_label["mode:break:default"]["tiles"]}
br_sign = {t["id"]: t["val"] for t in by_label["mode:break:cond:keepSign:flip"]["tiles"]}
assert abs(float(br_def["z1Sign"]) + float(br_sign["z1Sign"])) < 1e-6

# S2 forced -> error reported cleanly without NaN
br_s2 = {t["id"]: t["val"] for t in by_label["mode:break:cond:skipS2:flip"]["tiles"]}
assert "0/0" in br_s2["s2State"] and br_s2["z1Sign"] == "정의 불가"

print("Lab 03 independent Python verification: PASS")
print("  patch100 exact: tr=10, J=[6, 2.5, 1, 0.3, 0], kept=[40, 75, 90, 97, 100]%")
print("  mnist784 exact: tr=52.717, J=[26.9873, 14.2071, 9.2455, 6.6447, 5.0717], drops=[12.780, 4.962, 2.601, 1.573]")

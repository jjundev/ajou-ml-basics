"""Independent Python math verification for SVD -> PCA practice lab (1104)."""

from fractions import Fraction
import json
import math
from pathlib import Path

RUN = Path("tmp/ml-interactive/run.6M9yhZ")
TRACE = json.loads((RUN / "evidence" / "trace.json").read_text(encoding="utf-8"))


def matmul(A, B):
    m, k, n = len(A), len(A[0]), len(B[0])
    return [[sum(A[i][t] * B[t][j] for t in range(k)) for j in range(n)] for i in range(m)]


def transpose(A):
    return [list(row) for row in zip(*A)]


def frob_sq_diff(A, B):
    return sum((A[i][j] - B[i][j]) ** 2 for i in range(len(A)) for j in range(len(A[0])))


def assert_close(a, b, tol=1e-9, msg=""):
    assert abs(a - b) <= tol, f"{msg}: {a} != {b} (diff={abs(a-b)})"


# --- Case 1: axis2x4 (exact Fraction arithmetic) ---
X1 = [
    [Fraction(3), Fraction(-3), Fraction(3), Fraction(-3)],
    [Fraction(1), Fraction(1), Fraction(-1), Fraction(-1)],
]
# 1. Centered
for r in X1:
    assert sum(r) == 0, "Case 1 not centered"

XXT1 = matmul(X1, transpose(X1))
assert XXT1 == [[Fraction(36), Fraction(0)], [Fraction(0), Fraction(4)]]

U1 = [[Fraction(1), Fraction(0)], [Fraction(0), Fraction(1)]]
Sig1 = [
    [Fraction(6), Fraction(0), Fraction(0), Fraction(0)],
    [Fraction(0), Fraction(2), Fraction(0), Fraction(0)],
]
V1 = [
    [Fraction(1, 2), Fraction(1, 2), Fraction(1, 2), Fraction(1, 2)],
    [Fraction(-1, 2), Fraction(1, 2), Fraction(1, 2), Fraction(-1, 2)],
    [Fraction(1, 2), Fraction(-1, 2), Fraction(1, 2), Fraction(-1, 2)],
    [Fraction(-1, 2), Fraction(-1, 2), Fraction(1, 2), Fraction(1, 2)],
]

# Orthogonality
assert matmul(transpose(U1), U1) == [[1, 0], [0, 1]]
assert matmul(transpose(V1), V1) == [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
]
# Exact reconstruction U Sigma V^T = X
assert matmul(matmul(U1, Sig1), transpose(V1)) == X1
# Exact covariance S = (1/4) XX^T = U (Sigma Sigma^T / 4) U^T
S1 = [[v / 4 for v in row] for row in XXT1]
SS1 = matmul(Sig1, transpose(Sig1))
assert matmul(matmul(U1, [[v / 4 for v in row] for row in SS1]), transpose(U1)) == S1
# Exact PCA coordinates Z = U^T X = Sigma V^T
Z1 = matmul(transpose(U1), X1)
assert Z1 == matmul(Sig1, transpose(V1))
# X^T u_i = sigma_i v_i and (X^T X) v_i = sigma_i^2 v_i
XTX1 = matmul(transpose(X1), X1)
for idx, sig in enumerate([Fraction(6), Fraction(2)]):
    ui = [[U1[r][idx]] for r in range(2)]
    vi = [[V1[r][idx]] for r in range(4)]
    assert matmul(transpose(X1), ui) == [[sig * vi[r][0]] for r in range(4)]
    assert matmul(XTX1, vi) == [[(sig * sig) * vi[r][0]] for r in range(4)]

# Break mode check for Case 1 (pairV=false -> 4*sigma1^2 = 144; keepSigmaInZ=false -> (6-1)^2 + (2-1)^2 = 26)
V1_flip = [[-V1[r][0], V1[r][1], V1[r][2], V1[r][3]] for r in range(4)]
X1_flip = matmul(matmul(U1, Sig1), transpose(V1_flip))
assert frob_sq_diff(X1, X1_flip) == Fraction(144)
Z1_no_sig = transpose(V1)[:2]
assert frob_sq_diff(Z1, Z1_no_sig) == Fraction(26)  # (6-1)^2 + (2-1)^2 = 25 + 1 = 26

# --- Case 2: diag2x4 (float with 1e-9 tolerance) ---
s2 = math.sqrt(2.0)
inv_s2 = 1.0 / s2
X2 = [[3.0, -3.0, -1.0, 1.0], [3.0, -3.0, 1.0, -1.0]]
for r in X2:
    assert_close(sum(r), 0.0, msg="Case 2 centered")

XXT2 = matmul(X2, transpose(X2))
assert XXT2 == [[20.0, 16.0], [16.0, 20.0]]

U2 = [[inv_s2, -inv_s2], [inv_s2, inv_s2]]
Sig2 = [[6.0, 0.0, 0.0, 0.0], [0.0, 2.0, 0.0, 0.0]]
V2 = [
    [inv_s2, 0.0, inv_s2, 0.0],
    [-inv_s2, 0.0, inv_s2, 0.0],
    [0.0, inv_s2, 0.0, inv_s2],
    [0.0, -inv_s2, 0.0, inv_s2],
]
assert_close(frob_sq_diff(matmul(transpose(U2), U2), [[1, 0], [0, 1]]), 0.0, msg="U2 ortho")
assert_close(
    frob_sq_diff(
        matmul(transpose(V2), V2),
        [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
    ),
    0.0,
    msg="V2 ortho",
)
assert_close(frob_sq_diff(matmul(matmul(U2, Sig2), transpose(V2)), X2), 0.0, msg="X2 recon")
Z2 = matmul(transpose(U2), X2)
assert_close(frob_sq_diff(Z2, matmul(Sig2, transpose(V2))), 0.0, msg="Z2 match")

# Tune sweep check for both cases: invariant totalVar == 10, target achieved at exact opt angles
for name, Xm, opt_deg in [("axis2x4", [[float(v) for v in r] for r in X1], 0), ("diag2x4", X2, 45)]:
    Xt = transpose(Xm)
    for deg in range(0, 95, 5):
        rad = math.radians(deg)
        q1 = [math.cos(rad), math.sin(rad)]
        q2 = [-math.sin(rad), math.cos(rad)]
        w1 = [sum(Xt[i][j] * q1[j] for j in range(2)) for i in range(4)]
        w2 = [sum(Xt[i][j] * q2[j] for j in range(2)) for i in range(4)]
        v1 = sum(x * x for x in w1) / 4.0
        v2 = sum(x * x for x in w2) / 4.0
        cross = sum(w1[i] * w2[i] for i in range(4))
        assert_close(v1 + v2, 10.0, 1e-9, f"{name} totalVar at {deg}")
        if deg == opt_deg:
            assert_close(cross, 0.0, 1e-9, f"{name} cross at opt {deg}")
            assert_close(v1, 9.0, 1e-9, f"{name} var1 at opt {deg}")
        elif deg != (opt_deg + 90) % 180:
            assert abs(cross) > 1e-3, f"{name} cross unexpectedly 0 at {deg}"

# Cross-check trace.json tile values against independent math
checked_states = 0
for item in TRACE:
    res = item["result"]
    tiles = {t["id"]: t["val"] for t in res.get("tiles", [])}
    st = item["state"]
    if st["mode"] == "tune":
        assert_close(tiles["totalVar"], 10.0, 1e-2, f"trace totalVar {item['label']}")
    if st["mode"] == "break":
        conds = st.get("conds", {})
        if conds.get("pairV", True) is False:
            assert_close(tiles["reconErr"], 144.0, 1e-2, f"trace reconErr {item['label']}")
    checked_states += 1

print(f"ALL INDEPENDENT MATH CHECKS PASSED (checked {checked_states} trace states).")

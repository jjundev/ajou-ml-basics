import json
import math
from fractions import Fraction
from pathlib import Path

RUN = Path("tmp/ml-interactive/run.eyYNB8")
trace = json.loads((RUN / "evidence" / "trace.json").read_text(encoding="utf-8"))

def matmul(A, B):
    m, k, n = len(A), len(A[0]), len(B[0])
    return [[sum(A[i][t] * B[t][j] for t in range(k)) for j in range(n)] for i in range(m)]

def transpose(A):
    return [list(col) for col in zip(*A)]

def eig_sym_2x2(M):
    a, b, d = M[0][0], M[0][1], M[1][1]
    tr = a + d
    det = a * d - b * b
    disc = math.sqrt(max(0.0, tr * tr - 4 * det))
    l1 = (tr + disc) / 2
    l2 = (tr - disc) / 2
    return l1, l2

# Exact Fraction checks for both cases
CASES = {
    "axis-4pt": {
        "X": [[Fraction(2), Fraction(-2), Fraction(2), Fraction(-2)],
              [Fraction(1), Fraction(1), Fraction(-1), Fraction(-1)]],
        "N": 4,
        "mu": (Fraction(16), Fraction(4)),
        "lam": (Fraction(4), Fraction(1)),
    },
    "diag-3pt": {
        "X": [[Fraction(4), Fraction(-2), Fraction(-2)],
              [Fraction(2), Fraction(-4), Fraction(2)]],
        "N": 3,
        "mu": (Fraction(36), Fraction(12)),
        "lam": (Fraction(12), Fraction(4)),
    },
}

report = []
for cid, info in CASES.items():
    X = info["X"]
    N = info["N"]
    # 1. Centered check
    for r_idx, row in enumerate(X):
        assert sum(row) == 0, f"{cid} row {r_idx} not centered"
    # 2. XX^T exact
    XXt = matmul(X, transpose(X))
    tr_exact = XXt[0][0] + XXt[1][1]
    det_exact = XXt[0][0] * XXt[1][1] - XXt[0][1] * XXt[1][0]
    mu1, mu2 = info["mu"]
    assert mu1 + mu2 == tr_exact, f"{cid} trace mismatch"
    assert mu1 * mu2 == det_exact, f"{cid} det mismatch"
    # 3. Covariance eigenvalues exact
    S = [[v / N for v in row] for row in XXt]
    lam1, lam2 = info["lam"]
    assert lam1 == mu1 / N and lam2 == mu2 / N
    assert S[0][0] + S[1][1] == lam1 + lam2
    report.append(f"[PASS] {cid}: centered=True, tr(XX^T)={tr_exact}, mu=({mu1},{mu2}), lam=({lam1},{lam2})")

# 4. Exact counterexample checks
# Counterexample 1: root omitted on X = [[2, -2], [0, 0]]
X_ce1 = [[Fraction(2), Fraction(-2)], [Fraction(0), Fraction(0)]]
XXt_ce1 = matmul(X_ce1, transpose(X_ce1))
assert XXt_ce1 == [[Fraction(8), Fraction(0)], [Fraction(0), Fraction(0)]]
assert Fraction(8, 2) == Fraction(4)
assert Fraction(8 * 8, 2) == Fraction(32) and Fraction(32) != Fraction(4)
report.append("[PASS] Counterexample (useRoot=false): mu1=8, lam1=4, mu1^2/2=32 != 4")

# Counterexample 2: centering omitted on X = [[1, -1], [0, 0]] + 2
X_ce2_c = [[Fraction(1), Fraction(-1)], [Fraction(0), Fraction(0)]]
X_ce2_s = [[v + 2 for v in row] for row in X_ce2_c]
S_ce2 = [[v / 2 for v in row] for row in matmul(X_ce2_c, transpose(X_ce2_c))]
M_ce2 = [[v / 2 for v in row] for row in matmul(X_ce2_s, transpose(X_ce2_s))]
assert S_ce2 == [[Fraction(1), Fraction(0)], [Fraction(0), Fraction(0)]]
assert M_ce2 == [[Fraction(5), Fraction(4)], [Fraction(4), Fraction(4)]]
assert M_ce2 != S_ce2
report.append("[PASS] Counterexample (centered=false): S=[[1,0],[0,0]], (1/2)XX^T=[[5,4],[4,4]] != S")

# 5. Cross-check trace.json tiles against independent Python computation
checked_states = 0
for item in trace:
    st = item["state"]
    res = item["result"]
    cid = st.get("caseId") or "axis-4pt"
    info = CASES[cid]
    N = info["N"]
    tiles = {t["id"]: t["val"] for t in res.get("tiles", [])}

    if st["mode"] == "derive":
        assert math.isclose(tiles["mu1"], float(info["mu"][0]), abs_tol=1e-3)
        assert math.isclose(tiles["sigma1"], math.sqrt(float(info["mu"][0])), abs_tol=1e-3)
        assert math.isclose(tiles["lambda1"], float(info["lam"][0]), abs_tol=1e-3)
        assert math.isclose(tiles["lambda2"], float(info["lam"][1]), abs_tol=1e-3)
        checked_states += 1
    elif st["mode"] == "trace":
        assert math.isclose(tiles["sigma1"], math.sqrt(float(info["mu"][0])), abs_tol=1e-3)
        assert math.isclose(tiles["lambda1"], float(info["lam"][0]), abs_tol=1e-3)
        checked_states += 1
    elif st["mode"] == "break":
        use_root = bool(st["conds"]["useRoot"])
        centered = bool(st["conds"]["centered"])
        shift = 0 if centered else 2
        Xs = [[float(v) + shift for v in row] for row in info["X"]]
        XXts = matmul(Xs, transpose(Xs))
        mu1_s, _ = eig_sym_2x2(XXts)
        s1_used = math.sqrt(mu1_s) if use_root else mu1_s
        lam1_est = (s1_used ** 2) / N
        assert math.isclose(tiles["lambda1_true"], float(info["lam"][0]), abs_tol=1e-3)
        assert math.isclose(tiles["lambda1_est"], lam1_est, abs_tol=1e-2)
        if use_root:
            assert math.isclose(tiles["recon_err"], 0.0, abs_tol=1e-3)
        else:
            assert tiles["recon_err"] > 1.0
        checked_states += 1

report.append(f"[PASS] Cross-checked {checked_states} trace.json states against independent Python math (tol <= 1e-2).")
out_text = "\n".join(report) + "\n"
(RUN / "evidence" / "verify_math_result.txt").write_text(out_text, encoding="utf-8")
print(out_text)

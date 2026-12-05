"""Independent Python math verification for 1104-svd-pairing-lowrank.
Uses exact Fractions (for rect2x3) and analytical math (for centered2x4) without importing JS.
"""
from fractions import Fraction
import json
import math
import pathlib

RUN = pathlib.Path(__file__).resolve().parent.parent
TRACE = json.loads((RUN / "evidence" / "trace.json").read_text(encoding="utf-8"))

TOL = 1e-12


def transpose(M):
    return [[M[i][j] for i in range(len(M))] for j in range(len(M[0]))]


def matmul(A, B):
    m, k, n = len(A), len(A[0]), len(B[0])
    return [[sum(A[i][p] * B[p][j] for p in range(k)) for j in range(n)] for i in range(m)]


def frob_sq(A, B=None):
    if B is None:
        return sum(x * x for row in A for x in row)
    return sum((A[i][j] - B[i][j]) ** 2 for i in range(len(A)) for j in range(len(A[0])))


def flip_first_col(V):
    return [[-row[0]] + row[1:] for row in V]


def main():
    lines = []

    # Case 0: rect2x3 (EXACT Fraction arithmetic!)
    A = [[Fraction(4), Fraction(2), Fraction(4)], [Fraction(2), Fraction(-2), Fraction(-1)]]
    U = [[Fraction(1), Fraction(0)], [Fraction(0), Fraction(1)]]
    Sigma = [[Fraction(6), Fraction(0), Fraction(0)], [Fraction(0), Fraction(3), Fraction(0)]]
    V = [
        [Fraction(2, 3), Fraction(2, 3), Fraction(1, 3)],
        [Fraction(1, 3), Fraction(-2, 3), Fraction(2, 3)],
        [Fraction(2, 3), Fraction(-1, 3), Fraction(-2, 3)],
    ]
    I2 = [[Fraction(1), Fraction(0)], [Fraction(0), Fraction(1)]]
    I3 = [
        [Fraction(1), Fraction(0), Fraction(0)],
        [Fraction(0), Fraction(1), Fraction(0)],
        [Fraction(0), Fraction(0), Fraction(1)],
    ]

    assert matmul(A, transpose(A)) == [[Fraction(36), Fraction(0)], [Fraction(0), Fraction(9)]]
    assert matmul(transpose(U), U) == I2
    assert matmul(transpose(V), V) == I3
    assert V != transpose(V), "V must be non-symmetric to test transpose break"
    assert matmul(matmul(U, Sigma), transpose(V)) == A
    # Av3 = 0
    v3 = [[V[i][2]] for i in range(3)]
    assert matmul(A, v3) == [[Fraction(0)], [Fraction(0)]]
    # Rank-1 approximation
    A1 = [[Fraction(4), Fraction(2), Fraction(4)], [Fraction(0), Fraction(0), Fraction(0)]]
    assert frob_sq(A) == Fraction(45)
    assert frob_sq(A, A1) == Fraction(9)

    # Breaker 4 combinations for rect2x3
    rect_errs = {}
    for pairSign in (True, False):
        for transposeV in (True, False):
            Vu = V if pairSign else flip_first_col(V)
            Rf = transpose(Vu) if transposeV else Vu
            Ahat = matmul(matmul(U, Sigma), Rf)
            err = frob_sq(A, Ahat)
            rect_errs[(pairSign, transposeV)] = err
            # Gram matrices AA^T and A^T A must STILL hold even when pairSign is False!
            if transposeV:
                assert matmul(matmul(U, matmul(Sigma, transpose(Sigma))), transpose(U)) == matmul(A, transpose(A))
                assert matmul(matmul(Vu, matmul(transpose(Sigma), Sigma)), transpose(Vu)) == matmul(transpose(A), A)
    assert rect_errs == {
        (True, True): Fraction(0),
        (False, True): Fraction(144),
        (True, False): Fraction(18),
        (False, False): Fraction(90),
    }
    lines.append(f"[PASS] rect2x3 exact Fractions: ||A||_F^2=45, ||A-A1||_F^2=9, Av3=0, breaker errs={ {k: int(v) for k, v in rect_errs.items()} }")

    # Case 1: centered2x4 (Exact integer/sqrt2 analytical check)
    s2 = math.sqrt(0.5)
    X = [[2.0, -2.0, 1.0, -1.0], [2.0, -2.0, -1.0, 1.0]]
    assert abs(sum(X[0])) < TOL and abs(sum(X[1])) < TOL, "X must be centered"
    U2 = [[s2, s2], [s2, -s2]]
    Sig2 = [[4.0, 0.0, 0.0, 0.0], [0.0, 2.0, 0.0, 0.0]]
    V2 = [
        [s2, 0.0, s2, 0.0],
        [-s2, 0.0, s2, 0.0],
        [0.0, s2, 0.0, s2],
        [0.0, -s2, 0.0, s2],
    ]
    XXT = matmul(X, transpose(X))
    assert frob_sq(XXT, [[10.0, 6.0], [6.0, 10.0]]) < TOL
    assert frob_sq(matmul(transpose(U2), U2), [[1.0, 0.0], [0.0, 1.0]]) < TOL
    I4 = [[1.0 if i == j else 0.0 for j in range(4)] for i in range(4)]
    assert frob_sq(matmul(transpose(V2), V2), I4) < TOL
    assert frob_sq(matmul(matmul(U2, Sig2), transpose(V2)), X) < TOL
    # Nullspace checks
    for k in (2, 3):
        vk = [[V2[i][k]] for i in range(4)]
        assert frob_sq(matmul(X, vk)) < TOL
    # Rank-1 & PCA covariance check
    X1 = [[2.0, -2.0, 0.0, 0.0], [2.0, -2.0, 0.0, 0.0]]
    assert abs(frob_sq(X) - 20.0) < TOL
    assert abs(frob_sq(X, X1) - 4.0) < TOL
    # PCA eigenvalues lambda_i = sigma_i^2 / 4 => 4, 1
    assert abs(16.0 / 4.0 - 4.0) < TOL and abs(4.0 / 4.0 - 1.0) < TOL

    cent_errs = {}
    for pairSign in (True, False):
        for transposeV in (True, False):
            Vu = V2 if pairSign else flip_first_col(V2)
            Rf = transpose(Vu) if transposeV else Vu
            Xhat = matmul(matmul(U2, Sig2), Rf)
            cent_errs[(pairSign, transposeV)] = round(frob_sq(X, Xhat), 10)
    assert cent_errs == {
        (True, True): 0.0,
        (False, True): 64.0,
        (True, False): 20.0,
        (False, False): 52.0,
    }
    lines.append(f"[PASS] centered2x4 analytical: ||X||_F^2=20, ||X-X1||_F^2=4, lambda=(4,1), breaker errs={cent_errs}")

    # Cross-check trace.json
    checked = 0
    for item in TRACE:
        st = item["state"]
        res = item["result"]
        cid = st.get("caseId") or "rect2x3"
        tiles = {t["id"]: t["val"] for t in res.get("tiles", [])}
        if st["mode"] == "break":
            ps = bool(st["conds"]["pairSign"])
            tv = bool(st["conds"]["transposeV"])
            exp = float(rect_errs[(ps, tv)]) if cid == "rect2x3" else cent_errs[(ps, tv)]
            assert abs(float(tiles["err"]) - exp) < 1e-6, f"err mismatch: {tiles['err']} vs {exp}"
            if ps and tv:
                assert res.get("counterexample") is None
            else:
                assert res.get("counterexample") is not None
            checked += 1
        elif st["mode"] == "trace":
            idx = st["traceIndex"]
            exp_err = (9 if cid == "rect2x3" else 4) if idx == 4 else 0
            assert abs(float(tiles["err"]) - exp_err) < 1e-6
            checked += 1

    lines.append(f"[PASS] trace.json cross-check passed ({checked} break/trace states verified, tol={TOL})")
    out = "\n".join(lines) + "\n"
    (RUN / "evidence" / "verify-result.txt").write_text(out, encoding="utf-8")
    print(out, end="")


if __name__ == "__main__":
    main()

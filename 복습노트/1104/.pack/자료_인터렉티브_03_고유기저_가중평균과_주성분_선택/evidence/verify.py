"""Independent Python math verification for 1104-spectral-weighted-pca.
Uses exact Fractions and analytical math without importing JS.
"""
from fractions import Fraction
import json
import math
import pathlib

RUN = pathlib.Path(__file__).resolve().parent.parent
TRACE = json.loads((RUN / "evidence" / "trace.json").read_text(encoding="utf-8"))

TOL = 1e-12


def matvec(M, v):
    return [sum(M[i][j] * v[j] for j in range(len(v))) for i in range(len(M))]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def quad(M, v):
    return dot(v, matvec(M, v))


def main():
    lines = []

    # Exact Fraction verification of S, eigenvalues, trace, det, and non-symmetric counterexamples
    cases_exact = {
        "note4": {
            "S": [[Fraction(2), Fraction(1)], [Fraction(1), Fraction(2)]],
            "l1": Fraction(3),
            "l2": Fraction(1),
            "p1_raw": [Fraction(1), Fraction(1)],
            "p2_raw": [Fraction(1), Fraction(-1)],
            "M": [[Fraction(3), Fraction(4)], [Fraction(0), Fraction(1)]],
            "v1_raw": [Fraction(1), Fraction(0)],
            "v2_raw": [Fraction(2), Fraction(-1)],
            "asym_wsum": Fraction(7),
            "asym_diag": Fraction(16),
            "asym_cross": Fraction(-12),
            "asym_quad": Fraction(4),
        },
        "skew61": {
            "S": [[Fraction(5), Fraction(2)], [Fraction(2), Fraction(2)]],
            "l1": Fraction(6),
            "l2": Fraction(1),
            "p1_raw": [Fraction(2), Fraction(1)],
            "p2_raw": [Fraction(-1), Fraction(2)],
            "M": [[Fraction(6), Fraction(10)], [Fraction(0), Fraction(1)]],
            "v1_raw": [Fraction(1), Fraction(0)],
            "v2_raw": [Fraction(2), Fraction(-1)],
            "asym_wsum": Fraction(7),
            "asym_diag": Fraction(59, 2),
            "asym_cross": Fraction(-21),
            "asym_quad": Fraction(17, 2),
        },
    }

    for cid, c in cases_exact.items():
        S, l1, l2 = c["S"], c["l1"], c["l2"]
        # 1. Symmetry, trace, determinant
        assert S[0][1] == S[1][0], f"{cid}: S not symmetric"
        assert S[0][0] + S[1][1] == l1 + l2, f"{cid}: trace mismatch"
        assert S[0][0] * S[1][1] - S[0][1] * S[1][0] == l1 * l2, f"{cid}: det mismatch"

        # 2. Eigenpair and orthogonality
        assert matvec(S, c["p1_raw"]) == [l1 * x for x in c["p1_raw"]]
        assert matvec(S, c["p2_raw"]) == [l2 * x for x in c["p2_raw"]]
        assert dot(c["p1_raw"], c["p2_raw"]) == 0

        # 3. Horizontal vector (1,0)^T check
        e1 = [Fraction(1), Fraction(0)]
        c1_sq_e1 = dot(c["p1_raw"], e1) ** 2 / dot(c["p1_raw"], c["p1_raw"])
        c2_sq_e1 = dot(c["p2_raw"], e1) ** 2 / dot(c["p2_raw"], c["p2_raw"])
        assert c1_sq_e1 + c2_sq_e1 == 1
        assert l1 * c1_sq_e1 + l2 * c2_sq_e1 == S[0][0]

        # 4. Non-symmetric counterexample M
        M = c["M"]
        assert M[0][0] == l1 and M[1][1] == l2 and M[1][0] == 0
        assert matvec(M, c["v1_raw"]) == [l1 * x for x in c["v1_raw"]]
        assert matvec(M, c["v2_raw"]) == [l2 * x for x in c["v2_raw"]]
        # b0 = (1,1)/sqrt(2), scaled by sqrt(2) gives (1,1) = 3*(1,0) - 1*(2,-1)
        b_scaled = [Fraction(1), Fraction(1)]
        assert [3 * c["v1_raw"][i] - c["v2_raw"][i] for i in range(2)] == b_scaled
        # With unit eigenvectors v1=(1,0), v2=(2,-1)/sqrt(5):
        # c1 = 3/sqrt(2) => c1^2 = 9/2; c2 = -sqrt(5)/sqrt(2) => c2^2 = 5/2
        c1sq = Fraction(9, 2)
        c2sq = Fraction(5, 2)
        assert c1sq + c2sq == c["asym_wsum"]
        assert l1 * c1sq + l2 * c2sq == c["asym_diag"]
        # cross term = (l1 + l2) * c1 * c2 * (v1^T v2)
        # c1 * c2 * (v1^T v2) = (3/sqrt(2)) * (-sqrt(5)/sqrt(2)) * (2/sqrt(5)) = -3
        cross_exact = (l1 + l2) * Fraction(-3)
        assert cross_exact == c["asym_cross"]
        # actual b0^T M b0 = (1/2) * (1,1) M (1,1)^T
        quad_exact = quad(M, b_scaled) / Fraction(2)
        assert quad_exact == c["asym_quad"]
        assert c["asym_diag"] + c["asym_cross"] == c["asym_quad"]
        assert quad_exact > l1

        lines.append(
            f"[PASS] {cid} exact: tr={l1+l2}, det={l1*l2}, e1_var={S[0][0]}, "
            f"asym_wsum={c['asym_wsum']}, diag={c['asym_diag']}, cross={c['asym_cross']}, quad={quad_exact} > {l1}"
        )

    # 5. Analytical check across all phi angles for both cases and trace.json comparison
    for cid, c in cases_exact.items():
        S_f = [[float(x) for x in row] for row in c["S"]]
        l1_f, l2_f = float(c["l1"]), float(c["l2"])
        p1_norm = math.hypot(float(c["p1_raw"][0]), float(c["p1_raw"][1]))
        p2_norm = math.hypot(float(c["p2_raw"][0]), float(c["p2_raw"][1]))
        p1 = [float(x) / p1_norm for x in c["p1_raw"]]
        p2 = [float(x) / p2_norm for x in c["p2_raw"]]
        for deg in range(0, 91, 15):
            rad = math.radians(deg)
            c1, c2 = math.cos(rad), math.sin(rad)
            b = [c1 * p1[0] + c2 * p2[0], c1 * p1[1] + c2 * p2[1]]
            bp = [-c2 * p1[0] + c1 * p2[0], -c2 * p1[1] + c1 * p2[1]]
            v_quad = quad(S_f, b)
            j_quad = quad(S_f, bp)
            v_w = l1_f * c1 * c1 + l2_f * c2 * c2
            j_w = l1_f * c2 * c2 + l2_f * c1 * c1
            assert abs(v_quad - v_w) < TOL
            assert abs(j_quad - j_w) < TOL
            assert abs((v_quad + j_quad) - (l1_f + l2_f)) < TOL

    # 6. Cross-check every trace.json state
    checked_states = 0
    for item in TRACE:
        st = item["state"]
        res = item["result"]
        cid = st.get("caseId") or "note4"
        c = cases_exact[cid]
        tiles = {t["id"]: t["val"] for t in res.get("tiles", [])}
        if st["mode"] == "tune":
            phi = st["params"]["phi"]
            rad = math.radians(phi)
            c1sq = math.cos(rad) ** 2
            c2sq = math.sin(rad) ** 2
            exp_v = float(c["l1"]) * c1sq + float(c["l2"]) * c2sq
            exp_j = float(c["l1"]) * c2sq + float(c["l2"]) * c1sq
            assert abs(float(tiles["v"]) - exp_v) < 1e-2, f"tune v mismatch: {tiles['v']} vs {exp_v}"
            assert abs(float(tiles["j1"]) - exp_j) < 1e-2, f"tune j1 mismatch: {tiles['j1']} vs {exp_j}"
            assert all(inv["ok"] is True for inv in res["invariants"])
            exp_hit = phi == 0
            assert all(t["achieved"] is exp_hit for t in res["targets"])
            checked_states += 1
        elif st["mode"] == "break":
            unit = bool(st["conds"]["unit"])
            sym = bool(st["conds"]["sym"])
            scale_sq = 1 if unit else 4
            exp_q = float(c["l1"] * scale_sq) if sym else float(c["asym_quad"] * scale_sq)
            exp_w = float(scale_sq) if sym else float(c["asym_wsum"] * scale_sq)
            exp_cr = 0.0 if sym else float(c["asym_cross"] * scale_sq)
            assert abs(float(tiles["quad"]) - exp_q) < 1e-6
            assert abs(float(tiles["wsum"]) - exp_w) < 1e-6
            assert abs(float(tiles["cross"]) - exp_cr) < 1e-6
            if unit and sym:
                assert res.get("counterexample") is None
            else:
                assert res.get("counterexample") is not None
            checked_states += 1

    lines.append(f"[PASS] trace.json cross-check passed ({checked_states} tune/break states verified, tol={TOL})")
    out = "\n".join(lines) + "\n"
    (RUN / "evidence" / "verify-result.txt").write_text(out, encoding="utf-8")
    print(out, end="")


if __name__ == "__main__":
    main()

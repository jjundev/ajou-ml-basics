from fractions import Fraction
import json
import math
from pathlib import Path

trace_path = Path("tmp/ml-interactive/run_1202_svm/evidence/trace.json")
trace = json.loads(trace_path.read_text(encoding="utf-8"))

NOTE4_POS = [(1, 3), (3, 3)]
NOTE4_NEG = [(-1, -1), (-3, -1)]
INTRUDER_POS = [(1, 3), (4, 1)]
INTRUDER_NEG = [(-1, -1), (-3, -1)]

def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]

def norm(v):
    return math.hypot(v[0], v[1])

def tile_map(result):
    return {t["id"]: t["val"] for t in result.get("tiles", [])}

checked = 0
for entry in trace:
    st = entry["state"]
    res = entry["result"]
    tm = tile_map(res)
    mode = st["mode"]

    if mode == "bound":
        pos = INTRUDER_POS if st.get("caseId") == "intruder" else NOTE4_POS
        neg = INTRUDER_NEG if st.get("caseId") == "intruder" else NOTE4_NEG
        k = float(st["params"]["k"])
        u_norm = math.hypot(1.0, k)
        w = (1.0 / u_norm, k / u_norm)
        diff = (pos[0][0] - neg[0][0], pos[0][1] - neg[0][1])
        pair_ub = norm(diff) / 2.0
        proj_half = dot(w, diff) / 2.0
        min_pos = min(dot(w, p) for p in pos)
        max_neg = max(dot(w, n) for n in neg)
        actual_margin = (min_pos - max_neg) / 2.0

        assert abs(tm["actual_margin"] - round(actual_margin, 3)) <= 1e-3, (st, tm, actual_margin)
        assert abs(tm["proj_half"] - round(proj_half, 3)) <= 1e-3, (st, tm, proj_half)
        assert abs(tm["pair_ub"] - round(pair_ub, 3)) <= 1e-3, (st, tm, pair_ub)
        assert abs(tm["w_norm"] - 1.0) <= 1e-3
        assert actual_margin <= pair_ub + 1e-9

        # Verify intruder case truly keeps (x1, x3) as closest pair while violating H0 band
        if st.get("caseId") == "intruder":
            d_x1_x3_sq = (1 - (-1)) ** 2 + (3 - (-1)) ** 2  # 20
            for p in pos:
                for n in neg:
                    assert (p[0] - n[0]) ** 2 + (p[1] - n[1]) ** 2 >= d_x1_x3_sq
            assert actual_margin < pair_ub - 1e-3
        checked += 1

    elif mode == "rescale":
        c = Fraction(str(st["params"]["c"]))
        w = (Fraction(1) / c, Fraction(2) / c)
        b = Fraction(-2) / c
        min_signed = min(
            [w[0] * p[0] + w[1] * p[1] + b for p in NOTE4_POS]
            + [-(w[0] * n[0] + w[1] * n[1] + b) for n in NOTE4_NEG]
        )
        w_norm = math.sqrt(float(w[0] ** 2 + w[1] ** 2))
        phys_margin = float(min_signed) / w_norm
        obj_val = float(Fraction(1, 2) * (w[0] ** 2 + w[1] ** 2))

        assert abs(tm["min_signed"] - round(float(min_signed), 3)) <= 1e-3
        assert abs(tm["w_norm"] - round(w_norm, 3)) <= 1e-3
        assert abs(tm["phys_margin"] - round(math.sqrt(5), 3)) <= 1e-3
        assert abs(tm["obj_val"] - round(obj_val, 3)) <= 1e-3
        assert (-b / w[0]) == Fraction(2)
        checked += 1

    elif mode == "break_b":
        scale_b = bool(st["conds"]["scale_b"])
        w = (Fraction(1, 5), Fraction(2, 5))
        b = Fraction(-2, 5) if scale_b else Fraction(-2)
        x1_signed = w[0] * 1 + w[1] * 3 + b
        x3_signed = -(w[0] * (-1) + w[1] * (-1) + b)
        x_int = -b / w[0]
        assert x1_signed == (Fraction(1) if scale_b else Fraction(-3, 5))
        assert x_int == (Fraction(2) if scale_b else Fraction(10))
        assert abs(tm["x1_signed"] - float(x1_signed)) <= 1e-3
        assert abs(tm["x3_signed"] - float(x3_signed)) <= 1e-3
        assert abs(tm["x_intercept"] - float(x_int)) <= 1e-3
        checked += 1

print(f"MATH_VERIFY_PASS: {checked}/{len(trace)} states verified cleanly.")

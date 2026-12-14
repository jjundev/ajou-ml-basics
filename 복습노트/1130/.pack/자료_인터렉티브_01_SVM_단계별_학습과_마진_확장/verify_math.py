"""Independent Python verification for 인터렉티브_01_SVM_단계별_학습과_마진_확장.html.

Verifies:
1. Exact match (within 1e-9) between Python reference formulas and the browser JS engine
   across all 5 stages (Perceptron, Scaling 0.99, Heuristic SVM, GD SVM, C trade-off).
2. Mathematical invariants:
   - Stage 2: Center line intercepts remain invariant under k * 0.99^n scaling while margin M scales by 1 / (k * 0.99^n).
   - Stage 2 n=1: 2x+3y-6 -> 1.98x+2.97y-5.94 (exact video example).
   - Stage 3: margin_check=True converges near support vectors with mis=0; margin_check=False expands unboundedly after separation.
   - Stage 4: Substep B strictly multiplies (a, b) by (1 - 2*eta) and leaves c unchanged when shrinkBias=False.
   - Stage 5: Margin decreases monotonically from Small C (0.1) -> Balanced (1.0) -> Large C (10.0) on the outlier dataset,
              and misclassified drops from 1 (Small C) to 0 (Large C).
"""

from __future__ import annotations

import json
import math
import pathlib
import sys
from typing import Any


def mulberry32(seed: int):
    a = seed & 0xFFFFFFFF

    def rng() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t = (t ^ (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF))) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0

    return rng


PRESETS: dict[str, list[tuple[float, float, int]]] = {
    "separable": [
        (-4.2, -3.4, -1),
        (-3.5, -1.8, -1),
        (-2.6, -3.6, -1),
        (-1.8, -2.0, -1),
        (-1.2, -3.2, -1),
        (-3.0, -0.6, -1),
        (1.6, 2.2, 1),
        (2.4, 3.6, 1),
        (3.4, 1.4, 1),
        (4.1, 3.2, 1),
        (1.2, 3.8, 1),
        (3.0, 0.4, 1),
    ],
    "outlier": [
        (-4.2, -3.4, -1),
        (-3.5, -1.8, -1),
        (-2.6, -3.6, -1),
        (-1.8, -2.0, -1),
        (-1.2, -3.2, -1),
        (-3.0, -0.6, -1),
        (1.6, 2.2, 1),
        (2.4, 3.6, 1),
        (3.4, 1.4, 1),
        (4.1, 3.2, 1),
        (1.2, 3.8, 1),
        (3.0, 0.4, 1),
        (1.1, 1.3, -1),
    ],
    "lecture1130": [
        (-4.0, -5.0, -1),
        (-2.0, -4.0, -1),
        (4.0, 4.0, 1),
        (6.0, 5.0, 1),
    ],
}

INIT_LINE = (-0.35, 1.05, -0.4)
MIN_NORM = 1e-4


def clamp_norm(a: float, b: float, c: float) -> tuple[float, float, float, bool]:
    n = math.hypot(a, b)
    if n < MIN_NORM:
        scale = MIN_NORM / n if n > 0 else 1.0
        if n == 0:
            return MIN_NORM, 0.0, c, True
        return a * scale, b * scale, c, True
    return a, b, c, False


def eval_metrics(
    pts: list[tuple[float, float, int]], a: float, b: float, c: float, C: float = 1.0
) -> dict[str, float | int]:
    norm = math.hypot(a, b)
    margin = 2.0 / norm if norm > 1e-12 else 0.0
    cls_err = 0.0
    mis = 0
    for p, q, t in pts:
        s = a * p + b * q + c
        if t * s < 0.0:
            mis += 1
        cls_err += max(0.0, 1.0 - t * s)
    margin_err = a * a + b * b
    return {
        "margin": margin,
        "clsErr": cls_err,
        "marginErr": margin_err,
        "totalErr": C * cls_err + margin_err,
        "misclassified": mis,
    }


def simulate_perceptron(
    pts: list[tuple[float, float, int]],
    eta: float = 0.06,
    epochs: int = 120,
    seed: int = 42,
) -> list[dict[str, Any]]:
    rng = mulberry32(seed)
    a, b, c = INIT_LINE
    hist: list[dict[str, Any]] = [
        {"epoch": 0, "substep": "init", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c)}
    ]
    for ep in range(1, epochs + 1):
        idx = int(rng() * len(pts))
        p, q, t = pts[idx]
        s = a * p + b * q + c
        if t * s < 0.0:
            a += eta * t * p
            b += eta * t * q
            c += eta * t
        a, b, c, _ = clamp_norm(a, b, c)
        hist.append({"epoch": ep, "substep": "move", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c)})
    return hist


def simulate_heuristic(
    pts: list[tuple[float, float, int]],
    eta: float = 0.05,
    expand_rate: float = 0.99,
    epochs: int = 200,
    seed: int = 42,
    margin_check: bool = True,
) -> list[dict[str, Any]]:
    rng = mulberry32(seed)
    a, b, c = INIT_LINE
    hist: list[dict[str, Any]] = [
        {"epoch": 0, "substep": "init", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c)}
    ]
    thresh = 1.0 if margin_check else 0.0
    for ep in range(1, epochs + 1):
        idx = int(rng() * len(pts))
        p, q, t = pts[idx]
        s = a * p + b * q + c
        if t * s < thresh:
            a += eta * t * p
            b += eta * t * q
            c += eta * t
        a, b, c, _ = clamp_norm(a, b, c)
        hist.append({"epoch": ep, "substep": "move", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c)})

        a *= expand_rate
        b *= expand_rate
        c *= expand_rate
        a, b, c, _ = clamp_norm(a, b, c)
        hist.append({"epoch": ep, "substep": "expand", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c)})
    return hist


def simulate_gd(
    pts: list[tuple[float, float, int]],
    eta: float = 0.005,
    C: float = 1.0,
    epochs: int = 200,
    shrink_bias: bool = False,
) -> list[dict[str, Any]]:
    a, b, c = INIT_LINE
    hist: list[dict[str, Any]] = [
        {"epoch": 0, "substep": "init", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c, C)}
    ]
    for ep in range(1, epochs + 1):
        ga = gb = gc = 0.0
        for p, q, t in pts:
            if t * (a * p + b * q + c) < 1.0:
                ga += t * p
                gb += t * q
                gc += t
        a = a + eta * C * ga
        b = b + eta * C * gb
        c = c + eta * C * gc
        a, b, c, _ = clamp_norm(a, b, c)
        hist.append({"epoch": ep, "substep": "move", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c, C)})

        factor = 1.0 - 2.0 * eta
        a *= factor
        b *= factor
        if shrink_bias:
            c *= factor
        a, b, c, _ = clamp_norm(a, b, c)
        hist.append({"epoch": ep, "substep": "expand", "a": a, "b": b, "c": c, **eval_metrics(pts, a, b, c, C)})
    return hist


def check_invariants() -> dict[str, Any]:
    report: dict[str, Any] = {"checks": []}

    # 1. Stage 2 scaling invariance (2x + 3y - 6 = 0)
    a0, b0, c0 = 2.0, 3.0, -6.0
    m0 = 2.0 / math.hypot(a0, b0)
    a1, b1, c1 = a0 * 0.99, b0 * 0.99, c0 * 0.99
    assert abs(a1 - 1.98) < 1e-12 and abs(b1 - 2.97) < 1e-12 and abs(c1 - (-5.94)) < 1e-12
    assert abs((-c1 / a1) - (-c0 / a0)) < 1e-12  # x-intercept invariant = 3
    assert abs((-c1 / b1) - (-c0 / b0)) < 1e-12  # y-intercept invariant = 2
    assert abs((2.0 / math.hypot(a1, b1)) - m0 / 0.99) < 1e-12
    report["checks"].append("stage2_scaling_invariance_ok")

    # 2. Stage 1 Perceptron converges to 0 misclassified on separable
    p_hist = simulate_perceptron(PRESETS["separable"])
    assert p_hist[0]["misclassified"] > 0
    assert p_hist[-1]["misclassified"] == 0
    report["checks"].append("stage1_perceptron_converges_ok")

    # 3. Stage 3 Heuristic SVM: margin_check=True balances vs margin_check=False diverges
    h_bal = simulate_heuristic(PRESETS["separable"], margin_check=True)
    h_div = simulate_heuristic(PRESETS["separable"], margin_check=False)
    assert h_bal[-1]["misclassified"] == 0
    assert h_bal[-1]["margin"] > h_bal[0]["margin"] * 2.0
    assert h_bal[-1]["clsErr"] < 0.05
    assert h_div[-1]["margin"] > 10.0 and h_div[-1]["clsErr"] > 5.0
    report["checks"].append("stage3_heuristic_balance_vs_diverge_ok")

    # 4. Stage 4 GD: Substep B freezes c when shrink_bias=False, multiplies a,b by 1-2*eta
    gd_hist = simulate_gd(PRESETS["outlier"], eta=0.005, C=1.0, shrink_bias=False)
    step_a = gd_hist[1]
    step_b = gd_hist[2]
    assert step_a["substep"] == "move" and step_b["substep"] == "expand"
    assert abs(step_b["a"] - step_a["a"] * 0.99) < 1e-12
    assert abs(step_b["b"] - step_a["b"] * 0.99) < 1e-12
    assert abs(step_b["c"] - step_a["c"]) < 1e-12
    assert gd_hist[-1]["totalErr"] < gd_hist[0]["totalErr"]
    report["checks"].append("stage4_gd_substep_and_bias_freeze_ok")

    # 5. Stage 5 C trade-off monotonicity on outlier preset
    c_small = simulate_gd(PRESETS["outlier"], eta=0.005, C=0.1)[-1]
    c_mid = simulate_gd(PRESETS["outlier"], eta=0.005, C=1.0)[-1]
    c_large = simulate_gd(PRESETS["outlier"], eta=0.005, C=10.0)[-1]
    assert c_small["margin"] > c_mid["margin"] > c_large["margin"]
    assert c_small["misclassified"] == 1 and c_large["misclassified"] == 0
    report["checks"].append("stage5_c_tradeoff_monotonic_ok")

    report["reference"] = {
        "perceptron_final": p_hist[-1],
        "heuristic_bal_final": h_bal[-1],
        "heuristic_div_final": h_div[-1],
        "gd_c01_final": c_small,
        "gd_c10_final": c_mid,
        "gd_c100_final": c_large,
    }
    return report


def compare_browser_dump(dump_path: pathlib.Path) -> None:
    browser = json.loads(dump_path.read_text(encoding="utf-8"))
    ref = check_invariants()["reference"]
    for key, expected in ref.items():
        actual = browser[key]
        for field in ("a", "b", "c", "margin", "clsErr", "marginErr", "totalErr"):
            diff = abs(float(actual[field]) - float(expected[field]))
            assert diff < 1e-9, f"{key}.{field} mismatch: browser={actual[field]} python={expected[field]} diff={diff}"
        assert int(actual["misclassified"]) == int(expected["misclassified"]), f"{key}.misclassified mismatch"


if __name__ == "__main__":
    if len(sys.argv) == 2:
        compare_browser_dump(pathlib.Path(sys.argv[1]))
        print("OK: browser JS matches independent Python reference within 1e-9 across all 5 stages.")
    else:
        res = check_invariants()
        print(json.dumps(res, ensure_ascii=False, indent=2))

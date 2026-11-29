"""Compare the pilot's emitted values with an independent exact/analytic calculation.

Run with uv run python evidence/verify_1125.py PATH/TO/trace.json.
Gate 1 samples representative states. Also capture all five authored states in
both cases via Node, which supplies only the values under test.
"""
import json
import math
import subprocess
import sys
from fractions import Fraction as F
from pathlib import Path


def close(left, right, tol=2e-12):
    assert math.isclose(left, right, rel_tol=0, abs_tol=tol), (left, right, tol)


def posterior(ratio, weight):
    return ratio * weight / (ratio * weight + (1 - weight))


def kl(q, p):
    return q * math.log(q / p) + (1 - q) * math.log((1 - q) / (1 - p))


def row_probabilities(display):
    return tuple(F(part.strip()) for part in display.strip('()').split(','))


def verify_row(row):
    state, result = row["state"], row["result"]
    i = state["traceIndex"]
    fixed = state["caseId"] == "stationary"
    initial = F(1, 2)
    ratios = (F(2), F(1, 2) if fixed else F(1))
    xs = [0, math.sqrt((16 if fixed else 8) * math.log(2) / 3)]
    broad_density = [math.exp(-x*x/8) / math.sqrt(8*math.pi) for x in xs]
    for x, density, ratio in zip(xs, broad_density, ratios):
        close(math.exp(-x*x/2) / math.sqrt(2*math.pi) / density, ratio)
    first = tuple(posterior(r, initial) for r in ratios)
    assert first == (F(2, 3), F(1, 3) if fixed else F(1, 2))
    counts = (sum(first), 2 - sum(first))
    assert counts == ((1, 1) if fixed else (F(7, 6), F(5, 6)))
    updated = counts[0] / 2
    assert updated == (initial if fixed else F(7, 12))
    second = tuple(posterior(r, updated) for r in ratios)
    assert second == (first if fixed else (F(14, 19), F(7, 12)))
    weight_sequence = (initial, initial, updated, updated, updated)
    q_sequence = ((initial, initial), first, first, first, second)
    weight, q = weight_sequence[i], q_sequence[i]

    def curves(w):
        L = sum(math.log(b * (1 + w * (r - 1))) for r, b in zip(ratios, broad_density))
        gap = sum(kl(qn, posterior(r, w)) for r, qn in zip(ratios, q))
        return L, L - gap, gap

    L, B, gap = curves(weight)
    tiles = {t["id"]: t["val"] for t in result["tiles"]}
    assert F(tiles["pi"]) == weight
    for key, reference in (("likelihood", L), ("bound", B), ("gap", gap)):
        close(float(tiles[key]), reference, 0.0000500001)
    changes = {ch["id"]: ch for ch in result["changes"]}
    prev = max(0, i-1)
    assert F(changes["pi"]["before"]) == weight_sequence[prev]
    assert F(changes["pi"]["after"]) == weight
    assert row_probabilities(changes["q"]["before"]) == q_sequence[prev]
    assert row_probabilities(changes["q"]["after"]) == q
    assert changes["q"]["frozen"] == (i not in (1, 4))
    assert changes["pi"]["frozen"] == (i != 2)
    factor = math.prod((1 + updated*(r-1)) / (1 + initial*(r-1)) for r in ratios)
    assert factor == (1 if fixed else F(19, 18))
    if i == 3:
        assert F(changes["reading"]["after"]) == factor
        assert changes["reading"]["frozen"] is False

    plot = result["stage"]["plot2d"]
    upper, lower = plot["curves"][0]["points"], plot["dashedCurves"][0]["points"]
    assert len(upper) == len(lower) >= 81
    assert plot["xDomain"] == [0.1, 0.9]
    knots = [pair[0] for pair in upper]
    assert knots == sorted(set(knots)) and knots[0] == 0.1 and knots[-1] == 0.9
    assert float(initial) in knots and float(updated) in knots
    for (x, top), (other_x, bottom) in zip(upper, lower):
        assert x == other_x and top + 2e-12 >= bottom
        assert plot["yDomain"][0] <= bottom <= plot["yDomain"][1]
        assert plot["yDomain"][0] <= top <= plot["yDomain"][1]
        expected_top, expected_bottom, _ = curves(x)
        close(top, expected_top)
        close(bottom, expected_bottom)
    for point, target in zip(plot["points"], [L, B], strict=True):
        close(point["x"], weight)
        close(point["y"], target)
    close(plot["vline"]["x"], weight)
    if i in (1, 4):
        close(gap, 0)
        # At the contact, even the analytic first derivatives agree.
        ceiling_slope = sum((r-1)/(1+weight*(r-1)) for r in ratios)
        lower_slope = sum(qn/weight - (1-qn)/(1-weight) for qn in q)
        assert ceiling_slope == lower_slope
    if i == 2:
        exact_gain = sum(n * math.log(w / initial) for n, w in zip(counts, [updated, 1-updated]))
        close(B-curves(initial)[1], exact_gain)
        close(L-curves(initial)[0], math.log(factor))
        close(exact_gain + gap, math.log(factor))
        close(exact_gain, 0 if fixed else 0.0279078291368393)
        close(gap, 0 if fixed else 0.0261593921334365)
        # The old-q curve has its maximum precisely at this sampled weight.
        close(max(y for _, y in lower), B)


def main():
    trace = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    trace_rows = [row for row in trace if row["state"]["mode"] == "step"]
    assert trace_rows
    for row in trace_rows:
        verify_row(row)
    lab = Path(__file__).resolve().parents[1] / "lab.js"
    root = next(p for p in lab.parents if (p/".claude/skills/ml-interactive/assets/ml-core.js").is_file())
    script = """
const lab = require(process.argv[1]), ml = require(process.argv[2]);
const rows = [];
for (const {id:caseId} of lab.cases) for (let traceIndex=0; traceIndex<5; traceIndex++) {
  const state = {mode:'step', caseId, traceIndex};
  rows.push({state, result:lab.evaluate(state,ml)});
}
process.stdout.write(JSON.stringify(rows));
"""
    extra = subprocess.run(["node", "-e", script, str(lab), str(root/".claude/skills/ml-interactive/assets/ml-core.js")],
                           capture_output=True, check=True, encoding="utf-8")
    all_rows = json.loads(extra.stdout)
    assert {(r["state"]["caseId"], r["state"]["traceIndex"]) for r in all_rows} == {
        (c,i) for c in ("lecture", "stationary") for i in range(5)}
    for row in all_rows:
        verify_row(row)
    q1 = F(2, 3)
    joint1 = 0.5 / math.sqrt(2*math.pi)
    joint2 = joint1 / 2
    Q = q1*math.log(joint1) + (1-q1)*math.log(joint2)
    H = -q1*math.log(q1) - (1-q1)*math.log(1-q1)
    close(Q+H, math.log(joint1+joint2))
    assert (round(Q,4), round(H,4), round(Q+H,4)) == (-1.8431,0.6365,-1.2066)
    print(f"PASS {len(trace_rows)} trace records and 2 cases x 5 emitted states; all curve samples, pins, diffs, tiles and tangencies")
    print("lecture: likelihood ratio 19/18; M gain 0.0279078291 + KL 0.0261593921 = 0.0540672213")
    print("stationary: likelihood ratio 1; M gain 0 + KL 0 = 0; x1-only entropy trap confirmed")


if __name__ == "__main__":
    main()

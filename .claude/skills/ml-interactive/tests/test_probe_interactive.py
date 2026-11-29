import hashlib
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest
from playwright.sync_api import sync_playwright

SKILL = Path(__file__).resolve().parents[1]
REPO = SKILL.parents[2]
EXAMPLE = SKILL / "references/example-lab.js"
PROBE = SKILL / "scripts/probe_interactive.py"


@pytest.fixture
def stage():
    root = REPO / "tmp" / "ml-interactive"
    root.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="test-probe-", dir=root) as dirname:
        yield Path(dirname)


def build(source, output):
    subprocess.run(["node", SKILL / "scripts/build.cjs", source, output], cwd=REPO, check=True)


def probe(html, *args):
    output = html.parent / "probe.json"
    result = subprocess.run(
        [sys.executable, PROBE, html, "--out", output, *args],
        capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=REPO,
    )
    assert output.exists(), result.stderr
    return result.returncode, json.loads(output.read_text(encoding="utf-8"))


def test_example_lab_passes_all_viewports_and_themes(stage):
    html = stage / "preview.html"
    build(EXAMPLE, html)
    shots = stage / "shots"
    code, report = probe(html, "--shots", shots)
    assert (code, report["defects"]) == (0, [])
    assert report["defect_count"] == 0
    assert report["blocked_requests"] == []
    # Each viewport/theme also replays one valid slot and two accepted tactics.
    assert report["states_checked"] == 4 * 25
    assert report["sha256"] == hashlib.sha256(html.read_bytes()).hexdigest()
    assert not Path(report["html"]).is_absolute()
    for width in (1440, 375):
        for theme in ("light", "dark"):
            assert len(list(shots.glob(f"{width}-{theme}-*.png"))) == 4


def test_detects_rendered_defects_and_blocks_external_requests(stage):
    js = stage / "bad-lab.js"
    js.write_text(r"""module.exports = {
      id:'bad-ui', title:'결함 예시', archetype:'tuner', modes:[{key:'m',label:'조율'}],
      params:[{key:'c', min:0, max:1, step:1, def:0}],
      evaluate(st) { return { stage:{
        svg:'<svg viewBox="0 0 400 200" width="300"><g transform="translate(2 5)">'
          + '<path stroke="black" fill="none" d="M0 120 Q100 0 200 120"/>'
          + '<text x="95" y="65">hit</text>'
          + '<path stroke="black" d="M0 170h50 M290 140h3 M0 180h200"/>'
          + '<text x="288" y="143" class="sym">island</text>'
          + '<line x1="0" x2="95" y1="42" y2="42" stroke="none"/>'
          + '<text x="15" y="45">clear</text></g></svg>',
        matrixView:{data:[[1,2,3,4,5,6,7,8,9,10]]}},
        summary:'값을 확인해요.', tiles:[{id:'x',val:st.params.c,label:'수치'}] }; }
    };""", encoding="utf-8")
    html = stage / "bad.html"
    build(js, html)
    extra = r"""<style>
      @media(max-width:519px) {
        .stage-visuals.has-both {grid-template-columns:1fr 1fr}
        [data-theme="dark"] .stage {min-width:410px}
        [data-theme="dark"] .panel-left button {min-height:20px;height:20px}
        .lab-app[data-drawer="right"] .panel-left {display:flex}
      }
    </style><div class="card"><span>$mis</span><b>sed$</b>
    <span hidden>$hidden$</span><span class="katex-error">invalid tex</span></div>
    <img src="https://example.invalid/offline-probe.png"><script>
    addEventListener('keydown', e => { if (e.key === 'Escape') e.stopImmediatePropagation() }, true);
    console.error("synthetic console error");
    window.addEventListener('load', () => {throw Error('synthetic page error')});
    </script>"""
    html.write_text(html.read_text(encoding="utf-8").replace("</body>", extra + "</body>"), encoding="utf-8")
    code, report = probe(html, "--widths", "375", "--themes", "dark")
    defects = report["defects"]
    assert code == 1
    assert report["defect_count"] == len(defects)
    assert "https://example.invalid/offline-probe.png" in report["blocked_requests"]
    assert {d["kind"] for d in defects} >= {
        "horizontal_scroll", "container_overflow", "raw_math", "katex_error", "svg_gap",
        "touch_height", "matrix_layout", "drawer", "blocked_request",
        "console_error", "page_error", "request_failed",
    }
    drawers = [d["detail"] for d in defects if d["kind"] == "drawer"]
    assert any("expected right" in detail and "visible=left,right" in detail for detail in drawers)
    assert any("expected none" in detail and "data-drawer=right" in detail for detail in drawers)
    details = [d["detail"] for d in defects if d["kind"] == "svg_gap"]
    assert any("hit" in d for d in details)
    assert any("island" in d for d in details)
    assert not any("clear" in d for d in details)
    assert not any("hidden" in d["detail"] for d in defects if d["kind"] == "raw_math")


def test_missing_runtime_is_a_reported_defect(stage):
    html = stage / "empty.html"
    html.write_text("<html lang='ko'><title>빈 페이지</title></html>", encoding="utf-8")
    code, report = probe(html, "--widths", "375", "--themes", "light")
    assert code == 1
    assert {d["kind"] for d in report["defects"]} >= {"missing_katex", "missing_runtime"}
    assert report["states_checked"] == 0


def test_missing_input_returns_usage_error(stage):
    result = subprocess.run([sys.executable, PROBE, stage / "missing.html"], capture_output=True)
    assert result.returncode == 2
    assert b"missing.html" in result.stderr


def test_mobile_wraps_tactics_and_contains_wide_math_and_matrix(stage):
    # Widen real authored content without overriding or hiding any layout rule.
    js = stage / "wide.js"
    js.write_text(EXAMPLE.read_text(encoding="utf-8") + r"""
    workbench.setupSlots.templateTex = '\\slot{0}=' + Array(40).fill('a_i').join('+');
    const evaluate = module.exports.evaluate;
    module.exports.evaluate = function(st, ml) {
      const view = evaluate(st, ml);
      if (view.stage?.matrixView) view.stage.matrixView.data = [Array.from({length:20}, (_,i) => i)];
      return view;
    };""", encoding="utf-8")
    html = stage / "wide.html"
    build(js, html)

    with sync_playwright() as driver:
        browser = driver.chromium.launch()
        page = browser.new_page(viewport={"width": 375, "height": 812})
        page.goto(html.resolve().as_uri())
        page.evaluate("() => window.__ML_LAB__.setSlot('term', 'tu')")
        choice = page.locator("[data-choice=dot]")
        assert choice.evaluate("""button => {
            const range = document.createRange();
            range.selectNodeContents(button);
            return range.getClientRects().length > 1 && button.scrollWidth <= button.clientWidth + 1;
        }""")
        assert page.locator(".katex-display").evaluate_all(
            "nodes => nodes.some(n => n.scrollWidth > n.clientWidth + 1)"
        )
        page.evaluate("() => window.__ML_LAB__.setMode('trace')")
        assert page.locator(".matrix-scroll").evaluate("n => n.scrollWidth > n.clientWidth + 1")
        for width, stacked in [(375, True), (1050, True), (1440, False)]:
            page.set_viewport_size({"width": width, "height": 812})
            plot = page.locator(".plot2d-wrap").bounding_box()
            matrix = page.locator(".matrix-card").bounding_box()
            if stacked:
                assert matrix["y"] >= plot["y"] + plot["height"] - 1
            else:
                assert matrix["x"] >= plot["x"] + plot["width"] - 1
            assert page.evaluate("document.scrollingElement.scrollWidth - document.documentElement.clientWidth") <= 1
        browser.close()
    code, report = probe(html, "--widths", "375", "--themes", "light")
    assert (code, report["defects"]) == (0, [])


@pytest.mark.parametrize(("markup", "want"), [
    ("""<section class="card clipped" style="width:300px;overflow:hidden">
        <p style="position:relative;left:-45px">The start of this sentence is clipped.</p></section>""",
     {"container_overflow": ["clipped"]}),
    ("""<section class="card"><span style="display:inline-block">$x</span><span
        style="display:inline-block">+y$</span></section>
        <section class="card"><span style="display:contents">$visible_tex$</span></section>""",
     {"raw_math": ["$x+y$", "$visible_tex$"]}),
])
def test_visible_clipping_and_inline_math(stage, markup, want):
    js = stage / "one.js"
    js.write_text("""module.exports = {title:'한 상태', modes:[{key:'test',label:'확인'}],
                       evaluate:() => ({summary:'화면을 확인해요.'})};""", encoding="utf-8")
    html = stage / "layout.html"
    build(js, html)
    controls = """<div hidden><span style="display:contents">$hidden_text$</span></div>
        <div style="visibility:hidden"><span style="display:contents">$invisible_text$</span></div>
        <div class="matrix-scroll" style="width:40px"><button style="width:150px">긴 행렬 값</button></div>
        <div class="katex-display" style="width:40px"><span style="display:inline-block;width:150px">수식</span></div>"""
    html.write_text(html.read_text(encoding="utf-8").replace("</body>", markup + controls + "</body>"),
                    encoding="utf-8")
    code, report = probe(html, "--widths", "1440", "--themes", "light")
    assert code == 1
    assert {d["kind"] for d in report["defects"]} == set(want)
    for kind, snippets in want.items():
        details = [d["detail"] for d in report["defects"] if d["kind"] == kind]
        for snippet in snippets:
            assert any(snippet in detail for detail in details), details
    assert all("hidden_text" not in d["detail"] and "invisible_text" not in d["detail"]
               for d in report["defects"])

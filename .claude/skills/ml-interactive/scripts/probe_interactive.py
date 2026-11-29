"""Inspect each declared lab state in Chromium using only local resources."""

import argparse
import hashlib
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import Error as PlaywrightError, sync_playwright


# Compare the painted curve with the label box in the label's own coordinates.
# Bounding boxes alone falsely reject labels in the empty corners of curved paths.
MEASURE = r"""async ({theme, drawer}) => {
  await new Promise(resolve => requestAnimationFrame(resolve));
  await document.fonts.ready;
  const defects = [];
  const add = (kind, detail) => defects.push({kind, detail});
  const appDrawer = document.querySelector('.lab-app')?.dataset.drawer;
  const offscreen = new Set();
  if (drawer !== null) {
    for (const side of ['left', 'right']) {
      const panel = document.querySelector('.panel-' + side);
      if (!panel || appDrawer === side) continue;
      const rect = panel.getBoundingClientRect();
      if (rect.right <= 0 || rect.left >= innerWidth) offscreen.add(panel);
    }
  }
  const visible = el => el.checkVisibility({visibilityProperty: true, opacityProperty: true}) &&
                        !offscreen.has(el.closest('.panel-left,.panel-right'));
  const all = selector => Array.from(document.querySelectorAll(selector)).filter(visible);
  const name = el => (el.localName + '.' + Array.from(el.classList).join('.')).replace(/\.$/, '');
  if (document.documentElement.dataset.theme !== theme) add('theme', document.documentElement.dataset.theme || 'unset');
  if (drawer !== null) {
    const actual = document.querySelector('.lab-app')?.dataset.drawer;
    const shown = ['left', 'right'].filter(side => all('.panel-' + side).length);
    if (actual !== drawer || shown.join(',') !== (drawer === 'none' ? '' : drawer))
      add('drawer', 'expected ' + drawer + ', data-drawer=' + actual + ', visible=' + shown.join(','));
  }
  const scroll = document.scrollingElement.scrollWidth - document.documentElement.clientWidth;
  if (scroll > 1) add('horizontal_scroll', scroll + 'px');
  const scrollWrapper = '.matrix-scroll,.katex-display';
  const clips = new Map();
  const reported = new Set();
  function checkBounds(element, rects) {
    if (!rects.length || element.closest(scrollWrapper)) return;
    for (let parent = element; parent; parent = parent.parentElement) {
      if (!clips.has(parent)) {
        const css = getComputedStyle(parent);
        const bounded = parent.clientWidth && (css.overflowX !== 'visible' ||
          parent.matches('html,.card,.tile,.stage,.panel-left,.panel-right'));
        const box = bounded && parent.getBoundingClientRect();
        const left = box && box.left + parent.clientLeft;
        clips.set(parent, box && [left, left + parent.clientWidth]);
      }
      const bounds = clips.get(parent);
      if (!bounds || reported.has(parent)) continue;
      if (rects.some(r => r.width && (bounds[0] - r.left > 1 || r.right - bounds[1] > 1))) {
        add('container_overflow', name(parent) + ' clips ' + name(element));
        reported.add(parent);
      }
    }
  }
  for (const el of all('body *')) {
    if (el.matches('button,select,input,textarea,img,canvas,svg,.katex,.matrix-scroll,.katex-display') &&
        el.parentElement && !el.parentElement.closest('.katex,' + scrollWrapper))
      checkBounds(el.parentElement, [el.getBoundingClientRect()]);
    if (!(el instanceof HTMLElement) || el.closest('.matrix-scroll,.katex-display,.katex')) continue;
    if (el.clientWidth && el.scrollWidth - el.clientWidth > 1)
      add('container_overflow', name(el) + ' by ' + (el.scrollWidth - el.clientWidth) + 'px');
  }
  for (const el of all('button,select,.chip,[role="button"]')) {
    const h = el.getBoundingClientRect().height;
    const tabGroup = el.matches('.seg-btn') && el.closest('.mode-seg');
    const minimum = tabGroup && tabGroup.getBoundingClientRect().height >= 44 ? 40 : 44;
    if (h < minimum - 0.5) add('touch_height', name(el) + ' ' + el.innerText.trim().slice(0, 40) + ' ' + h + 'px');
  }
  for (const el of document.querySelectorAll('.katex-error')) add('katex_error', el.textContent.slice(0, 100));

  // Plain text can span inline elements. Skip hidden text and KaTeX's source/annotation.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const runs = [];
  const range = document.createRange();
  for (let node; node = walker.nextNode();) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script,style,.katex,.katex-error') || !node.data.trim()) continue;
    // display:contents has no principal box, but its direct text can still paint.
    let host = parent;
    while (host.parentElement && getComputedStyle(host).display === 'contents') host = host.parentElement;
    if (!visible(host) || getComputedStyle(parent).visibility !== 'visible') continue;
    range.selectNodeContents(node);
    const rects = Array.from(range.getClientRects()).filter(r => r.width && r.height);
    if (!rects.length) continue;
    checkBounds(parent, rects);

    let block = parent;
    while (block.parentElement && /^(inline|contents$|ruby$)/.test(getComputedStyle(block).display))
      block = block.parentElement;
    const last = runs.at(-1);
    if (last && last.block === block) last.text += node.data;
    else runs.push({block, text: node.data});
  }
  for (const {block, text} of runs) {
    for (const raw of text.matchAll(/(?<!\\)(\${1,2})([^$\n]+?)\1/g))
      add('raw_math', name(block) + ' ' + raw[0].slice(0, 100));
  }

  for (const grid of all('.stage-visuals.has-both')) {
    const plot = grid.querySelector('.plot2d-wrap')?.getBoundingClientRect();
    const matrix = grid.querySelector('.matrix-card')?.getBoundingClientRect();
    if (!plot || !matrix) { add('matrix_layout', 'missing plot or matrix'); continue; }
    const width = grid.getBoundingClientRect().width;
    const fits = width < 520 ? matrix.top >= plot.bottom - 1 : matrix.left >= plot.right - 1;
    if (!fits) add('matrix_layout', 'plot and matrix placement at ' + width + 'px');
  }

  function tooClose(label, shape) {
    const box = label.getBBox();
    const relative = label.getScreenCTM().inverse().multiply(shape.getScreenCTM());
    // Largest singular value bounds the distance travelled by a unit of path length.
    const a = relative.a**2 + relative.b**2, b = relative.c**2 + relative.d**2;
    const c = relative.a * relative.c + relative.b * relative.d;
    const scale = Math.sqrt((a + b + Math.hypot(a - b, 2*c)) / 2);
    const style = getComputedStyle(shape);
    const paintedStroke = style.stroke !== 'none' && Number(style.strokeOpacity) > 0 && parseFloat(style.strokeWidth) > 0;
    const paintedFill = shape.localName === 'path' && style.fill !== 'none' && Number(style.fillOpacity) > 0;
    if (!paintedStroke && !paintedFill) return false;
    const stroke = paintedStroke ? parseFloat(style.strokeWidth) * scale / 2 : 0;
    const threshold = 0.6 * parseFloat(getComputedStyle(label).fontSize) + stroke;
    function distance(s) {
      const p = shape.getPointAtLength(s).matrixTransform(relative);
      return Math.hypot(Math.max(box.x-p.x, 0, p.x-box.x-box.width),
                        Math.max(box.y-p.y, 0, p.y-box.y-box.height));
    }
    function overlaps(lo, hi) {
      const mid = (lo + hi) / 2;
      const d = distance(mid);
      if (d < threshold) return true;
      // Only subdivide intervals whose arc can still reach the clearance boundary.
      const radius = (hi-lo) * scale / 2;
      return radius > 0.01 && d-radius < threshold && (overlaps(lo,mid) || overlaps(mid,hi));
    }
    const length = shape.getTotalLength();
    if (!length) return false;
    if (distance(0) < threshold || distance(length) < threshold) return true;
    // A moveto jumps without travelling any arc length. Bound each continuous subpath separately.
    const pieces = (shape.getAttribute('d') || '').match(/[Mm][^Mm]*/g) || [];
    if (pieces.length <= 1) return overlaps(0, length);
    const prefix = document.createElementNS(shape.namespaceURI, 'path');
    let start = 0, data = '';
    for (const piece of pieces) {
      data += piece;
      prefix.setAttribute('d', data);
      const end = prefix.getTotalLength();
      if (end > start && overlaps(start, end)) return true;
      start = end;
    }
    return false;
  }
  for (const label of all('svg text')) {
    if (label.closest('defs,symbol') || !label.textContent.trim()) continue;
    const shapes = label.ownerSVGElement.querySelectorAll('line,path');
    for (const shape of shapes) {
      if (shape.closest('.sym,defs,symbol') || !visible(shape)) continue;
      if (tooClose(label, shape)) add('svg_gap', label.textContent + ' near ' + name(shape));
    }
  }
  return defects;
}"""


def public_url(url):
    """Local failure diagnostics need a filename, not a machine-specific user path."""
    return url.split("/")[-1] if url.startswith("file:") else url


def inspect(context, html, width, theme, report, shots):
    page = context.new_page()
    location = {"width": width, "theme": theme, "state": "load"}

    def record(kind, detail):
        report["defects"].append({**location, "kind": kind, "detail": detail})

    def deny(url):
        report["blocked_requests"].append(url)
        record("blocked_request", url)

    def route_request(route):
        url = route.request.url
        if urlsplit(url).scheme in {"file", "data", "blob"}:
            route.continue_()
        else:
            deny(url)
            route.abort()

    def route_socket(socket):
        deny(socket.url)
        socket.close()

    context.route("**/*", route_request)
    context.route_web_socket("**/*", route_socket)
    page.on("pageerror", lambda exc: record("page_error", str(exc)))
    page.on("console", lambda msg: record("console_error", msg.text) if msg.type == "error" else None)
    page.on("requestfailed", lambda req: record("request_failed", f"{public_url(req.url)} {req.failure}"))
    page.goto(html.as_uri(), wait_until="load")
    ready = page.evaluate("""() => [typeof window.katex?.render === 'function',
                                    typeof window.__ML_LAB__?.listProbeStates === 'function']""")
    if not ready[0]:
        record("missing_katex", "window.katex.render")
    if not ready[1]:
        record("missing_runtime", "window.__ML_LAB__.listProbeStates")
        return
    states = page.evaluate("() => window.__ML_LAB__.listProbeStates()")
    if not states:
        record("empty_states", "listProbeStates() returned no states")
        return
    photographed_modes = set()
    for index, state in enumerate(states):
        location["state"] = state["label"]
        try:
            page.evaluate("""([snapshot, theme]) => {
                window.__ML_LAB__.applyProbeState(snapshot);
                window.__ML_LAB__.setTheme(theme);
            }""", [state, theme])
            # Inspect the stage and the controls/content while each mobile drawer is open.
            drawers = [None] if width >= 1024 else ["none", "left", "right", "none"]
            for pos, drawer in enumerate(drawers):
                if drawer in {"left", "right"}:
                    page.evaluate("side => window.__ML_LAB__.togglePanel(side, true)", drawer)
                elif pos:
                    page.keyboard.press("Escape")
                location["drawer"] = drawer
                for defect in page.evaluate(MEASURE, {"theme": theme, "drawer": drawer}):
                    record(**defect)
                mode = state["state"]["mode"]
                if shots and pos == 0 and mode not in photographed_modes:
                    page.screenshot(path=shots / f"{width}-{theme}-{index:03}.png")
                    photographed_modes.add(mode)
            report["states_checked"] += 1
        except PlaywrightError as error:
            record("state_error", str(error))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path)
    parser.add_argument("--widths", default="1440,375")
    parser.add_argument("--themes", default="light,dark")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--shots", type=Path)
    args = parser.parse_args()
    html = args.html.resolve()
    if not html.is_file():
        parser.error(f"missing input file {html.name}")
    try:
        widths = [int(item) for item in args.widths.split(",")]
    except ValueError:
        parser.error("--widths requires comma-separated positive integers")
    if any(width <= 0 for width in widths):
        parser.error("widths must be positive")
    themes = [item.strip() for item in args.themes.split(",")]
    if any(theme not in {"light", "dark"} for theme in themes):
        parser.error("themes must be light or dark")
    report = {"html": html.name, "sha256": hashlib.sha256(html.read_bytes()).hexdigest(),
              "defect_count": 0, "defects": [], "states_checked": 0, "blocked_requests": []}
    try:
        if args.shots:
            args.shots.mkdir(parents=True, exist_ok=True)
        with sync_playwright() as driver:
            browser = driver.chromium.launch()
            for width in widths:
                for theme in themes:
                    with browser.new_context(
                        viewport={"width": width, "height": 812 if width < 1024 else 900},
                        has_touch=width < 1024, color_scheme=theme, service_workers="block",
                        reduced_motion="reduce",
                    ) as context:
                        try:
                            inspect(context, html, width, theme, report, args.shots)
                        except PlaywrightError as error:
                            report["defects"].append({"kind": "page_error", "width": width, "theme": theme,
                                                      "state": "load", "detail": str(error)})
            browser.close()
        report["defect_count"] = len(report["defects"])
        encoded = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
        if args.out:
            args.out.write_text(encoded, encoding="utf-8")
        else:
            sys.stdout.buffer.write(encoded.encode("utf-8"))
    except (OSError, PlaywrightError) as error:
        print(str(error), file=sys.stderr)
        return 2
    return int(bool(report["defects"]))


if __name__ == "__main__":
    sys.exit(main())

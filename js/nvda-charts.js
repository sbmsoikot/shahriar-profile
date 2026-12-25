/*
 * nvda-charts.js — charts for "NVIDIA Stock Sell-off: Analysis and Rebound Outlook".
 * Plain SVG, no dependencies. Each <div class="viz-plot" data-chart="..."> is drawn
 * at its own pixel width and redrawn on resize. Same validated palette as the rest
 * of the site: rust #BE4A2C + blue #2E6DA4, warm-gray context marks (always labelled).
 * All values are taken from the source article's charts.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    ink: '#17130F', soft: '#473d33', muted: '#7d7062', grid: '#E9E1D3', axis: '#cbbfa9',
    rust: '#BE4A2C', blue: '#2E6DA4', ctx: '#B7AD9F', ctxDark: '#9C9284', surface: '#FBF8F2',
  };
  const SANS = "'Spline Sans',system-ui,sans-serif";
  const MONO = "'JetBrains Mono',ui-monospace,monospace";
  const SERIF = "'Fraunces',Georgia,serif";

  function el(tag, a, p) {
    const e = document.createElementNS(NS, tag);
    for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  function tx(p, x, y, s, a) {
    const t = el('text', Object.assign({ x, y, 'font-family': SANS, 'font-size': 12, fill: C.soft }, a || {}), p);
    t.textContent = s;
    return t;
  }
  function root(box, W, H, label) {
    box.innerHTML = '';
    const s = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label }, box);
    s.style.display = 'block';
    s.style.overflow = 'visible';
    return s;
  }
  function tipper(box) {
    const t = document.createElement('div');
    t.className = 'viz-tip';
    box.appendChild(t);
    return {
      show(html, x, y) {
        t.innerHTML = html;
        t.style.opacity = 1;
        const bw = box.clientWidth, tw = t.offsetWidth, th = t.offsetHeight;
        t.style.left = Math.min(Math.max(0, x - tw / 2), bw - tw) + 'px';
        t.style.top = (y - th - 12 < 0 ? y + 14 : y - th - 12) + 'px';
      },
      hide() { t.style.opacity = 0; },
    };
  }
  function hatch(s, id, color) {
    const d = el('defs', {}, s);
    const p = el('pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, d);
    el('rect', { width: 7, height: 7, fill: '#fff' }, p);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: color, 'stroke-width': 2.4, 'stroke-opacity': 0.6 }, p);
    return `url(#${id})`;
  }
  const topRounded = (x, y, w, h, r) => {
    r = Math.min(r, h, w / 2);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  };
  const rightRounded = (x, y, w, h, r) => {
    r = Math.min(r, w, h / 2);
    return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
  };
  function hover(target, tp, html, x, y) {
    target.addEventListener('pointerenter', () => tp.show(html, x, y));
    target.addEventListener('pointerleave', () => tp.hide());
  }

  /* ---------- Revenue by quarter (columns) ---------- */
  function revenue(box, W) {
    const D = [
      ['Q1 FY26', 'Feb–Apr 2025', 'Q1', "'26", 44.1], ['Q2 FY26', 'May–Jul 2025', 'Q2', "'26", 46.7],
      ['Q3 FY26', 'Aug–Oct 2025', 'Q3', "'26", 57.0], ['Q4 FY26', 'Nov 25–Jan 26', 'Q4', "'26", 68.1],
      ['Q1 FY27', 'Feb–Apr 2026', 'Q1', "'27", 81.6], ['Q2 FY27', 'May–Jul 2026', 'Q2', "'27", 96.2],
      ['Q3 FY27', 'Aug–Oct 2026', 'Q3', "'27", 115.8], ['Q4 FY27', 'Nov 26–Jan 27', 'Q4', "'27", 130.0, 'guide'],
    ];
    const nar = W < 560, n = D.length, H = nar ? 320 : 380;
    const M = { l: nar ? 40 : 52, r: 6, t: 30, b: 46 };
    const s = root(box, W, H, 'Column chart: NVIDIA quarterly revenue rose from $44.1B in Q1 FY26 to $115.8B in Q3 FY27, with Q4 FY27 guidance of $130B.');
    const tp = tipper(box), hp = hatch(s, 'h-rev', C.rust);
    const max = 150, band = (W - M.l - M.r) / n, bw = Math.min(band * (nar ? 0.68 : 0.56), 72);
    const y = v => H - M.b - (H - M.t - M.b) * v / max, cx = i => M.l + band * i + band / 2;
    [0, 50, 100, 150].forEach(t => {
      el('line', { x1: M.l, x2: W - M.r, y1: y(t), y2: y(t), stroke: t ? C.grid : C.axis }, s);
      tx(s, M.l - 8, y(t) + 4, t ? `$${t}B` : '$0', { 'text-anchor': 'end', 'font-family': MONO, 'font-size': 10.5, fill: C.muted });
    });
    D.forEach(([a, b, as, bs, v, kind], i) => {
      const bx = cx(i) - bw / 2, by = y(v), bh = y(0) - by;
      const latest = i === 6;
      if (kind === 'guide') {
        el('path', { d: topRounded(bx + 0.75, by + 0.75, bw - 1.5, bh - 0.75, 4), fill: hp, stroke: C.rust, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, s);
        // ±3% guidance range
        el('line', { x1: cx(i), x2: cx(i), y1: y(v * 1.03), y2: y(v * 0.97), stroke: C.ink, 'stroke-width': 1.5 }, s);
        [1.03, 0.97].forEach(f => el('line', { x1: cx(i) - 5, x2: cx(i) + 5, y1: y(v * f), y2: y(v * f), stroke: C.ink, 'stroke-width': 1.5 }, s));
      } else {
        el('path', { d: topRounded(bx, by, bw, bh, 4), fill: latest ? C.rust : C.ctx }, s);
      }
      const lab = kind === 'guide' ? (nar ? '$130B' : '$130B guide') : `$${v.toFixed(1)}B`;
      tx(s, cx(i), (kind === 'guide' ? y(v * 1.03) : by) - 8, lab, { 'text-anchor': 'middle', 'font-size': nar ? 10 : 13, 'font-weight': 700, fill: kind === 'guide' ? C.rust : C.ink });
      tx(s, cx(i), H - M.b + 18, nar ? as : a, { 'text-anchor': 'middle', 'font-size': nar ? 11 : 12, 'font-weight': 600, fill: C.ink });
      tx(s, cx(i), H - M.b + 33, nar ? bs : b, { 'text-anchor': 'middle', 'font-family': MONO, 'font-size': nar ? 9.5 : 9.5, fill: C.muted });
      const prev = i ? D[i - 1][4] : null;
      const tip = `<b>${a}</b> · ${b}<br>${kind === 'guide' ? 'Guidance $130.0B (±3%)' : `$${v.toFixed(1)}B revenue`}` +
        (prev ? `<br>${v > prev ? '+' : ''}${Math.round((v / prev - 1) * 100)}% vs prior quarter` : '');
      hover(el('rect', { x: cx(i) - band / 2, y: M.t - 20, width: band, height: H - M.t - M.b + 20, fill: 'transparent' }, s), tp, tip, cx(i), by);
    });
  }

  /* ---------- Past drawdowns (two-panel bars) ---------- */
  function history(box, W) {
    const D = [
      ['2018 crypto bust', 'Oct–Dec 2018', 56, 14, 'fall'],
      ['2021–22 bear market', 'Nov 2021–Oct 2022', 66, 7, 'fall'],
      ['Summer 2024 pullback', 'Jun–Aug 2024', 27, 2.2, 'grow'],
      ['DeepSeek + tariffs', 'Jan–Apr 2025', 37, 2.7, 'grow'],
      ['AI-bubble scare', 'Oct 2025–Mar 2026', 20, 1.5, 'grow'],
      ['Mid-2026 pullback', 'May–Jul 2026', 19, 2.3, 'grow'],
      ['Now', 'Oct 6–Dec 15, 2026', 50, null, 'now'],
    ];
    const nar = W < 620;
    const L = nar ? 0 : 190, gap = nar ? 16 : 34, R = nar ? 54 : 70;
    const rowH = nar ? 62 : 46, T = 28, bh = nar ? 14 : 18;
    const H = T + D.length * rowH + 6;
    const s = root(box, W, H, 'Bar chart: NVIDIA peak-to-trough falls since 2018 and months to a new record close. The current 50% fall is the deepest since 2022.');
    const tp = tipper(box), hp = hatch(s, 'h-hist', C.rust);
    const pw = (W - L - gap - 2 * R) / 2;
    const x1 = L, x2 = L + pw + R + gap;
    const sx1 = v => pw * v / 70, sx2 = v => pw * v / 15;
    tx(s, x1, 14, nar ? 'Fall, peak to trough' : 'Peak-to-trough fall (closing prices)', { 'font-size': nar ? 11 : 12.5, 'font-weight': 700, fill: C.ink });
    tx(s, x2, 14, nar ? 'Months to new record' : 'Months from low to a new record close', { 'font-size': nar ? 11 : 12.5, 'font-weight': 700, fill: C.ink });
    if (!nar) {
      el('line', { x1: x1, x2: x1, y1: T - 2, y2: H - 4, stroke: C.axis }, s);
      el('line', { x1: x2, x2: x2, y1: T - 2, y2: H - 4, stroke: C.axis }, s);
    }
    const fill = k => (k === 'grow' ? C.blue : C.ctx);
    D.forEach(([name, when, fall, mo, k], i) => {
      const top = T + i * rowH;
      let yb;
      if (nar) {
        const nt = tx(s, 0, top + 13, name, { 'font-size': 12, 'font-weight': k === 'now' ? 700 : 600, fill: C.ink });
        let nw = 0;
        try { nw = nt.getComputedTextLength(); } catch (e) { nw = name.length * 6.5; }
        tx(s, nw + 8, top + 13, when, { 'font-family': MONO, 'font-size': 9.5, fill: C.muted });
        yb = top + 22;
        el('line', { x1: x1, x2: x1, y1: yb - 3, y2: yb + bh + 3, stroke: C.axis }, s);
        el('line', { x1: x2, x2: x2, y1: yb - 3, y2: yb + bh + 3, stroke: C.axis }, s);
      } else {
        tx(s, 0, top + 18, name, { 'font-size': 13.5, 'font-weight': k === 'now' ? 700 : 500, fill: C.ink });
        tx(s, 0, top + 34, when, { 'font-family': MONO, 'font-size': 10, fill: C.muted });
        yb = top + 12;
      }
      if (k === 'now') el('path', { d: rightRounded(x1 + 0.75, yb + 0.75, sx1(fall) - 1.5, bh - 1.5, 4), fill: hp, stroke: C.rust, 'stroke-width': 1.5 }, s);
      else el('path', { d: rightRounded(x1, yb, sx1(fall), bh, 4), fill: fill(k) }, s);
      tx(s, x1 + sx1(fall) + 7, yb + bh - 3, `−${fall}%`, { 'font-size': nar ? 11.5 : 13, 'font-weight': 700, fill: k === 'now' ? C.rust : C.ink });
      if (mo == null) {
        tx(s, x2 + 6, yb + bh - 3, nar ? 'low so far: Dec 15' : '? Low so far: Dec 15', { 'font-size': nar ? 11 : 12.5, 'font-weight': 700, fill: C.rust });
      } else {
        el('path', { d: rightRounded(x2, yb, sx2(mo), bh, 4), fill: fill(k) }, s);
        tx(s, x2 + sx2(mo) + 7, yb + bh - 3, `~${mo} mo`, { 'font-size': nar ? 11.5 : 13, 'font-weight': 600, fill: C.ink });
      }
      const tip = `<b>${name}</b> · ${when}<br>−${fall}% peak to trough<br>` +
        (mo == null ? 'No new record yet (low so far Dec 15)' : `~${mo} months from low to a new record`) +
        `<br>${k === 'grow' ? 'Revenue still growing' : k === 'fall' ? 'Revenue falling' : 'Revenue still growing'}`;
      hover(el('rect', { x: 0, y: top, width: W, height: rowH, fill: 'transparent' }, s), tp, tip, x1 + sx1(fall), yb);
    });
  }

  /* ---------- Scenarios to mid-2027 (range + midpoint) ---------- */
  function scenarios(box, W) {
    const D = [
      ['Bull case', 25, 185, 230], ['Base case', 45, 125, 185], ['Bear case', 30, 85, 125],
    ];
    const refs = [
      [119.22, 'Dec 15 low $119.22', 'Low', 1], [141.83, 'Dec 24 $141.83', 'Dec 24', 0],
      [198.07, '200-day $198.07', '200-day', 1], [239.24, 'Record $239.24', 'Record', 0],
    ];
    const nar = W < 560;
    const L = nar ? 0 : 170, Rm = nar ? 8 : 26, T = nar ? 64 : 74, rowH = nar ? 76 : 66, B = 30;
    const H = T + D.length * rowH + B;
    const s = root(box, W, H, 'Range chart: price range at end of June 2027 by scenario. Bull $185–230 (25%), base $125–185 (45%), bear $85–125 (30%). Probability-weighted midpoint about $153.');
    const tp = tipper(box);
    const lo = 80, hi = 250;
    const x = v => L + (W - L - Rm) * (v - lo) / (hi - lo);
    const base = H - B;
    el('line', { x1: L, x2: W - Rm, y1: base, y2: base, stroke: C.axis }, s);
    [100, 125, 150, 175, 200, 225, 250].forEach(v => {
      if (nar && v % 50 !== 0) return;
      tx(s, x(v), base + 18, `$${v}`, { 'text-anchor': 'middle', 'font-family': MONO, 'font-size': 10.5, fill: C.muted });
    });
    refs.forEach(([v, long, short, row]) => {
      el('line', { x1: x(v), x2: x(v), y1: T - 22 + (row ? 14 : 0), y2: base, stroke: C.ctxDark, 'stroke-dasharray': '3 4' }, s);
      tx(s, x(v) - 4, T - 28 + (row ? 14 : 0), nar ? short : long, { 'text-anchor': 'end', 'font-family': MONO, 'font-size': nar ? 9.5 : 10.5, fill: C.soft });
    });
    const wx = x(153);
    el('line', { x1: wx, x2: wx, y1: T - 50, y2: base, stroke: C.rust, 'stroke-width': 2.5 }, s);
    tx(s, wx, T - 56, nar ? 'Weighted ~$153' : 'Probability-weighted ~$153', { 'text-anchor': 'middle', 'font-size': nar ? 11.5 : 13, 'font-weight': 700, fill: C.rust });
    D.forEach(([name, p, a, b], i) => {
      const yc = T + i * rowH + rowH / 2 + (nar ? 8 : 0), mid = (a + b) / 2;
      if (nar) {
        tx(s, 0, yc - 16, `${name} · ${p}% · $${a}–${b}`, { 'font-size': 12, 'font-weight': 700, fill: C.ink, stroke: C.surface, 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
      } else {
        tx(s, 0, yc - 3, name, { 'font-size': 14, 'font-weight': 700, fill: C.ink });
        tx(s, 0, yc + 15, `${p}% chance · $${a}–${b}`, { 'font-family': MONO, 'font-size': 10.5, fill: C.muted });
      }
      el('line', { x1: x(a), x2: x(b), y1: yc, y2: yc, stroke: C.ctx, 'stroke-width': nar ? 9 : 11, 'stroke-linecap': 'round' }, s);
      el('circle', { cx: x(mid), cy: yc, r: nar ? 6.5 : 8, fill: C.ink, stroke: C.surface, 'stroke-width': 2 }, s);
      hover(el('rect', { x: 0, y: yc - rowH / 2, width: W, height: rowH, fill: 'transparent' }, s), tp,
        `<b>${name}</b> · ${p}% chance<br>$${a}–$${b} by end of June 2027<br>Midpoint ~$${mid.toFixed(0)}`, x(mid), yc - 8);
    });
  }

  const charts = { revenue, history, scenarios };
  function render(box, force) {
    const W = Math.round(box.clientWidth);
    if (!W || (!force && box._w === W) || !charts[box.dataset.chart]) return;
    box._w = W;
    charts[box.dataset.chart](box, W);
  }
  function init() {
    const boxes = Array.from(document.querySelectorAll('.viz-plot[data-chart]'));
    boxes.forEach(b => render(b));
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(es => es.forEach(e => render(e.target)));
      boxes.forEach(b => ro.observe(b));
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => boxes.forEach(b => render(b, true)));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

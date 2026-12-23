// The chart: reading a cell, the order of the rows, the line at 0.15. The table in the page holds all numbers.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], M = '\u2212', FLOOR = 0.15, G = [2, 3, 5, 10];
  const num = (e) => +e.textContent.replace(M, '-'), say = (v, d = 3) => v.toFixed(d).replace('-', M), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const map = $('#map'), body = map.tBodies[0], cut = $('.cut', body), sheet = $('.sheet'), read = $('#reading'), order = $('#order');
  const rows = $$('tr[data-i]', body).map((tr) => {
    const c = [...tr.cells], v = c.slice(1, 5).map(num);
    return { tr, cells: c.slice(1), hi: tr.classList.contains('hi'), name: $('b', c[0]).textContent, layer: +$('span', c[0]).textContent.replace('layer ', ''), v, gain: num($('span', c[5])), frac: num($('span', c[6])) };
  });
  let shown = rows, at = null;

  /* one cell in words */
  function show(r, c, focus) {
    const td = r.cells[c]; if (at) { at.r.tr.classList.remove('on'); at.td.classList.remove('on'); at.td.tabIndex = -1; }
    at = { r, c, td }; r.tr.classList.add('on'); td.classList.add('on'); td.tabIndex = 0; if (focus) td.focus();
    const where = `${r.name}, layer ${r.layer}`, side = r.hi ? 'above' : 'below'; let head, big, cls = '', text;
    if (c < 4) {
      const v = r.v[c]; head = `${where}, ${G[c]} edits merged`; big = `<i>ρ</i> = ${say(v)}`; cls = td.classList[0];
      text = v < -FLOOR ? 'Below zero: here closer keys go with smaller drops, so the angle points the other way.' : v < 0 ? 'Close to zero: here the angle says little about the damage.' : v < FLOOR ? 'Below the floor of 0.15: here the angle says little about the damage.' : 'Above the floor of 0.15: here closer keys go with larger drops, so the angle warns of damage.';
      if (v === FLOOR) text = text.replace('Above', 'At');
    } else if (c === 4) { head = `${where}, gain`; big = $('span', td).textContent; text = `The median size of the drop, divided by the relative dose. This cell lies ${side} the cut at 8; ${say(r.frac * 100, 1)} % of its drops are below zero.`; }
    else { head = `${where}, share below zero`; big = $('span', td).textContent; text = `In ${say(r.frac * 100, 1)} % of the merges the other edit raised the target logit instead of lowering it.`; }
    read.innerHTML = `<p class="at">${head}</p><p class="rho ${cls}">${big}</p><p>${text}</p>`;
  }
  const find = (td) => { const r = rows.find((x) => x.tr === td.parentNode); return r ? [r, r.cells.indexOf(td)] : null; };
  const pick = (e, focus) => { const td = e.target.closest('td'), f = td && find(td); if (f && f[1] >= 0) show(f[0], f[1], focus); };
  body.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') pick(e); });
  body.addEventListener('click', (e) => pick(e, true)); body.addEventListener('focusin', (e) => { if (!at || e.target !== at.td) pick(e); });
  body.addEventListener('keydown', (e) => {
    const f = e.target.closest('td') && find(e.target.closest('td')); if (!f) return; let r = shown.indexOf(f[0]), c = f[1];
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], PageUp: [-6, 0], PageDown: [6, 0] }[e.key];
    if (step) { r += step[0]; c += step[1]; } else if (e.key === 'Home') { c = 0; if (e.ctrlKey) r = 0; } else if (e.key === 'End') { c = 5; if (e.ctrlKey) r = 21; } else return;
    e.preventDefault(); show(shown[Math.max(0, Math.min(21, r))], Math.max(0, Math.min(5, c)), true);
  });

  /* the line at 0.15: walks along the edges between cells above and below it, with round corners */
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'iso'; svg.setAttribute('aria-hidden', 'true'); const line = document.createElementNS(svg.namespaceURI, 'path'); svg.append(line); sheet.append(svg);
  function iso() {
    const o = svg.getBoundingClientRect(), z = sheet.getBoundingClientRect().width / sheet.offsetWidth || 1; let d = '';
    for (const part of cut.hidden ? [shown] : [shown.filter((r) => r.hi), shown.filter((r) => !r.hi)]) {
      const box = part.map((r) => r.cells.slice(0, 4).map((c) => c.getBoundingClientRect())), n = part.length;
      const X = (x) => ((x ? box[0][x - 1].right : box[0][0].left) - o.left) / z, Y = (y) => ((y ? box[y - 1][0].bottom : box[0][0].top) - o.top) / z, inside = (x, y) => part[y]?.v[x] >= FLOOR;
      const E = new Map(), add = (a, b) => { const k = a.join(), l = b.join(); (E.get(k) || E.set(k, new Set()).get(k)).add(l); (E.get(l) || E.set(l, new Set()).get(l)).add(k); };
      for (let y = 0; y < n; y++) for (let x = 0; x < 4; x++) { if (x < 3 && inside(x, y) !== inside(x + 1, y)) add([x + 1, y], [x + 1, y + 1]); if (y < n - 1 && inside(x, y) !== inside(x, y + 1)) add([x, y + 1], [x + 1, y + 1]); }
      const next = (from, k) => {
        const s = [...E.get(k)]; if (s.length < 2) return s[0]; const [fx, fy] = from.split(',').map(Number), [x, y] = k.split(',').map(Number);   // four lines meet: stay with the same cell
        const tl = inside(x - 1, y - 1), want = fx === x ? [(fy < y) === tl ? x - 1 : x + 1, y] : [x, (fx < x) === tl ? y - 1 : y + 1]; return s.includes(want.join()) ? want.join() : s[0];
      };
      const cutEdge = (a, b) => { for (const [k, l] of [[a, b], [b, a]]) { E.get(k).delete(l); if (!E.get(k).size) E.delete(k); } };
      while (E.size) {
        const start = [...E.keys()].find((k) => E.get(k).size === 1) || E.keys().next().value, run = [start]; let k = start, l = [...E.get(k)][0];
        for (;;) { cutEdge(k, l); run.push(l); if (!E.has(l)) break; const m = next(k, l); k = l; l = m; if (l === undefined) break; }
        const closed = run[0] === run[run.length - 1], P = run.map((q) => { const [x, y] = q.split(',').map(Number); return [X(x), Y(y)]; }); if (closed) { P.pop(); }
        const m = P.length, mid = (a, b, r) => { const D = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(r, D / 2) / D; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }, f = (p) => p.map((q) => q.toFixed(1)).join(' ');
        d += closed ? `M${f(mid(P[0], P[1], 12))}` : `M${f(P[0])}`;
        for (let i = 1; i < (closed ? m + 1 : m - 1); i++) { const a = P[i - 1], b = P[i % m], c = P[(i + 1) % m]; d += `L${f(mid(b, a, 12))}Q${f(b)} ${f(mid(b, c, 12))}`; }
        d += closed ? 'Z' : `L${f(P[m - 1])}`;
      }
    }
    line.setAttribute('d', d);
  }

  /* the order of the rows */
  const by = { gain: (a, b) => b.gain - a.gain, frac: (a, b) => b.frac - a.frac, name: (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true, sensitivity: 'base' }) || a.layer - b.layer };
  G.forEach((g, i) => { by[g] = (a, b) => b.v[i] - a.v[i]; });
  function sort(key) {
    const before = new Map(rows.map((r) => [r, r.tr.getBoundingClientRect().top])); shown = [...rows].sort(by[key]); order.value = key;
    shown.forEach((r) => body.append(r.tr)); cut.hidden = key !== 'gain'; if (!cut.hidden) body.insertBefore(cut, shown.find((r) => !r.hi).tr);
    $$('thead [data-sort]', map).forEach((b) => { if (b.dataset.sort === key) b.parentNode.setAttribute('aria-sort', key === 'name' ? 'ascending' : 'descending'); else b.parentNode.removeAttribute('aria-sort'); });
    iso(); if (calm.matches) return;
    for (const r of rows) { const dy = before.get(r) - r.tr.getBoundingClientRect().top; if (dy) r.tr.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
    svg.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], 620);
  }
  map.tHead.addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (b) sort(b.dataset.sort); });
  order.addEventListener('change', () => sort(order.value));
  $('#plain').addEventListener('click', (e) => { const bare = map.classList.toggle('bare'); sheet.classList.toggle('bare', bare); e.target.textContent = bare ? 'Show the colours again' : 'Show plain numbers without colours'; });
  show(rows[18], 0); iso(); new ResizeObserver(iso).observe(map); document.fonts?.ready.then(iso);
})();

// Two keys on a compass: v (k · k′) = v cos θ
(() => {
  const $ = (s) => document.querySelector(s), M = '\u2212', C = 230, R = 156, grab = $('#grab'), range = $('#angle'), svg = grab.ownerSVGElement; let side = 1;
  const pt = (a, r) => [C + side * r * Math.sin(a * Math.PI / 180), C - r * Math.cos(a * Math.PI / 180)].map((x) => x.toFixed(1)), set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  function draw(a) {
    const c = Math.cos(a * Math.PI / 180), v = Math.abs(c) < 0.005 ? 0 : c, foot = C - R * c, t = Math.abs(v).toFixed(2), pc = Math.round(Math.abs(v) * 100), s = v < 0 ? M : '';
    set($('#k2'), { transform: `rotate(${side * a} ${C} ${C})` }); const [x, y] = pt(a, R + 2); set(grab, { cx: x, cy: y, 'aria-valuenow': a, 'aria-valuetext': `${a} degrees, cosine ${v.toFixed(2)}` });
    set($('#arc'), { d: a ? `M${pt(0, 46)}A46 46 0 0 ${side > 0 ? 1 : 0} ${pt(a, 46)}` : 'M0 0' }); set($('#drop'), { d: `M${pt(a, R)}L${C} ${foot.toFixed(1)}` });
    set($('#part'), { d: `M${C} ${C}V${foot.toFixed(1)}`, class: v < 0 ? 'share neg' : 'share' });
    const l = pt(a, 100), t2 = a * Math.PI / 180, n = a > 140 ? -25 : 25; set($('#k2lab'), { x: (+l[0] + side * n * Math.cos(t2)).toFixed(1), y: (+l[1] + n * Math.sin(t2) + 8).toFixed(1) });
    const h = pt(a / 2, Math.min(118, Math.max(66, 22 / Math.sin(a * Math.PI / 360 || 1)))); set($('#thlab'), { x: h[0], y: +h[1] + 7, visibility: a < 22 ? 'hidden' : 'visible' });
    set($('#coslab'), { x: C - side * 16, y: ((C + foot) / 2 + 6).toFixed(1), 'text-anchor': side > 0 ? 'end' : 'start', visibility: Math.abs(v) < 0.14 ? 'hidden' : 'visible' }); $('#coslab').textContent = s + t;
    $('#angleOut').textContent = a + '°'; range.value = a; const b = $('#arrives'); b.style.setProperty('--w', Math.abs(v)); b.className = v < 0 ? 'neg' : '';
    $('#share').textContent = `cos ${a}° = ${s}${t}: ` + (!pc ? 'the second fact receives none of the change.' : v < 0 ? `the second fact receives ${pc} % of the change, with the opposite sign.` : pc === 100 ? 'the second fact receives the whole change meant for the first.' : `the second fact receives ${pc} % of the change meant for the first.`);
  }
  const turn = (e) => { const r = svg.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height / 2 - e.clientY; let a = Math.round(Math.atan2(Math.abs(dx), dy) * 180 / Math.PI); if (a > 2 && a < 178) side = dx < 0 ? -1 : 1; draw(a); };
  grab.addEventListener('pointerdown', (e) => { grab.setPointerCapture(e.pointerId); grab.classList.add('held'); }); grab.addEventListener('pointermove', (e) => { if (grab.hasPointerCapture(e.pointerId)) turn(e); });
  for (const n of ['pointerup', 'pointercancel']) grab.addEventListener(n, () => grab.classList.remove('held'));
  grab.addEventListener('keydown', (e) => { const a = +range.value, k = { ArrowRight: a + 1, ArrowUp: a + 1, ArrowLeft: a - 1, ArrowDown: a - 1, PageUp: a + 15, PageDown: a - 15, Home: 0, End: 180 }[e.key]; if (k === undefined) return; e.preventDefault(); draw(Math.max(0, Math.min(180, k))); });
  range.addEventListener('input', () => draw(+range.value)); draw(35);
})();

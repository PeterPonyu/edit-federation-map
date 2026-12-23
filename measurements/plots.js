// The five plots, drawn from the numbers in the page. Pointing at a line, or choosing a cell, marks it in all plots and in the table.
(() => {
  const D = JSON.parse(document.getElementById('data').textContent), C = D.cells, G = [2, 3, 5, 10, 20], M = '\u2212', NS = 'http://www.w3.org/2000/svg', $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const el = (t, a, p, x) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; if (p) p.append(e); return e; };
  const reg = (c) => (c.gain >= 8 ? 'hi' : 'lo'), phi = (c) => c.n.startsWith('Phi'), short = (c) => `${c.n.replace('Nemo-Base-2407', 'Nemo-12B').replace('gpt-neox-20b', 'GPT-NeoX-20B')} L${c.l}`, n1 = (v) => v.toFixed(1).replace('-', M), at = (n, l) => C.findIndex((c) => c.n === n && c.l === l);
  const cross = (x, y, r) => `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, plus = (x, y, r) => `M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`, box = (x, y, r) => `M${x - r} ${y - r}h${2 * r}v${2 * r}h${-2 * r}z`;
  const FAM = [['Llama', /^Llama/, (x, y) => `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0z`, 1], ['Qwen', /^Qwen/, (x, y) => box(x, y, 5), 1], ['Mistral', /^Mistral/, (x, y) => `M${x} ${y - 6.5}l6.5 11.5h-13z`, 1], ['Gemma', /^gemma/, (x, y) => plus(x, y, 6.5)], ['Phi', /^Phi/, (x, y) => plus(x, y, 6.5) + cross(x, y, 4.6)], ['GPT-2', /^gpt2/, (x, y) => cross(x, y, 5)], ['GPT-NeoX', /^gpt-neox/, (x, y) => box(x, y, 6) + cross(x, y, 6)]];
  let pinned = null, on = null; const views = [];

  /* a frame with its scales: titles stand level above the axis, labels at the line ends */
  function frame(host, H, o) {
    host.textContent = ''; const W = Math.max(260, Math.round(host.clientWidth)), small = W < 560, m = { l: o.l || 46, r: small ? 10 : o.r, t: 34, b: 50 }, s = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, host);
    const X = (v) => m.l + (o.x(v) - o.x(o.xd[0])) / (o.x(o.xd[1]) - o.x(o.xd[0])) * (W - m.l - m.r), Y = (v) => H - m.b - (o.y(v) - o.y(o.yd[0])) / (o.y(o.yd[1]) - o.y(o.yd[0])) * (H - m.t - m.b), grid = el('g', { class: 'grid' }, s);
    for (const [v, t, c] of o.ys) { el('path', { d: `M${m.l} ${Y(v).toFixed(1)}H${W - m.r}`, class: c }, grid); el('text', { x: m.l - 8, y: Y(v) + 5, class: c === 'floor' ? 'end floort' : 'end' }, grid, t); }
    for (const [v, t] of o.xs) { el('path', { d: `M${X(v).toFixed(1)} ${H - m.b}v6`, class: 'tick' }, grid); el('text', { x: X(v), y: H - m.b + 23, class: 'mid' }, grid, t); }
    el('path', { d: `M${m.l} ${H - m.b}H${W - m.r}`, class: 'base' }, grid); el('text', { x: 0, y: 17, class: 'title' }, grid, o.yt); el('text', { x: W - m.r, y: H - 6, class: 'title end' }, grid, o.xt); return { s, X, Y, W, H, m, small };
  }
  const ends = (c, f, x, y, extra = '') => el('text', { x: f.small ? f.W - f.m.r - 2 : x + 11, y: f.small ? y - 9 : y + 5, class: `name ${reg(c)}t ${f.small ? 'end' : ''} ${extra}` }, f.s, short(c));

  /* lines over the group size: cross-talk, dose, partial correlation */
  function lines(host, H, o, get, names, sel = C.map((c, i) => i)) {
    const f = frame(host, H, o), pts = [];
    for (const i of sel) {
      const c = C[i], v = get(c); if (!v) continue; const p = G.map((g, k) => (v[k] == null ? null : [f.X(g), f.Y(v[k])])).filter(Boolean), g = el('g', { class: `line ${reg(c)}${o.old && phi(c) ? ' old' : ''}`, 'data-i': i }, f.s);
      if (o.band && c.e[0][1] != null) el('path', { d: 'M' + c.e.map((q, k) => `${f.X(G[k]).toFixed(1)} ${f.Y(q[1]).toFixed(1)}`).join('L') + 'L' + c.e.map((q, k) => `${f.X(G[k]).toFixed(1)} ${f.Y(q[2]).toFixed(1)}`).reverse().join('L') + 'Z', class: 'band' }, g);
      el('path', { d: 'M' + p.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L'), class: 'path' }, g); p.forEach((q, k) => el('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: 3.4, class: o.band && c.e[k][3] ? 'sat' : 'dot' }, g)); pts.push([i, p]);
    }
    const free = f.small ? names.slice(0, o.few ?? 1) : names, tag = free.map((i) => { const p = pts.find((z) => z[0] === i)[1], q = p[p.length - 1]; return [i, q[0], q[1]]; }).sort((a, b) => a[2] - b[2]); tag.forEach((q, k) => { if (k && !f.small) q[2] = Math.max(q[2], tag[k - 1][2] + 17); ends(C[q[0]], f, q[1], q[2], 'fixed'); });
    views.push({ f, near: (x, y) => { let best = null, d = 30; for (const [i, p] of pts) for (let k = 1; k < p.length; k++) { const [a, b] = [p[k - 1], p[k]]; if (x < a[0] - 12 || x > b[0] + 12) continue; const t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), e = Math.abs(a[1] + t * (b[1] - a[1]) - y); if (e < d) { d = e; best = i; } } return best; }, label: (i) => { const q = pts.find((z) => z[0] === i); return q && !free.includes(i) ? ends(C[i], f, ...q[1][q[1].length - 1]) : null; } });
  }
  const log = Math.log, gx = { x: log, xd: [2, 20], xs: G.map((g) => [g, g]), xt: 'edits merged, g (log scale)' }, same = (v) => v;
  const draw = {
    gain(h) {
      const f = frame(h, h.clientWidth < 560 ? 400 : 440, { x: log, xd: [0.07, 80], xs: [[0.1, '0.1'], [1, '1'], [3, '3'], [8, '8'], [30, '30']], y: same, yd: [-0.02, 0.9], ys: [0, 0.2, 0.4, 0.6, 0.8].map((v) => [v, n1(v)]), yt: 'Share of drops below zero', xt: 'gain (log scale)', l: 40, r: 12 }), pts = [];
      el('path', { d: `M${f.X(8)} ${f.m.t}V${f.H - f.m.b}`, class: 'cutline' }, f.s); el('path', { d: `M${f.m.l} ${f.Y(0.5)}H${f.W - f.m.r}`, class: 'half' }, f.s);
      C.forEach((c, i) => { const x = f.X(c.gain), y = f.Y(c.frac), fam = FAM.find((q) => q[1].test(c.n)), g = el('g', { class: `line ${reg(c)}`, 'data-i': i }, f.s); if (c.ci) el('path', { d: `M${f.X(c.ci[0]).toFixed(1)} ${y.toFixed(1)}H${f.X(c.ci[1]).toFixed(1)}M${x.toFixed(1)} ${f.Y(c.ci[2]).toFixed(1)}V${f.Y(c.ci[3]).toFixed(1)}`, class: 'ci' }, g); el('path', { d: fam[2](+x.toFixed(1), +y.toFixed(1)), class: fam[3] ? 'full' : 'open' }, g); pts.push([i, x, y]); });
      const text = (i, k = '') => { const [, x, y] = pts[i], left = x > f.W * 0.62, up = k && C[i].n === 'gpt2-xl'; return el('text', { x: x + (up ? 0 : left ? (k ? 8 : -12) : 12), y: y + (up ? -12 : left && k ? -11 : 5), class: `name ${reg(C[i])}t ${up ? 'mid' : left ? 'end' : ''} ${k}` }, f.s, short(C[i])); }, names = [at('Qwen2.5-14B', 36), at('gpt2-xl', 36), at('gpt-neox-20b', 33), at('Llama-3.2-1B', 8)]; names.forEach((i) => text(i, 'fixed'));
      const lx = f.m.l + 16, key = el('g', { class: 'fam' }, f.s); FAM.forEach((q, k) => { const y = f.H - f.m.b - 12 - (6 - k) * 20; el('path', { d: q[2](lx, y - 5), class: q[3] ? 'full' : 'open' }, key); el('text', { x: lx + 14, y }, key, q[0]); });
      views.push({ f, near: (x, y) => { let b = null, d = 34; for (const [i, a, c] of pts) { const e = Math.hypot(a - x, c - y); if (e < d) { d = e; b = i; } } return b; }, label: (i) => (names.includes(i) ? null : text(i)) });
    },
    cross(h) { lines(h, h.clientWidth < 560 ? 400 : 440, { ...gx, y: same, yd: [-0.78, 0.65], ys: [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((v) => [v, v ? n1(v) : '0', v ? '' : 'zero']), yt: 'ρ between cross-term and drop', r: 168, old: 1 }, (c) => c.b, [at('gpt2-xl', 36), at('Llama-3.1-8B', 24), at('Mistral-Nemo-Base-2407', 30), at('Qwen2.5-14B', 36)]); },
    dose(h) { lines(h, h.clientWidth < 560 ? 400 : 440, { ...gx, y: log, yd: [0.0022, 26], ys: [0.003, 0.03, 0.3, 3, 20].map((v) => [v, String(v)]), yt: 'Median |drop| per edit, logits (log scale)', r: 168, l: 50, old: 1 }, (c) => c.d, [at('gpt-neox-20b', 33), at('Llama-3.2-1B', 12), at('Llama-3.1-8B', 24), at('Qwen2.5-14B', 36)]); },
    partial(h) {
      h.textContent = ''; const o = { ...gx, y: same, yd: [-0.55, 0.68], ys: [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6].map((v) => [v, v ? v.toFixed(2).replace('-', M) : '0', v === 0.15 ? 'floor' : v ? '' : 'zero']), l: 52, band: 1, r: 168 };
      for (const [k, t] of [['hi', 'Gain 8 and above: partial ρ'], ['lo', 'Gain below 8: partial ρ']]) { const d = document.createElement('div'); h.append(d); lines(d, h.clientWidth < 560 ? 380 : 430, { ...o, yt: t }, (c) => c.e.map((q) => q[0]), k === 'hi' ? [at('Llama-3.1-8B', 24), at('Qwen2.5-1.5B', 14)] : [at('Qwen2.5-3B', 27), at('Qwen2.5-14B', 36)], C.map((c, i) => i).filter((i) => reg(C[i]) === k)); }
    },
    admit(h) {
      h.textContent = ''; const W = Math.max(260, h.clientWidth), small = W < 560, l = small ? 4 : 132, r = 52, H = small ? 420 : 440, s = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, h), X = (v) => l + v / 0.85 * (W - l - r), top = 34, step = (H - top - 50) / 4, bh = small ? 23 : 27;
      const grid = el('g', { class: 'grid' }, s); el('text', { x: 0, y: 17, class: 'title' }, grid, 'Damage avoided per admitted edit, logits'); for (const v of [0, 0.25, 0.5, 0.75]) { el('path', { d: `M${X(v)} ${top}V${H - 44}`, class: v ? '' : 'base' }, grid); el('text', { x: X(v), y: H - 22, class: v ? 'mid' : small ? '' : 'mid' }, grid, v ? v.toFixed(2) : '0'); }
      D.adm.forEach(([t, geo, mag, seeds], k) => {
        const y = top + k * step + (small ? 24 : 8), a = y, b = y + bh + 5; el('text', { x: small ? X(0) + 2 : l - 12, y: small ? y - 6 : y + bh + 8, class: small ? 'row' : 'row end' }, s, t);
        el('rect', { x: X(0), y: a, width: Math.max(1.5, X(geo) - X(0)), height: bh, class: 'geo' }, s); el('rect', { x: X(0), y: b, width: Math.max(1.5, X(mag) - X(0)), height: bh, class: 'magn' }, s);
        const big = geo > 0.1, val = (x, yy, c, v, w) => { const t = el('text', { x, y: yy + bh / 2 + 6, class: `val ${c}` }, s, v.toFixed(2)); if (!k) el('tspan', { dx: 7 }, t, w); };
        val(big ? X(0) + 10 : X(Math.max(...seeds)) + 11, a, big ? 'in' : '', geo, 'by key geometry'); val(big ? X(0) + 10 : X(Math.max(...seeds)) + 11, b, '', mag, small ? 'by magnitude' : 'by magnitude alone');
        for (const v of seeds) el('circle', { cx: X(v), cy: a + bh / 2, r: 4.5, class: 'seed' }, s);
      });
    }
  };
  const tags = []; function mark(i) {
    if (on === i) return; on = i; $$('.line.on,.plain tr.on').forEach((e) => e.classList.remove('on')); tags.splice(0).forEach((e) => e.remove()); $('.plots').classList.toggle('picked', i != null); $$('.name.keep').forEach((e) => e.classList.remove('keep')); if (i == null) return;
    $$(`.line[data-i="${i}"]`).forEach((e) => { e.classList.add('on'); e.parentNode.append(e); }); for (const v of views) { const t = v.label(i); if (t) tags.push(t); } $$('.name.fixed').forEach((e) => { if (e.textContent === short(C[i])) { e.classList.add('keep'); e.parentNode.append(e); } }); $(`.plain tr[data-i="${i}"]`).classList.add('on');
  }
  const cell = $('#cell'), pin = (i) => { pinned = i; cell.value = i == null ? '' : i; on = -1; mark(i); };
  function all() { views.length = 0; $$('.plot').forEach((h) => draw[h.dataset.plot](h)); for (const v of views) { const s = v.f.s, where = (e) => { const r = s.getBoundingClientRect(); return v.near((e.clientX - r.left) * v.f.W / r.width, (e.clientY - r.top) * v.f.H / r.height); }; s.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mark(where(e) ?? pinned); }); s.addEventListener('pointerleave', () => mark(pinned)); s.addEventListener('click', (e) => { const i = where(e); pin(i === pinned ? null : i); }); } on = -1; mark(pinned); }
  cell.addEventListener('change', () => pin(cell.value === '' ? null : +cell.value)); $('.plain tbody').addEventListener('click', (e) => { const i = +e.target.closest('tr').dataset.i; pin(i === pinned ? null : i); });
  let w = 0; new ResizeObserver(() => { const x = $('.plots').clientWidth; if (x !== w) { w = x; all(); } }).observe($('.plots'));
})();

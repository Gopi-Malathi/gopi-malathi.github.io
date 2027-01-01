/* One map, seven territories. Seams follow real streets and the real shoreline; each territory has its own drawing style. */
(() => {
  const D = window.OSM, B = OsmMap.buildings, R = OsmMap.roads, trace = OsmMap.trace, FAR = 9000;
  const dec = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x, y]); } return o; };
  const path = (pts, close = true) => { const p = new Path2D(); trace(p, pts, close); return p; }, many = l => { const p = new Path2D(); l.forEach(a => trace(p, dec(a), true)); return p; };
  const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };

  // ---- seams (units: half metres)
  const shore = dec(D.land[0]), near = (x, y) => shore.reduce((m, p, i) => Math.hypot(p[0] - x, p[1] - y) < m[0] ? [Math.hypot(p[0] - x, p[1] - y), i] : m, [1e9, 0])[1];
  const iYard = near(700, -2480), iFerry = near(-1400, -2120);
  const furman = [[-1381, -2008], [-1484, -1784], [-1640, -1366], [-1735, -1115], [-2110, -75], [-2264, 352], [-2290, 422]];
  const fulton = [[-1381, -2008], [-1222, -1950], [-1017, -1840], [-846, -1643], [-757, -1549]];
  const cadman = [[-757, -1549], [-739, -1333], [-822, -1085], [-816, -718], [-749, -482], [-640, -12], [-646, 10], [-743, 280], [-868, 622], [-975, 912]];
  const sandsW = [[-757, -1549], [-600, -1480], [-354, -1425], [27, -1410]], sandsE = [[27, -1410], [298, -1331], [617, -1312], [1036, -1308]];
  const navy = [[1036, -1308], [1046, -1503], [968, -1644]];
  const flatN = [[27, -1410], [157, -958], [204, -848], [360, -516]], flatS = [[360, -516], [474, -228], [576, 49], [703, 386], [889, 949], [1007, 1181], [1146, 1434], [1376, 1845], [1520, 2143]];
  const tillary = [[360, -516], [708, -462], [1053, -527], [2400, -420], [FAR, -420]];
  const atlW = [[-2290, 422], [-2168, 472], [-1927, 562], [-1513, 714], [-975, 912]], atlE = [[-975, 912], [-655, 1045], [-68, 1333], [665, 1706], [1298, 2028], [1520, 2143]], atlX = [[1520, 2143], [2400, 2600], [FAR, 5800]];
  const rev = a => [...a].reverse(), join = (...l) => l.flat();
  const zone = {
    coast: [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]],
    quality: join(shore.slice(iYard, iFerry + 1), fulton, sandsW, sandsE, navy),
    ai: join(shore.slice(0, iYard + 1), rev(navy), rev(sandsE), flatN, tillary),
    rules: join(furman, atlW, rev(cadman), rev(fulton)),
    text: join(sandsW, flatN, flatS, rev(atlE), rev(cadman)),
    speed: join(tillary, [[FAR, 5800]], rev(atlX), rev(flatS)),
    social: join(atlW, atlE, atlX, [[FAR, FAR], [-3700, FAR], [-3300, 2300], [-2900, 1150], [-2480, 620]])
  };
  const box = { coast: [-2950, -2750, -1250, 900], quality: [-1350, -2600, 1000, -1280], ai: [150, -2500, 2500, -420], rules: [-2290, -2000, -640, 900], text: [-960, -1500, 1450, 2000], speed: [380, -520, 2700, 2100], social: [-2700, 440, 1300, 2700] };
  const zp = Object.fromEntries(Object.entries(zone).map(([k, p]) => [k, path(p)]));
  const of = k => B.filter(b => inside(zone[k], b.cx, b.cy)), set = {}; for (const k in zone) if (k !== 'coast') set[k] = of(k);
  const taken = new Set(Object.values(set).flat()); set.coast = B.filter(b => !taken.has(b));
  const shape = l => { const p = new Path2D(); l.forEach(b => trace(p, b.pts, true)); return p; };
  const road = c => { const p = new Path2D(); R.filter(r => c.includes(r.c)).forEach(r => trace(p, r.pts)); return p; };
  const G = { land: many(D.land), piers: many(D.piers), parks: many(D.parks), water: many(D.water), big: road([1, 2]), mid: road([3]), small: road([4, 5]), foot: road([6]), coast: path(shore), coast2: path(dec(D.land[1])) };
  const stroke = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); }, fill = (c, p, col) => { c.fillStyle = col; c.fill(p); };

  // simulated AI suggestions: small turns and offsets of real footprints, always the same
  const rnd = i => { const x = Math.sin(i * 91.7 + 3) * 9871; return x - Math.floor(x) - .5; };
  const boxed = b => { let L = 0, t = 0; b.pts.forEach((p, i) => { const q = b.pts[(i + 1) % b.pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; t = Math.atan2(q[1] - p[1], q[0] - p[0]); } }); const c = Math.cos(t), n = Math.sin(t), u = b.pts.map(([x, y]) => x * c + y * n), v = b.pts.map(([x, y]) => y * c - x * n); return [t, Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)]; };
  const quads = set.ai.map(b => boxed(b)).filter(q => (q[3] - q[1]) * (q[4] - q[2]) > 4200).map(([t, a, b, c, d], i) => { const mx = (a + c) / 2, my = (b + d) / 2, k = 1 + rnd(i + 7) * .16, e = rnd(i) * .2, C = Math.cos(t), N = Math.sin(t), ox = rnd(i + 50) * 13, oy = rnd(i + 99) * 13; return [[a, b], [c, b], [c, d], [a, d]].map(([u, v]) => { const p = (u - mx) * k, q = (v - my) * k, U = mx + p * Math.cos(e) - q * Math.sin(e), V = my + p * Math.sin(e) + q * Math.cos(e); return [U * C - V * N + ox, U * N + V * C + oy]; }); });
  const quadPath = new Path2D(); quads.forEach(q => trace(quadPath, q, true));
  // neighbours last edited in the same month
  const links = new Path2D(), S = set.social.filter(b => b.cy < 3200);
  S.forEach((b, i) => { let best = []; for (let j = 0; j < S.length; j++) { const o = S[j]; if (j === i || o.ym !== b.ym) continue; const d = Math.hypot(o.cx - b.cx, o.cy - b.cy); if (d < 130) best.push([d, o]); } best.sort((p, q) => p[0] - q[0]).slice(0, 3).forEach(([, o]) => { links.moveTo(b.cx, b.cy); links.lineTo(o.cx, o.cy); }); });
  // streets as running lines of text
  const streets = (() => { const by = {}; for (const r of R) if (r.name && r.c <= 5 && !/Bridge|Expressway|Path/.test(r.name)) for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (inside(zone.text, x, y)) { const o = (by[r.name] ||= { c: 9, pts: [] }); o.pts.push([x, y]); o.c = Math.min(o.c, r.c); } } }
    return Object.entries(by).map(([name, { c, pts }]) => { const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let xx = 0, yy = 0, xy = 0; for (const [x, y] of pts) { xx += (x - mx) ** 2; yy += (y - my) ** 2; xy += (x - mx) * (y - my); } let t = .5 * Math.atan2(2 * xy, xx - yy); if (Math.cos(t) < .05) t += Math.PI; const ux = Math.cos(t), uy = Math.sin(t), bins = {}; for (const [x, y] of pts) { const k = Math.round(((x - mx) * ux + (y - my) * uy) / 70), q = (bins[k] ||= [0, 0, 0]); q[0] += x; q[1] += y; q[2]++; } return { name, c, line: Object.keys(bins).map(Number).sort((a, b) => a - b).map(k => [bins[k][0] / bins[k][2], bins[k][1] / bins[k][2]]) }; }); })();
  const typeset = (c, { name, line, c: k }) => { const size = k <= 2 ? 84 : k === 3 ? 66 : 46; c.font = `${k <= 3 ? 700 : 560} ${size}px Figtree`; c.fillStyle = name === 'Jay Street' ? '#b3145f' : '#3a2c05'; const txt = name + '   ', w = [...txt].map(ch => c.measureText(ch).width); let i = 0, at = 0, seg = 0; while (seg < line.length - 1) { const a = line[seg], b = line[seg + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 260) { seg++; at = 0; i = 0; continue; } if (at > L) { at -= L; seg++; continue; } c.save(); c.translate(a[0] + (b[0] - a[0]) * at / L, a[1] + (b[1] - a[1]) * at / L); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.fillText(txt[i % txt.length], 0, size * .34); c.restore(); at += w[i % txt.length]; i++; } };
  const ramp = [[1, '#f0c6d8'], [2, '#dd8db0'], [3, '#c64a83'], [5, '#8e0f4b'], [99, '#4c0527']];

  const draw = {
    coast(c, s) { fill(c, zp.coast, '#a9d2de'); for (const [d, o] of [[330, .22], [255, .34], [190, .46], [135, .6], [88, .76], [46, .95]]) for (const p of [G.coast, G.coast2]) { stroke(c, p, `rgb(31 95 122/${o})`, 2 * d + 2.4 / s); stroke(c, p, '#a9d2de', 2 * d); } fill(c, G.land, '#eef3e6'); fill(c, G.piers, '#eef3e6'); fill(c, G.parks, '#b9d8a8'); fill(c, shape(set.coast), '#d5dfd0'); stroke(c, G.coast, '#1f5f7a', 2.2 / s); stroke(c, G.coast2, '#1f5f7a', 2.2 / s); stroke(c, G.big, '#fff', 20); stroke(c, G.big, '#7fa3ae', 2 / s); },
    quality(c, s) { fill(c, zp.quality, '#fbeef4'); fill(c, G.parks, '#f6dfe9'); stroke(c, G.small, '#fff', 14); stroke(c, G.mid, '#fff', 20); stroke(c, G.big, '#fff', 24); for (const [v, col] of ramp) fill(c, shape(set.quality.filter(b => ramp.find(r => b.v <= r[0])[0] === v)), col); },
    rules(c, s) { fill(c, zp.rules, '#fff'); const bent = set.rules.filter(b => b.v >= 3), kept = set.rules.filter(b => b.v < 3); stroke(c, shape(kept), '#1c2733', Math.max(1.6, .6 / s)); fill(c, shape(bent), '#1c2733'); },
    ai(c, s, o) { fill(c, zp.ai, '#1c2733'); fill(c, G.water, '#a9d2de'); stroke(c, G.small, '#2b3b4b', 14); stroke(c, G.mid, '#2b3b4b', 18); stroke(c, G.big, '#31445a', 22); fill(c, shape(set.ai), '#40566b'); if (o.reviewed) { const p = shape(set.ai); fill(c, p, 'rgb(246 195 74/.28)'); stroke(c, p, '#f6c34a', 1.3 / s); } else { c.setLineDash([5 / s, 3 / s]); stroke(c, quadPath, '#f6c34a', 1.3 / s); c.setLineDash([]); c.fillStyle = '#f6c34a'; const r = 1.9 / s; quads.forEach(q => q.forEach(([x, y]) => c.fillRect(x - r, y - r, 2 * r, 2 * r))); } },
    text(c, s, o) { fill(c, zp.text, '#f5cd6d'); fill(c, shape(set.text), '#efc05a'); streets.forEach(t => typeset(c, t)); const M = '#b3145f', ring = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgb(179 20 95/.2)'; c.fill(); c.strokeStyle = M; c.lineWidth = 2.5 / s; c.stroke(); }; if (o.phrase === 'street') stroke(c, OsmMap.streetPath('Jay Street'), 'rgb(179 20 95/.38)', 54); if (o.phrase === 'station') D.stations.filter(t => /MetroTech/.test(t[0])).forEach(t => ring(t[1], t[2], 115)); if (o.phrase === 'library') { const l = B.find(b => /Dibner/.test(b.name)); fill(c, path(l.pts), M); ring(l.cx, l.cy, 420); } },
    speed(c, s) { fill(c, zp.speed, '#2b6956'); fill(c, G.parks, '#347a64'); c.lineCap = 'butt'; for (const [p, col, w, d] of [[G.foot, '#5fa388', 5, [14, 14]], [G.small, '#a5d6bb', 13, [60, 24]], [G.mid, '#dcf0e2', 22, [210, 34]], [G.big, '#fff', 32, [620, 40]]]) { c.setLineDash(d); stroke(c, p, col, w); } c.setLineDash([]); c.lineCap = 'round'; },
    social(c, s) { fill(c, zp.social, '#f7ddd0'); stroke(c, G.small, '#fcefe8', 14); stroke(c, G.mid, '#fcefe8', 18); stroke(c, links, 'rgb(168 62 28/.5)', Math.max(2, .7 / s)); c.fillStyle = '#9a3413'; c.beginPath(); S.forEach(b => { const r = Math.max(5.5, 1.15 / s); c.moveTo(b.cx + r, b.cy); c.arc(b.cx, b.cy, r, 0, 7); }); c.fill(); }
  };

  const NS = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const order = ['coast', 'quality', 'rules', 'text', 'ai', 'speed', 'social'];
  class Atlas {
    // host: positioned element. focus: id of an open project, or null for the whole map
    constructor(host, { focus = null, state = {}, href, onActive = () => {} }) {
      Object.assign(this, { host, focus, state, onActive }); this.canvas = host.appendChild(document.createElement('canvas')); this.canvas.setAttribute('aria-hidden', 'true');
      this.svg = host.appendChild(el('svg', { role: 'group', 'aria-label': 'Map of Downtown Brooklyn divided into seven projects' })); this.links = {};
      for (const id of order) { const p = PROJECTS.find(x => x.id === id), a = el('a', { href: href(id), 'aria-label': `${p.title}. ${p.question}`, 'data-id': id }); a.append(el('path', { class: 'zone' })); this.svg.append(a); this.links[id] = a;
        a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && this.activate(id)); let keyed = false; a.addEventListener('focus', () => { keyed = a.matches(':focus-visible'); if (keyed) this.activate(id); }); a.addEventListener('blur', () => { if (keyed) this.activate(null); keyed = false; });
        let touch = false; a.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }); a.addEventListener('click', e => { if (touch && this.active !== id) { e.preventDefault(); this.activate(id); } }); }
      this.svg.addEventListener('pointerleave', e => e.pointerType !== 'touch' && this.activate(null)); this.outline = this.svg.appendChild(el('path', { class: 'edge' }));
      new ResizeObserver(() => this.render()).observe(host); this.render(); document.fonts.load('700 20px Figtree').then(() => this.render());
    }
    view() { const w = this.w, h = this.h; if (!this.focus) return { cx: -640, cy: -430, s: Math.min(w / 4150, h / 4700) < w / 5400 ? w / 5400 : Math.max(w / 4700, h / 5400) }; const [a, b, c, d] = box[this.focus]; return { cx: (a + c) / 2, cy: (b + d) / 2, s: Math.max(.22, Math.min(w / (c - a), h / (d - b)) * 1.02) }; }
    render() {
      const r = this.host.getBoundingClientRect(); if (!r.width) return; this.w = r.width; this.h = r.height; const dpr = Math.min(2, devicePixelRatio || 1), { cx, cy, s } = this.v = this.view(), c = this.canvas.getContext('2d');
      this.canvas.width = r.width * dpr; this.canvas.height = r.height * dpr; c.setTransform(s * dpr, 0, 0, s * dpr, (r.width / 2 - cx * s) * dpr, (r.height / 2 - cy * s) * dpr); c.lineCap = c.lineJoin = 'round';
      for (const id of order) { c.save(); c.clip(zp[id]); draw[id](c, s, this.state); c.restore(); } for (const id of order.slice(1)) stroke(c, zp[id], '#fff', 4.5 / s);
      const px = ([x, y]) => [((x - cx) * s + r.width / 2).toFixed(1), ((y - cy) * s + r.height / 2).toFixed(1)], str = id => 'M' + zone[id].map(p => px(p).join()).join('L') + 'Z'; this.svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      this.d = {}; for (const id of order) { this.d[id] = str(id); const path = this.links[id].firstChild; path.setAttribute('d', id === 'coast' ? this.d.coast + order.slice(1).map(str).join('') : this.d[id]); if (id === 'coast') path.setAttribute('fill-rule', 'evenodd'); }
      this.paint(); this.onRender?.();
    }
    activate(id) { if (this.active === id) return; this.active = id; this.paint(); this.onActive(id); }
    paint() { const on = this.active || this.focus; this.svg.classList.toggle('on', !!on); for (const id in this.links) this.links[id].classList.toggle('lit', id === on || id === this.focus); this.outline.setAttribute('d', on ? this.links[on].firstChild.getAttribute('d') : ''); }
    // where the hover card sits: a map point, then which part of the card touches it (0 = left/top edge, 1 = right/bottom), so it stays beside its territory
    spot(id) { const [x, y, ax, ay] = { coast: [-1640, -700, 0, .5], quality: [-150, -1180, .5, 0], rules: [-560, -500, 0, .5], text: [-720, 100, 1, .5], ai: [60, -980, 1, .5], speed: [420, 550, 1, .5], social: [-800, 380, .5, 1] }[id], { cx, cy, s } = this.v; return [(x - cx) * s + this.w / 2, (y - cy) * s + this.h / 2, ax, ay]; }
    swatch(canvas, id) { const at = { coast: [-2200, -1250], quality: [-250, -1900], rules: [-1500, -700], text: [60, 150], ai: [800, -900], speed: [1300, 700], social: [-1300, 1150] }[id], c = canvas.getContext('2d'), n = canvas.width, s = n / 900; c.setTransform(s, 0, 0, s, n / 2 - at[0] * s, n / 2 - at[1] * s); c.lineCap = c.lineJoin = 'round'; c.save(); c.clip(zp[id]); draw[id](c, s / 1.6, {}); c.restore(); }
  }
  window.Atlas = Atlas;
})();

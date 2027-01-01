/* One map of Downtown Brooklyn divided into 2 to 12 sections. Seams follow real streets and the real shoreline.
   Which style and page each section uses comes from map-config.json. The styles are in styles.js. */
(() => {
  const D = window.OSM, B = OsmMap.buildings, trace = OsmMap.trace, FAR = 9000;
  const dec = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x, y]); } return o; };
  const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };

  // ---- seams (units: half metres)
  const shore = dec(D.land[0]), near = (x, y) => shore.reduce((m, p, i) => Math.hypot(p[0] - x, p[1] - y) < m[0] ? [Math.hypot(p[0] - x, p[1] - y), i] : m, [1e9, 0])[1];
  const iYard = near(700, -2480), iBridge = near(-340, -2280), iFerry = near(-1400, -2120);
  const furmanN = [[-1381, -2008], [-1484, -1784], [-1640, -1366], [-1735, -1115], [-1964, -483]], furmanS = [[-1964, -483], [-2110, -75], [-2264, 352], [-2290, 422]];
  const fulton = [[-1381, -2008], [-1222, -1950], [-1017, -1840], [-846, -1643], [-757, -1549]];
  const cadmanN = [[-757, -1549], [-739, -1333], [-822, -1085], [-816, -718], [-749, -482], [-640, -12], [-646, 10]], cadmanM = [[-646, 10], [-743, 280]], cadmanS = [[-743, 280], [-868, 622], [-975, 912]];
  const montague = [[-646, 10], [-981, -105], [-1562, -315], [-1822, -409], [-1964, -483]];
  const mall = [[-743, 280], [-670, 289], [-521, 319], [-426, 360], [-397, 377], [-125, 519], [29, 600], [210, 694], [366, 776], [513, 852], [760, 982], [955, 1079]];
  const sandsW = [[-757, -1549], [-600, -1480], [-354, -1425], [27, -1410]], sandsE = [[27, -1410], [298, -1331], [617, -1312], [1036, -1308]], bridge = [[27, -1410], shore[iBridge]];
  const navy = [[1036, -1308], [1046, -1503], [968, -1644]];
  const flatA = [[27, -1410], [157, -958], [204, -848], [360, -516]], flatB = [[360, -516], [474, -228], [576, 49], [703, 386], [856, 850]], flatC = [[856, 850], [889, 949], [955, 1079]], flatD = [[955, 1079], [1007, 1181], [1146, 1434], [1376, 1845], [1520, 2143]];
  const tillary = [[360, -516], [708, -462], [1053, -527], [2400, -420], [FAR, -420]], dekalb = [[856, 850], [1428, 881], [2275, 924], [3107, 964], [FAR, 1200]];
  const atlW = [[-2290, 422], [-2168, 472], [-1927, 562], [-1513, 714], [-975, 912]], atlE = [[-975, 912], [-655, 1045], [-68, 1333], [665, 1706], [1298, 2028], [1520, 2143]], atlX = [[1520, 2143], [2400, 2600], [FAR, 5800]];
  const court = [[-975, 912], [-1016, 1026], [-1137, 1354], [-1318, 1846], [-1512, 2373], [-1868, 3344], [-2600, FAR]];
  const rev = a => [...a].reverse(), join = (...l) => l.flat().filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);

  // The finest division. Pieces are listed in the order they split off, so a map with n sections uses the first n of them.
  const atoms = {
    coast: { box: [-2950, -2750, -1250, 900], at: [-2200, -1250] },
    text: { pts: join(sandsW, flatA, flatB, flatC, rev(mall), rev(cadmanM), rev(cadmanN)), box: [-960, -1500, 1100, 1150], at: [60, 60] },
    social: { from: 'text', pts: join(atlE, atlX, [[FAR, FAR]], rev(court)), box: [-1500, 912, 1300, 2700], at: [-300, 1750] },
    speed: { from: 'text', pts: join(tillary, rev(dekalb), rev(flatB)), box: [380, -520, 2700, 1000], at: [1300, 240] },
    rules: { from: 'text', pts: join(furmanN, rev(montague), rev(cadmanN), rev(fulton)), box: [-2000, -2000, -640, 10], at: [-1400, -800] },
    quality: { from: 'text', pts: join(shore.slice(iBridge, iFerry + 1), fulton, sandsW, bridge), box: [-1350, -2400, 30, -1400], at: [-560, -1830] },
    ai: { from: 'speed', pts: join(shore.slice(0, iYard + 1), rev(navy), rev(sandsE), flatA, tillary), box: [150, -2500, 2500, -420], at: [800, -900] },
    social2: { from: 'social', pts: join(atlW, court, [[-3700, FAR], [-3300, 2300], [-2900, 1150], [-2480, 620]]), box: [-2700, 440, -975, 2700], at: [-1600, 1300] },
    speed2: { from: 'speed', pts: join(dekalb, rev(atlX), rev(flatD), rev(flatC)), box: [860, 850, 2700, 2500], at: [1750, 1420] },
    text2: { from: 'text', pts: join(mall, flatD, rev(atlE), rev(cadmanS)), box: [-975, 280, 1520, 2143], at: [330, 1200] },
    rules2: { from: 'rules', pts: join(furmanS, atlW, rev(cadmanS), rev(cadmanM), montague), box: [-2290, -480, -640, 912], at: [-1400, 260] },
    quality2: { from: 'quality', pts: join(shore.slice(iYard, iBridge + 1), rev(bridge), sandsE, navy), box: [-340, -2600, 1046, -1300], at: [430, -1820] }
  };
  const order = Object.keys(atoms), MIN = 2, MAX = order.length;
  const names = {
    coast: () => 'East River waterfront', text: n => n === 2 ? 'Brooklyn' : n === 3 ? 'North of Atlantic Avenue' : n === 4 ? 'West of Flatbush Avenue' : n === 5 ? 'DUMBO and Downtown' : n < 10 ? 'Downtown' : 'Downtown, MetroTech', social: n => n === 3 ? 'South of Atlantic Avenue' : n < 8 ? 'Boerum Hill and Cobble Hill' : 'Boerum Hill',
    speed: n => n < 7 ? 'Fort Greene and Navy Yard' : n < 9 ? 'Fort Greene' : 'Fort Greene Park', rules: n => n < 11 ? 'Brooklyn Heights' : 'Heights, north of Montague', quality: n => n < 12 ? 'DUMBO and Vinegar Hill' : 'DUMBO',
    ai: () => 'Navy Yard', social2: () => 'Cobble Hill', speed2: () => 'Fort Greene, south of DeKalb', text2: () => 'Downtown, south of Fulton', rules2: () => 'Heights, south of Montague', quality2: () => 'Vinegar Hill'
  };
  const area = p => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
  for (const k of order.slice(1)) if (area(atoms[k].pts) < 0) atoms[k].pts.reverse();
  // joins neighbouring pieces by dropping the edges they share
  const merge = list => { const edges = new Map(); for (const { pts } of list) pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (!edges.delete(q + '|' + p)) edges.set(p + '|' + q, [p, q]); }); const next = new Map(); for (const [p, q] of edges.values()) { const k = '' + p; next.has(k) ? next.get(k).push(q) : next.set(k, [q]); }
    const rings = []; while (next.size) { const k0 = next.keys().next().value, ring = []; let k = k0; do { const l = next.get(k); if (!l) break; const q = l.pop(); if (!l.length) next.delete(k); ring.push(q); k = '' + q; } while (k !== k0); rings.push(ring); } return rings.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]; };
  const home = new Map(); for (const b of B) home.set(b, order.slice(1).find(k => inside(atoms[k].pts, b.cx, b.cy)) || 'coast');

  // a section's geometry, shared by every style. memo() keeps slow work from being repeated
  const shelf = new Map();
  const zone = (lead, n) => {
    const parts = order.filter(k => { let a = k; while (order.indexOf(a) >= n) a = atoms[a].from; return a === lead; }), key = parts.join(); if (shelf.has(key)) return shelf.get(key);
    const pts = lead === 'coast' ? [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]] : merge(parts.map(k => atoms[k])), path = new Path2D(), bx = parts.map(k => atoms[k].box), kept = {}; trace(path, pts, true);
    const z = { lead, parts, pts, path, water: lead === 'coast', b: B.filter(b => parts.includes(home.get(b))), at: atoms[lead].at, box: [0, 1, 2, 3].map(i => Math[i < 2 ? 'min' : 'max'](...bx.map(b => b[i]))), has: (x, y) => inside(pts, x, y), memo: (k, f) => kept[k] ??= f() };
    shelf.set(key, z); return z;
  };

  // the square of a section that its sample shows, filled edge to edge
  const sample = (z, span) => z.water ? z : z.memo('sample' + span, () => { const [x, y] = z.at, r = span / 2 + 20, kept = {}, pts = [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]], path = new Path2D(); trace(path, pts, true); return { ...z, pts, path, b: B.filter(b => Math.abs(b.cx - x) < r + 120 && Math.abs(b.cy - y) < r + 120), has: (a, b) => inside(pts, a, b), memo: (k, f) => kept[k] ??= f() }; });

  const NS = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const pageOf = id => PROJECTS.find(p => p.id === id) || PAGES.find(p => p.id === id);
  class Atlas {
    // host: positioned element. config: {sections: [{style, page}]}. project: id of the open project, or null for the whole map.
    // pick: if given, sections are buttons that call it instead of links
    constructor(host, { config, project = null, state = {}, href, pick, onActive = () => {} }) {
      Object.assign(this, { host, project, state, href, pick, onActive }); this.canvas = host.appendChild(document.createElement('canvas')); this.canvas.setAttribute('aria-hidden', 'true'); this.svg = host.appendChild(el('svg', { role: 'group' }));
      this.svg.addEventListener('pointerleave', e => e.pointerType !== 'touch' && this.activate(null)); this.configure(config);
      new ResizeObserver(() => this.render()).observe(host); document.fonts.load('700 20px Figtree').then(() => this.render());
    }
    configure(config) {
      const n = config.sections.length; this.sections = config.sections.map((s, i) => ({ ...s, zone: zone(order[i], n), name: names[order[i]](n) })); this.active = null; this.svg.replaceChildren(); this.svg.setAttribute('aria-label', `Map of Downtown Brooklyn in ${n} sections`);
      this.links = this.sections.map((s, i) => { const p = pageOf(s.page), link = this.pick || p, a = el(link && !this.pick ? 'a' : 'g', { class: 'area' + (link ? '' : ' still'), 'data-section': i }); a.append(el('path', { class: 'zone' })); this.svg.append(a); if (!link) return a;
        a.setAttribute('aria-label', this.pick ? s.name : p.title + (p.question ? '. ' + p.question : '')); if (this.pick) { a.setAttribute('role', 'button'); a.setAttribute('tabindex', 0); a.addEventListener('click', () => this.pick(i)); a.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), this.pick(i))); } else a.setAttribute('href', this.href(p));
        a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && this.activate(i)); let keyed = false; a.addEventListener('focus', () => { keyed = a.matches(':focus-visible'); if (keyed) this.activate(i); }); a.addEventListener('blur', () => { if (keyed) this.activate(null); keyed = false; });
        if (!this.pick) { let touch = false; a.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; }); a.addEventListener('click', e => { if (touch && this.active !== i) { e.preventDefault(); this.activate(i); } }); } return a; });
      this.links.forEach((a, i) => a.classList.contains('still') && a.addEventListener('pointerenter', () => this.activate(null)));
      this.outline = this.svg.appendChild(el('path', { class: 'edge' })); this.focus = this.project ? this.sections.findIndex(s => s.page === this.project) : -1;
      // a project that is not on the map still gets somewhere to show its demonstration
      this.stage = this.focus >= 0 ? this.sections[this.focus].zone : atoms[this.project] && ['ai', 'text'].includes(this.project) ? zone(this.project, MAX) : null; this.render(); if (this.ready) this.onActive(null); this.ready = true;
    }
    indexOf(page) { return this.sections.findIndex(s => s.page === page); }
    view() { const w = this.w, h = this.h; if (!this.stage) return { cx: -640, cy: -430, s: Math.min(w / 4150, h / 4700) < w / 5400 ? w / 5400 : Math.max(w / 4700, h / 5400) }; const [a, b, c, d] = this.state.phrase && this.project === 'text' && !this.stage.parts.includes('text') ? atoms.text.box : this.stage.box; return { cx: (a + c) / 2, cy: (b + d) / 2, s: Math.max(w / 5400, h / 5400, Math.min(w / (c - a), h / (d - b)) * 1.02) }; }
    render() {
      const r = this.host.getBoundingClientRect(); if (!r.width || !this.sections) return; this.w = r.width; this.h = r.height; const dpr = Math.min(2, devicePixelRatio || 1), { cx, cy, s } = this.v = this.view(), c = this.canvas.getContext('2d');
      this.canvas.width = r.width * dpr; this.canvas.height = r.height * dpr; c.setTransform(s * dpr, 0, 0, s * dpr, (r.width / 2 - cx * s) * dpr, (r.height / 2 - cy * s) * dpr); c.lineCap = c.lineJoin = 'round';
      for (const q of this.sections) { c.save(); c.clip(q.zone.path); STYLES.draw(q.style, c, s, q.zone, { page: q.page, reviewed: this.state.reviewed && q.page === this.project }); c.restore(); } c.strokeStyle = '#fff'; c.lineWidth = 4.5 / s; for (const q of this.sections) if (!q.zone.water) c.stroke(q.zone.path);
      if (this.project) STYLES.demo(this.project, c, s, this.stage, this.state, this.focus >= 0 ? this.sections[this.focus].style : '');
      const px = ([x, y]) => [((x - cx) * s + r.width / 2).toFixed(1), ((y - cy) * s + r.height / 2).toFixed(1)], d = this.sections.map(q => 'M' + q.zone.pts.map(p => px(p).join()).join('L') + 'Z'); this.svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      this.links.forEach((a, i) => { const p = a.firstChild; p.setAttribute('d', this.sections[i].zone.water ? d.join('') : d[i]); if (this.sections[i].zone.water) p.setAttribute('fill-rule', 'evenodd'); }); this.paint(); this.onRender?.();
    }
    activate(i) { if (this.active === i) return; this.active = i; this.paint(); this.onActive(i); }
    paint() { const on = this.active ?? (this.focus >= 0 ? this.focus : this.chosen ?? null); this.svg.classList.toggle('on', on !== null && (this.active !== null || !this.pick)); this.links.forEach((a, i) => a.classList.toggle('lit', i === on || i === this.focus)); this.outline.setAttribute('d', on === null ? '' : this.links[on].firstChild.getAttribute('d')); }
    owner(x, y) { const i = this.sections.findIndex(q => !q.zone.water && q.zone.has(x, y)); return i < 0 ? 0 : i; }
    // the visible middle of a section, in pixels
    middle(i) { const { cx, cy, s } = this.v, n = 22; let X = 0, Y = 0, k = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = (a + .5) * this.w / n, y = (b + .5) * this.h / n; if (this.owner((x - this.w / 2) / s + cx, (y - this.h / 2) / s + cy) === i) { X += x; Y += y; k++; } } return k ? [X / k, Y / k] : [this.w / 2, this.h / 2]; }
    // where a w by h card covers the least of its section while staying close to it
    spot(i, w, h) { const { cx, cy, s } = this.v, [mx, my] = this.middle(i), m = 16; let best = [1e9]; for (let a = 0; a <= 12; a++) for (let b = 0; b <= 12; b++) { const x = m + (this.w - w - 2 * m) * a / 12, y = m + (this.h - h - 2 * m) * b / 12; let over = 0; for (let p = 0; p < 6; p++) for (let q = 0; q < 4; q++) if (this.owner((x + w * p / 5 - this.w / 2) / s + cx, (y + h * q / 3 - this.h / 2) / s + cy) === i) over++; const score = over * 26 + Math.hypot(x + w / 2 - mx, y + h / 2 - my); if (score < best[0]) best = [score, x, y]; } return best.slice(1); }
    // a small square sample of one section, in its own style or another
    swatch(canvas, i, style = this.sections[i].style, span = 900) { const { zone: z, page } = this.sections[i], c = canvas.getContext('2d'), n = canvas.width, s = n / span; c.setTransform(s, 0, 0, s, n / 2 - z.at[0] * s, n / 2 - z.at[1] * s); c.lineCap = c.lineJoin = 'round'; c.save(); STYLES.draw(style, c, s / 1.6, sample(z, span), { page }); c.restore(); }
  }
  Object.assign(Atlas, { MIN, MAX, pageOf }); window.Atlas = Atlas;
})();

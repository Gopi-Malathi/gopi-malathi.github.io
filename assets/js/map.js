/* Draws the baked OpenStreetMap extract (map-data.js). Units: half metres, x east, y south, origin Jay St / MetroTech. */
(() => {
  const D = window.OSM, still = matchMedia('(prefers-reduced-motion: reduce)');
  const dec = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x, y]); } return o; };
  const trace = (p, pts, close) => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (close) p.closePath(); };
  const poly = list => { const p = new Path2D(); list.forEach(a => trace(p, dec(a), true)); return p; };
  const buildings = D.buildings.map(([g, v, ym, name, named]) => {
    const pts = dec(g); let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    return { pts, v, ym, year: Math.floor(ym / 100), name, named, box: [a, b, c, d], cx: (a + c) / 2, cy: (b + d) / 2 };
  });
  const roads = D.roads.map(([g, c, name, bridge]) => ({ pts: dec(g), c, name, bridge }));
  const base = { land: poly(D.land), water: poly(D.water), parks: poly(D.parks), piers: poly(D.piers), bridges: poly(D.bridges) };
  const rp = {}; for (const r of roads) { const k = r.c + (r.bridge ? 'b' : ''); trace(rp[k] ||= new Path2D(), r.pts); }
  const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };

  class OsmMap {
    // view: {cx, cy, s, ax, ay} or a function of (w, h). s = px per unit; ax/ay = where the centre sits in the canvas
    constructor(canvas, { theme, view, shade, overlay }) {
      Object.assign(this, { canvas, theme, overlay, home: view }); this.ctx = canvas.getContext('2d');
      this.setShade(shade || (() => theme.building), false);
      new ResizeObserver(() => this.size()).observe(canvas); this.size();
    }
    resolve(v) { return { ax: .5, ay: .5, ...(typeof v === 'function' ? v(this.w, this.h) : v) }; }
    size() {
      const r = this.canvas.getBoundingClientRect(); if (!r.width) return;
      this.w = r.width; this.h = r.height; this.dpr = Math.min(2, devicePixelRatio || 1);
      this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
      cancelAnimationFrame(this.raf); this.v = this.resolve(this.home); this.draw();
    }
    setShade(fn, redraw = true) {
      this.groups = new Map();
      for (const b of buildings) { const c = fn(b); if (!c) continue; if (!this.groups.has(c)) this.groups.set(c, new Path2D()); trace(this.groups.get(c), b.pts, true); }
      if (redraw) this.draw();
    }
    fly(view, ms = 1100) {
      this.home = view; const a = this.v, b = this.resolve(view); cancelAnimationFrame(this.raf);
      if (still.matches || !a) { this.v = b; return this.draw(); }
      const t0 = performance.now();
      const step = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 4), v = {}; for (const k in b) v[k] = k === 's' ? a.s * Math.pow(b.s / a.s, e) : a[k] + (b[k] - a[k]) * e; this.v = v; this.draw(); if (t < 1) this.raf = requestAnimationFrame(step); };
      this.raf = requestAnimationFrame(step);
    }
    toUnit(px, py) { const { cx, cy, s, ax, ay } = this.v; return [(px - ax * this.w) / s + cx, (py - ay * this.h) / s + cy]; }
    toPx(x, y) { const { cx, cy, s, ax, ay } = this.v; return [(x - cx) * s + ax * this.w, (y - cy) * s + ay * this.h]; }
    draw() {
      if (!this.v || !this.w) return;
      const { ctx, theme: t, dpr } = this, { cx, cy, s, ax, ay } = this.v, k = s * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = t.water; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.setTransform(k, 0, 0, k, (ax * this.w - cx * s) * dpr, (ay * this.h - cy * s) * dpr);
      ctx.fillStyle = t.land; ctx.fill(base.land); ctx.fillStyle = t.pier || t.land; ctx.fill(base.piers);
      ctx.fillStyle = t.park; ctx.fill(base.parks); ctx.fillStyle = t.water; ctx.fill(base.water);
      ctx.lineCap = ctx.lineJoin = 'round';
      const road = suffix => { for (const c of [6, 5, 4, 3, 2, 1]) { const r = t.roads[c], p = rp[c + suffix]; if (!r || !p) continue; ctx.strokeStyle = r[0]; ctx.lineWidth = Math.max(r[1] * 2, (r[2] || .5) / s); ctx.stroke(p); } };
      road(''); for (const [c, p] of this.groups) { ctx.fillStyle = c; ctx.fill(p); }
      if (t.bridge) { ctx.fillStyle = t.bridge; ctx.fill(base.bridges); } road('b');
      this.overlay?.(ctx, this, s);
    }
    building(px, py) { const [x, y] = this.toUnit(px, py); return buildings.find(({ box: q, pts }) => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3] && inside(pts, x, y)); }
    street(px, py, tol = 12) { const [x, y] = this.toUnit(px, py); let best = tol / this.v.s, hit = null; for (const r of roads) { if (!r.name) continue; for (let i = 1; i < r.pts.length; i++) { const d = seg(x, y, r.pts[i - 1], r.pts[i]); if (d < best) { best = d; hit = r; } } } return hit; }
  }
  OsmMap.trace = trace; OsmMap.buildings = buildings; OsmMap.roads = roads;
  OsmMap.streetPath = n => { const p = new Path2D(); roads.filter(r => r.name === n).forEach(r => trace(p, r.pts)); return p; };
  OsmMap.month = ym => new Date(Math.floor(ym / 100), ym % 100 - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const mh = dec(D.land[1]); OsmMap.brooklyn = buildings.filter(b => !inside(mh, b.cx, b.cy));
  window.OsmMap = OsmMap;
})();

(() => {
  const host = document.getElementById('map'), hint = document.getElementById('hint'), rows = {}, phone = matchMedia('(max-width:860px)');
  const card = document.createElement('div'); card.className = 'card'; card.innerHTML = '<b></b><span></span><a>Open project</a>';
  const [q, t, open] = card.children, href = id => `projects/${PROJECTS.find(p => p.id === id).slug}/`;
  document.querySelectorAll('.list a').forEach(a => { rows[a.dataset.id] = a; });
  const place = id => {
    if (phone.matches) { const low = id === 'social' || id === 'speed'; card.style.transform = ''; card.style.top = low ? '10px' : 'auto'; card.style.bottom = low ? 'auto' : '10px'; return; }
    card.style.top = card.style.bottom = ''; const [x, y, ax, ay] = atlas.spot(id), w = card.offsetWidth, h = card.offsetHeight, keep = (v, m) => Math.max(16, Math.min(m - 16, v));
    card.style.transform = `translate(${keep(x - w * ax, atlas.w - w)}px,${keep(y - h * ay, atlas.h - h)}px)`;
  };
  const atlas = new Atlas(host, { href, onActive(id) {
    for (const k in rows) rows[k].classList.toggle('lit', k === id); card.classList.toggle('show', !!id); hint.style.opacity = id ? 0 : 1; if (!id) return;
    const p = PROJECTS.find(x => x.id === id); q.textContent = p.question; t.textContent = p.title; open.href = href(id); place(id);
  } });
  host.append(hint, host.querySelector('.osm'), card);
  for (const id in rows) { const a = rows[id];
    a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && atlas.activate(id)); a.addEventListener('pointerleave', e => e.pointerType !== 'touch' && atlas.activate(null));
    a.addEventListener('focus', () => a.matches(':focus-visible') && atlas.activate(id)); a.addEventListener('blur', () => atlas.activate(null)); }
  const swatches = () => { for (const id in rows) atlas.swatch(rows[id].querySelector('canvas'), id); }; swatches(); document.fonts.load('700 20px Figtree').then(swatches);
  document.addEventListener('keydown', e => e.key === 'Escape' && atlas.activate(null)); addEventListener('pageshow', e => e.persisted && atlas.activate(null));
})();

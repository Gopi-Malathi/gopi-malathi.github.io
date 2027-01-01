(() => {
  const host = document.getElementById('map'), rows = {}, phone = matchMedia('(max-width:860px)');
  const card = document.createElement('div'); card.className = 'card'; card.innerHTML = '<b></b><span></span><a></a>';
  const [q, t, open] = card.children, href = p => p.href || `projects/${p.slug}/`;
  document.querySelectorAll('.list a').forEach(a => { rows[a.dataset.id] = a; });
  const place = i => {
    if (phone.matches) { const top = atlas.middle(i)[1] > atlas.h * .55; card.style.transform = ''; card.style.top = top ? '10px' : 'auto'; card.style.bottom = top ? 'auto' : '10px'; return; }
    card.style.top = card.style.bottom = ''; const [x, y] = atlas.spot(i, card.offsetWidth, card.offsetHeight); card.style.transform = `translate(${x}px,${y}px)`;
  };
  const atlas = new Atlas(host, { config: MAP, href, onActive(i) {
    const p = i === null ? null : Atlas.pageOf(atlas.sections[i].page); for (const k in rows) rows[k].classList.toggle('lit', !!p && k === p.id); card.classList.toggle('show', !!p); if (!p) return;
    q.textContent = p.question || p.title; t.textContent = p.question ? p.title : ''; t.hidden = !p.question; open.textContent = p.question ? 'Open project' : 'Open'; open.href = href(p); place(i);
  } });
  host.append(host.querySelector('.osm'), card);
  const show = id => { const i = atlas.indexOf(id); atlas.activate(i < 0 ? null : i); };
  for (const id in rows) { const a = rows[id];
    a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && show(id)); a.addEventListener('pointerleave', e => e.pointerType !== 'touch' && atlas.activate(null));
    a.addEventListener('focus', () => a.matches(':focus-visible') && show(id)); a.addEventListener('blur', () => atlas.activate(null)); }
  const swatches = () => { document.getElementById('simulated').hidden = !atlas.sections.some(s => s.style === 'suggested'); for (const id in rows) { const i = atlas.indexOf(id); rows[id].classList.toggle('off', i < 0); if (i >= 0) atlas.swatch(rows[id].querySelector('canvas'), i); } }; swatches(); document.fonts.load('700 20px Figtree').then(swatches);
  document.addEventListener('keydown', e => e.key === 'Escape' && atlas.activate(null)); addEventListener('pageshow', e => e.persisted && atlas.activate(null));
  window.applyMap = config => { atlas.configure(config); swatches(); };
})();

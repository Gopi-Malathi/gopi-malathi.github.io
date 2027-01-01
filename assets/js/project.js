(() => {
  const id = document.querySelector('[data-project]').dataset.project, p = PROJECTS.find(x => x.id === id), host = document.getElementById('map'), hint = document.getElementById('hint'), demo = document.getElementById('demo'), state = {};
  const words = {
    real: 'Buildings as mappers have recorded them in OpenStreetMap.',
    street: 'A line more than a kilometer long. Which crossing?', station: 'Two points in OSM share this station’s name.', library: 'An area, if “a short walk” means about 200 meters.'
  };
  const plain = () => { const s = atlas.sections[atlas.focus]; return [id === 'ai' && (!s || s.style !== 'suggested') ? STYLES.get('suggested').caption : s ? STYLES.get(s.style).caption : '', p.note].filter(Boolean).join(' '); };
  let choice = '', atlas;
  const caption = () => { if (!atlas) return; const i = atlas.active, o = i === null || i === atlas.focus ? null : Atlas.pageOf(atlas.sections[i].page); hint.textContent = o ? o.question || o.title : words[choice] || plain(); hint.hidden = !hint.textContent; };
  atlas = new Atlas(host, { config: MAP, project: id, state, href: o => o.href ? (o.href[0] === '#' ? '../../' : '') + o.href : `../${o.slug}/`, onActive: caption });
  host.append(hint, host.querySelector('.osm')); caption();
  demo?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; choice = b.dataset.v; state.reviewed = choice === 'real'; state.phrase = id === 'text' ? choice : ''; demo.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); caption(); atlas.render(); });
  window.applyMap = config => { atlas.configure(config); caption(); };
})();

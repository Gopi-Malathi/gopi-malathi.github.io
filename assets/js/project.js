(() => {
  const id = document.querySelector('[data-project]').dataset.project, p = PROJECTS.find(x => x.id === id), host = document.getElementById('map'), hint = document.getElementById('hint'), demo = document.getElementById('demo'), state = {};
  const words = {
    ai: p.style, real: 'Buildings as mappers have recorded them in OpenStreetMap.',
    street: 'A line more than a kilometer long. Which crossing?', station: 'Two points in OSM share this station’s name.', library: 'An area, if “a short walk” means about 200 meters.'
  };
  let caption = p.style;
  const atlas = new Atlas(host, { focus: id, state, href: k => `../${PROJECTS.find(x => x.id === k).slug}/`, onActive: k => { hint.textContent = k && k !== id ? PROJECTS.find(x => x.id === k).question : caption; } });
  host.append(hint, host.querySelector('.osm'));
  demo?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v; state.reviewed = v === 'real'; state.phrase = v; demo.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); hint.textContent = caption = words[v]; atlas.render(); });
})();

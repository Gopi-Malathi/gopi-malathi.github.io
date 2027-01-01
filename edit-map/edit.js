// The private map page. The code keeps casual visitors out; only a GitHub key can change the website.
const REPO = 'https://api.github.com/repos/Gopi-Malathi/gopi-malathi.github.io', BRANCH = 'master', PATH = '/contents/assets/js/map-config.js', LIVE = '../assets/js/map-config.js';
const OWNER_ID = { name: 'Gopi Malathi', email: '181605388+Gopi-Malathi@users.noreply.github.com' }, TOKEN = 'map-github-key', OPEN = 'map-open', CODE = 'ebcf6239103c753b552a797463db09699b55c93a498554890f4e3c94fd181525';
const $ = i => document.getElementById(i), key = () => localStorage.getItem(TOKEN) || sessionStorage.getItem(TOKEN) || '';
let sha = '';

async function github(path, options = {}, k = key()) {
  let r; try { r = await fetch(REPO + path, { cache: 'no-store', ...options, headers: { accept: 'application/vnd.github+json', ...(k && { authorization: 'Bearer ' + k }) } }); } catch { throw Error(/[^\x21-\x7e]/.test(k) ? 'That does not look like a GitHub key.' : 'GitHub could not be reached. Check your connection and try again.'); }
  if (r.ok) return r.json();
  const limited = r.headers.get('x-ratelimit-remaining') === '0';
  throw Object.assign(Error(r.status === 401 ? 'GitHub did not accept this key. It may be mistyped, expired or cancelled.' : limited ? 'GitHub is limiting requests. Try again in an hour.' : r.status === 403 || r.status === 404 ? 'This key does not have permission to change the website. It needs read and write access to “Contents” for this repository.' : r.status === 409 || r.status === 422 ? 'The map was changed somewhere else since you opened this page. Reload the page, then publish again. Your choices here will be kept.' : `GitHub had a problem (${r.status}). Try again in a few minutes.`), { status: r.status });
}
const file = c => '/* The sections of the map: 2 to 12, each with a style and the page it opens. */\nwindow.MAP = {\n  "sections": [\n' + c.sections.map(s => `    { "style": ${JSON.stringify(s.style)}, "page": ${JSON.stringify(s.page)} }`).join(',\n') + '\n  ]\n};\n';
// GitHub has the newest map, even before the public website has caught up
async function latest() {
  const read = k => github(`${PATH}?ref=${BRANCH}`, {}, k);
  try { const r = await read().catch(e => { if (e.status === 401) return read(''); throw e; }), t = atob(r.content), c = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)), ids = [...PROJECTS, ...PAGES].map(p => p.id);
    sha = r.sha; if (c.sections.length >= 2 && c.sections.length <= 12 && c.sections.every(s => STYLES.list.some(x => x.id === s.style) && (!s.page || ids.includes(s.page)))) window.MAP = c;
  } catch {}
}

const hash = async code => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(code), 'PBKDF2', false, ['deriveBits']); return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('map-editor-gopi-malathi'), iterations: 300000 }, k, 256))].map(b => b.toString(16).padStart(2, '0')).join(''); };
const enter = () => { $('gate').hidden = true; $('tool').hidden = false; return editor(); };
// the page opens as soon as the fourth digit is typed; Enter and the button work too
let checking = false;
async function unlock() {
  if (checking) return; checking = true; const b = $('enter'), wrong = t => { $('wrong').textContent = t; $('wrong').hidden = false; $('code').value = ''; $('code').focus(); };
  b.textContent = 'Opening…'; $('wrong').hidden = true;
  try { if (await hash($('code').value.trim()) !== CODE) wrong('That code is not right. Try again.'); else { try { sessionStorage.setItem(OPEN, '1'); } catch {} await enter(); } }
  catch (e) { console.error(e); $('tool').hidden = true; $('gate').hidden = false; wrong('The page could not open. Reload it and try again. (' + e.message + ')'); }
  b.textContent = 'Open'; checking = false;
}
$('gateform').onsubmit = e => { e.preventDefault(); unlock(); };
$('code').oninput = () => { if ($('code').value.trim().length === 4) unlock(); };
if (self !== top) document.body.replaceChildren(); else if (sessionStorage.getItem(OPEN)) enter(); else { $('gate').hidden = false; $('code').focus(); }

async function editor() {
  const KEY = 'map-sections-draft', copy = x => JSON.parse(JSON.stringify(x));
  // what sections 8 to 12 start with
  const start = [['tide', 'coast'], ['names', 'text'], ['neighbors', 'social'], ['motion', 'speed'], ['figure', 'rules'], ['revisions', 'quality'], ['suggested', 'ai'], ['rings', ''], ['mosaic', ''], ['raised', ''], ['atlas', ''], ['halftone', '']].map(([style, page]) => ({ style, page }));
  const fromSaved = () => { const s = copy(MAP.sections), used = s.map(x => x.page); return { n: s.length, all: [...s, ...start.slice(s.length).map(x => ({ style: x.style, page: used.includes(x.page) ? '' : x.page }))] }; };
  await latest();
  let saved = fromSaved(), st = copy(saved), sel = 1, view = 'map';
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.n >= 2 && d.n <= 12 && d.all.length === 12 && d.all.every(s => STYLES.list.some(x => x.id === s.style))) st = d; } catch {}
  const config = () => ({ sections: st.all.slice(0, st.n) }), same = () => JSON.stringify(config()) === JSON.stringify({ sections: saved.all.slice(0, saved.n) });
  const atlas = new Atlas($('atlas'), { config: config(), pick: i => choose(i, true) }), rows = [];
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  const pages = [...PROJECTS, ...PAGES];

  function choose(i, scroll) { sel = i; atlas.chosen = i; atlas.paint(); drawRows(); drawGrid(); if (scroll) rows[i].scrollIntoView({ block: 'nearest' }); }
  function drawRows() {
    const had = document.activeElement?.closest?.('.row') ? sel : -1; rows.length = 0; $('rows').replaceChildren(...atlas.sections.map((s, i) => { const k = el('canvas', { width: 92, height: 92 }); atlas.swatch(k, i); const p = s.page && Atlas.pageOf(s.page), b = el('button', { className: 'row' }, k, el('span', {}, el('b', { textContent: s.name }), el('span', { textContent: STYLES.get(s.style).name + (s.page ? '' : ', opens nothing') }))); b.setAttribute('aria-pressed', i === sel); b.onclick = () => choose(i); b.onpointerenter = () => atlas.activate(i); b.onpointerleave = () => atlas.activate(null);
      const li = el('li', { className: i === sel ? 'sel' : '' }, b); if (i === sel) { const pick = el('select', { id: 'page' }, el('option', { value: '', textContent: 'Nothing' }), ...pages.map(q => el('option', { value: q.id, textContent: q.title }))); pick.value = s.page; pick.onchange = () => link(pick.value); li.append(el('div', { className: 'opens' }, el('label', { htmlFor: 'page', textContent: 'Opens' }), pick)); } rows.push(li); return li; })); if (had >= 0) rows[had].querySelector('button').focus({ preventScroll: true });
  }
  function drawGrid() {
    const s = atlas.sections[sel], now = STYLES.get(s.style), focus = document.activeElement?.closest?.('.style'), top = $('grid').parentElement.scrollTop; $('forname').textContent = s.name; $('about').textContent = now.caption;
    $('grid').replaceChildren(...STYLES.list.map((x, i) => { const k = el('canvas', { width: 212, height: 212 }), on = x.id === s.style, others = atlas.sections.filter((o, j) => j !== sel && o.style === x.id).map(o => o.name), b = el('button', { className: 'style', title: x.caption + (others.length ? ' Also used in ' + others.join(', ') + '.' : '') }, k, el('b', { textContent: x.name })); if (others.length) b.append(el('i', { textContent: 'Also used' })); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.dataset.id = x.id; atlas.swatch(k, sel, x.id, 1000); b.onclick = () => style(x.id);
      b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!d) return; e.preventDefault(); const t = STYLES.list[i + d]; if (t) { style(t.id); $('grid').querySelector(`[data-id=${t.id}]`).focus(); } }; return b; })); $('grid').parentElement.scrollTop = top; if (focus) $('grid').querySelector(`[data-id=${focus.dataset.id}]`)?.focus({ preventScroll: true });
  }
  function update() {
    sel = Math.min(sel, st.n - 1); atlas.configure(config()); atlas.chosen = sel; atlas.paint(); drawRows(); drawGrid(); $('n').textContent = $('range').value = st.n; $('range').setAttribute('aria-valuetext', st.n + ' sections'); $('less').disabled = st.n <= 2; $('more').disabled = st.n >= 12;
    const clean = same(), left = PROJECTS.filter(p => !config().sections.some(s => s.page === p.id)).length; $('save').disabled = $('undo').disabled = clean; try { clean ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
    say((clean ? 'This matches your website.' : 'You have changes that are not published.') + (left ? ` ${left} project${left > 1 ? 's are' : ' is'} in the list but not on the map.` : '')); try { $('frame').contentWindow.applyMap?.(config()); } catch {}
  }
  const say = (t, bad) => { $('status').textContent = t; $('status').classList.toggle('bad', !!bad); };
  function style(id) { st.all[sel].style = id; update(); }
  function link(page) { const other = st.all.findIndex((s, i) => i !== sel && s.page === page && page); if (other >= 0) st.all[other].page = st.all[sel].page; st.all[sel].page = page; update(); $('page').focus(); }
  function count(n) { st.n = Math.max(2, Math.min(12, n)); update(); }
  $('less').onclick = () => count(st.n - 1); $('more').onclick = () => count(st.n + 1); $('range').oninput = e => count(+e.target.value);
  $('mix').onclick = () => { const l = STYLES.list.map(x => x.id); for (let i = l.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } st.all.forEach((s, i) => { s.style = l[i]; }); update(); };
  $('undo').onclick = () => { st = copy(saved); update(); };
  let busy = false;
  async function publish() {
    if (busy || same()) return; if (!key()) return askKey();
    busy = true; $('save').disabled = true; say('Publishing…'); const sent = copy(st), text = file(config());
    try {
      const r = await github(PATH, { method: 'PUT', body: JSON.stringify({ message: 'Update the map sections', content: btoa(text), branch: BRANCH, committer: OWNER_ID, author: OWNER_ID, ...(sha && { sha }) }) });
      sha = r.content.sha; saved = sent; update(); say('Published. Your website will update in a minute or two.'); waitFor(text);
    } catch (e) { say('Not published. ' + e.message, true); if (e.status === 401) { forget(); askKey(e.message); } }
    busy = false; $('save').disabled = same();
  }
  $('save').onclick = publish;
  // checks the public website until the new map is there; this also refreshes this browser's own copy
  let turn = 0;
  async function waitFor(text) {
    const mine = ++turn;
    for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, i ? 8000 : 15000)); if (mine !== turn) return; try { if ((await (await fetch(LIVE, { cache: 'reload' })).text()).trim() === text.trim()) return same() && say('Your website now shows this map.'); } catch {} }
    if (same()) say('Published, but your website has not updated yet. Check it again in a few minutes.');
  }
  function askKey(problem) { $('keybad').textContent = problem || ''; $('keybad').hidden = !problem; $('key').value = ''; $('forget').hidden = !key(); $('keys').showModal(); }
  function keyButton() { $('keyopen').textContent = key() ? 'GitHub key' : 'Add GitHub key'; }
  function forget() { for (const s of [localStorage, sessionStorage]) s.removeItem(TOKEN); keyButton(); }
  $('keyopen').onclick = () => askKey(); $('keycancel').onclick = () => $('keys').close();
  $('forget').onclick = () => { forget(); $('keys').close(); say('The key was removed from this browser. To cancel it everywhere, delete it on GitHub.'); };
  $('keyform').onsubmit = async e => { e.preventDefault(); const k = $('key').value.trim(), b = $('keysave'); if (!k) return; b.disabled = true;
    try { const r = await github('', {}, k); if (r.permissions && !r.permissions.push) throw Error('This key belongs to an account that cannot change the website.'); forget(); ($('keep').checked ? localStorage : sessionStorage).setItem(TOKEN, k); keyButton(); $('keys').close(); say(same() ? 'The key is ready.' : 'The key is ready. Select “Publish to website” to publish your changes.'); } catch (x) { $('keybad').textContent = x.message; $('keybad').hidden = false; }
    b.disabled = false; $('key').value = key() && !$('keys').open ? '' : $('key').value; };
  $('lock').onclick = () => { sessionStorage.removeItem(OPEN); location.reload(); }; keyButton();
  const fit = () => { const f = $('frame'), b = f.parentElement.getBoundingClientRect(); if (view === 'map') return; const phone = view === 'phone', w = phone ? 390 : 1440, top = 70, room = b.height - top - 16, k = phone ? Math.min(1, room / 760, (b.width - 32) / w) : (b.width - 32) / w, h = phone ? 760 : Math.min(room / k, 1000); Object.assign(f.style, { width: w + 'px', height: h + 'px', transform: `scale(${k})`, left: (b.width - w * k) / 2 + 'px', top: top + 'px' }); };
  document.querySelector('.views').onclick = e => { const v = e.target.dataset.v; if (!v) return; view = v; document.querySelectorAll('.views button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); $('atlas').style.visibility = v === 'map' ? '' : 'hidden'; $('frame').hidden = v === 'map'; if (v !== 'map' && !$('frame').src) $('frame').src = '../'; fit(); };
  $('frame').onload = () => { try { $('frame').contentWindow.applyMap?.(config()); } catch {} }; new ResizeObserver(fit).observe($('frame').parentElement);
  update(); document.fonts.load('700 20px Figtree').then(() => { drawRows(); drawGrid(); });
}

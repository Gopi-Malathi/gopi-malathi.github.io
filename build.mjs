// Writes every page from content.mjs. Run: node build.mjs (no packages needed)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { person as me, sections, projects, ui } from './content.mjs';

process.chdir(import.meta.dirname);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+|mailto:[^)\s]+)\)/g, '<a href="$2">$1</a>');
const para = l => l.map(t => `<p>${rich(t)}</p>`).join('\n');

// pages a map section can open besides the projects
const pages = [...sections.map(s => ({ id: s.id, title: s.title, href: '#' + s.id })), { id: 'cv', title: 'CV', href: me.cv }];
// the browser reads map-config.js itself, so the map can change without a rebuild; here it is only checked
const raw = fs.readFileSync('assets/js/map-config.js', 'utf8'), config = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)), styles = [...fs.readFileSync('assets/js/styles.js', 'utf8').matchAll(/^  \{ id: '(\w+)'/gm)].map(m => m[1]), known = [...projects, ...pages].map(p => p.id);
if (!Array.isArray(config.sections) || config.sections.length < 2 || config.sections.length > 12) throw Error('map-config.js needs 2 to 12 sections');
config.sections.forEach((s, i) => { if (!styles.includes(s.style)) throw Error(`Section ${i + 1}: there is no style called "${s.style}"`); if (s.page && !known.includes(s.page)) throw Error(`Section ${i + 1}: there is no page called "${s.page}"`); if (s.page && config.sections.findIndex(x => x.page === s.page) !== i) throw Error(`Two sections open "${s.page}"`); });
const js = (k, v) => `window.${k} = ${JSON.stringify(v, null, 1)};\n`;
fs.writeFileSync('assets/js/projects.js', '/* Written by build.mjs from content.mjs. Do not edit. */\n' + js('PROJECTS', projects.map(({ id, slug, title, question, note }) => ({ id, slug, title, question, note }))) + js('PAGES', pages));
const ver = f => createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8), asset = (root, f) => `${root}assets/${f}?v=${ver('assets/' + f)}`;

const page = ({ root, path, title, description, body, script, type = 'website', extra = '' }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${me.url}${path}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${me.url}${path}">
<meta property="og:image" content="${me.url}/assets/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset(root, 'css/site.css')}">
${extra}${['map-data', 'map', 'projects', 'map-config', 'styles', 'atlas', script].map(s => `<script defer src="${s === 'map-config' ? `${root}assets/js/${s}.js` : asset(root, `js/${s}.js`)}"></script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to text</a>
${body}
</body>
</html>
`;
const map = `<div class="side" id="map"><a class="osm" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></div>`;
const contact = `<footer id="contact"><a class="mail" href="mailto:${me.email}">${me.email}</a>
<ul>${[...me.links, ['CV', me.cv]].map(([t, u]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>
<small>${esc(me.fullName)}, ${esc(me.place)}. Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL.<span id="simulated"> AI outlines on the map are simulated.</span></small></footer>`;

const ld = { '@context': 'https://schema.org', '@type': 'Person', name: me.fullName, alternateName: me.name, url: me.url, email: 'mailto:' + me.email, jobTitle: 'PhD Candidate', affiliation: { '@type': 'CollegeOrUniversity', name: 'NYU Tandon School of Engineering' }, sameAs: me.links.map(l => l[1]) };
fs.writeFileSync('index.html', page({ root: '', path: '/', title: `${me.name}, PhD Candidate at NYU Tandon`, description: me.statement, script: 'home', type: 'profile',
  extra: `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n`,
  body: `<div class="wrap">
<main class="text" id="main">
<section class="open">
<nav aria-label="Main"><a href="#projects">Projects</a><a href="#about">About</a><a href="${me.cv}">CV</a><a href="#contact">Contact</a></nav>
<h1>${esc(me.statement)}</h1>
<div class="who"><img src="assets/img/portrait.jpg" width="84" height="84" alt="Portrait of ${esc(me.name)}"><p><b>${esc(me.name)}</b>${rich(me.role)}</p></div>
</section>
<section id="projects"><h2>Projects</h2>
<ul class="list">
${projects.map(p => `<li><a href="projects/${p.slug}/" data-id="${p.id}"><canvas class="swatch" width="144" height="144" aria-hidden="true"></canvas><span><b>${esc(p.title)}</b><i>${esc(p.kind)}</i></span></a></li>`).join('\n')}
</ul></section>
${sections.map(s => `<section class="sec" id="${s.id}"><h2>${esc(s.title)}</h2>\n${para(s.text)}</section>`).join('\n')}
${contact}
</main>
${map}
</div>` }));

const demo = {
  ai: `<div class="demo" id="demo"><div class="seg" role="group" aria-label="Building outlines on the map"><button type="button" aria-pressed="true" data-v="ai">Suggested outlines</button><button type="button" aria-pressed="false" data-v="real">Real outlines</button></div></div>`,
  text: `<div class="demo" id="demo"><p class="sample">“Residents asked for a safer crossing <button type="button" class="place" aria-pressed="false" data-v="street">along Jay Street</button>, <button type="button" class="place" aria-pressed="false" data-v="station">near the MetroTech station</button> and <button type="button" class="place" aria-pressed="false" data-v="library">a short walk from the library</button>.”</p><p class="note">An example sentence written for this page. Choose a phrase to see the places it could mean.</p></div>`
};
projects.forEach((p, i) => {
  const at = k => projects[(i + k + projects.length) % projects.length], dir = `projects/${p.slug}`; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/index.html`, page({ root: '../../', path: `/${dir}/`, title: `${p.title} | ${me.name}`, description: `${p.question} ${p.kind}.`, script: 'project', type: 'article', body: `<div class="wrap project" data-project="${p.id}">
<main class="text" id="main">
<nav aria-label="Main"><a href="../../">${esc(me.name)}</a><a href="../../#projects">All projects</a></nav>
<article><h1>${esc(p.question)}</h1>
<h2>${esc(p.title)}</h2>${p.subtitle ? `\n<p class="sub">${esc(p.subtitle)}</p>` : ''}
<p class="kind">${esc(p.kind)}</p>
${demo[p.id] || ''}
<div class="body">${p.text.length ? para(p.text) : `<p class="pending">${esc(ui.pending)}</p>`}</div>
${p.links ? `<p class="links">${p.links.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join('')}</p>` : ''}</article>
<nav class="next" aria-label="Other projects"><a href="../${at(-1).slug}/">Previous: ${esc(at(-1).title)}</a><a href="../${at(1).slug}/">Next: ${esc(at(1).title)}</a></nav>
</main>
${map.replace('id="map">', 'id="map"><p class="hint" id="hint" aria-live="polite"></p>')}
</div>` }));
});

fs.writeFileSync('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | ${me.name}</title><link rel="icon" href="/assets/img/favicon.svg"><link rel="stylesheet" href="/assets/css/site.css"></head><body class="lost"><main><h1>This page isn’t on the map.</h1><p>It may have moved when the site was redesigned.</p><p><a href="/">Go to the home page</a></p></main></body></html>\n`);
// addresses from the old site that should still lead home
fs.mkdirSync('about', { recursive: true });
for (const f of ['about/index.html', 'about.html']) fs.writeFileSync(f, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${me.name}</title><link rel="canonical" href="${me.url}/"><meta http-equiv="refresh" content="0; url=/#about"></head><body><p><a href="/#about">Continue to the About section</a></p></body></html>\n`);
const urls = ['/', ...projects.map(p => `/projects/${p.slug}/`)];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${me.url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${me.url}/sitemap.xml\n`);
console.log(`Wrote ${urls.length} pages. Waiting for an abstract: ${projects.filter(p => !p.text.length).map(p => p.slug).join(', ') || 'none'}`);

# gopi-malathi.github.io

A static site. No packages and no Jekyll.

## Change the words
1. Edit `content.mjs`. To add an abstract, put paragraphs in a project's `text: []`, for example `text: ['First paragraph.', 'Second paragraph.']`.
2. Run `node build.mjs`. It rewrites `index.html` and every page in `projects/`, so don't edit those by hand.
3. Commit and push everything.

## Change the map
`assets/js/map-config.js` lists the map's sections (2 to 12). Each has a `style` and the `page` it opens; leave `page` empty for a section that opens nothing. The site reads this file directly, so no rebuild is needed. It can also be changed online from `edit-map/`, so run `git pull` before editing it or pushing.

`edit-map/` needs a GitHub fine-grained token with read and write access to this repository's contents. The token is typed in by the owner, stays in their browser, and must never be committed. The code on that page only keeps casual visitors out.

## Publish
GitHub Pages serves the `master` branch as it is, so anything merged there goes live. Keep the `files/` folder: the CV link points to it.

## Map
- `assets/js/map-data.js`: streets and buildings from OpenStreetMap, © OpenStreetMap contributors, ODbL. Snapshot taken with the Overpass API.
- `assets/js/atlas.js`: where the sections meet.
- `assets/js/styles.js`: the 20 drawing styles.
- The AI building outlines and the civic sentence are made up for demonstration and labelled as such.

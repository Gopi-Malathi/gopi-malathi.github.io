# gopi-malathi.github.io

A static site. No packages and no Jekyll.

## Change the words
1. Edit `content.mjs`. To add an abstract, put paragraphs in a project's `text: []`, for example `text: ['First paragraph.', 'Second paragraph.']`.
2. Run `node build.mjs`. It rewrites `index.html` and every page in `projects/`, so don't edit those by hand.
3. Commit and push everything.

## Publish
GitHub Pages serves the `master` branch as it is, so anything merged there goes live. Keep the `files/` folder: the CV link points to it.

## Map
- `assets/js/map-data.js`: streets and buildings from OpenStreetMap, © OpenStreetMap contributors, ODbL. Snapshot taken with the Overpass API.
- `assets/js/atlas.js`: where the seven territories meet and how each one is drawn.
- The AI building outlines and the civic sentence are made up for demonstration and labelled as such.

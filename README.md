# RaktSetu — frontend source

Emergency blood availability and coordination platform (Delhi NCR). Static SPA:
vanilla JS, hash routing, no build step, no bundler.

Recovered from the deployed build at
`https://site-e5bea5fc39fc4ad79537c5fb43d0e4ce.freebuff.page/` (Freebuff Sites, preview env).

## Run

Serve the folder over HTTP — opening `index.html` via `file://` breaks module/asset loading:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Shell: header, nav, modals, script tags |
| `assets/css/styles.css` | All styling |
| `assets/js/app.js` | Hash router, boot, background refresh |
| `assets/js/views.js` | Page renderers |
| `assets/js/sections.js` | Home/section blocks |
| `assets/js/i18n.js` | English + Hindi strings |
| `assets/js/api.js` | Live API layer (optional) |
| `assets/js/data.js` | Bundled demo dataset |
| `assets/js/search.js` | Blood search, centre ranking |
| `assets/js/export.js` | CSV export helpers |
| `assets/images/` | Photography used across the site |

## Backend note

`assets/js/api.js` expects an Express + PostgreSQL backend at `/backend`
(default `http://localhost:5050/api`, overridable via the `raktsetu_api`
localStorage key; demo login `aarav@raktsetu.demo`). That backend was **not** part of
the static deploy and is not included here. Without it the app runs on the bundled
demo data in `data.js` and stays fully usable.

# Atlas Ocean demo (chat co-browse test site)

A simple static replica of the Atlas Ocean Voyages demo site, used to test the BrainCX chat widget with co-browse.

Live: https://jamesluceres.github.io/atlas-ocean-demo/

## Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/why-atlas` | Why Atlas |
| `/book` | Booking form (accepts `?voyage=<slug>` to preselect a voyage) |
| `/voyages/bergen-to-london-jun-2026` | Voyage detail |
| `/voyages/rome-to-barcelona-jul-2026` | Voyage detail |

The booking form only shows an on-page confirmation. It sends nothing anywhere.

## Chat widget

The BrainCX co-browse snippet sits just before `</body>` on every page. To change the agent, update the `agent=` value in each page's snippet.

## Run locally

```
node server.mjs
```

Then open http://localhost:5050. Set `PORT` to use a different port.

## Deploy

GitHub Pages serves the `main` branch root. Every push to `main` redeploys. All links are relative, so the site works under the `/atlas-ocean-demo/` sub-path. Pages carry `noindex` so search engines skip this demo.

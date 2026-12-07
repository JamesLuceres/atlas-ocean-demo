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
| `/search?q=<words>` | Site search results |

The booking form only shows an on-page confirmation. It sends nothing anywhere.

## Search

Every page has a search box in the header (`role="search"`, field name `q`). The search page has its own larger box instead. Submitting opens `/search?q=...`, which fetches the site's pages in the browser and matches each section and each itinerary stop. Results link straight to that spot, for example `voyages/bergen-to-london-jun-2026#stop-7`. Accents are ignored, so "alesund" finds Ålesund. When you add a page, add it to the `PAGES` list in `js/search.js`.

## Co-browse test checklist

| Test | Where to try it |
| --- | --- |
| Scroll to a section | Any section or itinerary stop, such as the Reine stop on Bergen to London |
| Open another page | Header menu, voyage cards, footer links |
| Search the site | Header search box, or the box on `/search` |
| Fill a form | `/book` (name, email, phone, voyage, guests, contact, notes) |
| Confirm before submit | "Request Reservation" on `/book` |
| Stop page control | Any page, using the widget's own notice |

## Chat widget

The BrainCX Widget snippet (`braincx-widget.js`, co-browse on) sits just before `</body>` on every page. To change the agent, update the `agent=` value in each page's snippet. Co-browse and Persist chat are turned on in the widget's customizer, not here.

## Run locally

```
node server.mjs
```

Then open http://localhost:5050. Set `PORT` to use a different port.

## Deploy

GitHub Pages serves the `main` branch root. Every push to `main` redeploys. All links are relative, so the site works under the `/atlas-ocean-demo/` sub-path. Pages carry `noindex` so search engines skip this demo.

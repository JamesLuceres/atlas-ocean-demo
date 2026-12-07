// Site search for the search page. Reads ?q=, fetches the site's pages,
// indexes each section and each itinerary stop, and lists the matches with
// links that jump straight to that spot.
(function () {
  const form = document.getElementById('search-form');
  if (!form) return;
  const input = form.q;
  const status = document.getElementById('search-status');
  const list = document.getElementById('search-list');

  const PAGES = [
    { path: './', name: 'Home' },
    { path: 'voyages/bergen-to-london-jun-2026', name: 'Bergen to London' },
    { path: 'voyages/rome-to-barcelona-jul-2026', name: 'Rome to Barcelona' },
    { path: 'why-atlas', name: 'Why Atlas' },
    { path: 'book', name: 'Book a Voyage' },
  ];

  // Lowercase and strip accents one character at a time, so positions in the
  // folded text line up with the original (used for snippets and highlights).
  const fold = (s) =>
    s.split('').map((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()[0] || c).join('');
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  // Text of an element with a space between every text node, so labels in
  // separate tags ("Day 6", "Tue, Jun 9") don't run together.
  const textOf = (el) => {
    const parts = [];
    const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) parts.push(walker.currentNode.nodeValue);
    return clean(parts.join(' ')).replace(/ ([.,;:!?)])/g, '$1').replace(/\( /g, '(');
  };
  const humanize = (id) => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const escapeHtml = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function buildIndex() {
    const entries = [];
    for (const page of PAGES) {
      const html = await fetch(page.path).then((r) => r.text());
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('main section[id]').forEach((section, i) => {
        const copy = section.cloneNode(true);
        copy.querySelectorAll('li.day[id], [hidden]').forEach((el) => el.remove());
        const heading = section.querySelector('h1, h2');
        entries.push({
          page: page.name,
          title: clean(heading ? heading.textContent : humanize(section.id)),
          url: i === 0 ? page.path : `${page.path}#${section.id}`,
          text: textOf(copy),
        });
        section.querySelectorAll('li.day[id]').forEach((day) => {
          entries.push({
            page: `${page.name} · Itinerary`,
            title: clean(`${day.querySelector('.day-num').textContent} · ${day.querySelector('h3').textContent}`),
            url: `${page.path}#${day.id}`,
            text: textOf(day),
          });
        });
      });
    }
    return entries;
  }

  function search(entries, terms) {
    return entries
      .map((entry, order) => {
        const title = fold(entry.title);
        const text = fold(entry.text);
        let score = 0;
        for (const term of terms) {
          const inTitle = title.includes(term);
          const count = text.split(term).length - 1;
          if (!inTitle && !count) return null;
          score += count + (inTitle ? 5 : 0);
        }
        return { entry, score, order };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.order - b.order);
  }

  function highlight(piece, terms) {
    const folded = fold(piece);
    const marked = new Array(piece.length).fill(false);
    for (const term of terms) {
      for (let i = folded.indexOf(term); i >= 0; i = folded.indexOf(term, i + term.length)) {
        marked.fill(true, i, i + term.length);
      }
    }
    let html = '';
    let open = false;
    for (let i = 0; i < piece.length; i++) {
      if (marked[i] !== open) {
        html += open ? '</mark>' : '<mark>';
        open = marked[i];
      }
      html += escapeHtml(piece[i]);
    }
    return html + (open ? '</mark>' : '');
  }

  function snippet(text, terms, size = 190) {
    const folded = fold(text);
    const first = Math.min(...terms.map((t) => folded.indexOf(t)).filter((i) => i >= 0));
    let start = Number.isFinite(first) && first > 70 ? text.lastIndexOf(' ', first - 50) + 1 : 0;
    let end = Math.min(text.length, start + size);
    if (end < text.length) {
      const space = text.lastIndexOf(' ', end);
      if (space > start) end = space;
    }
    return (start > 0 ? '… ' : '') + highlight(text.slice(start, end), terms) + (end < text.length ? ' …' : '');
  }

  async function run() {
    const query = clean(new URLSearchParams(location.search).get('q') || '');
    input.value = query;
    if (!query) {
      status.textContent = 'Search voyages, ports, suites and booking details.';
      return;
    }
    document.title = `${query} — Search — Atlas Ocean Voyages`;
    status.textContent = 'Searching…';
    try {
      const terms = fold(query).split(' ').filter(Boolean);
      const results = search(await buildIndex(), terms);
      status.textContent = results.length
        ? `${results.length} result${results.length === 1 ? '' : 's'} for “${query}”`
        : `No results for “${query}”. Try a port, a voyage or “suite”.`;
      list.innerHTML = results
        .map(({ entry }) => `<li><a class="result" href="${escapeHtml(entry.url)}">
          <span class="result-page">${escapeHtml(entry.page)}</span>
          <span class="result-title">${escapeHtml(entry.title)}</span>
          <span class="result-snippet">${snippet(entry.text, terms)}</span>
        </a></li>`)
        .join('');
    } catch (err) {
      console.error(err);
      status.textContent = 'Search is unavailable right now. Please try again.';
    }
  }

  run();
})();

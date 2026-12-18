(() => {
  'use strict';
  const root = document.querySelector('.shed-search');
  if (!root) return;
  const input = document.getElementById('shed-search-query');
  const status = document.getElementById('shed-search-status');
  const results = document.getElementById('shed-search-results');
  const more = document.getElementById('shed-search-more');
  const normal = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  let entries = [], matches = [], shown = 0;
  function rank(entry, terms, phrase) {
    const title = normal(entry.title), labels = normal([...entry.categories, ...entry.tags].join(' '));
    const summary = normal(entry.summary), body = normal(entry.body);
    let score = title.includes(phrase) ? 20 : 0;
    for (const term of terms) {
      const weight = (title.includes(term) ? 12 : 0) + (labels.includes(term) ? 8 : 0) + (summary.includes(term) ? 4 : 0) + (body.includes(term) ? 1 : 0);
      if (!weight) return 0;
      score += weight;
    }
    return score;
  }
  function excerpt(entry, terms) {
    const title = String(entry.title || '').trim();
    const clean = value => {
      let text = String(value || '').trim();
      if (title && text.slice(0, title.length).toLowerCase() === title.toLowerCase() &&
          (text.length === title.length || /\s/.test(text[title.length]))) {
        text = text.slice(title.length).trim();
      }
      return text;
    };
    const text = clean(entry.body) || clean(entry.summary);
    const words = Array.from(text.matchAll(/\S+/gu));
    if (!words.length) return '';
    // Match against individual words so normalisation cannot shift slice offsets.
    const hit = words.findIndex(word => terms.some(term => normal(word[0]).includes(term)));
    const target = hit < 0 ? 0 : Math.max(0, words[hit].index - 55);
    const first = words.findIndex(word => word.index + word[0].length > target);
    const start = words[first].index;
    let last = first;
    while (last + 1 < words.length && words[last + 1].index + words[last + 1][0].length - start <= 220) last++;
    const end = words[last].index + words[last][0].length;
    return (first > 0 ? '…' : '') + text.slice(start, end) + (last < words.length - 1 ? '…' : '');
  }
  function append() {
    const terms = normal(input.value.trim()).split(/\s+/);
    for (const {entry} of matches.slice(shown, shown + 10)) {
      const li = document.createElement('li');
      const type = document.createElement('p'); type.className = 'shed-search-type'; type.textContent = entry.type;
      const heading = document.createElement('h2'); const link = document.createElement('a');
      link.href = entry.url; link.textContent = entry.title; heading.append(link);
      const desc = document.createElement('p'); desc.textContent = excerpt(entry, terms);
      li.append(type, heading, desc); results.append(li);
    }
    shown = results.children.length;
    more.hidden = shown >= matches.length;
  }
  function search() {
    const query = normal(input.value.trim());
    results.replaceChildren(); shown = 0; more.hidden = true;
    if (query.length < 2) { matches = []; status.textContent = 'Enter at least two characters to search.'; return; }
    const terms = [...new Set(query.split(/\s+/))];
    matches = entries.map(entry => ({entry, score: rank(entry, terms, query)})).filter(x => x.score > 0).sort((a,b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
    status.textContent = matches.length ? `${matches.length} result${matches.length === 1 ? '' : 's'} found.` : 'No results found. Try another search.';
    append();
  }
  input.addEventListener('input', search);
  more.addEventListener('click', () => { const old = shown; append(); results.children[old]?.querySelector('a')?.focus(); });
  fetch(root.dataset.index, {credentials: 'same-origin'}).then(response => {
    if (!response.ok) throw new Error('Search index unavailable'); return response.json();
  }).then(data => { if (!Array.isArray(data)) throw new Error('Invalid index'); entries = data; input.disabled = false; search(); })
    .catch(() => { status.textContent = 'Search is currently unavailable. Please try refreshing the page.'; });
})();

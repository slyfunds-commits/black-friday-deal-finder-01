// The pages: the deal list, one deal's page, and the "How we check" page. Each returns a
// string of HTML; main.js drops it into the page and wires the controls up again.

import { percentOff, dollarsSaved, CATEGORIES, DISCOUNT_STEPS, SORTS, countLine } from './filters.js';
import { compareTable, checkedDay } from './compare.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;

// The badge colour a deal check earns: the strongest claims get the warmest badge.
function verdictClass(v) {
  return v === 'ALL-TIME LOW' ? 'verdict low' : v === 'LOWEST THIS YEAR' ? 'verdict year' : 'verdict good';
}

// One deal as a card on the list: the discount badge, the price and usual price, the
// store, the deal check, and a link to its own page.
function dealCard(d) {
  return `<article class="card">
<a class="card-link" href="#/deal/${d.id}">
<span class="pct">${percentOff(d)}% off</span>
<h3>${escape(d.title)}</h3>
<p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
<p class="price">${usd(d.price)} <span class="was">was ${usd(d.was)}</span></p>
<p class="save">You save ${usd(dollarsSaved(d))}</p>
<p class="${verdictClass(d.verdict)}">${escape(d.verdict)}</p>
</a></article>`;
}

// The list page: search, category chips, store and discount selects, sort, the count, and
// the cards in order. The state argument is what the controls currently hold. The count
// line always names the full list ("36 deals") first, so a filtered view never hides how
// much the site holds.
export function listView(deals, state, stores) {
  const chips = [''].concat(CATEGORIES).map((c) => {
    const label = c === '' ? 'All' : c;
    const on = state.category === c ? ' class="chip on"' : ' class="chip"';
    return `<button${on} data-category="${escape(c)}">${escape(label)}</button>`;
  }).join('');
  const storeOptions = ['<option value="">All stores</option>'].concat(
    stores.map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`),
  ).join('');
  const stepOptions = DISCOUNT_STEPS.map(
    (s) => `<option value="${s.min}"${state.minDiscount === s.min ? ' selected' : ''}>${escape(s.label)}</option>`,
  ).join('');
  const sortOptions = SORTS.map(
    (s) => `<option value="${s.id}"${state.sort === s.id ? ' selected' : ''}>${escape(s.label)}</option>`,
  ).join('');
  const cards = deals.map(dealCard).join('');
  const empty = deals.length === 0
    ? `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`
    : '';
  return `<section class="intro">
<h1>Black Friday deals, checked today</h1>
<p>36 deals across 6 categories. Every price was read from a live source on Nov 27, 2026, and every discount is worked out from the price and the usual price — nothing invented, nothing from last week.</p>
</section>
<section class="controls" aria-label="Find a deal">
<input id="q" type="search" placeholder="Search a product or store…" value="${escape(state.query)}" aria-label="Search deals">
<div class="chips" role="group" aria-label="Category">${chips}</div>
<div class="selects">
<label>Store <select id="store">${storeOptions}</select></label>
<label>Discount <select id="min">${stepOptions}</select></label>
<label>Sort <select id="sort">${sortOptions}</select></label>
</div>
<p class="rule">Sorted by biggest discount first. ${escape(countLine(36, deals.length))}.</p>
</section>
<section class="grid">${cards}</section>
${empty}
<p class="fine">Prices checked Nov 27, 2026, 12:50 UTC. <a href="#/how">How we check</a>.</p>`;
}

// One deal's page: the price story, the deal check with the source's own words, the
// cross-store table, and the link out to the store.
export function dealView(d) {
  const condition = d.condition ? `<p class="condition">${escape(d.condition)}</p>` : '';
  return `<article class="deal">
<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
<p class="price big">${usd(d.price)} <span class="was">was ${usd(d.was)}</span></p>
<p class="save big">You save ${usd(dollarsSaved(d))} — ${percentOff(d)}% off</p>
<p class="${verdictClass(d.verdict)} big">${escape(d.verdict)}</p>
<p class="evidence">${escape(d.evidence)}</p>
${condition}
<p><a class="buy" href="${escape(d.url)}" rel="noopener">See it at ${escape(d.store)} &rarr;</a></p>
${compareTable(d)}
<p class="fine">Price checked ${checkedDay(d.checked)}.<br>Source: ${escape(d.source)}.</p>
</article>`;
}

// How we check: the method, in plain words, so a shopper can trust the prices.
export function howView() {
  return `<article class="how">
<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>How we check a deal</h1>
<p>A price only goes on this site if it was read from a live source on Nov 27, 2026. The source for every deal on this page is CNN Underscored's live Black Friday roundup, "The best Black Friday sales are officially live. We found 148 deals worth shopping", read on Nov 27, 2026 at 12:50 UTC. One deal's usual price — the MacBook Air M5's $1,299 — was confirmed the same day on Slickdeals' front page, where the roundup stated the sale price but no usual price.</p>
<ol>
<li><strong>Read the price.</strong> The sale price and the usual price come from the source's own listing of that deal — never from memory, never from an older roundup.</li>
<li><strong>Work out the discount.</strong> The percent off and the dollars saved are calculated from the two prices. A deal whose usual price the source did not state is left off the site entirely.</li>
<li><strong>Label it honestly.</strong> A deal is called ALL-TIME LOW only where the source says a new low or the lowest price ever; LOWEST THIS YEAR only where it says the best or lowest price of the year; GOOD DEAL where the discount is real but neither of those. The wording next to the label is the source's own reason, not ours.</li>
<li><strong>Compare it.</strong> Where the source lists the same product at other stores, those prices are shown on the deal's page, cheapest first, so a "deal" at one store can be checked against the others.</li>
<li><strong>Link it.</strong> Every deal links to the store that sells it. A store whose search address could not be checked to load is shown as a price only, never as a dead link.</li>
</ol>
<p>Prices move during Black Friday. The check time on each deal is when its price was read; if a price has changed since then, the store's own page is the final word.</p>
</article>`;
}

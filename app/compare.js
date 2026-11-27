// The cross-store comparison on a deal's page: the same product at every store the source
// listed, with the cheapest price flagged. The deal's own store is always the first row.

import { percentOff } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;

// Every price known for this product: its own store first, then the cross entries, each
// with the discount that price means against the usual price.
export function priceRows(d) {
  const rows = [{ store: d.store, price: d.price, url: d.url, best: false }];
  for (const c of d.cross ?? []) {
    rows.push({ store: c.store, price: c.price, url: c.url ?? "", note: c.note ?? "", best: false });
  }
  const cheapest = Math.min(...rows.map((r) => r.price));
  for (const r of rows) r.best = r.price === cheapest;
  return rows;
}

// The comparison table for a deal page. A row links out only where a store address was
// checked to load; otherwise the price stands as plain text. The "Best price" flag marks
// the cheapest row — when two stores tie, both are flagged, and the deal's own store wins
// the tie by being listed first.
export function compareTable(d) {
  const rows = priceRows(d);
  if (rows.length < 2) return "";
  const body = rows
    .map((r) => {
      const name = r.url ? `<a href="${escape(r.url)}" rel="noopener">${escape(r.store)}</a>` : escape(r.store);
      const tag = r.best ? ` <span class="best">Best price</span>` : "";
      const note = r.note ? ` <span class="from">(${escape(r.note)})</span>` : "";
      return `<tr><td>${name}${tag}${note}</td><td>${usd(r.price)}</td><td>${percentOff({ price: r.price, was: d.was })}% off</td></tr>`;
    })
    .join("");
  return `<h2>Same product, other stores</h2>
<table class="compare">
<thead><tr><th>Store</th><th>Price</th><th>Off usual</th></tr></thead>
<tbody>${body}</tbody>
</table>
<p class="fine">Usual price ${usd(d.was)}. Prices checked ${checkedDay(d.checked)}.</p>`;
}

// "Nov 27, 2026, 10:30 UTC" from an ISO timestamp, for the fine print.
export function checkedDay(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
}

// Filtering, sorting and the deal counts. Pure functions over the deal list: the list page calls
// applyFilters with the current controls and gets back the deals to show, in order.

export const CATEGORIES = ["Tech", "Audio", "Home", "Kitchen", "Beauty & Style", "Toys & Hobbies"];

export const DISCOUNT_STEPS = [
  { label: "Any discount", min: 0 },
  { label: "25% off or more", min: 25 },
  { label: "40% off or more", min: 40 },
  { label: "50% off or more", min: 50 },
];

export const SORTS = [
  { id: "discount", label: "Biggest discount" },
  { id: "saved", label: "Biggest saving ($)" },
  { id: "price", label: "Lowest price" },
  { id: "name", label: "Name A–Z" },
];

// The discount of a deal, as a whole percent, from its two prices.
export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

// The dollars a shopper keeps, from the same two prices.
export function dollarsSaved(d) {
  return d.was - d.price;
}

// Every store that sells at least one deal, in the order it first appears.
export function storeList(deals) {
  const seen = [];
  for (const d of deals) {
    if (!seen.includes(d.store)) seen.push(d.store);
  }
  return seen;
}

// Does one deal match the search text? Title, store and category all count.
export function matchesQuery(d, query) {
  const q = query.trim().toLowerCase();
  if (q === "") return true;
  return `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q);
}

// The deals that pass every control, in the chosen order. Default order is the biggest
// discount first, then the biggest dollar saving, then the name — the rule the list page
// states above the deals, so a shopper always knows why the order looks the way it does.
export function applyFilters(deals, { query = "", category = "", store = "", minDiscount = 0, sort = "discount" } = {}) {
  const kept = deals.filter(
    (d) =>
      matchesQuery(d, query) &&
      (category === "" || d.category === category) &&
      (store === "" || d.store === store) &&
      percentOff(d) >= minDiscount,
  );
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || dollarsSaved(b) - dollarsSaved(a) || a.title.localeCompare(b.title),
    saved: (a, b) => dollarsSaved(b) - dollarsSaved(a) || percentOff(b) - percentOff(a) || a.title.localeCompare(b.title),
    price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
    name: (a, b) => a.title.localeCompare(b.title),
  };
  return [...kept].sort(by[sort] ?? by.discount);
}

// One line for the count shown above the list, e.g. "36 deals · showing 12".
export function countLine(total, shown) {
  return shown === total ? `${total} deals` : `${total} deals · showing ${shown}`;
}

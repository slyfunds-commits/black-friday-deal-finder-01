// The page shell: reads the address, shows the right view, and wires the list controls
// so every filter visibly changes what the page shows. One file, no framework.

import { deals } from './data.js';
import { applyFilters, storeList } from './filters.js';
import { listView, dealView, howView } from './views.js';

const app = document.getElementById('app');

// What the list controls currently hold; the address never carries them, so a fresh
// visit always opens the full list sorted by the biggest discount.
const state = { query: '', category: '', store: '', minDiscount: 0, sort: 'discount' };

function render() {
  const hash = location.hash;
  if (hash === '#/how') {
    app.innerHTML = howView();
  } else if (hash.startsWith('#/deal/')) {
    const id = decodeURIComponent(hash.slice(7));
    const d = deals.find((x) => x.id === id);
    app.innerHTML = d ? dealView(d) : `<p class="empty">No deal by that name. <a href="#/">Back to all deals</a>.</p>`;
  } else {
    const shown = applyFilters(deals, state);
    app.innerHTML = listView(shown, state, storeList(deals));
    wireControls();
  }
  window.scrollTo(0, 0);
}

// Every control re-renders the list from the same state, so a search, a chip, a select
// and the sort all filter the same deals the same way.
function wireControls() {
  const q = document.getElementById('q');
  const store = document.getElementById('store');
  const min = document.getElementById('min');
  const sort = document.getElementById('sort');
  q.addEventListener('input', () => {
    state.query = q.value;
    render();
    const again = document.getElementById('q');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  store.addEventListener('change', () => {
    state.store = store.value;
    render();
  });
  min.addEventListener('change', () => {
    state.minDiscount = Number(min.value);
    render();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    render();
  });
  document.querySelectorAll('[data-category]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      render();
    });
  });
}

window.addEventListener('hashchange', render);
render();

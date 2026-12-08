(function () {
  'use strict';

  var products = window.MIKE_PRODUCTS || [];
  var grid = document.getElementById('cardGrid');
  var countEl = document.getElementById('resultCount');
  var emptyEl = document.getElementById('emptyState');
  var searchEl = document.getElementById('search');
  var topbar = document.getElementById('topbar');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));

  var GUIDE_URL = 'https://sadibn.gumroad.com/l/Mike-100Guide';

  var icon = {
    check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    lock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    cart: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.3 10.6a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/></svg>'
  };

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad(n, width) {
    return String(n).padStart(width, '0');
  }

  function cardHTML(p) {
    var open = p.n <= 5;
    var badge = open
      ? '<span class="badge badge-open">' + icon.check + 'OPEN</span>'
      : '<span class="badge badge-locked">' + icon.lock + 'LOCKED</span>';

    var detail = open
      ? '<div class="steps">' +
          '<p class="steps-title">' + icon.check + 'How Mike fixes it</p>' +
          '<ol>' + p.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join('') + '</ol>' +
        '</div>'
      : '<div class="locked-box">' +
          '<p class="locked-title">' + icon.lock + 'Solution steps locked</p>' +
          '<p class="locked-copy">Problem and tool are free. The 4-step fix is in the 100 Guide.</p>' +
          '<a class="unlock-btn" href="' + GUIDE_URL + '" target="_blank" rel="noopener">LOCKED - Get 100 Guide to unlock</a>' +
        '</div>';

    return '<article class="card" data-n="' + p.n + '" data-cat="' + esc(p.cat) + '" data-open="' + open + '"' +
      ' data-search="' + esc((p.problem + ' ' + p.name + ' ' + p.cat).toLowerCase()) + '">' +
      '<div class="card-top"><span class="card-num">#' + pad(p.n, 2) + '</span>' + badge + '</div>' +
      '<div class="card-photo"><img src="assets/products/' + pad(p.n, 3) + '.jpg" alt="' + esc(p.name) + '" loading="lazy" decoding="async"></div>' +
      '<p class="card-problem">' + esc(p.problem) + '</p>' +
      '<h3 class="card-name">' + esc(p.name) + '</h3>' +
      '<p class="card-price">$' + esc(p.price) + '</p>' +
      detail +
      '<a class="shop-btn" href="' + p.url + '" target="_blank" rel="noopener noreferrer sponsored">' + icon.cart + '<span>Shop on Amazon</span></a>' +
      '</article>';
  }

  grid.innerHTML = products.map(cardHTML).join('');
  var cards = Array.prototype.slice.call(grid.children);

  var activeFilter = 'all';
  var query = '';

  function matches(card) {
    var open = card.dataset.open === 'true';
    if (activeFilter === 'open' && !open) return false;
    if (activeFilter === 'locked' && open) return false;
    if (activeFilter !== 'all' && activeFilter !== 'open' && activeFilter !== 'locked' && card.dataset.cat !== activeFilter) return false;
    if (query && card.dataset.search.indexOf(query) === -1) return false;
    return true;
  }

  function update() {
    var visible = 0;
    cards.forEach(function (card) {
      var show = matches(card);
      card.hidden = !show;
      if (show) visible += 1;
    });
    emptyEl.hidden = visible !== 0;
    countEl.textContent = visible === products.length
      ? 'Showing all 100 problems'
      : 'Showing ' + visible + ' of 100 problems';
  }

  function setFilter(name) {
    activeFilter = name;
    chips.forEach(function (chip) {
      var active = chip.dataset.filter === name;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    update();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      setFilter(chip.dataset.filter);
    });
  });

  var searchTimer;
  searchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      query = searchEl.value.trim().toLowerCase();
      update();
    }, 90);
  });

  searchEl.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      searchEl.value = '';
      query = '';
      update();
    }
  });

  document.getElementById('resetFilters').addEventListener('click', function () {
    searchEl.value = '';
    query = '';
    setFilter('all');
  });

  // Keep the sticky filter bar directly under the sticky top bar.
  function setTopbarHeight() {
    document.documentElement.style.setProperty('--topbar-h', topbar.offsetHeight + 'px');
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(setTopbarHeight).observe(topbar);
  }
  window.addEventListener('resize', setTopbarHeight);
  setTopbarHeight();

  update();
})();

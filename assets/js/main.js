/* Xavier Manteau — front-end behaviour.
   No framework, no build step. Degrades to plain HTML with JS off. */
(function () {
  'use strict';

  var PRODUCTS = window.MANTEAU_PRODUCTS || [];
  var BAG_KEY = 'manteau.bag.v1';

  /* ---------------------------------------------------------------- utils */

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // €2.950 — euro sign first, European thousands separator, no decimals.
  function money(n) { return '€' + Number(n).toLocaleString('de-DE'); }

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === id) return PRODUCTS[i]; }
    return null;
  }

  /* ------------------------------------------------------------------ bag */

  function readBag() {
    try { return JSON.parse(localStorage.getItem(BAG_KEY)) || []; }
    catch (e) { return []; }
  }

  function writeBag(lines) {
    try { localStorage.setItem(BAG_KEY, JSON.stringify(lines)); } catch (e) { /* private mode */ }
    paintBag(lines);
  }

  function addToBag(id) {
    var p = byId(id);
    if (!p) return;
    var lines = readBag(), hit = null;
    for (var i = 0; i < lines.length; i++) { if (lines[i].id === id) hit = lines[i]; }
    if (hit) { hit.qty += 1; } else { lines.push({ id: id, qty: 1 }); }
    writeBag(lines);
    toast(p.name + ' added to your bag');
    openDrawer();
  }

  function bumpQty(id, delta) {
    var lines = readBag();
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].id === id) {
        lines[i].qty += delta;
        if (lines[i].qty < 1) lines.splice(i, 1);
        break;
      }
    }
    writeBag(lines);
  }

  function removeFromBag(id) {
    writeBag(readBag().filter(function (l) { return l.id !== id; }));
  }

  function paintBag(lines) {
    lines = lines || readBag();
    // drop anything whose product no longer exists in the collection
    lines = lines.filter(function (l) { return byId(l.id); });

    var count = lines.reduce(function (n, l) { return n + l.qty; }, 0);
    var total = lines.reduce(function (n, l) { return n + byId(l.id).price * l.qty; }, 0);

    $$('[data-bag-count]').forEach(function (el) {
      el.textContent = count;
      el.style.display = count ? '' : 'none';
    });

    var body = $('[data-bag-body]');
    if (!body) return;

    if (!lines.length) {
      body.innerHTML = '<div class="bag-empty"><p>Your bag is empty.</p>' +
        '<a class="link" href="collections.html">View the collection</a></div>';
    } else {
      body.innerHTML = lines.map(function (l) {
        var p = byId(l.id);
        return '<div class="bag-line">' +
          '<img src="' + p.img + '" alt="">' +
          '<div><h4>' + p.name + '</h4>' +
          '<p>' + p.material + ', ' + p.colour + '<br>' + money(p.price * l.qty) + '</p>' +
          '<span class="bag-qty">' +
            '<button type="button" data-bag-dec="' + p.id + '" aria-label="Reduce quantity">&minus;</button>' +
            '<span>' + l.qty + '</span>' +
            '<button type="button" data-bag-inc="' + p.id + '" aria-label="Increase quantity">+</button>' +
          '</span>' +
          '<button type="button" data-bag-remove="' + p.id + '">Remove</button>' +
          '</div></div>';
      }).join('');
    }

    var t = $('[data-bag-total]');
    if (t) t.textContent = money(total);
    var co = $('[data-checkout]');
    if (co) co.disabled = !lines.length;
  }

  /* --------------------------------------------------------------- drawer */

  function openDrawer() {
    var d = $('[data-drawer]'), s = $('[data-scrim]');
    if (!d) return;
    d.classList.add('is-open'); if (s) s.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    if (window.__lenis) window.__lenis.stop(); // keep the page still behind the drawer
  }
  function closeDrawer() {
    var d = $('[data-drawer]'), s = $('[data-scrim]');
    if (!d) return;
    d.classList.remove('is-open'); if (s) s.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    if (window.__lenis) window.__lenis.start();
  }

  /* ---------------------------------------------------------------- toast */

  var toastTimer;
  function toast(msg) {
    var el = $('[data-toast]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-open'); }, 3200);
  }

  /* ----------------------------------------------------------------- card */

  function cardHTML(p) {
    var note = p.status === 'made-to-order'
      ? '<span class="pcard-note">Made to order</span>' : '';
    return '<a class="pcard reveal" href="product.html?id=' + p.id + '">' +
      '<div class="pcard-media">' + note +
        '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
      '</div>' +
      '<div class="pcard-body">' +
        '<h3 class="pcard-name">' + p.name + '</h3>' +
        '<p class="pcard-meta">' + p.material + ' &middot; ' + p.colour + '</p>' +
        '<p class="pcard-price">' + money(p.price) + '</p>' +
      '</div></a>';
  }

  function renderInto(el, list) {
    el.innerHTML = list.length
      ? list.map(cardHTML).join('')
      : '<p class="lede">Nothing in this category at present.</p>';
    observeReveals(el);
  }

  /* -------------------------------------------------------- featured rows */

  function initFeatured() {
    $$('[data-featured]').forEach(function (el) {
      var ids = (el.getAttribute('data-featured') || '').split(',').filter(Boolean);
      renderInto(el, ids.length ? ids.map(byId).filter(Boolean) : PRODUCTS.slice(0, 3));
    });
  }

  /* ------------------------------------------- horizontal collection row
     Plain cards, no .reveal: motion.js pins and moves the whole track, and
     without motion the row is an ordinary horizontally scrolling strip. */

  function initHScroll() {
    $$('[data-hscroll]').forEach(function (el) {
      var ids = (el.getAttribute('data-hscroll') || '').split(',').filter(Boolean);
      var list = ids.length ? ids.map(byId).filter(Boolean) : PRODUCTS;
      el.innerHTML = list.map(function (p, i) {
        return '<a class="hcard" href="product.html?id=' + p.id + '">' +
          '<span class="hcard-index">' + (i < 9 ? '0' : '') + (i + 1) + '</span>' +
          '<div class="pcard-media"><img src="' + p.img + '" alt="' + p.name + '"></div>' +
          '<div class="pcard-body">' +
            '<h3 class="pcard-name">' + p.name + '</h3>' +
            '<p class="pcard-meta">' + p.material + ' &middot; ' + p.colour + '</p>' +
            '<p class="pcard-price">' + money(p.price) + '</p>' +
          '</div></a>';
      }).join('');
    });
  }

  /* ----------------------------------------------------- collection page */

  function initCollection() {
    var grid = $('[data-collection]');
    if (!grid) return;

    var rail = $('[data-rail]');
    var countEl = $('[data-count]');

    function apply(cat) {
      var list = cat === 'all' ? PRODUCTS : PRODUCTS.filter(function (p) { return p.cat === cat; });
      renderInto(grid, list);
      if (countEl) countEl.textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');
      if (rail) {
        $$('button', rail).forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-cat') === cat);
        });
      }
      history.replaceState(null, '', cat === 'all' ? location.pathname : location.pathname + '?c=' + cat);
    }

    if (rail) {
      rail.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat]');
        if (b) apply(b.getAttribute('data-cat'));
      });
    }

    var pre = new URLSearchParams(location.search).get('c');
    apply(pre && PRODUCTS.some(function (p) { return p.cat === pre; }) ? pre : 'all');
  }

  /* -------------------------------------------------------- product page */

  function initProduct() {
    var root = $('[data-pdp]');
    if (!root) return;

    var p = byId(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
    document.title = p.name + ' — Xavier Manteau';

    var crumb = $('[data-crumb]');
    if (crumb) crumb.textContent = p.name;

    var avail = p.status === 'made-to-order'
      ? 'Made to order in our ' + p.atelier + ' atelier. Approximately six weeks.'
      : 'In stock. Dispatched from ' + p.atelier + ' within two working days.';

    root.innerHTML =
      '<div class="pdp-media">' +
        '<img src="' + p.img + '" alt="' + p.name + '">' +
        '<img src="assets/img/lx/detail.jpg" alt="Detail of the stitching and edge finish" loading="lazy">' +
      '</div>' +
      '<div class="pdp-info">' +
        '<p class="label">' + p.category + '</p>' +
        '<h1>' + p.name + '</h1>' +
        '<p class="pdp-sub">' + p.material + ' &middot; ' + p.colour + '</p>' +
        '<p class="pdp-price">' + money(p.price) + '</p>' +
        '<p class="lede">' + p.lead + '</p>' +
        '<div class="pdp-actions">' +
          '<button class="btn btn--solid btn--block" type="button" data-add="' + p.id + '">Add to bag</button>' +
          '<a class="btn btn--block" href="services.html#appointment">Book an appointment</a>' +
        '</div>' +
        '<p class="pdp-avail">' + avail + '</p>' +
        '<div class="acc">' +
          '<details open><summary>Description</summary><div class="acc-body">' + p.description + '</div></details>' +
          '<details><summary>Savoir-faire</summary><div class="acc-body">' + p.savoir + '</div></details>' +
          '<details><summary>Materials &amp; dimensions</summary><div class="acc-body"><ul class="spec">' +
            '<li><span>Leather</span><span>' + p.material + '</span></li>' +
            '<li><span>Colour</span><span>' + p.colour + '</span></li>' +
            '<li><span>Dimensions</span><span>' + p.dims + '</span></li>' +
            '<li><span>Atelier</span><span>' + p.atelier + '</span></li>' +
          '</ul></div></details>' +
          '<details><summary>Care</summary><div class="acc-body">' + p.care + '</div></details>' +
          '<details><summary>Personalisation</summary><div class="acc-body">Up to three initials may be blind-embossed or foiled in gold at no charge. Add a note at checkout or speak with a client adviser. Personalised pieces cannot be exchanged.</div></details>' +
          '<details><summary>Delivery &amp; returns</summary><div class="acc-body">Complimentary insured delivery worldwide, and complimentary returns within thirty days within the European Union. Each piece travels in a flannel bag inside a lidded box.</div></details>' +
        '</div>' +
      '</div>';

    // structured data, so the listing can carry a price
    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product',
      name: p.name, image: location.origin + '/' + p.img, description: p.lead,
      brand: { '@type': 'Brand', name: 'Xavier Manteau' }, material: p.material,
      offers: {
        '@type': 'Offer', priceCurrency: 'EUR', price: p.price,
        availability: 'https://schema.org/InStock'
      }
    });
    document.head.appendChild(ld);

    var rel = $('[data-related]');
    if (rel) {
      renderInto(rel, PRODUCTS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; })
        .concat(PRODUCTS.filter(function (x) { return x.cat !== p.cat; }))
        .slice(0, 3));
    }
  }

  /* --------------------------------------------------------------- reveal */

  var io = ('IntersectionObserver' in window)
    ? new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px' })
    : null;

  function observeReveals(root) {
    var nodes = $$('.reveal', root || document);
    if (!io) { nodes.forEach(function (n) { n.classList.add('is-in'); }); return; }
    nodes.forEach(function (n, i) {
      n.style.transitionDelay = Math.min(i % 3, 2) * 110 + 'ms';
      io.observe(n);
    });
  }

  /* ------------------------------------------------- header over the hero */

  function initStickyHeader() {
    var header = $('.site-header--overlay');
    var hero = $('.hero');
    if (!header || !hero) return;
    function onScroll() {
      header.classList.toggle('is-stuck', window.scrollY > hero.offsetHeight - 120);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ----------------------------------------------------------------- init */

  document.addEventListener('DOMContentLoaded', function () {
    try { localStorage.removeItem('xomexo.cart.v1'); localStorage.removeItem('xomexo.bag.v1'); } catch (e) {} // retired keys from earlier names

    initFeatured();
    initHScroll();
    initCollection();
    initProduct();
    initStickyHeader();
    paintBag();
    observeReveals();

    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

    var burger = $('[data-burger]');
    if (burger) {
      burger.addEventListener('click', function () {
        var open = $('[data-nav]').classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open);
      });
    }

    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]');
      if (add) { e.preventDefault(); addToBag(add.getAttribute('data-add')); return; }
      if (e.target.closest('[data-open-bag]')) { e.preventDefault(); openDrawer(); return; }
      if (e.target.closest('[data-close-bag]') || e.target.closest('[data-scrim]')) { closeDrawer(); return; }

      var rm = e.target.closest('[data-bag-remove]');
      if (rm) { removeFromBag(rm.getAttribute('data-bag-remove')); return; }
      var inc = e.target.closest('[data-bag-inc]');
      if (inc) { bumpQty(inc.getAttribute('data-bag-inc'), 1); return; }
      var dec = e.target.closest('[data-bag-dec]');
      if (dec) { bumpQty(dec.getAttribute('data-bag-dec'), -1); return; }

      if (e.target.closest('[data-checkout]')) {
        toast('Checkout opens shortly. A client adviser will complete your order by telephone.');
      }
    });

    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    $$('form[data-ack]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        toast(form.getAttribute('data-ack'));
        form.reset();
      });
    });
  });
})();

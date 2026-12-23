/*
 * Shop page logic for a website with no server, following Dasenter's
 * Frontend SDK steps:
 *   Step 1-2  the installation code sits before </body> in index.html
 *   Step 3    every product page calls Dasenter.trackProduct({ sku, name, price, currency, imageUrl })
 *   Step 4    those products appear in Dasenter under "Detected from your website"
 * Products come from products.js. Once you confirm a product in Dasenter, its
 * Dasenter price and stock are shown instead (Dasenter.getProducts()),
 * and products added in the Dasenter app are shown even if they are not listed here.
 * Orders are sent to the shop on WhatsApp.
 * Product text is always put on the page as text (never as HTML).
 */
(function () {
  var SHOP = window.SHOP || {};
  var CART_KEY = 'shop-cart';
  var products = (SHOP.products || []).filter(function (p) { return p && p.sku && p.name; }).map(function (p) {
    return { sku: String(p.sku), name: String(p.name), price: Number(p.price) || 0, currency: p.currency || SHOP.currency || 'NGN', image: p.image || '', quantity: null };
  });
  var cart = loadCart();
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') node.textContent = attrs[key];
      else if (key === 'class') node.className = attrs[key];
      else if (key.slice(0, 2) === 'on') node.addEventListener(key.slice(2), attrs[key]);
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function money(amount, currency) {
    try {
      return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : undefined, { style: 'currency', currency: currency || 'NGN', maximumFractionDigits: 0 }).format(amount);
    } catch (e) {
      return (currency || '') + ' ' + Number(amount).toLocaleString();
    }
  }

  // Full address of a product photo (a photo in this folder becomes a full address too), or null.
  function imageUrl(image) {
    if (!image || /^\s*(javascript|data):/i.test(image)) return null;
    try {
      var url = new URL(image, window.location.href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch (e) { return null; }
  }

  function media(product, className) {
    var box = el('div', { class: className });
    var src = imageUrl(product.image);
    if (src) box.appendChild(el('img', { src: src, alt: product.name, loading: 'lazy' }));
    else box.textContent = product.name.charAt(0).toUpperCase();
    return box;
  }

  /* ---------- product list ---------- */

  function render() {
    var grid = $('grid');
    var term = ($('search').value || '').trim().toLowerCase();
    var shown = products.filter(function (p) { return !term || p.name.toLowerCase().indexOf(term) !== -1; });
    grid.textContent = '';
    if (!shown.length) {
      grid.appendChild(el('p', { class: 'empty', text: products.length ? 'No products match your search.' : 'No products yet. Add them in products.js.' }));
      return;
    }
    shown.forEach(function (product) {
      grid.appendChild(el('a', { class: 'card', href: '#/product/' + encodeURIComponent(product.sku) }, [
        media(product, 'media'),
        el('div', { class: 'info' }, [
          el('span', { class: 'name', text: product.name }),
          el('span', { class: 'price', text: money(product.price, product.currency) }),
          product.quantity === 0 ? el('span', { class: 'stock', text: 'Sold out' }) : null,
        ]),
      ]));
    });
  }

  /* ---------- product page (its own link: #/product/<sku>) ---------- */

  function showProductPage(product, refreshOnly) {
    // Step 3: report this product to Dasenter (once each time the page is opened).
    if (window.Dasenter && !refreshOnly) {
      window.Dasenter.trackProduct({
        sku: product.sku,
        name: product.name,
        price: product.price,
        currency: product.currency,
        imageUrl: imageUrl(product.image) || undefined,
      });
    }
    var qty = 1;
    var max = typeof product.quantity === 'number' ? Math.min(product.quantity, 50) : 50;
    var count = el('span', { text: '1' });
    var addBtn = el('button', { class: 'primary', type: 'button', text: max === 0 ? 'Sold out' : 'Add to cart', onclick: function () {
      addToCart(product, qty);
      $('product-dialog').close();
      openCart();
    } });
    if (max === 0) addBtn.disabled = true;
    var body = $('product-body');
    body.textContent = '';
    body.appendChild(media(product, 'product-media'));
    body.appendChild(el('h2', { class: 'product-title', text: product.name }));
    body.appendChild(el('div', { class: 'price', text: money(product.price, product.currency) }));
    body.appendChild(el('div', { class: 'qty-row' }, [
      el('div', { class: 'qty' }, [
        el('button', { type: 'button', text: '−', 'aria-label': 'Less', onclick: function () { qty = Math.max(1, qty - 1); count.textContent = qty; } }),
        count,
        el('button', { type: 'button', text: '+', 'aria-label': 'More', onclick: function () { qty = Math.min(Math.max(max, 1), qty + 1); count.textContent = qty; } }),
      ]),
    ]));
    body.appendChild(addBtn);
    if (!$('product-dialog').open) $('product-dialog').showModal();
  }

  function route(event, refreshOnly) {
    var match = /^#\/product\/(.+)$/.exec(window.location.hash);
    if (!match) {
      if ($('product-dialog').open) $('product-dialog').close();
      return;
    }
    var sku = decodeURIComponent(match[1]);
    var product = products.find(function (p) { return p.sku === sku; });
    if (product) showProductPage(product, refreshOnly);
  }

  /* ---------- cart ---------- */

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    $('cart-count').textContent = cart.reduce(function (sum, line) { return sum + line.quantity; }, 0);
  }
  function addToCart(product, quantity) {
    var line = cart.find(function (l) { return l.sku === product.sku; });
    if (line) line.quantity = Math.min(50, line.quantity + quantity);
    else cart.push({ sku: product.sku, quantity: quantity });
    saveCart();
  }
  // Cart lines always use the current product name and price.
  function cartLines() {
    return cart.map(function (line) {
      var p = products.find(function (x) { return x.sku === line.sku; });
      return p ? { sku: p.sku, name: p.name, price: p.price, currency: p.currency, quantity: line.quantity } : null;
    }).filter(Boolean);
  }
  function cartTotal(lines) {
    return lines.reduce(function (sum, line) { return sum + line.price * line.quantity; }, 0);
  }

  function openCart() {
    var lines = cartLines();
    var box = $('cart-lines');
    box.textContent = '';
    if (!lines.length) box.appendChild(el('p', { class: 'muted', text: 'Your cart is empty.' }));
    lines.forEach(function (line) {
      box.appendChild(el('div', { class: 'cart-line' }, [
        el('div', { class: 'grow' }, [
          el('div', { class: 'line-name', text: line.name }),
          el('div', { class: 'muted small', text: line.quantity + ' × ' + money(line.price, line.currency) }),
        ]),
        el('button', { class: 'icon-btn', type: 'button', text: '×', 'aria-label': 'Remove ' + line.name, onclick: function () {
          cart = cart.filter(function (l) { return l.sku !== line.sku; });
          saveCart();
          openCart();
        } }),
      ]));
    });
    $('cart-total').textContent = money(cartTotal(lines), lines[0] ? lines[0].currency : (SHOP.currency || 'NGN'));
    $('order-form').hidden = !lines.length;
    if (!$('cart-dialog').open) $('cart-dialog').showModal();
  }

  /* ---------- order on WhatsApp ---------- */

  $('order-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.target;
    var data = new FormData(form);
    var lines = cartLines();
    if (!lines.length) return;
    var currency = lines[0].currency;
    var text = ['Hello ' + (SHOP.name || '') + ', I would like to order:', '']
      .concat(lines.map(function (l) { return '• ' + l.quantity + ' × ' + l.name + ' (' + money(l.price * l.quantity, currency) + ')'; }))
      .concat(['', 'Total: ' + money(cartTotal(lines), currency), '',
        'Name: ' + String(data.get('name')).trim(),
        'Phone: ' + String(data.get('phone')).trim(),
        'Address: ' + String(data.get('address')).trim()])
      .join('\n');
    var number = String(SHOP.whatsapp || '').replace(/\D/g, '');
    window.open('https://wa.me/' + number + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

    cart = [];
    saveCart();
    form.reset();
    var box = $('cart-lines');
    box.textContent = '';
    box.appendChild(el('div', { class: 'done' }, [el('h3', { text: 'Thank you!' }), el('p', { class: 'muted', text: 'WhatsApp opened with your order. Press send to finish.' })]));
    $('cart-total').textContent = money(0, currency);
    form.hidden = true;
  });

  /* ---------- start ---------- */

  var name = SHOP.name || 'My Store';
  document.title = name;
  $('store-name').textContent = name;
  Array.prototype.forEach.call(document.querySelectorAll('.store-name-copy'), function (n) { n.textContent = name; });
  $('year').textContent = new Date().getFullYear();
  $('search').addEventListener('input', render);
  $('cart-open').addEventListener('click', openCart);
  $('product-dialog').addEventListener('close', function () {
    if (/^#\/product\//.test(window.location.hash)) history.replaceState(null, '', window.location.pathname + window.location.search);
  });
  window.addEventListener('hashchange', route);
  saveCart();
  render();
  route();

  // Report every product on this website to Dasenter, not only the ones a visitor opens,
  // so they all appear under "Detected from your website". Products Dasenter already has
  // are skipped, and each browser reports a product only once (the key's event limit is shared by all visitors).
  var REPORTED_KEY = 'dasenter-reported';
  function reportAll(knownSkus) {
    if (!window.Dasenter || !window.Dasenter.trackProduct) return;
    var reported = [];
    try { reported = JSON.parse(localStorage.getItem(REPORTED_KEY)) || []; } catch (e) { reported = []; }
    (SHOP.products || []).forEach(function (raw) {
      var p = products.find(function (x) { return raw && x.sku === String(raw.sku); });
      if (!p || knownSkus.indexOf(p.sku) !== -1 || reported.indexOf(p.sku) !== -1) return;
      window.Dasenter.trackProduct({ sku: p.sku, name: p.name, price: p.price, currency: p.currency, imageUrl: imageUrl(p.image) || undefined });
      reported.push(p.sku);
    });
    try { localStorage.setItem(REPORTED_KEY, JSON.stringify(reported.slice(-500))); } catch (e) { /* private mode: fine */ }
  }

  // Products you confirmed in Dasenter: show Dasenter's price and stock for the same sku.
  if (window.Dasenter && window.Dasenter.getProducts) {
    window.Dasenter.getProducts().then(function (live) {
      reportAll((live || []).map(function (item) { return item && String(item.sku); }));
      (live || []).forEach(function (item) {
        if (!item || !item.sku) return;
        var p = products.find(function (x) { return x.sku === String(item.sku); });
        if (!p) {
          // A product added in the Dasenter app that is not in products.js: show it too.
          if (!item.name) return;
          p = { sku: String(item.sku), name: String(item.name), price: 0, currency: SHOP.currency || 'NGN', image: '', quantity: null };
          products.push(p);
        }
        if (typeof item.price === 'number') p.price = item.price;
        if (item.currency) p.currency = item.currency;
        if (typeof item.quantity === 'number') p.quantity = item.quantity;
        if (!p.image && item.imageUrl) p.image = item.imageUrl;
      });
      render();
      if ($('product-dialog').open) route(null, true);
    }, function () { reportAll([]); });
  } else {
    reportAll([]);
  }
})();

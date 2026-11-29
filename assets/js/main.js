/* Site scripts. Menus, tabs, accordions, modals, drawers, tooltips,
   password toggle and item removal are handled by Preline. Sliders use Swiper.
   This file never builds or loads HTML: it only shows, hides and updates what is on the page. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const money = (n) => '$' + n.toFixed(2);
  const params = new URLSearchParams(location.search);

  /* ---------- Storage (cart) ---------- */
  const KEY = 'learnova-cart';
  const readCart = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  };
  const saveCart = (list) => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage blocked */ }
    badge(list);
  };
  const badge = (list) => $$('[data-cart-count]').forEach((el) => {
    el.textContent = list.length;
    el.classList.toggle('hidden', !list.length);
  });

  let cart = readCart();
  const added = params.get('add');
  if (added && $(`[data-cart-item="${CSS.escape(added)}"]`) && !cart.includes(added)) cart.push(added);
  if (added) {
    params.delete('add');
    try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); } catch (e) { /* file:// */ }
  }
  saveCart(cart);

  /* ---------- Cart and checkout pages ---------- */
  const list = $('#order');
  if (list) {
    const plan = params.get('plan');
    const planRow = plan ? $(`[data-plan="${CSS.escape(plan)}"]`, list) : null;
    let discount = 0;

    $$('[data-cart-item]', list).forEach((row) => row.classList.toggle('hidden', !!planRow || !cart.includes(row.dataset.cartItem)));
    $$('[data-plan]', list).forEach((row) => row.classList.toggle('hidden', row !== planRow));

    const visible = () => $$('[data-price]', list).filter((r) => !r.classList.contains('hidden'));
    const total = () => {
      const rows = visible();
      const sub = rows.reduce((s, r) => s + Number(r.dataset.price), 0);
      $('#order-subtotal').textContent = money(sub);
      $('#order-discount').textContent = '-' + money(sub * discount);
      $('#order-total').textContent = money(sub * (1 - discount));
      $('#order-empty').classList.toggle('hidden', rows.length > 0);
      $$('[data-needs-items]').forEach((el) => el.classList.toggle('hidden', !rows.length));
    };

    /* Preline removes the row; keep the stored cart in step */
    new MutationObserver(() => {
      const present = $$('[data-cart-item]', list).map((r) => r.dataset.cartItem);
      cart = cart.filter((id) => present.includes(id));
      saveCart(cart);
      total();
    }).observe(list, { childList: true, subtree: true });

    const coupon = $('#coupon-form');
    if (coupon) coupon.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = $('#coupon').value.trim().toUpperCase() === 'LEARN10';
      discount = ok ? 0.1 : 0;
      $('#coupon-note').textContent = ok ? 'Coupon applied: 10% off.' : 'That code is not valid.';
      total();
    });

    const checkout = $('#checkout-form');
    if (checkout) checkout.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!visible().length) return;
      if (!planRow) saveCart([]);
      location.href = 'order-success.html';
    });
    total();
  }

  /* ---------- Forms ---------- */
  /* Login, register: go to the next page. Replace with real authentication. */
  $$('form[data-go]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = form.dataset.go;
  }));
  /* Other forms: show a message. Connect these to your backend. */
  $$('form[data-demo]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const note = $('[data-form-note]', form);
    if (note) note.classList.remove('hidden');
    form.reset();
  }));

  /* ---------- Sliders (Swiper) ---------- */
  if (window.Swiper) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const layouts = {
      hero: { slidesPerView: 1 },
      cards: { slidesPerView: 1, spaceBetween: 24, breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } } },
      people: { slidesPerView: 1, spaceBetween: 24, breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } } },
      reviews: { slidesPerView: 1, spaceBetween: 24, breakpoints: { 768: { slidesPerView: 2 } } }
    };
    $$('[data-slider]').forEach((box) => {
      new window.Swiper($('.swiper', box), Object.assign({
        observer: true,
        observeParents: true,
        loop: true,
        autoplay: reduce ? false : { delay: box.dataset.slider === 'hero' ? 6000 : 4000, pauseOnMouseEnter: true, disableOnInteraction: false },
        pagination: { el: $('.swiper-pagination', box), clickable: true },
        navigation: { prevEl: $('[data-prev]', box), nextEl: $('[data-next]', box) }
      }, layouts[box.dataset.slider]));
    });
  }

  /* ---------- Course search, filter and sort ---------- */
  const grid = $('#course-grid');
  if (grid) {
    const cards = $$('[data-course]', grid);
    const search = $('#course-search');
    const checks = $$('[data-filter]');
    let sort = 'popular';

    if (params.get('q')) search.value = params.get('q');
    checks.forEach((c) => { if (c.dataset.filter === 'category' && c.value === params.get('category')) c.checked = true; });

    const apply = () => {
      const term = search.value.trim().toLowerCase();
      const picked = (name) => checks.filter((c) => c.checked && c.dataset.filter === name).map((c) => c.value);
      const cats = picked('category'), levels = picked('level'), prices = picked('price');
      let shown = 0;
      cards.forEach((card) => {
        const d = card.dataset;
        const kind = Number(d.cost) === 0 ? 'free' : 'paid';
        const ok = d.title.toLowerCase().includes(term) &&
          (!cats.length || cats.includes(d.category)) &&
          (!levels.length || levels.includes(d.level)) &&
          (!prices.length || prices.includes(kind));
        card.classList.toggle('hidden', !ok);
        if (ok) shown++;
      });
      const key = { popular: 'students', rating: 'rating', low: 'cost', high: 'cost' }[sort];
      const dir = sort === 'low' ? 1 : -1;
      cards.slice().sort((a, b) => (a.dataset[key] - b.dataset[key]) * dir).forEach((c) => grid.appendChild(c));
      $('#course-count').textContent = shown;
      $('#no-results').classList.toggle('hidden', shown > 0);
    };

    search.addEventListener('input', apply);
    checks.forEach((c) => c.addEventListener('change', apply));
    $$('[data-sort]').forEach((btn) => btn.addEventListener('click', () => {
      sort = btn.dataset.sort;
      $$('[data-sort]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    }));
    $('#clear-filters').addEventListener('click', () => {
      search.value = '';
      checks.forEach((c) => (c.checked = false));
      apply();
    });
    apply();
  }

  /* ---------- Lesson progress ---------- */
  const lessons = $$('[data-lesson-check]');
  if (lessons.length) {
    const progress = () => {
      const pct = Math.round((lessons.filter((l) => l.checked).length / lessons.length) * 100);
      $('#progress-bar').style.width = pct + '%';
      $('#progress-text').textContent = pct + '% complete';
    };
    lessons.forEach((l) => l.addEventListener('change', progress));
    progress();
  }

  /* ---------- Countdown ---------- */
  $$('[data-countdown]').forEach((box) => {
    const end = new Date(box.dataset.countdown).getTime();
    const tick = () => {
      const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
      const parts = { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
      Object.entries(parts).forEach(([k, v]) => { const el = $(`[data-unit="${k}"]`, box); if (el) el.textContent = String(v).padStart(2, '0'); });
    };
    tick();
    setInterval(tick, 1000);
  });

  /* ---------- Back to top and year ---------- */
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  const top = $('#back-to-top');
  if (top) {
    const toggle = () => top.classList.toggle('hidden', window.scrollY < 600);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();

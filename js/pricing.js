/* =========================================================
   Lihad Sarder — Services page (services.html) only
   1. plans: one tab per kind of video (long form, podcast, reels, motion)
   2. extras for any plan
   3. every project includes (moving strip)
   5. FAQ accordion
   Runs BEFORE main.js, so main.js can add reveal + magnetic
   buttons to everything rendered here.
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* price rolls like a slot counter: every digit slides out and the new digit slides in.
     up = new digits come from below (going to monthly). down = they drop in from above. */
  function roll(el, from, to, up) {
    const a = Number(from).toLocaleString('en-US'), b = Number(to).toLocaleString('en-US');
    el.dataset.v = to;
    if (reduce || a === b) { el.textContent = b; return; }
    const n = Math.max(a.length, b.length), A = a.padStart(n, ' '), B = b.padStart(n, ' ');
    const cell = c => c === ' ' ? '&nbsp;' : c;
    el.innerHTML = [...B].map((ch, i) => {
      const o = A[i], same = o === ch;
      const first = up ? o : ch, second = up ? ch : o;
      return `<span class="pc${same ? ' same' : ''}${ch === ' ' ? ' gone' : ''}" style="--k:${i}"><span class="pc-in${up ? '' : ' down'}"><b>${cell(first)}</b><b>${cell(second)}</b></span></span>`;
    }).join('');
    el.classList.remove('rolling');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('rolling')));
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.classList.remove('rolling'); el.textContent = b; }, 900 + n * 70);
  }

  /* ---------- 1. Plans: one tab per kind of video ----------
     The four "What I make" rows and links like services.html#plans-podcast open their own tab.
     Each kind has its own way to price (see js/data.js → window.PLANS):
       length : pick the final length, switch options on, the price per video updates live
       packs  : two edit styles, each with Single / 4-pack / 12-pack (cheaper per video in a pack)
       cards  : simple cards with a starting price
     Every "Choose" button opens the Start page with the same choices already picked. */
  const cats = window.PLANS || [];
  const grid = $('#plansGrid'), tabs = $('#catTabs');
  const money = n => '$' + Number(n).toLocaleString('en-US');
  const tick = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1.5 6.5l4 4 9-9" pathLength="1"/></svg>';
  const list = items => `<ul>${items.map((f, k) => `<li style="--k:${k}">${tick}${esc(f)}</li>`).join('')}</ul>`;
  const startLink = (c, plan, extra = {}) => {
    const q = new URLSearchParams({ type: c.key, plan, ...extra });
    return `start.html?${q.toString()}`;
  };

  /* length: choices on the left, a live receipt on the right, "in every edit" as a strip below */
  function lengthHTML(c) {
    const pick = c.lengths.findIndex(l => l.popular);
    return `
      <div class="lf">
        <div class="lf-main">
          <p class="lf-step">Length of the final ${esc(c.unit)}</p>
          <div class="lf-lengths" role="radiogroup" aria-label="Length">
            ${c.lengths.map((l, i) => `
              <button type="button" class="lf-len" role="radio" aria-checked="${i === pick}" data-i="${i}">
                <i class="lf-dot" aria-hidden="true"></i>
                <span class="lf-len-t"><b>${esc(l.name)}${l.popular ? '<em>Popular</em>' : ''}</b><small>${esc(l.sub)}</small></span>
                <span class="lf-len-p">${money(l.price)}</span>
              </button>`).join('')}
          </div>
          <p class="lf-step">Add ons</p>
          <div class="lf-opts">
            ${c.options.map((o, i) => `
              <button type="button" class="lf-opt" role="switch" aria-checked="false" data-i="${i}">
                <span class="lf-opt-t"><b>${esc(o.name)}</b><small>${esc(o.text)}</small></span>
                <span class="lf-opt-p">+${money(o.price)}</span>
                <i class="lf-sw" aria-hidden="true"></i>
              </button>`).join('')}
          </div>
        </div>
        <aside class="lf-bill">
          <p class="lf-bill-h">Your edit <span>per ${esc(c.unit)}</span></p>
          <ul class="lf-lines"></ul>
          <div class="lf-total"><span>Total</span><b>$<span class="amt" data-v="${c.lengths[pick].price}">${c.lengths[pick].price}</span></b></div>
          <a class="btn btn-accent lf-go" href="#">Start with this <span aria-hidden="true">↗</span></a>
          <p class="lf-longer">${esc(c.longer)}</p>
        </aside>
        <div class="lf-inc">
          <p class="lf-step">In every edit</p>
          ${list(c.included)}
        </div>
      </div>`;
  }
  function wireLength(c) {
    const box = $('.lf', grid);
    const state = { len: c.lengths.findIndex(l => l.popular), opts: new Set() };
    const amt = $('.amt', box), go = $('.lf-go', box);
    function refresh(rollIt) {
      const l = c.lengths[state.len];
      const picked = [...state.opts].sort().map(i => c.options[i]);
      const total = l.price + picked.reduce((s, o) => s + o.price, 0);
      const old = +amt.dataset.v;
      if (rollIt && old !== total) roll(amt, old, total, total > old); else { amt.textContent = total; amt.dataset.v = total; }
      // the receipt: one line per thing you picked
      $('.lf-lines', box).innerHTML = [[l.name, l.price], ...picked.map(o => [o.name, o.price])]
        .map(([n, p], i) => `<li${i ? ' class="add"' : ''}><span>${esc(n)}</span><b>${money(p)}</b></li>`).join('');
      const names = picked.map(o => o.name);
      go.href = startLink(c, l.name, names.length ? { opts: names.join('|') } : {});
    }
    $$('.lf-len', box).forEach(b => b.addEventListener('click', () => {
      state.len = +b.dataset.i;
      $$('.lf-len', box).forEach(x => x.setAttribute('aria-checked', x === b));
      refresh(true);
    }));
    $$('.lf-opt', box).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i, on = !state.opts.has(i);
      on ? state.opts.add(i) : state.opts.delete(i);
      b.setAttribute('aria-checked', on);
      refresh(true);
    }));
    refresh(false);
  }

  /* packs: two style cards, each with its own Single / 4-pack / 12-pack switch */
  function packsHTML(c) {
    const start = 0;                                       // always opens on 1 video, the client picks the size
    return `<div class="prices prices-2">${c.plans.map((p, k) => `
      <article class="price${p.popular ? ' price-featured' : ''}" data-k="${k}">
        ${p.popular ? '<span class="badge">Most popular</span>' : ''}
        <h3>${esc(p.name)}</h3>
        <p class="price-text">${esc(p.text)}</p>
        <div class="bill pk-seg" role="radiogroup" aria-label="Pack size">
          ${c.packs.map((pk, i) => `<button type="button" class="bill-opt" role="radio" aria-checked="${i === start}" data-i="${i}">${esc(pk.name)}</button>`).join('')}
          <i class="bill-pill" aria-hidden="true"></i>
        </div>
        <div class="amount-wrap"><p class="amount">$<span class="amt" data-v="${p.prices[start]}">${p.prices[start]}</span><span class="amt-unit">/ ${esc(c.unit)}</span></p></div>
        <p class="price-note pk-note"></p>
        ${list(p.features)}
        <a class="btn ${p.popular ? 'btn-accent' : 'btn-ghost'} pk-go" href="#">Choose ${esc(p.name)}</a>
      </article>`).join('')}</div>`;
  }
  function wirePacks(c) {
    $$('.price', grid).forEach(card => {
      const p = c.plans[+card.dataset.k], seg = $('.pk-seg', card), opts = $$('.bill-opt', seg), pill = $('.bill-pill', seg), amt = $('.amt', card);
      const place = () => { const on = opts.find(o => o.getAttribute('aria-checked') === 'true'); if (on) { pill.style.width = on.offsetWidth + 'px'; pill.style.height = on.offsetHeight + 'px'; pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop - 5}px)`; } };
      function set(i, rollIt) {
        opts.forEach(o => o.setAttribute('aria-checked', +o.dataset.i === i));
        place();
        const pk = c.packs[i], per = p.prices[i], full = p.prices[0];
        if (rollIt) roll(amt, +amt.dataset.v, per, per > +amt.dataset.v); else { amt.textContent = per; amt.dataset.v = per; }
        $('.pk-note', card).textContent = pk.n === 1 ? 'One video' : `${money(per * pk.n)} for ${pk.n} videos, you save ${money((full - per) * pk.n)}`;
        $('.pk-go', card).href = startLink(c, p.name, { pack: pk.name });
      }
      opts.forEach(o => o.addEventListener('click', () => set(+o.dataset.i, true)));
      set(0, false);
      card._place = place;
    });
  }

  /* cards: simple starting prices */
  function cardsHTML(c) {
    return `<div class="prices">${c.plans.map(p => `
      <article class="price${p.popular ? ' price-featured' : ''}${p.custom ? ' is-custom' : ''}">
        ${p.popular ? '<span class="badge">Most popular</span>' : ''}
        <h3>${esc(p.name)}</h3>
        <div class="amount-wrap">
          <p class="amount"><span class="amt-from">${p.from ? 'from ' : ''}</span>$<span class="amt">${p.price}</span><span class="amt-unit">/ ${esc(c.unit)}</span></p>
          <p class="amount amount-custom" aria-hidden="${!p.custom}">Let's talk</p>
        </div>
        <p class="price-note">${p.custom ? 'Priced after a short chat' : `Ready in ${esc(p.time)}`}</p>
        ${list(p.features)}
        <a href="${startLink(c, p.name)}" class="btn ${p.popular ? 'btn-accent' : 'btn-ghost'}">${p.custom ? 'Tell me the idea' : `Choose ${esc(p.name)}`}</a>
      </article>`).join('')}</div>`;
  }

  if (grid && tabs && cats.length) {
    const pill = $('.bill-pill', tabs);
    tabs.insertAdjacentHTML('afterbegin', cats.map(c => `<button type="button" class="bill-opt" role="tab" aria-selected="false" data-cat="${c.key}">${esc(c.tab)}</button>`).join(''));
    const opts = $$('.bill-opt', tabs);
    let cur = null;
    const placePill = () => {
      const on = opts.find(o => o.getAttribute('aria-selected') === 'true');
      if (on && pill) { pill.style.width = on.offsetWidth + 'px'; pill.style.height = on.offsetHeight + 'px'; pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop - 5}px)`; }
      $$('.price', grid).forEach(card => card._place && card._place());
    };

    function setCat(key, animate) {
      const c = cats.find(x => x.key === key) || cats[0];
      if (cur === c.key) return;
      const first = !cur;
      cur = c.key;
      opts.forEach(o => o.setAttribute('aria-selected', o.dataset.cat === c.key));
      $('#catNote').textContent = c.note || '';
      grid.innerHTML = c.mode === 'length' ? lengthHTML(c) : c.mode === 'packs' ? packsHTML(c) : cardsHTML(c);
      if (c.mode === 'length') wireLength(c);
      if (c.mode === 'packs') wirePacks(c);
      // the first time the content rises in with the page; after a tab switch it fades in place
      grid.classList.remove('swap');
      if (first) grid.classList.add('reveal');
      else if (animate) { void grid.offsetWidth; grid.classList.add('swap'); }
      $$('.price', grid).forEach(el => el.classList.add('in'));
      placePill();
    }

    // picks are never saved: a refresh always opens the page fresh, nothing marked by an earlier visit
    opts.forEach(o => o.addEventListener('click', () => setCat(o.dataset.cat, true)));
    // "What I make" rows: open the matching tab, then glide down to the plans
    $$('.mk-item a[data-cat]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      setCat(a.dataset.cat, true);
      const y = $('#plans').getBoundingClientRect().top + scrollY - 90;
      window.__smoothScrollTo ? window.__smoothScrollTo(y) : scrollTo({ top: y });
    }));
    // a link from another page (like services.html#plans-long on the Start page) opens that tab,
    // but a refresh of the page does not keep it
    const reload = (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
    const fromHash = reload ? '' : (location.hash.match(/^#plans-(\w+)/) || [])[1];
    if (reload && location.hash) history.replaceState(null, '', location.pathname);
    setCat(fromHash || cats[0].key, false);
    if (fromHash) requestAnimationFrame(() => $('#plans').scrollIntoView());
    addEventListener('resize', placePill);
    if (document.fonts) document.fonts.ready.then(placePill);
  }

  /* ---------- 2. Extras: one short line of small add-ons ---------- */
  const extras = $('#extras');
  if (extras) {
    const ex = window.EXTRAS || [];
    extras.innerHTML = `<p class="extras-h">Extras for any plan</p><ul>${ex.map(x =>
      `<li><span>${esc(x.name)}</span><b>${x.pct ? `+${x.pct}%` : `+$${x.price}`}<small> / ${esc(x.unit)}</small></b></li>`).join('')}</ul>`;
  }

  /* ---------- 3. Every project includes ---------- */
  const incl = $('#inclTrack');
  if (incl) {
    const items = ['Free 10 minute call', 'Animated captions', 'Licensed music', 'Sound design', 'Color correction', 'Revision rounds', 'Fast replies', 'Exports for every platform'];
    const row = items.map(t => `<span class="tool">${esc(t)}</span>`).join('<i class="tool-dot"></i>');
    incl.innerHTML = `<div class="tools-set">${row}<i class="tool-dot"></i></div><div class="tools-set" aria-hidden="true">${row}<i class="tool-dot"></i></div>`;
  }

  /* ---------- 5. FAQ ---------- */
  const faq = $('#faqList');
  if (faq) {
    faq.innerHTML = (window.FAQ || []).map((f, i) => `
      <div class="faq-item reveal" style="--d:${i * 0.06}s">
        <button type="button" class="faq-q" aria-expanded="${i === 0}" id="fq${i}" aria-controls="fa${i}">
          <span class="faq-n">${String(i + 1).padStart(2, '0')}</span><span>${esc(f.q)}</span><i aria-hidden="true"></i>
        </button>
        <div class="faq-a" id="fa${i}" role="region" aria-labelledby="fq${i}"><div><p>${esc(f.a)}</p></div></div>
      </div>`).join('');
    faq.addEventListener('click', e => {
      const q = e.target.closest('.faq-q'); if (!q) return;
      const open = q.getAttribute('aria-expanded') !== 'true';
      $$('.faq-q', faq).forEach(b => b.setAttribute('aria-expanded', 'false'));
      q.setAttribute('aria-expanded', open);
    });
  }
})();
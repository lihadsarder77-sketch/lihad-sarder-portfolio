/* =========================================================
   Lihad Sarder · Start a project (start.html) only
   · custom dropdown + one box WhatsApp field with a country picker
   · the plans and prices are the same as the Services page (js/data.js → window.PLANS)
   · coming from a "Choose" button (start.html?type=podcast&plan=Episode) the plan is already picked
   · a live estimate: plan price × videos + extras
   · every missing answer shows a short message right under it
   · nothing is saved: a refresh always starts with an empty form
   · sending writes the whole brief into WhatsApp (or an email)
   Runs before main.js.
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const form = $('#briefForm');
  if (!form) return;
  const F = n => form.elements[n];                       // safer than form.name (that is the form's own name)
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = window.CONTACT || {};
  const CATS = window.PLANS || [];
  const EXTRAS = window.EXTRAS || [];
  const waNumber = String(C.whatsapp || '').replace(/\D/g, '');
  const waLink = text => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  const choice = { extras: [] };                         // goal / plan / count / deadline / extras (add ons + extras)

  const cat = () => CATS.find(c => c.key === choice.goal);
  // the things you can pick in "Pick a plan": lengths (long form, podcast), styles (reels) or cards (motion)
  const pickables = c => c ? (c.mode === 'length' ? c.lengths : c.plans) : [];
  const plan = () => pickables(cat()).find(p => p.name === choice.plan);
  const isPacks = () => !!cat() && cat().mode === 'packs';
  const needsCount = () => { const p = plan(); return !!p && !p.custom; };
  // what one video costs for the picked plan (reels: depends on 1, 5 or 10 videos)
  const unitPrice = () => {
    const c = cat(), p = plan(); if (!p) return 0;
    if (c.mode === 'packs') { const i = Math.max(0, c.packs.findIndex(k => k.name === choice.count)); return p.prices[i]; }
    return p.price;
  };
  const addOns = () => { const c = cat(); return c && c.options ? c.options : []; };
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  /* ---------- the line above each step lights up when it scrolls into view ---------- */
  const lineIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lit'); lineIO.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.bf-sec', form).forEach(s => lineIO.observe(s));

  /* ---------- What do you need: the four kinds of video + something else ---------- */
  $('#goalList').innerHTML = CATS.map(c => `<li role="option" data-v="${c.key}"><b>${esc(c.name)}</b><small>${esc(c.note)}</small></li>`).join('') +
    '<li role="option" data-v="other"><b>Something else</b><small>Tell me in the details below</small></li>';

  function closeAll(except) {
    $$('.dd.open', form).forEach(d => { if (d !== except) { d.classList.remove('open'); $('.dd-pop', d).hidden = true; $('.dd-btn', d).setAttribute('aria-expanded', 'false'); } });
    if (except !== phoneBox) closePhone();
  }
  function setDD(dd, v) {
    const li = $$('li', dd).find(x => x.dataset.v === v);
    $$('li', dd).forEach(x => x.setAttribute('aria-selected', x === li));
    $('.dd-val', dd).textContent = li ? li.querySelector('b').textContent : 'Pick one';
    dd.classList.toggle('has', !!li);
    choice[dd.dataset.name] = li ? v : '';
  }
  $$('.dd', form).forEach(dd => {
    const btn = $('.dd-btn', dd), pop = $('.dd-pop', dd);
    btn.addEventListener('click', () => {
      const open = !dd.classList.contains('open');
      closeAll(dd);
      dd.classList.toggle('open', open); pop.hidden = !open; btn.setAttribute('aria-expanded', open);
    });
    pop.addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li) return;
      const changed = choice.goal !== li.dataset.v;
      setDD(dd, li.dataset.v);
      dd.classList.remove('open'); pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus();
      dd.closest('.bf-f').classList.remove('bad');
      if (changed) { choice.plan = ''; buildPlans(); }
      update();
    });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dd, .bf-phone')) closeAll(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(null); });

  /* ---------- WhatsApp: one box with code + number + flag picker ---------- */
  // every country and territory (js/countries.js). Bangladesh is the default.
  const COUNTRIES = window.COUNTRIES || [['bd', 'Bangladesh', '+880']];
  const flag = c => `assets/flags/${c}.png`;              // kept inside the site, so they show everywhere
  const phoneBox = $('#phoneBox'), phPick = $('#phPick'), phPop = $('#phPop'), phList = $('#phList'), phSearch = $('#phSearch');
  let country = COUNTRIES.find(x => x[0] === 'bd') || COUNTRIES[0];
  phList.innerHTML = COUNTRIES.map(([c, n, d]) => `<li role="option" data-c="${c}"><img src="${flag(c)}" alt="" width="20" height="14" loading="lazy"><b>${n}</b><small>${d}</small></li>`).join('');
  function setCountry(c) {
    country = COUNTRIES.find(x => x[0] === c) || COUNTRIES.find(x => x[0] === 'bd') || COUNTRIES[0];
    $('#phFlag').src = flag(country[0]);
    $('#phCode').textContent = country[2];
    F('code').value = country[2];
    $$('li', phList).forEach(li => li.setAttribute('aria-selected', li.dataset.c === country[0]));
  }
  function closePhone() { phPop.hidden = true; phPick.setAttribute('aria-expanded', 'false'); phoneBox.classList.remove('open'); }
  phPick.addEventListener('click', () => {
    const open = phPop.hidden;
    closeAll(phoneBox);
    phPop.hidden = !open; phPick.setAttribute('aria-expanded', open); phoneBox.classList.toggle('open', open);
    if (open) { phSearch.value = ''; $$('li', phList).forEach(li => li.hidden = false); setTimeout(() => phSearch.focus(), 30); }
  });
  // short names people type, on top of each country's own 2 letter code (bd, us, gb...)
  const ALIAS = {
    usa: 'us', america: 'us', uk: 'gb', england: 'gb', britain: 'gb', scotland: 'gb', wales: 'gb',
    uae: 'ae', dubai: 'ae', emirates: 'ae', ksa: 'sa', saudi: 'sa', bangla: 'bd', holland: 'nl',
    korea: 'kr', czech: 'cz', drc: 'cd', png: 'pg',
  };
  phSearch.addEventListener('input', () => {
    const q = phSearch.value.trim().toLowerCase().replace(/\./g, '');
    // a name, part of a name, a phone code (880 or +880) or a short name (bd, usa, uk) shows the matches right away
    const code = q.length >= 2 ? (ALIAS[q] || q) : '';
    $$('li', phList).forEach(li => {
      const exact = li.dataset.c === code;
      li.hidden = q && !exact && !li.textContent.toLowerCase().includes(q);
      li.style.order = exact ? -1 : '';                     // the exact short name match goes first
    });
    phList.scrollTop = 0;
  });
  phList.addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    setCountry(li.dataset.c); closePhone(); F('phone').focus(); update();
  });
  // only digits and spaces in the number
  F('phone').addEventListener('input', () => { F('phone').value = F('phone').value.replace(/[^\d\s]/g, ''); });
  setCountry('bd');

  /* ---------- Pick a plan: lengths, styles or cards of the chosen kind, with their prices ---------- */
  const COUNTS = ['Just 1', '2 to 5', '6 or more'];
  function buildCounts() {
    // reels: 1, 5 or 10 videos (each size has its own price). Everything else: how many videos
    const names = isPacks() ? cat().packs.map(k => k.name) : COUNTS;
    if (!names.includes(choice.count)) choice.count = '';
    $('#countChips').innerHTML = names.map(n => `<button type="button" role="radio" aria-checked="${n === choice.count}">${esc(n)}</button>`).join('');
    $('#countLab').innerHTML = `${isPacks() ? 'How many reels?' : 'How many videos?'} <b>*</b>`;
  }
  function buildPlans() {
    const c = cat();
    $('#planField').hidden = !c;
    $('#extraField').hidden = !c;
    if (!c) { $('#countField').hidden = true; return; }
    $('#planLab').innerHTML = `${c.mode === 'length' ? 'Length of the final video' : c.mode === 'packs' ? 'Edit style' : 'Pick a plan'} <b>*</b>`;
    $('#planChips').innerHTML = pickables(c).map(p => `
      <button type="button" role="radio" aria-checked="${p.name === choice.plan}" data-plan="${esc(p.name)}">
        <b>${esc(p.name)}</b>
        <span>${p.custom ? "Let's talk" : `${p.from || p.prices ? 'from ' : ''}${money(p.price ?? Math.min(...p.prices))} <small>/ ${esc(c.unit)}</small>`}</span>
        ${p.popular ? '<em>Most popular</em>' : ''}
      </button>`).join('');
    $('#planCompare').href = `services.html#plans-${c.key}`;
    // add ons of this kind (long form, podcast) + the extras for any plan
    $('#extraPills').innerHTML = [...addOns().map(o => [o.name, `$${o.price}`]), ...EXTRAS.map(x => [x.name, x.pct ? `+${x.pct}%` : `$${x.price}`])]
      .map(([n, p]) => `<button type="button" role="checkbox" aria-checked="${choice.extras.includes(n)}" data-x="${esc(n)}"><span class="pill-ic">+</span>${esc(n)} <small>${p}</small></button>`).join('');
    choice.extras = choice.extras.filter(n => $(`#extraPills button[data-x="${CSS.escape(n)}"]`));
    buildCounts();
    $('#countField').hidden = !needsCount();
  }
  $('#planChips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    choice.plan = b.dataset.plan;
    $$('button', $('#planChips')).forEach(x => x.setAttribute('aria-checked', x === b));
    $('#planField').classList.remove('bad');
    $('#countField').hidden = !needsCount();
    update();
  });

  /* ---------- Add ons and extras: pick any ---------- */
  $('#extraPills').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', on);
    choice.extras = $$('button[aria-checked="true"]', $('#extraPills')).map(x => x.dataset.x);
    update();
  });

  /* ---------- script: upload, paste or none (optional, a second tap clears it) ---------- */
  const scriptPills = $('.pills[data-name="script"]', form);
  const words = b => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();   // the label without its icon
  scriptPills.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const on = b.getAttribute('aria-checked') !== 'true';
    $$('button', scriptPills).forEach(x => x.setAttribute('aria-checked', x === b && on));
    choice.script = on ? words(b) : '';
    $$('button[data-show]', scriptPills).forEach(x => { $('#' + x.dataset.show).hidden = !(x === b && on); });
    update();
  });
  const fileName = input => input && input.files && input.files[0] ? input.files[0].name : '';
  const scriptValue = () => choice.script === 'Upload a file' ? (fileName(F('scriptFile')) || 'A file to send in the chat')
    : choice.script === 'Paste it here' ? (F('scriptText').value.trim() ? 'Pasted in the brief' : 'Paste it in the box') : (choice.script || '');

  /* ---------- chips: one choice per group (videos, deadline) ---------- */
  form.addEventListener('click', e => {
    const b = e.target.closest('.chips button'); if (!b) return;
    const group = b.parentElement, name = group.dataset.name;
    $$('button', group).forEach(x => x.setAttribute('aria-checked', x === b));
    choice[name] = b.textContent.trim();
    $$('button[data-show]', group).forEach(x => { const box = $('#' + x.dataset.show); if (box) box.hidden = x !== b; });
    group.closest('.bf-f')?.classList.remove('bad');
    update();
  });

  /* ---------- the estimate: price per video (plan + add ons + extras) × how many ---------- */
  const COUNT = { 'Just 1': [1, 1], '2 to 5': [2, 5], '6 or more': [6, 6] };
  function estimate() {
    const p = plan();
    if (!p || p.custom) return null;
    const c = cat();
    const [lo, hi] = isPacks() ? [1, 1].map(() => (c.packs.find(k => k.name === choice.count) || c.packs[0]).n) : (COUNT[choice.count] || [1, 1]);
    let per = unitPrice(), pct = 0;
    choice.extras.forEach(name => {
      const x = addOns().find(o => o.name === name) || EXTRAS.find(e => e.name === name);
      if (x) { per += x.price || 0; pct += x.pct || 0; }
    });
    const total = k => per * k * (1 + pct / 100);
    const from = p.from ? 'from ' : '';
    return lo === hi ? `${from}${money(total(lo))}` : `${from}${money(total(lo))} to ${money(total(hi))}`;
  }
  function showEstimate() {
    const v = estimate(), box = $('#est');
    box.hidden = !v;
    if (v) $('#estVal').textContent = v;
    const c = cat(), k = isPacks() ? (c.packs.find(x => x.name === choice.count) || c.packs[0]) : null;
    $('#estLab').textContent = k ? `Your estimate for ${k.name}` : choice.count === '6 or more' ? 'Your estimate for 6 videos' : 'Your estimate';
  }

  /* ---------- live brief on the right ---------- */
  const ROWS = [
    ['From', () => F('name').value.trim(), 'Your name'],
    ['Email', () => F('email').value.trim(), 'Not added yet'],
    ['WhatsApp', () => F('phone').value.trim() ? `${country[2]} ${F('phone').value.trim()}` : '', 'Not added yet'],
    ['Channel', () => F('company').value.trim(), 'Not added yet'],
    ['Need', () => choice.goal === 'other' ? 'Something else' : (cat() ? cat().name : ''), 'Not picked yet'],
    ['Plan', () => { const p = plan(); return p ? `${p.name}${p.custom ? '' : `, ${p.from ? 'from ' : ''}${money(unitPrice())} / ${cat().unit}`}` : ''; }, 'Not picked yet', () => !!cat()],
    ['Videos', () => choice.count, 'Not picked yet', needsCount],
    ['Deadline', () => choice.deadline === 'Pick a date' ? (F('date').value || 'A date') : choice.deadline, 'Not picked yet'],
    ['Details', () => F('details').value.trim(), 'Not written yet'],
  ];
  const OPT = [
    ['Add ons', () => choice.extras.join(', ')],
    ['Estimate', () => estimate() || ''],
    ['Script', () => scriptValue()],
    ['Reference', () => F('refLink').value.trim()],
  ];
  const list = $('#bsList'), ring = $('#bsRing'), state = $('#bsState');
  list.innerHTML = ROWS.map(([k]) => `<div class="bs-row"><dt>${k}</dt><dd></dd></div>`).join('') +
    OPT.map(([k]) => `<div class="bs-row opt"><dt>${k}</dt><dd></dd></div>`).join('');
  const rowEls = $$('.bs-row', list);
  const short = s => s.length > 40 ? s.slice(0, 38).trim() + '…' : s;

  function update() {
    showEstimate();
    let n = 0, need = 0;
    ROWS.forEach(([, get, empty, when], i) => {
      const on = !when || when();
      rowEls[i].hidden = !on;
      if (!on) return;
      need++;
      const v = get() || '';
      if (v) n++;
      const dd = $('dd', rowEls[i]), txt = v ? short(v) : empty;
      if (dd.textContent !== txt) {
        dd.textContent = txt;
        rowEls[i].classList.toggle('set', !!v);
        rowEls[i].classList.remove('flash'); void rowEls[i].offsetWidth; if (v) rowEls[i].classList.add('flash');
      }
    });
    OPT.forEach(([, get], k) => {
      const el = rowEls[ROWS.length + k], v = get();
      $('dd', el).textContent = v ? short(v) : 'Optional';
      el.classList.toggle('set', !!v);
    });
    $('#bsCount').textContent = `${n} of ${need}`;
    ring.style.strokeDashoffset = 100 - n * (100 / need);
    state.textContent = n === need ? 'Ready to send' : 'Draft';
    state.classList.toggle('ready', n === need);
    $('#detCount').textContent = F('details').value.length;
  }
  form.addEventListener('input', e => { e.target.closest('.bf-f')?.classList.remove('bad'); update(); });
  form.addEventListener('change', update);

  /* ---------- nothing is saved: a refresh always gives an empty form ---------- */
  function setGoalAndPlan(goal, planName, extras = [], count = '') {
    const dd = $('.dd[data-name="goal"]', form);
    setDD(dd, goal);
    choice.plan = pickables(cat()).some(p => p.name === planName) ? planName : '';
    choice.extras = extras;
    choice.count = count;
    buildPlans();
  }
  // coming from a "Choose" or "Start with this" button on Services: those picks are filled in.
  // A refresh of the page clears them, so the form starts empty again.
  (function fromServices() {
    const reload = (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
    if (reload) { if (location.search) history.replaceState(null, '', location.pathname); form.reset(); return; }
    const q = new URLSearchParams(location.search);
    if (q.get('type') && CATS.some(c => c.key === q.get('type')))
      setGoalAndPlan(q.get('type'), q.get('plan'), (q.get('opts') || '').split('|').filter(Boolean), q.get('pack') || '');
  })();
  update();

  /* ---------- the brief as plain text (WhatsApp and email) ---------- */
  function briefText() {
    const L = ['Hi Lihad. Here is my project brief.', ''];
    ROWS.forEach(([k, get, , when]) => { if (k !== 'Details' && (!when || when())) L.push(`${k}: ${get() || '-'}`); });
    OPT.forEach(([k, get]) => { const v = get(); if (v && k !== 'Reference' && k !== 'Script') L.push(`${k}: ${v}`); });
    L.push('', 'About the project:', F('details').value.trim());
    if (choice.script === 'Paste it here' && F('scriptText').value.trim()) L.push('', 'Script:', F('scriptText').value.trim());
    else if (choice.script === 'Upload a file') L.push('', `Script: I will send ${fileName(F('scriptFile')) || 'the file'} in this chat.`);
    else if (choice.script) L.push('', `Script: ${choice.script}`);
    if (F('refLink').value.trim()) L.push('', `A video I like: ${F('refLink').value.trim()}`);
    return L.join('\n');
  }

  /* ---------- check the required answers: a short message under each missing one ---------- */
  function check() {
    let first = null;
    const mark = (f, ok) => { f.classList.toggle('bad', !ok); if (!ok && !first) first = f; };
    ['name', 'email', 'phone', 'company'].forEach(n => {
      const el = F(n); let ok = !!el.value.trim();
      if (n === 'email') ok = ok && /^\S+@\S+\.\S+$/.test(el.value.trim());
      if (n === 'phone') ok = el.value.replace(/\D/g, '').length >= 6;
      mark(el.closest('.bf-f'), ok);
    });
    mark($('.dd[data-name="goal"]', form).closest('.bf-f'), !!choice.goal);
    if (cat()) mark($('#planField'), !!plan());
    if (needsCount()) mark($('#countField'), !!choice.count);
    mark($('[data-name="deadline"]', form).closest('.bf-f'), !!choice.deadline);
    mark(F('details').closest('.bf-f'), F('details').value.trim().length >= 10);
    if (first) {
      const y = first.getBoundingClientRect().top + scrollY - 120;
      window.__smoothScrollTo ? window.__smoothScrollTo(y) : scrollTo({ top: y });
      first.classList.remove('shake'); void first.offsetWidth; first.classList.add('shake');
      $('#bfNote').textContent = 'A few answers are missing. Each one has a short note under it.';
      return false;
    }
    $('#bfNote').textContent = 'Your brief opens in WhatsApp already written. Just press send.';
    return true;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!check()) return;
    window.open(waLink(briefText()), '_blank', 'noopener');
    state.textContent = 'Sent to WhatsApp'; state.classList.add('ready');
  });
  $('#sendMail').addEventListener('click', () => {
    if (!check()) return;
    location.href = `mailto:${C.email || ''}?subject=${encodeURIComponent('Project brief from ' + F('name').value.trim())}&body=${encodeURIComponent(briefText())}`;
  });
  $('#waDirect').href = waLink('Hi Lihad. I have a video project and want to talk.');
  $('#waDirect').target = '_blank'; $('#waDirect').rel = 'noopener';
})();

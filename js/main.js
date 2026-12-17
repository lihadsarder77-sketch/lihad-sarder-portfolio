/* =========================================================
   Lihad Sarder — Portfolio v2 · all interactions
   1. helpers          6. category cards     11. bottom timeline
   2. loader           7. statement words    12. header + menu
   3. hero reels       8. counters
   4. cursor           9. work grid + filter
   5. reveal on scroll 10. video popup
   ========================================================= */
(function () {
  /* ---------- 1. Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const data = window.PROJECTS || [];
  const cats = window.CATEGORIES || [];

  // the whole page plays like a 3-minute edit at 25fps
  const FPS = 25, DURATION = 180;
  const timecode = sec => {
    const f = Math.floor((sec % 1) * FPS), s = Math.floor(sec) % 60, m = Math.floor(sec / 60) % 60, h = Math.floor(sec / 3600);
    return [h, m, s, f].map(pad).join(':');
  };
  const PLAY_ICON = '<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M0 0 16 9 0 18z"/></svg>';
  const isFile = url => /\.(mp4|webm|mov)(\?|$)/i.test(url || '');

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- 1b. Page titles: each line slides straight up from behind a hidden edge ---------- */
  $$('.hero-title .line').forEach(line => { line.innerHTML = `<span class="lm">${line.innerHTML}</span>`; });

  /* ---------- 1c. Section headings rise from behind a mask when you scroll to them ----------
     like an After Effects text reveal: the text moves up from below an invisible edge. No blur. */
  $$('h2.reveal').forEach(h => {
    h.classList.add('mask-rv');
    h.innerHTML = `<span class="mk"><span class="mk-in">${h.innerHTML}</span></span>`;
  });

  /* ---------- 2. Loader ---------- */
  (function loader() {
    const tcEl = $('#loaderTc'), bar = $('#loaderBar'), el = $('.loader');
    const done = () => {
      body.classList.add('loaded');
      body.classList.remove('is-loading');
      setTimeout(() => el && el.remove(), 1300);
      if (location.hash) $(location.hash)?.scrollIntoView();
    };
    if (reduce) { window.scrollTo(0, 0); done(); return; }
    // inner pages have no loader: wait two frames so the titles are drawn in their hidden start
    // position first, otherwise they appear at once and the rise-from-below never plays
    if (!el) { window.scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(done)); return; }
    window.scrollTo(0, 0);
    const t0 = performance.now(), D = 1500;
    (function step(now) {
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      tcEl.textContent = timecode(e * 12.48);
      bar.style.width = (e * 100) + '%';
      if (p < 1) requestAnimationFrame(step); else setTimeout(done, 250);
    })(t0);
  })();

  /* ---------- 2b. Stage: showreel inside the monitor + scroll zoom ---------- */
  (function stage() {
    const stageEl = $('.stage'), scene = $('#scene'), screen = $('#monitorScreen'), content = $('#screenContent');
    if (!stageEl || !scene || !content) return;
    const reel = window.SHOWREEL || {};
    let vid = null;
    if (reel.video && isFile(reel.video)) {
      content.innerHTML = `<video src="${reel.video}" ${reel.poster ? `poster="${reel.poster}"` : ''} muted loop playsinline preload="auto"></video>`;
      vid = content.querySelector('video');
      const sound = $('#screenSound');
      sound.hidden = reel.sound === false;              // a silent montage needs no sound button
      let autoMuted = false;
      const setMuted = m => { vid.muted = m; sound.textContent = m ? 'Sound on' : 'Sound off'; if (!m) vid.play().catch(() => {}); };
      sound.addEventListener('click', e => { e.stopPropagation(); autoMuted = false; setMuted(!vid.muted); });
      // (no full screen button: scrolling into the TV already zooms the video to the whole window)
      // scrolled past the TV (it blurs away): sound goes off by itself, and comes back when you scroll up again
      stageEl.__soundOnScroll = ze => {
        if (ze > 0.45 && !vid.muted) { autoMuted = true; setMuted(true); }
        else if (ze < 0.45 && autoMuted) { autoMuted = false; setMuted(false); }
      };
      // start playing right when the picture opens (after the CRT power-on)
      const startAt = reduce ? 0 : 1150;
      const go = () => setTimeout(() => vid.play().catch(() => {}), startAt);
      body.classList.contains('loaded') ? go() : new MutationObserver((m, o) => { if (body.classList.contains('loaded')) { o.disconnect(); go(); } }).observe(body, { attributes: true, attributeFilter: ['class'] });
    } else {
      // branded placeholder until the gig video is added
      content.innerHTML = `
        <div class="reel-ph">
          <span class="reel-ph-arc"></span>
          <span class="reel-ph-logo">L</span>
          <div class="reel-ph-text"><b>Helping creators<br>stand out.</b><span>${reel.title || 'Showreel'} · coming soon</span></div>
          <span class="reel-ph-bar"><i></i></span>
        </div>`;
    }

    // scroll zoom into the screen until the video covers the whole window, then the page moves on.
    // --z goes 0 → 1 over the pinned part of the stage. No pause at the end: the moment the screen
    // is full, the next section is already coming up.
    if (reduce) return;
    const pin = $('.stage-pin'), copy = $('#stageCopy');
    let target = 0, z = 0, raf = 0, S = 2, zs = 1;
    function measure() {
      scene.style.setProperty('--z', 0);
      const sr = screen.getBoundingClientRect(), cr = scene.getBoundingClientRect(), pr = pin.getBoundingClientRect();
      // not laid out yet (page opened in a background tab, fonts still loading): try again shortly
      if (sr.width < 2 || pr.width < 2) { scene.style.setProperty('--z', 0); setTimeout(measure, 250); return; }
      const cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;          // screen centre
      scene.style.setProperty('--zox', `${(cx - cr.left).toFixed(1)}px`);       // zoom around the screen centre
      scene.style.setProperty('--zoy', `${(cy - cr.top).toFixed(1)}px`);
      scene.style.setProperty('--zx', `${(pr.left + pr.width / 2 - cx).toFixed(1)}px`);   // and bring it to the window centre
      scene.style.setProperty('--zy', `${(pr.top + pr.height / 2 - cy).toFixed(1)}px`);
      // zoom until the 16:9 screen COVERS the whole window: no bezel and no gap above or below the video
      // (on a window that is not 16:9 a thin slice of the video edge goes past the window, like a cinema crop)
      const vw = sr.width, vh = sr.width * 9 / 16;
      const cover = Math.max(pr.width / vw, pr.height / vh) * 1.01;
      // tall phone screens: covering would cut most of the video away, so the whole 16:9 frame fits instead
      S = pr.width / pr.height < 1.2 ? Math.min((pr.width - 16) / vw, (pr.height - 150) / vh) : cover;
      zs = S - 1;
      scene.style.setProperty('--zs', zs.toFixed(4));
      paint();
    }
    function read() {
      const r = stageEl.getBoundingClientRect();
      const span = r.height - innerHeight;
      const p = span > 1 ? clamp(-r.top / span) : 0;             // styles not loaded yet: stay at the start
      // the zoom finishes halfway. The rest of the scroll is a pause on the full screen video,
      // so people can watch it. Keep scrolling and the page moves on smoothly.
      target = clamp(p / 0.7);
      // after the zoom, while the stage scrolls away, the TV blurs and fades so its cut edges never show
      const ze = span > 1 ? clamp((innerHeight - r.bottom) / (innerHeight * 0.4)) : 0;
      scene.style.setProperty('--ze', ze.toFixed(3));
      // blur + fade only while the TV leaves. At all other times no filter at all: the video plays smoother
      scene.style.filter = ze > 0.001 ? `blur(${(ze * 22).toFixed(1)}px)` : '';
      scene.style.opacity = ze > 0.001 ? (1 - ze).toFixed(3) : '';
      // fully scrolled past: the TV video rests (saves the computer's power for the rest of the page)
      if (vid) { if (ze >= 0.999 && !vid.paused) vid.pause(); else if (ze < 0.999 && vid.paused && body.classList.contains('loaded')) vid.play().catch(() => {}); }
      stageEl.__soundOnScroll?.(ze);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function paint() {
      // the scale grows evenly to the eye (multiplies, not adds), so the push in feels steady
      const zz = zs > 0 && isFinite(zs) ? (Math.pow(S, z) - 1) / zs : 0;
      scene.style.setProperty('--z', zz.toFixed(4));
      scene.style.setProperty('--zd', clamp((z - 0.6) / 0.4).toFixed(3));   // last part: glass fades, video pushes in
      stageEl.classList.toggle('is-zoomed', z > 0.01);                      // podium, glow, shadows and float switch off while zoomed
      stageEl.classList.toggle('is-copyoff', z > 0.3);                      // the headline has faded out by now: stop drawing it
      stageEl.classList.toggle('is-deep', z > 0.95);                        // podium and shadows have left the window: stop drawing them
      copy.style.setProperty('--z', z.toFixed(4));
    }
    function loop() {
      z = isFinite(target) ? target : 0;                            // moves exactly with the scroll, no catch up
      paint();
      raf = z !== target ? requestAnimationFrame(loop) : 0;
    }
    measure(); read();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', () => { measure(); read(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    addEventListener('load', measure);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) measure(); });

    // the computer set leans a few degrees toward the mouse (desktop only), gliding smoothly
    const rig = $('#rig');
    if (rig && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let mx = 0, my = 0, cx = 0, cy = 0, traf = 0;
      const tilt = () => {
        cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
        rig.style.setProperty('--ty', `${(cx * 7).toFixed(2)}deg`);
        rig.style.setProperty('--tx', `${(-cy * 4).toFixed(2)}deg`);
        traf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.001 ? requestAnimationFrame(tilt) : 0;
      };
      $('.stage-pin').addEventListener('pointermove', e => {
        mx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1);
        my = clamp(e.clientY / innerHeight * 2 - 1, -1, 1);
        if (!traf) traf = requestAnimationFrame(tilt);
      });
      $('.stage-pin').addEventListener('pointerleave', () => { mx = my = 0; if (!traf) traf = requestAnimationFrame(tilt); });
    }
  })();

  /* ---------- 3. Hero: 3D reel carousel ----------
     12 cards stand around a cylinder. The cylinder turns slowly;
     the front card is brightest, side cards bend away into the distance.
     Drag (mouse or finger) to spin it yourself. */
  const reels = $('#reels');
  let layoutReels = () => {};
  if (reels) {                                           // home page only
  const N_REELS = 16;
  const vertical = data.filter(p => p.format !== '16:9' && !p.hideReel);
  reels.innerHTML = `<div class="reels-floor"></div><div class="reels-ring" id="reelsRing">${
    Array.from({ length: N_REELS }, (_, i) => {
      const p = vertical[i % Math.max(1, vertical.length)] || {};
      // full address: a url() inside a CSS variable is read from the css folder otherwise
      const bg = p.thumb ? ` style="--g:url('${esc(new URL(p.thumb, location.href).href)}') center/cover"` : '';
      // the carousel only ever plays the small preview loop, never the full video
      const loop = p.preview || (isFile(p.video) ? p.video : '');
      const vid = loop ? `<video src="${esc(loop)}" ${p.thumb ? `poster="${esc(p.thumb)}"` : ''} muted loop playsinline preload="none"></video>` : '';
      return `<div class="reel${p.thumb || vid ? '' : ' placeholder'}"${bg} data-cursor="View" data-i="${data.indexOf(p)}">
        ${vid}
        <span class="reel-tag">Reel ${pad(i + 1)}</span>
        <span class="reel-live" aria-hidden="true"><i></i><i></i><i></i> Playing</span>
        <span class="reel-play">${PLAY_ICON}</span>
        <span class="reel-progress"><i></i></span>
        <span class="reel-glow"></span>
        <span class="reel-shine"></span>
      </div>`;
    }).join('')}</div>`;
  const ring = $('#reelsRing');
  const reelEls = $$('.reel', ring);

  let radius = 0, angle = 0, velocity = 0, spread = reduce ? 1 : 0;
  let dragging = false, lastX = 0, reelsVisible = true, lastT = performance.now();
  let paused = false, hovered = null, lift = 0;          // hover: stop spinning, play + highlight that reel
  // Apple-style tilt: mouse position → camera leans, hovered card tilts toward the cursor
  const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
  const cam = { x: 0, y: 0, tx: 0, ty: 0 };              // whole carousel lean (-1…1)
  const card = { x: 0, y: 0, tx: 0, ty: 0 };             // hovered card tilt (-1…1)
  const reelState = reelEls.map(() => ({ h: 0, tx: 0, ty: 0 }));  // per-reel hover + tilt
  const STEP = 360 / N_REELS, AUTO = 4;                  // auto-spin: 4 degrees per second

  function measureReels() {
    const w = ring.offsetWidth;
    radius = (N_REELS * w * 1.1) / (2 * Math.PI);        // cylinder just big enough for the cards
  }

  function renderReels(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    // the reels fan open when you scroll down to them (not hidden behind the monitor intro)
    if (body.classList.contains('loaded') && spread < 1 && reels.getBoundingClientRect().top < innerHeight * 0.92) spread = Math.min(1, spread + dt / 0.7);
    if (!dragging && !reduce) {
      if (!paused) angle -= AUTO * dt;                    // auto-spin stops while hovering
      angle += velocity; velocity *= 0.9;
    }
    lift += ((hovered ? 1 : 0) - lift) * 0.18;           // quick 0 → 1 while any reel is hovered
    // follows the mouse quickly, so it feels in your hand
    cam.x += (cam.tx - cam.x) * 0.2; cam.y += (cam.ty - cam.y) * 0.2;
    card.x += (card.tx - card.x) * 0.3; card.y += (card.ty - card.y) * 0.3;
    const s = 1 - Math.pow(1 - spread, 3);              // eased opening
    const R = radius * s;
    // the camera leans toward the mouse: tilt up/down, slide sideways, shift the vanishing point
    // (gentle: small ranges so the carousel never swings far up or to the side)
    reels.style.perspectiveOrigin = `${50 + cam.x * 6}% ${35 + cam.y * 6}%`;
    ring.style.transform = `translateX(${cam.x * 10}px) translateZ(${-R}px) rotateX(${-4 - cam.y * 3.5}deg) rotateZ(${cam.x * -1}deg)`;
    const ease = x => x * x * (3 - 2 * x);
    reelEls.forEach((el, i) => {
      const a = i * STEP + angle;
      const rad = (((a % 360) + 540) % 360 - 180) * Math.PI / 180;   // -180…180 → radians
      const facing = Math.cos(rad);                       // 1 = facing us, 0 = side-on
      const isHover = el === hovered;
      const st = reelState[i];
      // every reel has its OWN hover amount, so moving between reels cross-fades:
      // the old one eases back while the new one eases forward — no jumps
      st.h += ((isHover ? 1 : 0) - st.h) * 0.2;
      st.tx += ((isHover ? card.x : 0) - st.tx) * 0.25;
      st.ty += ((isHover ? card.y : 0) - st.ty) * 0.25;
      const h = ease(clamp(st.h));

      const base = 0.35 + 0.65 * Math.max(0, facing);
      const dimmed = base * (1 - 0.5 * lift);             // others dim while something is hovered
      const bright = dimmed + (1.1 - dimmed) * h;
      el.style.transform =
        `rotateY(${a}deg) translateZ(${R + h * 60}px) ` +
        `rotateX(${(-st.ty * 12 * h).toFixed(2)}deg) rotateY(${(st.tx * 14 * h).toFixed(2)}deg) ` +
        `scale(${1 + h * 0.08})`;
      // only write what changed: every write makes the browser recalculate that card
      const put = (k, val) => { if (st[k] !== val) { st[k] = val; el.style.setProperty(k, val); } };
      if (h > 0.001 || st['--shine'] !== '0.000') {           // glossy light follows the cursor (hovered card only)
        put('--sx', `${(50 + st.tx * 50).toFixed(1)}%`);
        put('--sy', `${(50 + st.ty * 50).toFixed(1)}%`);
        put('--shine', h.toFixed(3));
      }
      // turned-away cards are darker: a black layer fades in (opacity only, the video is not redrawn)
      put('--dim', (1 - Math.min(1, bright)).toFixed(2));
      put('opacity', s.toFixed(3));
      put('z-index', h > 0.02 ? String(Math.round(5 + h * 5)) : 'auto');
      // blue glow: the inner border fades smoothly; the outer halo switches on for the front card only
      const t = clamp((facing - 0.9) / 0.1), frontGlow = ease(t);
      put('--glow', Math.max(frontGlow * (1 - lift), h).toFixed(2));
      const front = facing > 0.92 || h > 0.5;
      if (st.front !== front) { st.front = front; el.classList.toggle('is-front', front); }
      // only the reels clearly facing you play; the ones turned away rest (keeps it smooth)
      const v = el._v || (el._v = el.querySelector('video') || false);
      if (v) {
        const on = spread > 0.5 && facing > 0.75;
        if (on && !el._on) { el._on = true; v.play().catch(() => {}); }
        else if (!on && el._on && el !== hovered) { el._on = false; v.pause(); }
      }
    });
    if (reelsVisible) requestAnimationFrame(renderReels);
  }
  measureReels();
  U_inView(reels, v => {
    const was = reelsVisible; reelsVisible = v;
    if (v && !was) { lastT = performance.now(); requestAnimationFrame(renderReels); }
    if (!v) reelEls.forEach(el => { if (el._on) { el._on = false; el._v && el._v.pause(); } });   // out of view: all reels rest
  });
  requestAnimationFrame(renderReels);

  let downX = 0, downY = 0;
  reels.addEventListener('pointerdown', e => {
    downX = e.clientX; downY = e.clientY;
    dragging = true; lastX = e.clientX; velocity = 0;
    reels.classList.add('dragging'); reels.setPointerCapture(e.pointerId);
  });
  reels.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    angle += dx * 0.25; velocity = dx * 0.25;
  });
  const endDrag = () => { dragging = false; reels.classList.remove('dragging'); };
  // a click (not a drag) on a reel: go to that project in the work list and play it there
  reels.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const el = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.reel')).find(Boolean);
    if (el && el.dataset.i >= 0) goToProject(+el.dataset.i);
  });

  // hover a reel → stop, highlight it and play its video
  function setHovered(el) {
    if (hovered === el) return;
    if (hovered) hovered.classList.remove('active');
    hovered = el;
    if (el) { el.classList.add('active'); el.querySelector('video')?.play().catch(() => {}); el._on = true; }
  }
  // a short grace period when leaving a reel, so crossing the gap between two reels
  // doesn't flash "nothing hovered" in between
  let leaveTimer = 0;
  reelEls.forEach(el => {
    el.addEventListener('pointerenter', () => {
      if (dragging) return;
      clearTimeout(leaveTimer);
      setHovered(el);
    });
    el.addEventListener('pointerleave', () => {
      if (dragging || hovered !== el) return;
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => { if (hovered === el) setHovered(null); }, 160);
    });
  });
  reels.addEventListener('pointerenter', () => { paused = true; });
  reels.addEventListener('pointerleave', () => { paused = false; setHovered(null); card.tx = card.ty = 0; });

  if (canTilt) {
    addEventListener('mousemove', e => {
      const r = reels.getBoundingClientRect();
      // the lean only happens when the mouse is ON or NEAR the reels:
      // full strength inside, fading to zero 160px away — far away it stays straight
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const near = 1 - clamp(Math.hypot(dx, dy) / 160);
      const k = near * near * (3 - 2 * near);
      cam.tx = k * clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      cam.ty = k * clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
      if (hovered) {
        const c = hovered.getBoundingClientRect();
        card.tx = clamp((e.clientX - c.left) / c.width * 2 - 1, -1, 1);
        card.ty = clamp((e.clientY - c.top) / c.height * 2 - 1, -1, 1);
      }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { cam.tx = cam.ty = 0; });
  }
  reels.addEventListener('pointerdown', () => setHovered(null));
  reels.addEventListener('pointerup', endDrag);
  reels.addEventListener('pointercancel', endDrag);

  function U_inView(el, cb) {
    new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: '100px' }).observe(el);
  }
  layoutReels = measureReels;
  }

  /* ---------- 4. "View" bubble over videos ----------
     The normal mouse arrow stays (it never lags). Over a video a small "View" bubble sits
     right on the arrow, moved straight to the mouse position: no catch up, no blur. */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    const c = $('.cursor'), label = $('.cursor-label');
    let x = -100, y = -100, raf = 0;
    const place = () => { raf = 0; c.style.translate = `${x}px ${y}px`; };   // translate (not transform) so the grow effect never moves it
    addEventListener('mousemove', e => {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(place);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => c.classList.remove('big'));
    const check = el => {
      const video = el && el.closest('[data-cursor]');
      c.classList.toggle('big', !!video);
      if (video) label.textContent = video.dataset.cursor;
    };
    document.addEventListener('mouseover', e => check(e.target));
    // when the page scrolls under a still mouse, re-check what is under it (once per frame at most)
    let sraf = 0;
    addEventListener('scroll', () => {
      if (!sraf) sraf = requestAnimationFrame(() => { sraf = 0; check(document.elementFromPoint(x, y)); });
    }, { passive: true });
  }

  /* ---------- 4b. Magnetic buttons ----------
     When the mouse is over a button, the button is pulled a little toward it
     (and its text a bit more, for depth). On leave it glides back. */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    // every button glides toward its target each frame — no jumps when the mouse
    // enters at an edge, and no bounce when it leaves
    const mags = [];
    let magRaf = 0, magLast = 0;
    function magLoop(now) {
      const dt = magLast ? Math.min(3, (now - magLast) / 16.667) : 1; magLast = now;
      const k = 1 - Math.pow(1 - 0.3, dt);
      let moving = false;
      mags.forEach(m => {
        m.p += (m.pull - m.p) * k;                        // pull strength fades in / out
        const tx = m.tx * m.p, ty = m.ty * m.p;
        m.x += (tx - m.x) * k; m.y += (ty - m.y) * k;
        if (Math.abs(tx - m.x) + Math.abs(ty - m.y) > 0.05 || Math.abs(m.pull - m.p) > 0.002) moving = true;
        m.btn.style.transform = `translate(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px)`;
        m.label.style.transform = `translate(${(m.x * 0.45).toFixed(2)}px, ${(m.y * 0.45).toFixed(2)}px)`;
      });
      if (moving) magRaf = requestAnimationFrame(magLoop); else { magRaf = 0; magLast = 0; }
    }
    const magKick = () => { if (!magRaf) magRaf = requestAnimationFrame(magLoop); };

    $$('.btn').forEach(btn => {
      // wrap the button's content so the text can move separately
      const label = document.createElement('span');
      label.className = 'btn-label';
      while (btn.firstChild) label.appendChild(btn.firstChild);
      btn.appendChild(label);
      label.style.transition = 'none';
      mags.push({ btn, label, x: 0, y: 0, tx: 0, ty: 0, p: 0, pull: 0 });
    });

    // the pull starts BEFORE the mouse touches the button:
    // inside a "magnet field" around each button, the closer the mouse, the stronger the pull
    const FIELD = 90;                                     // px around the button where the pull begins
    addEventListener('mousemove', e => {
      mags.forEach(m => {
        const r = m.btn.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) { m.pull = 0; return; }   // off screen
        // measure from the button's resting centre (ignore its current offset)
        const cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y;
        const dx = e.clientX - cx, dy = e.clientY - cy;
        // distance from the mouse to the button's edge (0 when over it)
        const ex = Math.max(0, Math.abs(dx) - r.width / 2), ey = Math.max(0, Math.abs(dy) - r.height / 2);
        const t = clamp(1 - Math.hypot(ex, ey) / FIELD);
        m.pull = t * t * (3 - 2 * t);                      // soft fall-off
        m.tx = dx * 0.25; m.ty = dy * 0.35;
      });
      magKick();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { mags.forEach(m => { m.pull = 0; }); magKick(); });
  }

  /* ---------- 6. Category cards ---------- */
  const ICONS = {
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
    spark: '<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>',
    film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>',
    travel: '<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/><circle cx="12" cy="12" r="9"/>',
  };
  const tilt = [[-5, 14], [3, -6], [-3, 8], [5, -10]];
  if ($('#catRow')) $('#catRow').innerHTML = cats.map((c, i) => {
    const count = data.filter(p => p.category === c.name && !p.bangla).length;   // same count as that section on work.html
    return `
      <a class="cat${c.cover ? ' has-media' : ''}" href="work.html?cat=${encodeURIComponent(c.name)}" data-cursor="View" data-filter="${esc(c.name)}" style="--r:${tilt[i % 4][0]}deg;--ty:${tilt[i % 4][1]}px;--d:${i * 0.08}s">
        ${c.cover ? `<span class="cat-media" aria-hidden="true"><img src="assets/work/${esc(c.cover)}.jpg" alt="" loading="lazy"><video src="assets/work/${esc(c.cover)}-loop.mp4" muted loop playsinline preload="none"></video></span>` : ''}
        <span class="cat-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[c.icon] || ICONS.film}</svg></span>
        <span class="cat-arrow" aria-hidden="true">↗</span>
        <h3>${esc(c.name)}</h3>
        <p>${pad(count)} ${count === 1 ? 'project' : 'projects'}</p>
      </a>`;
  }).join('');

  /* ---------- 5. Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => revealIO.observe(el));

  // .replay = plays again EVERY time you scroll down to it:
  // when it drops back below the screen (you scrolled up past it), it resets
  const replayIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('in');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('in');
    });
  }, { threshold: 0.2 });
  $$('.replay').forEach(el => replayIO.observe(el));

  /* category cards rise from a flat line into a fanned, glowing row as you scroll toward them */
  const catSec = $('#catRow'), catEls = $$('.cat');
  function updateCats() {
    if (!catSec) return;
    const r = catSec.getBoundingClientRect();
    // 0 when the cards' top edge reaches the bottom of the screen, 1 when it is ~40% from the top
    const q = clamp((innerHeight - r.top) / (innerHeight * 0.6));
    catEls.forEach((el, i) => {
      const qi = clamp(q * 1.25 - i * 0.08);             // small stagger, left card first
      el.style.setProperty('--q', (reduce ? 1 : qi * qi * (3 - 2 * qi)).toFixed(3));
    });
  }

  // each category card shows a still from that kind of work; its short loop plays while you hover it
  catEls.forEach(el => {
    const v = $('.cat-media video', el);
    if (!v) return;
    el.addEventListener('pointerenter', () => { el.classList.add('playing'); v.play().catch(() => {}); });
    el.addEventListener('pointerleave', () => { el.classList.remove('playing'); v.pause(); });
  });

  /* hover physics for the category cards:
     the hovered card lifts, glows and leans toward the mouse;
     its neighbours get pushed aside and wobble on springs, so moving
     from one card to another feels like they bump into each other */
  (function catPhysics() {
    if (reduce || !catEls.length) return;
    // smooth glide (no springs = no bouncing): every value eases toward its target
    const EASE = 0.09;
    const keys = ['x', 'y', 's', 'f', 'g', 'd'];
    const st = catEls.map(() => ({ x: 0, y: 0, s: 1, f: 0, g: 0, d: 0 }));
    const nudge = catEls.map(() => 0);                   // short "touch" push, fades back to 0
    let hover = -1, mx = 0, my = 0, raf = 0, last = 0;

    function targets(i) {
      if (hover < 0) return { x: nudge[i], y: 0, s: 1, f: 0, g: 0, d: 0 };
      if (i === hover) {
        // magnetic: the card follows the mouse, so moving toward the next card
        // slides it over that neighbour — they softly touch
        return { x: mx * 26 + nudge[i], y: -14 + my * 10, s: 1.045, f: 0.3, g: 1, d: 0 };
      }
      const dir = Math.sign(i - hover), d = Math.abs(i - hover);
      // neighbours barely move; the one being touched gives a tiny bit of way
      const touch = Math.max(0, mx * dir) * 6 / d;
      return { x: dir * (4 + touch) / d + nudge[i], y: 2 / d, s: 1, f: 0, g: 0, d: 1 };
    }

    function step(now) {
      const dt = last ? Math.min(3, (now - last) / 16.667) : 1; last = now;
      const k = 1 - Math.pow(1 - EASE, dt);
      const fade = 1 - Math.pow(1 - 0.06, dt);
      let moving = false;
      nudge.forEach((n, i) => { nudge[i] -= n * fade; if (Math.abs(nudge[i]) > 0.05) moving = true; });
      catEls.forEach((el, i) => {
        const s = st[i], t = targets(i);
        keys.forEach(key => {
          s[key] += (t[key] - s[key]) * k;
          if (Math.abs(t[key] - s[key]) > 0.002) moving = true;
        });
        el.style.setProperty('--hx', `${s.x.toFixed(2)}px`);
        el.style.setProperty('--hy', `${s.y.toFixed(2)}px`);
        el.style.setProperty('--hs', s.s.toFixed(4));
        el.style.setProperty('--hf', clamp(s.f).toFixed(3));
        el.style.setProperty('--hg', clamp(s.g).toFixed(3));
        el.style.setProperty('--hd', clamp(s.d).toFixed(3));
        el.style.zIndex = i === hover ? 3 : '';
      });
      if (moving) raf = requestAnimationFrame(step); else { raf = 0; last = 0; }
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

    catEls.forEach((el, i) => {
      el.addEventListener('pointerenter', () => {
        if (hover >= 0 && hover !== i) {
          // moving to the next card: it and the cards beyond get a light touch in that direction
          const dir = Math.sign(i - hover);
          catEls.forEach((_, j) => {
            const ahead = (j - i) * dir;                  // 0 = new card, 1 = next one beyond …
            if (ahead >= 0) nudge[j] += dir * 7 / (1 + ahead);
          });
        }
        hover = i; kick();
      });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1);
        my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
        kick();
      });
    });
    $('#catRow').addEventListener('pointerleave', () => { hover = -1; mx = my = 0; kick(); });
  })();

  /* ---------- 7. Statement: words light up while scrolling ---------- */
  const statement = $('#statementText');
  statement && (function splitWords(node) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) splitWords(child);
    });
  })(statement);
  const words = statement ? $$('.w', statement) : [];

  const statementSec = $('#statement'), statementBar = $('#statementBar');
  function updateStatement() {
    // progress through the tall pinned section: 0 = text just pinned, 1 = about to leave
    if (!statementSec) return;
    const r = statementSec.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    // the "reading head" finishes at 85%, leaving a moment to see the full sentence
    const N = words.length, SOFT = 3;                    // ~3 words fade in around the head
    const head = clamp(p / 0.85) * (N + SOFT);
    words.forEach((w, i) => {
      const v = reduce ? 1 : clamp((head - i) / SOFT);
      w.style.setProperty('--p', (v * v * (3 - 2 * v)).toFixed(3));
    });
    statementBar.style.transform = `scaleX(${clamp(p / 0.85).toFixed(3)})`;
  }

  /* ---------- 8. Counters ---------- */
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, target = +el.dataset.count || 0, t0 = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - t0) / 1600), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = pad(v);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- 8b. Numbers roll like an old counter reel ----------
     every digit is a column 0–9 (twice) that spins down and stops on the real digit.
     Digits on the right spin longer, so they settle one after another. */
  const statsEl = $('#stats');
  if (statsEl) {
    $$('.roll', statsEl).forEach(el => {
      const digits = String(el.dataset.roll).split('');
      el.setAttribute('aria-label', el.dataset.roll);
      el.innerHTML = digits.map((d, i) => {
        const turns = 10 + +d;                                // one full spin, then land on the digit
        const col = Array.from({ length: 20 }, (_, n) => `<b>${n % 10}</b>`).join('');
        return `<span class="rd" aria-hidden="true" style="--to:${turns};--k:${digits.length - 1 - i}"><span class="rd-in">${col}</span></span>`;
      }).join('');
    });
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { statsEl.classList.add('rolling'); o.disconnect(); }
    }, { threshold: 0.5 }).observe(statsEl);
  }

  /* ---------- 9. Work grid + filters ---------- */
  function cardHTML(p, i, num = i + 1) {
    const vertical = p.format !== '16:9';
    let media = '';
    // cover image first, the tiny preview loop only starts once the card is on screen
    if (p.preview) media = `<video src="${esc(p.preview)}" ${p.thumb ? `poster="${esc(p.thumb)}"` : ''} muted loop playsinline preload="none"></video>`;
    else if (p.thumb) media = `<img src="${esc(p.thumb)}" alt="" loading="lazy">`;
    else if (isFile(p.video)) media = `<video src="${esc(p.video)}" muted loop playsinline preload="metadata"></video>`;
    return `
      <article class="card" data-cat="${esc(p.category)}">
        <button class="card-btn" type="button" data-i="${i}" data-cursor="Play" aria-label="Play ${esc(p.title)}">
          <div class="thumb${media ? '' : ' placeholder'}">
            ${media}
            <span class="t-sweep" aria-hidden="true"></span>
            <span class="t-tag">${esc(p.category)}</span>
            ${p.featured ? '<span class="t-feat">★ Featured</span>' : ''}
            <span class="t-slot"><span class="play">${PLAY_ICON}</span>${media ? '' : (vertical ? 'Reel' : 'Video') + ' slot'}</span>
          </div>
          <div class="card-meta">
            <div><h4>${esc(p.title)}</h4><p>${esc(p.client || p.category)}</p></div>
            <span class="n">${pad(num)}</span>
          </div>
        </button>
      </article>`;
  }
  const gridV = $('#gridV'), gridH = $('#gridH'), workGroups = $('#workGroups');
  // work.html: one section per category in this order, Bangla videos together at the bottom
  const GROUPS = [...cats.map(c => ({ name: c.name, has: p => p.category === c.name && !p.bangla })),
    { name: 'Bangla content', has: p => p.bangla }];
  const groupOf = p => (GROUPS.find(g => g.has(p)) || {}).name;
  if (gridV && gridH) {                                  // home: a few of each
    const limitOf = g => +g.dataset.limit || Infinity;
    let nV = 0, nH = 0;
    gridV.innerHTML = data.map((p, i) => p.format !== '16:9' && nV++ < limitOf(gridV) ? cardHTML(p, i, nV) : '').join('');
    gridH.innerHTML = data.map((p, i) => p.format === '16:9' && nH++ < limitOf(gridH) ? cardHTML(p, i, nH) : '').join('');
  }
  if (workGroups) {                                      // work.html: everything, grouped
    workGroups.innerHTML = GROUPS.map(g => {
      const list = data.map((p, i) => [p, i]).filter(([p]) => g.has(p));
      if (!list.length) return '';
      const wide = list.filter(([p]) => p.format === '16:9'), tall = list.filter(([p]) => p.format !== '16:9');
      return `<div class="group" data-group="${esc(g.name)}">
        <h3 class="group-title">${esc(g.name)} <span>${pad(list.length)} ${list.length === 1 ? 'video' : 'videos'}</span></h3>
        ${wide.length ? `<div class="grid grid-h">${wide.map(([p, i], k) => cardHTML(p, i, k + 1)).join('')}</div>` : ''}
        ${tall.length ? `<div class="grid grid-v">${tall.map(([p, i], k) => cardHTML(p, i, wide.length + k + 1)).join('')}</div>` : ''}
      </div>`;
    }).join('');
  }
  if ((gridV && gridH) || workGroups) {
  const cards = $$('.card');
  const columns = grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length;

  const cardIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const card = e.target, vid = card.querySelector('video');
      if (e.isIntersecting) {
        if (!card.classList.contains('in')) {
          const grid = card.parentElement;
          const visible = $$('.card:not([hidden])', grid);
          card.style.setProperty('--d', `${(visible.indexOf(card) % columns(grid)) * 0.1}s`);
          card.classList.add('in');
        }
      } else vid?.pause();                               // nothing plays by itself while scrolling
    });
  }, { threshold: 0.1 });
  cards.forEach(c => cardIO.observe(c));
  // the short preview plays only while the mouse is on a card (the cover image shows otherwise).
  // phones: the cover stays, a tap opens the full video
  cards.forEach(c => {
    const vid = c.querySelector('video');
    if (!vid) return;
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { c.classList.add('previewing'); vid.play().catch(() => {}); } });
    c.addEventListener('pointerleave', () => { c.classList.remove('previewing'); vid.pause(); });
  });

  // hover: the card leans a little toward the mouse and a soft light follows the cursor
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    $$('.card-btn').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.querySelector('.thumb').getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width), y = clamp((e.clientY - r.top) / r.height);
        btn.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
        btn.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
        btn.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        btn.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      btn.addEventListener('pointerleave', () => { btn.style.setProperty('--rx', '0deg'); btn.style.setProperty('--ry', '0deg'); });
    });
  }

  // filters (work.html only): one button per section, with how many videos it has
  const tabs = $('#tabs');
  if (tabs && workGroups) {
    const names = GROUPS.map(g => g.name).filter(n => data.some(p => groupOf(p) === n));
    const count = name => name === 'All' ? data.length : data.filter(p => groupOf(p) === name).length;
    tabs.innerHTML = ['All', ...names].map((name, i) =>
      `<button class="tab" type="button" aria-pressed="${i === 0}" data-filter="${esc(name)}">${esc(name)}<sup>${pad(count(name))}</sup></button>`).join('');
    function filterWork(cat) {
      $$('.tab', tabs).forEach(t => t.setAttribute('aria-pressed', t.dataset.filter === cat));
      $$('.group', workGroups).forEach(group => {
        const show = cat === 'All' || group.dataset.group === cat;
        group.hidden = !show;
        if (!show) return;
        $$('.grid', group).forEach(grid => {
          $$('.card', grid).forEach((card, n) => {
            card.classList.remove('in');
            card.style.setProperty('--d', `${(n % columns(grid)) * 0.08}s`);
            requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('in')));
          });
        });
      });
    }
    tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) filterWork(t.dataset.filter); });
    // arriving from a category card on the home page: work.html?cat=Podcast
    const want = new URLSearchParams(location.search).get('cat');
    if (want && names.includes(want)) filterWork(want);
  }
  }

  /* ---------- 9b. Client reviews: one card per client, they rise in one after another ---------- */
  (function reviews() {
    const list = window.REVIEWS || [];
    const grid = $('#reviewGrid');
    if (!grid) return;
    if (!list.length) { $('#reviews')?.remove(); return; }
    const initials = n => n.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
    const card = (r, i) => `
      <figure class="review reveal" style="--d:${(i * .1).toFixed(2)}s">
        <div class="stars" aria-label="5 out of 5">★★★★★</div>
        <blockquote class="review-text">“${esc(r.text)}”</blockquote>
        <figcaption class="review-who">
          <span class="avatar">${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : esc(initials(r.name))}</span>
          <span><strong>${esc(r.name)}</strong><span>${esc(r.role)}</span></span>
        </figcaption>
      </figure>`;
    grid.innerHTML = list.map(card).join('');
    $$('.reveal', grid).forEach(el => revealIO.observe(el));
  })();

  /* ---------- 9c. Jump to a project: from a reel, scroll to its card, light it up, then play it ----------
     not on this page (home only shows a few): open work.html, which does the same on arrival */
  function goToProject(i) {
    const btn = $(`.card-btn[data-i="${i}"]`);
    if (!btn) { location.href = `work.html?open=${i}`; return; }
    const card = btn.closest('.card');
    const g = btn.closest('.group');
    if (g && g.hidden) $('.tab[data-filter="All"]')?.click();
    const y = card.getBoundingClientRect().top + scrollY - (innerHeight - card.offsetHeight) / 2;
    if (window.__smoothScrollTo) window.__smoothScrollTo(Math.max(0, y));
    else window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    card.classList.add('in', 'is-target');
    setTimeout(() => btn.click(), reduce ? 0 : 1000);
    setTimeout(() => card.classList.remove('is-target'), 3200);
  }
  const openParam = new URLSearchParams(location.search).get('open');
  if (openParam !== null && $(`.card-btn[data-i="${+openParam}"]`)) {
    const go = () => setTimeout(() => goToProject(+openParam), 400);
    body.classList.contains('loaded') ? go() : new MutationObserver((m, o) => { if (body.classList.contains('loaded')) { o.disconnect(); go(); } }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- 10. Video popup ---------- */
  const player = $('#player'), frame = $('#playerFrame');
  function embedUrl(url) {
    let m = (url || '').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`;
    m = (url || '').match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1`;
    m = (url || '').match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
    return null;
  }
  if (player) {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.card-btn');
    if (!btn) return;
    const i = +btn.dataset.i, p = data[i];
    const portrait = p.format !== '9:16' && p.format !== '16:9';   // 4:5, 3:4 and other tall shapes
    frame.className = 'player-frame' + (p.format === '9:16' ? ' vertical' : portrait ? ' vertical portrait' : '');
    frame.style.aspectRatio = portrait ? String(p.format).replace(':', ' / ') : '';
    if (isFile(p.video)) frame.innerHTML = `<video src="${esc(p.video)}" ${p.thumb ? `poster="${esc(p.thumb)}"` : ''} controls autoplay playsinline></video>`;
    else if (embedUrl(p.video)) frame.innerHTML = `<iframe src="${embedUrl(p.video)}" title="${esc(p.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    else frame.innerHTML = `<p class="empty"><strong>Coming soon</strong>Project ${pad(i + 1)}. Add the video in js/data.js</p>`;
    $('#playerTitle').textContent = p.title;
    $('#playerCat').textContent = [p.category, p.client, p.length].filter(Boolean).join(' · ');
    // long videos: the site plays the first minute, the whole video opens on Google Drive
    let full = $('#playerFull');
    if (!full) {
      full = document.createElement('a');
      full.id = 'playerFull'; full.className = 'player-full'; full.target = '_blank'; full.rel = 'noopener';
      $('.player-meta', player).appendChild(full);
    }
    full.hidden = !p.full;
    if (p.full) { full.href = p.full; full.textContent = `Watch full video${p.length ? ` · ${p.length}` : ''} ↗`; }
    player.showModal();
    $('.cursor').classList.remove('big');                  // no "View" bubble over the open player
  });
  $('.player-close').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => { frame.innerHTML = ''; });
  }

  /* ---------- 11. Bottom timeline: scroll = playhead ---------- */
  // home page + pricing page sections (missing ones are skipped)
  const SECTIONS = [['top', 'Intro'], ['work', 'Work'], ['reviews', 'Reviews'], ['about', 'About'], ['journey', 'Journey'], ['process', 'Process'],
    ['make', 'Services'], ['how', 'How it works'], ['plans', 'Plans'], ['addons', 'Extras'], ['faq', 'FAQ'],
    ['story', 'Story'], ['award', 'Award'], ['values', 'Values'], ['brief', 'Brief'], ['contact', 'Contact']];
  const track = $('#tlTrack'), head = $('#tlHead');
  const tcEls = $$('[data-tc]');
  const menuLinks = $$('.menu a');
  let clips = [];

  function buildTimeline() {
    $$('.tl-clip', track).forEach(c => c.remove());
    const docH = document.documentElement.scrollHeight;
    const secs = SECTIONS.filter(([id]) => document.getElementById(id))    // skip sections that don't exist
      .sort((a, b) => document.getElementById(a[0]).offsetTop - document.getElementById(b[0]).offsetTop);   // page order
    clips = secs.map(([id, name], i) => {
      const el = document.getElementById(id);
      const start = i === 0 ? 0 : el.offsetTop;
      const next = secs[i + 1] ? document.getElementById(secs[i + 1][0]).offsetTop : docH;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tl-clip'; b.textContent = name;
      b.setAttribute('aria-label', `Go to ${name}`);
      b.style.flex = `${Math.max(1, next - start)} 1 0`;
      b.addEventListener('click', () => {
        const y = i === 0 ? 0 : el.getBoundingClientRect().top + scrollY - 80;
        if (window.__smoothScrollTo) window.__smoothScrollTo(y);
        else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      });
      track.insertBefore(b, head);
      return { id, start, end: next, b };
    });
  }

  function updateTimeline() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max) : 0;
    head.style.transform = `translateX(${p * track.offsetWidth}px)`;
    const code = timecode(p * DURATION);
    tcEls.forEach(el => { el.textContent = code; });
    const probe = scrollY + innerHeight * 0.4;
    let current = clips[0];
    clips.forEach(c => { if (probe >= c.start) current = c; });
    clips.forEach(c => c.b.classList.toggle('active', c === current));
  }

  /* ---------- 12. Header + mobile menu ---------- */
  const header = $('#header'), toggle = $('#menuToggle');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  menuLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));

  // the page you are on: soft pill + a small dot under it
  const page = body.dataset.page;
  $$('.menu a[data-nav]').forEach(a => { if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); });
  // hover pill: glides from link to link under the mouse, then fades away
  const menuEl = $('#menu'), hoverPill = $('.menu-hover');
  if (menuEl && hoverPill && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.menu a[data-nav]').forEach(a => a.addEventListener('pointerenter', () => {
      hoverPill.style.width = `${a.offsetWidth}px`;
      hoverPill.style.transform = `translateX(${a.offsetLeft}px)`;
      menuEl.classList.add('hovering');
    }));
    menuEl.addEventListener('pointerleave', () => menuEl.classList.remove('hovering'));
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- 12b. About background video: plays only while you can see it ---------- */
  const abVid = $('.ab-bg video');
  if (abVid) new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !reduce) abVid.play().catch(() => {}); else abVid.pause();
  }).observe(abVid);

  /* ---------- 13. Scrolling ----------
     A light smooth scroll (Lenis, lerp 0.15): the page glides a little after each wheel tick but stays
     in your hand. Touch screens keep their own scrolling. Without Lenis the page scrolls normally.
     Buttons and links that jump to a part of the page (#work, timeline clips) land just under the header. */
  let lenis = null;
  if (window.Lenis && !reduce) {
    // lists that scroll on their own (country list, dropdowns, text boxes, the video popup) keep the wheel
    $$('.dd-pop, .ph-pop, textarea, dialog').forEach(el => el.setAttribute('data-lenis-prevent', ''));
    lenis = new window.Lenis({ lerp: 0.15, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    // no page scrolling while the loader, the phone menu or the video popup is open
    const lock = () => {
      const stop = body.classList.contains('is-loading') || body.classList.contains('menu-open') || !!$('#player')?.open;
      stop ? lenis.stop() : lenis.start();
    };
    new MutationObserver(lock).observe(body, { attributes: true, attributeFilter: ['class'] });
    const pl = $('#player');
    if (pl) new MutationObserver(lock).observe(pl, { attributes: true, attributeFilter: ['open'] });
    lock();
  }
  const goTo = y => lenis ? lenis.scrollTo(Math.max(0, y)) : scrollTo({ top: Math.max(0, y) });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    const offset = a.getAttribute('href') === '#top' ? 0 : 80;
    goTo(el.getBoundingClientRect().top + scrollY - offset);
    history.replaceState(null, '', a.getAttribute('href'));
  });
  window.__smoothScrollTo = goTo;   // used by the timeline clips and buttons

  /* ---------- scroll + resize loop ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', scrollY > 40);
      updateStatement();
      updateCats();
      updateTimeline();
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layoutReels(); buildTimeline(); onScroll(); }, 150); });
  addEventListener('load', () => { buildTimeline(); onScroll(); });
  buildTimeline(); onScroll();

  /* ---------- 14. Footer wordmark ----------
     a) sized so "Lihad Sarder" fills the width exactly, edge to edge
     b) a soft blue light follows the mouse across the letters */
  const wordmark = $('#wordmark');
  if (wordmark) {
    function fitWordmark() {
      wordmark.style.fontSize = '100px';
      const w = wordmark.scrollWidth;
      const target = document.documentElement.clientWidth - 2 * Math.min(32, innerWidth * 0.02);
      wordmark.style.fontSize = `${(100 * target / w).toFixed(2)}px`;
    }
    fitWordmark();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWordmark);
    addEventListener('resize', fitWordmark);

    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0, inside = false;
      const loop = () => {
        x += (tx - x) * 0.35; y += (ty - y) * 0.35;     // the light follows the mouse closely
        wordmark.style.setProperty('--mx', `${x.toFixed(1)}px`);
        wordmark.style.setProperty('--my', `${y.toFixed(1)}px`);
        raf = inside || Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
      };
      const footer = $('.footer');
      footer.addEventListener('pointermove', e => {
        const r = wordmark.getBoundingClientRect();
        tx = e.clientX - r.left; ty = e.clientY - r.top;
        if (!inside) { inside = true; x = tx; y = ty; wordmark.classList.add('lit'); }
        if (!raf) raf = requestAnimationFrame(loop);
      });
      footer.addEventListener('pointerleave', () => { inside = false; wordmark.classList.remove('lit'); });
    }
  }

  /* ---------- 14b. WhatsApp feedback: three phones ----------
     Built like the real WhatsApp app on an iPhone: status bar, Dynamic Island, chat header with
     call icons, wallpaper, bubbles with tails and read ticks, and the message bar at the bottom.
     The first screenshot stands in the middle. Hover a phone: it comes forward with a soft glow. */
  const waPhones = $('#waPhones');
  if (waPhones) {
    const shots = (window.WHATSAPP || []).filter(s => s.img).slice(0, 5);   // real screenshots only
    const order = [3, 1, 0, 2, 4].filter(i => shots[i]);           // far left · left · centre · right · far right
    const slots = order.length > 3 ? ['far-left', 'left', 'mid', 'right', 'far-right'] : ['left', 'mid', 'right'];
    waPhones.innerHTML = order.map((i, k) => {
      const s = shots[i], pos = shots.length === 1 ? 'mid' : slots[k];
      const name = esc(s.name || 'Client');
      const chat = `<img class="wa-shot" src="${esc(s.img)}" alt="WhatsApp message from ${name}" loading="lazy">`;
      // one iPhone status bar for every phone: time on the left, signal, Wi-Fi and battery on the right
      const bar = `
            <div class="ios-bar" aria-hidden="true">
              <span class="ios-time">${esc(s.time || '9:41')}</span><i></i>
              <span class="ios-icons">
                <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
                <svg viewBox="0 0 16 12"><path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.7 6.7 0 0 0 8 4.2a6.7 6.7 0 0 0-4.7 1.8l1.3 1.3C5.5 6.5 6.7 6 8 6Zm0 3.6-2-2a2.9 2.9 0 0 1 4 0l-2 2Z"/></svg>
                <b class="ios-batt"><i></i></b>
              </span>
            </div>`;
      return `
      <figure class="wa-phone wa-${pos}" style="--fd:${k * -1.7}s">
        <span class="wa-glow" aria-hidden="true"></span>
        <div class="wa-body">
          <div class="wa-screen is-shot${s.light ? ' is-light' : ''}" style="--bar:${esc(s.bar || '#000')}">
            <span class="wa-island"></span>${bar}${chat}
          </div>
        </div>
      </figure>`;
    }).join('');
    const phones = $$('.wa-phone', waPhones);
    phones.forEach(ph => {
      ph.addEventListener('pointerenter', () => { waPhones.classList.add('has-hover'); phones.forEach(o => o.classList.toggle('hot', o === ph)); });
    });
    waPhones.addEventListener('pointerleave', () => { waPhones.classList.remove('has-hover'); phones.forEach(o => o.classList.remove('hot')); if (armed) unfocus(); });   // an outer phone slides out from under the mouse: do not close it then
    // click a phone: it comes to the middle, bigger and lit, the others step back.
    // It goes back to its place when the mouse leaves it (or leaves the phones), on a second click, or with Esc.
    let focused = null, armed = false, settled = 0, px = -1, py = -1;
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
    function unfocus() {
      if (!focused) return;
      focused.classList.remove('focus'); waPhones.classList.remove('has-focus');
      focused = null; armed = false;
    }
    phones.forEach(ph => {
      ph.addEventListener('click', e => {
        e.stopPropagation();
        if (focused === ph) { unfocus(); return; }
        unfocus();
        focused = ph; armed = false; settled = performance.now() + 1150;   // the slide to the middle takes about 1.1s
        ph.classList.add('focus'); waPhones.classList.add('has-focus');
        // the phone slides away from under the mouse, so only "arm" the auto return once the mouse is on it again
        // check where the mouse really is (the browser's :hover can be stale after the phone moved)
        setTimeout(() => { const el = document.elementFromPoint(px, py); if (focused === ph && el && ph.contains(el)) armed = true; }, 1200);
      });
      ph.addEventListener('pointerenter', () => { if (focused === ph && performance.now() > settled) armed = true; });
      ph.addEventListener('pointerleave', () => { if (focused === ph && armed) unfocus(); });
    });
    document.addEventListener('click', e => { if (focused && !e.target.closest('.wa-phone')) unfocus(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') unfocus(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) waPhones.classList.add('in'); }, { threshold: 0.25 }).observe(waPhones);
  }

  /* ---------- 14c. My journey: the road so far ----------
     Cards sit in two staggered rows (1 top, 2 bottom, 3 top …). A path joins them in order.
     While you scroll the path draws itself, a glowing playhead rides its tip,
     and each card rises in the moment the playhead reaches it.
     On phones the cards stack in one column and a vertical line fills instead. */
  const road = $('#road'), jList = $('#journeyList');
  if (road && jList) {
    const jData = window.JOURNEY || [];
    jList.innerHTML = jData.map((m, i) => `
      <li class="rd-item${m.award ? ' is-award' : ''}" style="--i:${i};grid-column:${i + 1} / span 2;grid-row:${i % 2 + 1}">
        <article class="rd-card">
          ${m.photo ? `<button type="button" class="rd-photo" data-zoom aria-label="See the photo big"><img src="${esc(m.photo)}" alt="${esc(m.title)}" loading="lazy"></button>` : ''}
          <div class="rd-top"><span class="rd-year">${esc(m.year)}</span>${m.stage ? `<span class="rd-stage">${m.award ? '★ ' : ''}${esc(m.stage)}</span>` : ''}</div>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.story || m.text)}</p>
          ${m.link ? `<a class="jt-link" href="${esc(m.link.href)}"${m.link.internal ? '' : ' target="_blank" rel="noopener"'}>${esc(m.link.label)} <span aria-hidden="true">${m.link.internal ? '↑' : '↗'}</span></a>` : ''}
          ${m.learned ? `<ul class="rd-tags">${m.learned.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
        </article>
      </li>`).join('');

    // "days of editing" — counts from the start date
    const daysEl = $('#journeyDays');
    if (daysEl && window.JOURNEY_START) {
      daysEl.dataset.count = Math.max(0, Math.floor((Date.now() - new Date(window.JOURNEY_START)) / 864e5));
      countIO.observe(daysEl);
    }

    const items = $$('.rd-item', jList), svg = $('#roadSvg'), base = $('#roadBase'), draw = $('#roadDraw'), headEl = $('#roadHead');
    const sec = $('#journey'), fit = $('#roadFit'), pin = $('.road-pin', sec);
    let total = 0, cum = [], wide = true, shown = 0, target = 0, raf = 0, scale = 1;
    const measurer = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.appendChild(measurer); measurer.style.display = 'none';

    function layout() {
      wide = innerWidth > 1180;                         // same breakpoint as the CSS
      road.classList.toggle('is-wide', wide);
      sec.classList.toggle('is-pinned', wide);
      if (!wide) {
        draw.setAttribute('d', ''); base.setAttribute('d', '');
        road.style.removeProperty('--rs'); fit.style.height = ''; sec.style.height = ''; scale = 1;
        return;
      }
      // the whole road must fit on screen while the section holds still: shrink it if needed
      road.style.setProperty('--rs', 1); fit.style.height = ''; road.classList.remove('is-tight');
      let natural = road.offsetHeight;
      const cs = getComputedStyle(pin), headH = $('.jt-head', pin).offsetHeight + 16, nextH = ($('#roadNext')?.offsetHeight || 0) + 8;
      const room = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - headH - nextH - 12;
      // short screens: shorter cards (3 lines of text, no tags) so the writing stays readable
      if (room / natural < .7) { road.classList.add('is-tight'); natural = road.offsetHeight; }
      scale = Math.min(1, Math.max(.5, room / natural));
      road.style.setProperty('--rs', scale.toFixed(4));
      fit.style.height = `${Math.round(natural * scale)}px`;
      // how long it stays pinned: about a third of a screen of scrolling per chapter
      sec.style.height = `${Math.round(innerHeight + items.length * innerHeight * 0.32)}px`;
      const R0 = road.getBoundingClientRect();
      const R = { left: R0.left, top: R0.top, width: R0.width / scale, height: R0.height / scale };
      svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
      const boxes = items.map(li => $('.rd-card', li).getBoundingClientRect());
      const topBottom = Math.max(...boxes.filter((_, i) => i % 2 === 0).map(b => b.bottom));
      const lowTop = Math.min(...boxes.filter((_, i) => i % 2 === 1).map(b => b.top));
      const mid = ((topBottom + lowTop) / 2 - R.top) / scale;
      // anchor: top row → bottom centre of the card, bottom row → top centre
      const pts = boxes.map((b, i) => [(b.left + b.width / 2 - R.left) / scale, ((i % 2 === 0 ? b.bottom + 6 * scale : b.top - 6 * scale) - R.top) / scale]);
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      cum = [0];
      for (let i = 1; i < pts.length; i++) {
        const [x0] = pts[i - 1], [x1, y1] = pts[i];
        d += ` C ${x0.toFixed(1)} ${mid.toFixed(1)} ${x1.toFixed(1)} ${mid.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
        measurer.setAttribute('d', d);
        cum.push(measurer.getTotalLength());
      }
      base.setAttribute('d', d); draw.setAttribute('d', d);
      total = cum[cum.length - 1] || 1;
      draw.style.strokeDasharray = `${total} ${total}`;
      paint();
    }
    function read() {
      if (wide) {
        // pinned: progress through the tall section. The last 12% is a short pause on the finished road.
        const r = sec.getBoundingClientRect();
        target = clamp(-r.top / Math.max(1, r.height - innerHeight) / 0.88);
      } else {
        const r = road.getBoundingClientRect();
        // 0 when the road's top reaches 70% of the screen, 1 when its end passes the middle
        target = clamp((innerHeight * 0.7 - r.top) / (r.height + innerHeight * 0.05));
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function loop() {
      shown = target;                                               // moves exactly with the scroll, no catch up
      paint();
      raf = shown !== target ? requestAnimationFrame(loop) : 0;
    }
    function paint() {
      if (wide) {
        const len = shown * total;
        draw.style.strokeDashoffset = (total - len).toFixed(1);
        const pt = draw.getPointAtLength(Math.max(0.01, len));
        headEl.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px)`;
        headEl.classList.toggle('on', shown > 0.002 && shown < 0.999);
        items.forEach((li, i) => li.classList.toggle('on', reduce || (shown > 0.001 && len >= cum[i] - 2)));
      } else {
        road.style.setProperty('--fill', shown.toFixed(4));
        const line = innerHeight * 0.72;
        items.forEach(li => li.classList.toggle('on', reduce || li.getBoundingClientRect().top < line));
      }
      $('#roadNext')?.classList.toggle('on', shown > 0.97);
    }
    layout(); read();
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', () => { layout(); read(); });
    addEventListener('load', () => { layout(); read(); buildTimeline(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); read(); });
    $$('img', jList).forEach(im => im.addEventListener('load', () => { layout(); read(); }));
  }

  /* ---------- 14j. Photos: lean toward the mouse in 3D, click to bring them to the front ----------
     [data-tilt] leans with the mouse. [data-zoom] opens big in the middle of the screen
     (it flies out from where it was), the page behind dims. Click, Esc or moving the mouse off it closes it. */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width) - 0.5) * 12}deg`);
        el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }
  (function lightbox() {
    let lb = null, armed = false;
    function close() {
      if (!lb) return;
      const box = lb; lb = null; armed = false;
      box.classList.remove('open');
      setTimeout(() => box.remove(), 450);
    }
    document.addEventListener('click', e => {
      const z = e.target.closest('[data-zoom]');
      if (lb) { close(); return; }
      if (!z) return;
      const img = $('img', z); if (!img) return;
      const from = img.getBoundingClientRect();
      lb = document.createElement('div');
      lb.className = 'lb';
      lb.innerHTML = `<figure class="lb-fig"><img src="${img.currentSrc || img.src}" alt="${esc(img.alt)}"><figcaption>${esc(img.alt)}</figcaption></figure>`;
      document.body.appendChild(lb);
      const fig = $('.lb-fig', lb);
      const to = fig.getBoundingClientRect();
      // fly out from where the photo was
      fig.style.transform = `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width})`;
      requestAnimationFrame(() => requestAnimationFrame(() => { lb && lb.classList.add('open'); fig.style.transform = ''; }));
      fig.addEventListener('pointerenter', () => { armed = true; });
      fig.addEventListener('pointerleave', () => { if (armed) close(); });
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    addEventListener('wheel', () => close(), { passive: true });
  })();

  /* ---------- 14f. Process: one project on a single sequence, hour 0 → 72 ----------
     Built from js/data.js → window.PROCESS. Scrolling moves the playhead; the clip under it
     lights up, the A1 waveform turns green behind it, and the panel below swaps to that step. */
  const prSec = $('#process'), prSeq = $('#prSeq');
  if (prSec && prSeq) {
    const steps = window.PROCESS || [];
    const TOTAL = steps.length ? steps[steps.length - 1].to : 72;
    const at = h => (h / TOTAL).toFixed(4);
    $('#prClips').innerHTML = steps.map((s, i) => `
      <div class="pr-clip" style="--a:${at(s.from)};--b:${at(s.to)};--c:${s.color}"><span>${pad(i + 1)} ${esc(s.name)}<small>${s.from}h</small></span></div>`).join('');
    $('#prMarkers').innerHTML = steps.map((s, i) => `<span class="pr-mk" style="--a:${at(s.from)};--c:${s.color}">${pad(i + 1)}</span>`).join('');
    const list = (title, items) => items && items.length ? `<div><h4>${title}</h4><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
    $('#prDetail').innerHTML = steps.map((s, i) => `
      <div class="pr-step" style="--c:${s.color}">
        <span class="pr-num">${pad(i + 1)}</span>
        <div><h3>${esc(s.name)}<small>Hour ${s.from} to ${s.to}</small></h3><p>${esc(s.text)}</p></div>
        <div class="pr-lists">${list('You send', s.give)}${list('You get', s.get)}</div>
      </div>`).join('');

    // A1 waveform: fixed pseudo random bars, so it looks the same on every visit
    const wave = $('#prWave'), BARS = 160;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bars = Array.from({ length: BARS }, (_, i) => {
      const env = 0.35 + 0.65 * Math.abs(Math.sin(i / 9)) ;       // phrases of speech
      return Math.max(0.08, env * (0.35 + 0.65 * rnd()));
    });
    wave.setAttribute('viewBox', `0 0 ${BARS * 4} 46`);
    const barsSvg = cls => `<g class="${cls}">${bars.map((v, i) => `<rect x="${i * 4}" y="${(23 - v * 21).toFixed(1)}" width="2.4" height="${(v * 42).toFixed(1)}" rx="1"/>`).join('')}</g>`;
    wave.innerHTML = `${barsSvg('base')}<clipPath id="prWaveClip"><rect id="prWaveCut" x="0" y="0" width="0" height="46"/></clipPath><g clip-path="url(#prWaveClip)">${barsSvg('done')}</g>`;
    const waveCut = $('#prWaveCut');

    const clipsP = $$('.pr-clip', prSeq), marks = $$('.pr-mk', prSeq), details = $$('.pr-step', prSec), hourEl = $('#prHour');
    let pt = 0, ptTarget = 0, praf = 0, lastAct = -2;
    const paint = () => {
      prSeq.style.setProperty('--t', pt.toFixed(4));
      const hour = pt * TOTAL;
      hourEl.textContent = pad(Math.round(hour));
      waveCut.setAttribute('width', (pt * BARS * 4).toFixed(1));
      let act = steps.findIndex(s => hour >= s.from && hour < s.to);
      if (pt >= 1) act = steps.length - 1;
      if (act === lastAct) return;
      lastAct = act;
      clipsP.forEach((c, i) => c.classList.toggle('on', i === act));
      marks.forEach((m, i) => m.classList.toggle('on', i <= act));
      details.forEach((d, i) => d.classList.toggle('on', i === Math.max(0, act)));
    };
    const prLoop = () => {
      pt += (ptTarget - pt) * 0.14;
      if (Math.abs(ptTarget - pt) < 0.0005) pt = ptTarget;
      paint();
      praf = pt !== ptTarget ? requestAnimationFrame(prLoop) : 0;
    };
    const prRead = () => {
      const r = prSec.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      ptTarget = clamp((p - 0.05) / 0.85);                   // short pause at the start and at the end
      if (!praf) praf = requestAnimationFrame(prLoop);
    };
    paint(); prRead();
    addEventListener('scroll', prRead, { passive: true });
    addEventListener('resize', prRead);
  }

  /* ---------- 14e. "See pricing" button follows the mouse inside the teaser card ---------- */
  const pgo = $('#pteaseGo'), pcard = pgo && pgo.closest('.ptease-card');
  if (pgo && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    let gx = 0, gy = 0, tgx = 0, tgy = 0, graf = 0;
    const gLoop = () => {
      gx += (tgx - gx) * 0.3; gy += (tgy - gy) * 0.3;
      pgo.style.setProperty('--gx', `${gx.toFixed(2)}px`);
      pgo.style.setProperty('--gy', `${gy.toFixed(2)}px`);
      graf = Math.abs(tgx - gx) + Math.abs(tgy - gy) > 0.05 ? requestAnimationFrame(gLoop) : 0;
    };
    pcard.addEventListener('pointermove', e => {
      const r = pgo.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2 - gx), dy = e.clientY - (r.top + r.height / 2 - gy);
      const near = 1 - clamp(Math.hypot(dx, dy) / 420);   // stronger pull the closer the mouse is
      tgx = clamp(dx * 0.18 * near, -22, 22); tgy = clamp(dy * 0.22 * near, -16, 16);
      if (!graf) graf = requestAnimationFrame(gLoop);
    });
    pcard.addEventListener('pointerleave', () => { tgx = tgy = 0; if (!graf) graf = requestAnimationFrame(gLoop); });
  }

  /* ---------- 14i. About: award photos, click a small one to show it big ---------- */
  const awThumbs = $('#awThumbs'), awMain = $('#awMain');
  if (awThumbs && awMain) {
    awThumbs.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
      $$('button', awThumbs).forEach(x => x.classList.toggle('on', x === b));
      awMain.classList.add('swap');
      setTimeout(() => { awMain.src = b.dataset.src; awMain.alt = b.dataset.alt; awMain.classList.remove('swap'); }, 220);
    });
  }

  /* ---------- 14h. About: profile card leans toward the mouse in 3D ---------- */
  const abCard = $('#abCard');
  if (abCard && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    const inner = $('.ab-card-in', abCard);
    let rx = 0, ry = 0, trx = 0, try_ = 0, araf = 0;
    const aLoop = () => {
      rx += (trx - rx) * 0.25; ry += (try_ - ry) * 0.25;
      inner.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      inner.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      araf = Math.abs(trx - rx) + Math.abs(try_ - ry) > 0.02 ? requestAnimationFrame(aLoop) : 0;
    };
    abCard.addEventListener('pointermove', e => {
      const r = abCard.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width) - 0.5, y = clamp((e.clientY - r.top) / r.height) - 0.5;
      try_ = x * 16; trx = -y * 12;                       // up to about 8 degrees each way
      inner.style.transition = 'none';
      if (!araf) araf = requestAnimationFrame(aLoop);
    });
    abCard.addEventListener('pointerleave', () => { trx = try_ = 0; if (!araf) araf = requestAnimationFrame(aLoop); });
  }

  /* ---------- 14d. Tools strip: endless row of the software I use ---------- */
  const toolsTrack = $('#toolsTrack');
  if (toolsTrack) {
    const row = (window.TOOLS || []).map(t => `<span class="tool">${esc(t)}</span>`).join('<i class="tool-dot" aria-hidden="true"></i>');
    toolsTrack.innerHTML = `<div class="tools-set">${row}<i class="tool-dot" aria-hidden="true"></i></div><div class="tools-set" aria-hidden="true">${row}<i class="tool-dot"></i></div>`;
  }

  /* ---------- 15. Background grid lights up around the mouse ---------- */
  const lit = $('.bg-grid-lit');
  if (lit && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    // the blue grid inside the spotlight is as big as the screen, lined up with the grey grid
    const grid = document.createElement('i');
    lit.appendChild(grid);
    const scene = lit.parentElement;                       // same box as the grey grid (the scrollbar is already left out)
    const size = () => { grid.style.width = scene.clientWidth + 'px'; grid.style.height = scene.clientHeight + 'px'; };
    size(); new ResizeObserver(size).observe(scene);
    let x = 0, y = 0, raf = 0;
    const place = () => {
      raf = 0;
      lit.style.transform = `translate3d(${x - 240}px, ${y - 240}px, 0)`;   // the spotlight sits on the mouse
      grid.style.transform = `translate3d(${240 - x}px, ${240 - y}px, 0)`;  // the grid stays still on screen
    };
    addEventListener('mousemove', e => {
      x = e.clientX; y = e.clientY;
      lit.classList.add('on');
      if (!raf) raf = requestAnimationFrame(place);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => lit.classList.remove('on'));
  }

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();

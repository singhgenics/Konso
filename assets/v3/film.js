/* Konso scroll film, 2026-11-30. Each dish is one pinned scene: scrolling plays its frames (hero, burst with labels, plated).
   Frames are webp stills drawn on a canvas; they load a screen early, coarse first, then fill in. Transform/opacity only. */
(() => {
  const root = document.documentElement; root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const phoneQ = matchMedia('(max-width: 820px)');
  const DATA = window.FILM || {};
  const bar = document.querySelector('.bar');
  const barH = () => bar ? bar.offsetHeight : 0;

  /* Smooth wheel on desktop only */
  let lenis = null;
  if (!reduce && fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  const goTo = el => lenis ? lenis.scrollTo(el, { offset: el.classList.contains('film') ? 0 : -barH() })
    : window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (el.classList.contains('film') ? 0 : barH()), behavior: reduce ? 'auto' : 'smooth' });

  /* Menu tabs */
  const tabs = [...document.querySelectorAll('.mtab')];
  const select = (tab, focus) => { tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; }); if (focus) tab.focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => select(t)); t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } }); });

  /* In-page links */
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#top') { e.preventDefault(); lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
    const el = id.length > 1 && document.querySelector(id); if (!el) return;
    e.preventDefault();
    if (a.dataset.tab) { const t = document.getElementById('mt-' + a.dataset.tab); if (t) select(t); }
    goTo(el); history.replaceState(null, '', id);
  }));

  /* Phones: menu sections fold into tap rows */
  const CHEV = '<svg class="msec__chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.2l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const setFold = on => document.querySelectorAll('.mpanel').forEach(panel => panel.querySelectorAll('.msec').forEach((sec, i) => {
    const h = sec.querySelector('.msec__head h3'), list = sec.querySelector('.mlist'); if (!h || !list) return;
    if (on && !sec.classList.contains('is-fold')) {
      sec.classList.add('is-fold'); const label = h.textContent, id = (h.id || 'sec' + i) + '-list'; list.id = id;
      h.innerHTML = '<button type="button" class="msec__toggle" aria-controls="' + id + '"><span></span>' + CHEV + '</button>'; h.querySelector('span').textContent = label;
      const t = h.firstChild, open = i === 0; t.setAttribute('aria-expanded', open); list.hidden = !open;
      t.addEventListener('click', () => { const x = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', x); list.hidden = !x; measure(); });
    } else if (!on && sec.classList.contains('is-fold')) { sec.classList.remove('is-fold'); h.textContent = h.querySelector('span').textContent; list.hidden = false; }
  }));
  setFold(phoneQ.matches);

  /* Opening loop: plays only while on screen */
  const opener = document.querySelector('.opener'), ov = opener && opener.querySelector('video');
  if (ov) {
    const src = phoneQ.matches && ov.dataset.srcSm ? ov.dataset.srcSm : ov.dataset.src;
    ov.src = src; ov.play().catch(() => {});
    new IntersectionObserver(([e]) => e.isIntersecting ? ov.play().catch(() => {}) : ov.pause()).observe(opener);
    requestAnimationFrame(() => opener.classList.add('is-ready'));
  }

  /* ---------- the films ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  /* where each part of the scroll goes: hero hold, burst, label hold, landing, plated hold */
  const T = { b0: .06, b1: .40, l1: .62, p1: .90 };
  const frameAt = (p, B, N) => {
    if (p < T.b0) return 0;
    if (p < T.b1) return Math.round(ease(ramp(p, T.b0, T.b1)) * B);
    if (p < T.l1) return B;
    if (p < T.p1) return B + Math.round(ease(ramp(p, T.l1, T.p1)) * (N - 1 - B));
    return N - 1;
  };
  const beatAlpha = [
    p => 1 - ramp(p, .09, .15),                              // hero words
    p => ramp(p, .37, .43) * (1 - ramp(p, .60, .65)),         // burst words + labels
    p => ramp(p, .84, .90),                                   // plated words
  ];

  const films = [...document.querySelectorAll('.film')].map(el => {
    const d = DATA[el.dataset.film]; if (!d) return null;
    const f = { el, d, stage: el.querySelector('.film__stage'), cv: el.querySelector('canvas'), beats: [...el.querySelectorAll('.beat')],
      tags: [...el.querySelectorAll('.tag')], imgs: { d: [], m: [] }, top: 0, h: 0, p: 0, last: -1, lastKey: '', loading: { d: false, m: false } };
    f.ctx = f.cv.getContext('2d', { alpha: false });
    return f;
  }).filter(Boolean);

  const load = (f, kind) => {
    if (f.loading[kind]) return; f.loading[kind] = true;
    const N = f.d.n, arr = f.imgs[kind], order = [], seen = new Set();
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    [f.d.b, N - 1].forEach(i => { if (!seen.has(i)) order.unshift(i); else { order.splice(order.indexOf(i), 1); order.splice(1, 0, i); } });
    let k = 0; const run = () => {
      if (k >= order.length) return;
      const i = order[k++], img = new Image();
      img.decoding = 'async'; img.src = `${f.d.dir}/${kind}/${String(i + 1).padStart(3, '0')}.webp`;
      const next = () => { arr[i] = img; if (i === f.last || f.last < 0) { f.last = -1; draw(f); } run(); };
      (img.decode ? img.decode() : new Promise(r => img.onload = r)).then(next, () => run());
    };
    for (let c = 0; c < 4; c++) run();
  };
  const nearest = (arr, i) => { if (arr[i]) return arr[i]; for (let r = 1; r < arr.length + 2; r++) { if (arr[i - r]) return arr[i - r]; if (arr[i + r]) return arr[i + r]; } return null; };

  let W = 0, H = 0, DPR = 1, phone = phoneQ.matches;
  const geo = (f, iw, ih) => {          // where the frame sits on the stage
    if (phone) { const s = W / iw * 1.08, h = ih * s; return { s, ox: (W - iw * s) / 2, oy: Math.min(H - h - 24, Math.max(barH() + 250, (H - h) / 2 + 70)) }; }
    const s = Math.min(W / iw, H / ih) * 1.0; return { s, ox: W - iw * s, oy: (H - ih * s) / 2 }; /* whole frame, right-aligned; the stage colour fills the rest */
  };
  const draw = f => {
    const p = f.p, N = f.d.n, i = frameAt(p, f.d.b, N), kind = phone ? 'm' : 'd';
    const img = nearest(f.imgs[kind], i);
    const bg = f.d.bg[i] || f.d.bg[0];
    if (img && (i !== f.last || f.lastKey !== kind + W + H)) {
      f.ctx.fillStyle = bg; f.ctx.fillRect(0, 0, f.cv.width, f.cv.height);
      const g = geo(f, img.naturalWidth, img.naturalHeight);
      f.ctx.drawImage(img, g.ox * DPR, g.oy * DPR, img.naturalWidth * g.s * DPR, img.naturalHeight * g.s * DPR);
      f.last = arr_has(f.imgs[kind], i) ? i : -1; f.lastKey = kind + W + H;
      f.stage.style.backgroundColor = bg;
    }
    f.beats.forEach((b, k) => { const a = beatAlpha[k](p); b.style.opacity = a; b.style.transform = `translate3d(0,${(1 - a) * (k === 0 ? -24 : 28)}px,0)`; b.style.visibility = a < .01 ? 'hidden' : 'visible'; });
    const la = beatAlpha[1](p);
    if (f.tags.length) {
      const iw = phone ? f.d.mw : f.d.dw, ih = phone ? f.d.mh : f.d.dh, g = geo(f, iw, ih);
      f.tags.forEach((t, k) => {
        let x = +t.dataset.x, y = +t.dataset.y; if (phone) x = (x - f.d.crop) / (1 - f.d.crop);
        const a = clamp(la * 1.4 - k * .08); const off = x < 0 || x > 1 || t.dataset.hide === '1';
        t.style.opacity = off ? 0 : a; t.style.visibility = off || a < .01 ? 'hidden' : 'visible';
        t.style.transform = `translate3d(${(g.ox + x * iw * g.s).toFixed(1)}px,${(g.oy + y * ih * g.s).toFixed(1)}px,0) translate(${t.dataset.side === 'l' ? '-100%' : '0'},-50%)`;
      });
    }
  };
  const arr_has = (arr, i) => !!arr[i];

  const measure = () => {
    phone = phoneQ.matches; root.style.setProperty('--bar-h', barH() + 'px'); W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    films.forEach(f => { f.top = f.el.getBoundingClientRect().top + scrollY; f.h = f.el.offsetHeight - H; f.cv.width = Math.round(W * DPR); f.cv.height = Math.round(H * DPR); f.last = -1; });
    /* labels that would run off the screen point the other way */
    films.forEach(f => {
      if (!f.tags.length) return;
      const iw = phone ? f.d.mw : f.d.dw, ih = phone ? f.d.mh : f.d.dh, g = geo(f, iw, ih);
      f.tags.forEach(t => {
        if (!t.dataset.side0) t.dataset.side0 = t.dataset.side;
        t.dataset.side = t.dataset.side0;
        let x = +t.dataset.x; if (phone) x = (x - f.d.crop) / (1 - f.d.crop);
        const sx = g.ox + x * iw * g.s, w = t.offsetWidth || t.scrollWidth;
        t.dataset.hide = '';
        if (t.dataset.side === 'r' && sx + w > W - 10) { if (phone) t.dataset.hide = '1'; else t.dataset.side = 'l'; }
        else if (t.dataset.side === 'l' && sx - w < 10) { if (phone) t.dataset.hide = '1'; else t.dataset.side = 'r'; }
      });
    });
    tick(true);
  };
  const counter = document.querySelector('.reel');
  const tick = force => {
    const y = scrollY;
    films.forEach((f, k) => {
      const near = y > f.top - H * 1.6 && y < f.top + f.h + H;
      if (near) load(f, phone ? 'm' : 'd');
      if (!near && !force) return;
      const p = clamp((y - f.top) / f.h);
      if (force || p !== f.p || f.last < 0) { f.p = p; draw(f); }
    });
    if (counter) {
      const k = films.findIndex(f => y >= f.top - H * .5 && y < f.top + f.h + H * .5);
      counter.classList.toggle('is-on', k >= 0);
      if (k >= 0) { counter.querySelector('b').textContent = String(k + 1).padStart(2, '0'); counter.style.setProperty('--p', clamp((y - films[k].top) / films[k].h)); }
    }
  };
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; tick(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  if (lenis) lenis.on('scroll', onScroll);
  addEventListener('resize', measure); phoneQ.addEventListener('change', () => { setFold(phoneQ.matches); measure(); });
  addEventListener('load', measure); measure();

  /* header hairline once the page moves */
  const solid = () => bar && bar.classList.toggle('is-solid', scrollY > 8);
  addEventListener('scroll', solid, { passive: true }); solid();
})();

/* Music: the visitor turns it on; fades in and out */
(() => {
  const btn = document.querySelector('.sound'), a = document.getElementById('music'); if (!btn || !a) return;
  let fade; const ramp = (to, done) => { clearInterval(fade); fade = setInterval(() => { const v = a.volume + (to > a.volume ? 0.05 : -0.05); a.volume = Math.min(1, Math.max(0, v)); if (Math.abs(a.volume - to) < 0.06) { a.volume = to; clearInterval(fade); done && done(); } }, 40); };
  btn.addEventListener('click', () => { const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); if (on) { a.volume = 0; a.play().then(() => ramp(0.7)).catch(() => {}); } else ramp(0, () => a.pause()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !a.paused) a.pause(); else if (!document.hidden && btn.getAttribute('aria-pressed') === 'true') a.play().catch(() => {}); });
})();

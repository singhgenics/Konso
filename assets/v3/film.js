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

  /* Smooth wheel on desktop only (idle when scroll settles so CPU rests) */
  let lenis = null, lenisRaf = 0, lenisUntil = 0;
  const runLenis = t => {
    lenis.raf(t);
    const moving = lenis.isScrolling || Math.abs(lenis.targetScroll - lenis.animatedScroll) >= 0.05 || performance.now() < lenisUntil;
    if (moving) lenisRaf = requestAnimationFrame(runLenis); else lenisRaf = 0;
  };
  const wakeLenis = (ms = 350) => {
    if (!lenis) return;
    lenisUntil = Math.max(lenisUntil, performance.now() + ms);
    if (!lenisRaf) lenisRaf = requestAnimationFrame(runLenis);
  };
  if (!reduce && fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.9 });
    addEventListener('wheel', () => wakeLenis(400), { passive: true });
    addEventListener('keydown', () => wakeLenis(400), { passive: true });
    wakeLenis(100);
  }
  const goTo = el => {
    if (lenis) { wakeLenis(1200); lenis.scrollTo(el, { offset: el.classList.contains('film') ? 0 : -barH() }); }
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (el.classList.contains('film') ? 0 : barH()), behavior: reduce ? 'auto' : 'smooth' });
  };

  /* Menu tabs */
  const tabs = [...document.querySelectorAll('.mtab')];
  const select = (tab, focus) => { tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; }); if (focus) tab.focus(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => select(t)); t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } }); });

  /* In-page links */
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#top') { e.preventDefault(); if (lenis) { wakeLenis(1200); lenis.scrollTo(0); } else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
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
    if (phoneQ.matches && ov.dataset.posterSm) ov.poster = ov.dataset.posterSm;
    ov.src = src; ov.play().catch(() => {});
    new IntersectionObserver(([e]) => e.isIntersecting ? ov.play().catch(() => {}) : ov.pause()).observe(opener);
    requestAnimationFrame(() => opener.classList.add('is-ready'));
  }

  /* ---------- the films ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ramp = (p, a, b) => clamp((p - a) / (b - a));
  /* gentle start and stop, then a steady pace (peak speed only 1.18x the average, so no rush in the middle) */
  const ease = t => { const r = .16, v = 1 / (1 - r); if (t < r) return v * t * t / (2 * r); if (t > 1 - r) { const u = 1 - t; return 1 - v * u * u / (2 * r); } return v * (t - r / 2); };
  const outCubic = t => 1 - Math.pow(1 - t, 3);
  /* where each part of the scroll goes: hero hold, burst, label hold, landing, plated hold */
  const T = { b0: .06, b1: .40, l1: .62, p1: .90 };
  const frameAt = (p, B, N) => {                                  // fractional frame: the canvas blends the two nearest
    if (p < T.b0) return 0;
    if (p < T.b1) return ease(ramp(p, T.b0, T.b1)) * B;
    if (p < T.l1) return B;
    if (p < T.p1) return B + ease(ramp(p, T.l1, T.p1)) * (N - 1 - B);
    return N - 1;
  };
  const beatAlpha = [
    p => 1 - ramp(p, .09, .15),                                   // hero words
    p => ramp(p, .36, .44) * (1 - ramp(p, .60, .65)),              // burst words + labels
    p => ramp(p, .83, .91),                                       // plated words
  ];
  const conn = navigator.connection || {};
  const lean = !!conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');   // slow line or Data Saver: fewer frames

  const films = [...document.querySelectorAll('.film')].map((el, k) => {
    const d = DATA[el.dataset.film]; if (!d) return null;
    el.style.zIndex = k + 2;
    const f = { el, d, stage: el.querySelector('.film__stage'), cv: el.querySelector('canvas'), shade: el.querySelector('.film__shade'),
      beats: [...el.querySelectorAll('.beat')].map(b => ({ el: b, words: [...b.querySelectorAll('.w > span')], rest: [...b.querySelectorAll(':scope > :not(h2):not(h3)')] })),
      vids: [...el.querySelectorAll('.film__vid')], k: -1, want: null,
      tags: [...el.querySelectorAll('.tag')], imgs: { d: [], m: [] }, top: 0, h: 0, ov: 0, p: 0, pt: 0, c: 0, last: -1, lastKey: '', loading: { d: false, m: false } };
    f.ctx = f.cv.getContext('2d', { alpha: false });
    return f;
  }).filter(Boolean);
  window.KONSO_FILMS = films;   // for testing
  const dims = (f, kind) => kind === 'm' ? { N: f.d.nm || f.d.n, B: f.d.bm || f.d.b, step: f.d.nm ? 2 : 1 } : { N: f.d.n, B: f.d.b, step: 1 };

  const load = (f, kind) => {
    if (f.loading[kind]) return; f.loading[kind] = true;
    const { N, B } = dims(f, kind), arr = f.imgs[kind], order = [], seen = new Set();
    const steps = lean ? [16, 8, 4] : [16, 8, 4, 2, 1];
    for (const st of steps) for (let i = 0; i < N; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); }
    [N - 1, B].forEach(i => { const at = order.indexOf(i); if (at > 0) order.splice(at, 1); if (at !== 0) order.splice(1, 0, i); });
    let k = 0; const run = () => {
      if (k >= order.length) return;
      const i = order[k++], img = new Image();
      img.decoding = 'async'; img.src = `${f.d.dir}/${kind}/${String(i + 1).padStart(3, '0')}.webp?v=3`;
      const next = () => { arr[i] = img; const now = frameAt(f.p, dims(f, kind).B, N); if (Math.abs(i - now) < 9) { f.last = -1; draw(f); } run(); };
      (img.decode ? img.decode() : new Promise(r => img.onload = r)).then(next, () => run());
    };
    for (let c = 0; c < (phone ? 3 : 4); c++) run();
  };
  /* the loaded frames either side of a fractional position (frames may still be filling in) */
  const around = (arr, fi, N) => {
    const i = Math.floor(fi);
    let a = i; while (a >= 0 && !arr[a]) a--;
    let b = Math.min(N - 1, i + 1); while (b < N && !arr[b]) b++;
    if (a < 0 && b >= N) return null;
    if (a < 0) return { a: arr[b], b: null, t: 0, key: b };
    if (b >= N || b - a > 24) return { a: arr[a], b: null, t: 0, key: a };
    return { a: arr[a], b: arr[b], t: b === a ? 0 : (fi - a) / (b - a), key: a + '/' + b };
  };

  let W = 0, H = 0, DPR = 1, phone = phoneQ.matches;
  const geo = (f, iw, ih) => {          // where the frame sits on the stage
    if (phone) { const s = W / iw * 1.08, h = ih * s; return { s, ox: (W - iw * s) / 2, oy: Math.min(H - h - 24, Math.max(textBottom(f) + 16, (H - h) / 2 + 70)) }; }
    const s = Math.min(W / iw, H / ih); return { s, ox: W - iw * s, oy: (H - ih * s) / 2 }; /* whole frame, right-aligned; the stage colour fills the rest */
  };
  const rgbCache = new Map();
  const hexRgb = hex => {
    if (rgbCache.has(hex)) return rgbCache.get(hex);
    const v = hex && hex[0] === '#' && hex.length === 7 ? `${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)}` : '242,231,208';
    rgbCache.set(hex, v); return v;
  };
  const isDarkHex = hex => {
    if (!hex || hex[0] !== '#' || hex.length !== 7) return false;
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) < 128000;
  };
  let activeReel = -1;
  const syncReel = () => {
    if (!counter || activeReel < 0) return;
    const cur = films[activeReel], kind = phone ? 'm' : 'd', { N, B, step } = dims(cur, kind);
    const bg = cur.bgNow || cur.d.bg[Math.min(cur.d.bg.length - 1, Math.round(frameAt(cur.p, B, N) * step))] || cur.d.bg[0];
    counter.classList.toggle('on-dark', isDarkHex(bg));
  };
  const featherEdges = (ctx, x, y, w, h, cw, ch, bg) => {
    const rgb = hexRgb(bg), e = Math.round(Math.max(14, Math.min(w, h) * 0.05));
    const paint = (x0, y0, x1, y1, rx, ry, rw, rh) => {
      const gr = ctx.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = gr; ctx.fillRect(rx, ry, rw, rh);
    };
    if (y > 1) paint(0, y, 0, y + e, x, y - 1, w, e + 1);
    if (y + h < ch - 1) paint(0, y + h, 0, y + h - e, x, y + h - e, w, e + 1);
    if (x > 1) paint(x, 0, x + e, 0, x - 1, y, e + 1, h);
    if (x + w < cw - 1) paint(x + w, 0, x + w - e, 0, x + w - e, y, e + 1, h);
  };
  const textBottom = f => f.tb || 300;
  const draw = f => {
    if (f.vmode) { scrub(f); return; }
    const p = f.p, kind = phone ? 'm' : 'd', { N, B, step } = dims(f, kind), arr = f.imgs[kind];
    const fi = frameAt(p, B, N), q = Math.round(fi * 32) / 32, nb = around(arr, fi, N);
    const bg = f.d.bg[Math.min(f.d.bg.length - 1, Math.round(fi * step))] || f.d.bg[0];
    if (nb && (q !== f.last || f.lastKey !== kind + W + H + nb.key)) {
      const ctx = f.ctx, iw = nb.a.naturalWidth, ih = nb.a.naturalHeight, g = geo(f, iw, ih);
      const x = g.ox * DPR, y = g.oy * DPR, w = iw * g.s * DPR, h = ih * g.s * DPR;
      ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, f.cv.width, f.cv.height);
      ctx.drawImage(nb.a, x, y, w, h);
      if (nb.b && nb.t > .02) { ctx.globalAlpha = nb.t; ctx.drawImage(nb.b, x, y, w, h); ctx.globalAlpha = 1; }   // sub-frame blend
      featherEdges(ctx, x, y, w, h, f.cv.width, f.cv.height, bg);
      f.last = q; f.lastKey = kind + W + H + nb.key;
      if (f.bgNow !== bg) { f.stage.style.backgroundColor = bg; f.bgNow = bg; syncReel(); }
    }
    drawText(f, p);
  };
  const drawText = (f, p) => {
    /* words rise out of a mask one after another; the line under them follows */
    f.beats.forEach((b, k) => {
      const a = beatAlpha[k](p), n = b.words.length, out = k === 0 || (k === 1 && p > .5);
      b.el.style.visibility = a < .005 ? 'hidden' : 'visible';
      b.words.forEach((w, i) => {
        const ai = outCubic(clamp(a * (1 + n * .14) - (out ? (n - 1 - i) : i) * .14));
        w.style.transform = `translate3d(0,${((1 - ai) * (out ? -108 : 108)).toFixed(1)}%,0)`;
      });
      const ar = outCubic(clamp(a * 1.5 - .5));
      b.rest.forEach(r => { r.style.opacity = ar; r.style.transform = `translate3d(0,${((1 - ar) * 14).toFixed(1)}px,0)`; });
    });
    const la = beatAlpha[1](p);
    if (f.tags.length) {
      const iw = phone ? f.d.mw : f.d.dw, ih = phone ? f.d.mh : f.d.dh, g = geo(f, iw, ih);
      f.tags.forEach((t, k) => {
        let x = +t.dataset.x, y = +t.dataset.y; if (phone) x = (x - f.d.crop) / (1 - f.d.crop);
        const a = outCubic(clamp(la * 1.5 - k * .09)); const off = x < 0 || x > 1 || t.dataset.hide === '1';
        t.style.opacity = off ? 0 : a; t.style.visibility = off || a < .01 ? 'hidden' : 'visible';
        t.style.transform = `translate3d(${(g.ox + x * iw * g.s).toFixed(1)}px,${(g.oy + y * ih * g.s + (1 - a) * 10).toFixed(1)}px,0) translate(${t.dataset.side === 'l' ? '-100%' : '0'},-50%)`;
      });
    }
  };
  /* ---------- phones: the scroll scrubs two light clips (burst, landing) instead of hundreds of frames ----------
     Every frame of these clips is a keyframe, so seeking is instant; nothing has to autoplay (Low Power Mode is fine),
     and memory stays low. If a clip cannot load, that scene falls back to the frame sequence. */
  let useVideo = true;
  const FPS = 24;
  const vidReady = (f, on) => f.vids.forEach(v => {
    if (on && !v.getAttribute('src')) {
      v.src = v.dataset.src; v.preload = 'auto'; v.load();
      const pr = v.play(); if (pr && pr.then) pr.then(() => v.pause(), () => {});          // nudges iOS to buffer it
      v.addEventListener('seeked', () => { if (f.want != null && Math.abs(v.currentTime - f.want) > .03 && v === f.vids[f.k]) seekTo(f, v, f.want); }, { passive: true });
      v.addEventListener('loadeddata', () => { f.last = -1; draw(f); }, { passive: true });
      v.addEventListener('error', () => fallback(), { once: true });
    } else if (!on && v.getAttribute('src')) { v.pause(); v.removeAttribute('src'); v.load(); }
  });
  const fallback = () => {
    if (!useVideo) return; useVideo = false;
    films.forEach(f => { f.vmode = false; f.vids.forEach(v => { v.pause(); v.style.display = 'none'; }); f.cv.style.display = ''; f.last = -1; });
    measure();
  };
  const seekTo = (f, v, t) => { if (v.readyState < 1) return; if (!v.paused) v.pause(); if (v.seeking) return; try { v.fastSeek ? v.fastSeek(t) : (v.currentTime = t); } catch (e) {} /* every frame is a keyframe, so fastSeek lands exactly */ };
  const scrub = f => {
    const fi = frameAt(f.p, f.d.b, f.d.n), k = fi <= f.d.b ? 0 : 1, t = k ? (fi - f.d.b) / FPS : fi / FPS;
    const v = f.vids[k], showK = (k === 1 && v.readyState < 2 && f.vids[0].readyState >= 2) ? 0 : k;
    if (f.k !== showK) { f.k = showK; f.vids.forEach((x, i) => { x.style.visibility = i === showK ? 'visible' : 'hidden'; }); }
    f.want = Math.min(t, (v.duration || 6) - .02);
    if (Math.abs(v.currentTime - f.want) > .02) seekTo(f, v, f.want);
    const vis = f.vids[showK], dispFi = vis.readyState >= 2 ? (showK ? f.d.b + vis.currentTime * FPS : vis.currentTime * FPS) : 0;
    const bg = f.d.bg[Math.min(f.d.bg.length - 1, Math.max(0, Math.round(dispFi)))] || f.d.bg[0];
    if (f.bgNow !== bg) { f.stage.style.backgroundColor = bg; f.bgNow = bg; syncReel(); }
    drawText(f, f.p);
  };
  const placeVids = f => {
    const g = geo(f, f.d.mw, f.d.mh);
    f.vids.forEach(v => { v.style.left = g.ox + 'px'; v.style.top = g.oy + 'px'; v.style.width = f.d.mw * g.s + 'px'; v.style.height = f.d.mh * g.s + 'px'; });
  };

  /* as the next scene slides over, this one settles back: a touch smaller, a touch darker */
  const cover = f => {
    const c = f.c;
    f.stage.style.transform = c > 0 ? `translate3d(0,${(-c * 6).toFixed(2)}vh,0) scale(${(1 - c * .06).toFixed(4)})` : '';
    if (f.shade) f.shade.style.opacity = (c * .45).toFixed(3);
  };

  const measure = () => {
    phone = phoneQ.matches; root.style.setProperty('--bar-h', barH() + 'px'); W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
    films.forEach(f => {
      f.top = f.el.getBoundingClientRect().top + scrollY;
      f.ov = -parseFloat(getComputedStyle(f.el).marginBottom) || 0;     // how far the next scene overlaps this one
      f.h = Math.max(1, f.el.offsetHeight - H - f.ov);
      f.cv.width = Math.round(W * DPR); f.cv.height = Math.round(H * DPR); f.last = -1;
      f.vmode = phone && useVideo && f.vids.length === 2;
      f.cv.style.display = f.vmode ? 'none' : ''; f.vids.forEach(v => { v.style.display = f.vmode ? 'block' : 'none'; });
      if (phone) { let tb = 0; f.beats.forEach(b => { const vis = b.el.style.visibility; b.el.style.visibility = 'hidden'; const r = b.el.getBoundingClientRect(), sr = f.stage.getBoundingClientRect(); tb = Math.max(tb, r.bottom - sr.top); b.el.style.visibility = vis; }); f.tb = tb; }
    });
    films.forEach(f => { if (f.vmode) placeVids(f); });
    /* labels that would run off the screen point the other way (phones: they step aside) */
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
    films.forEach(f => {
      const near = y > f.top - H * 1.8 && y < f.top + f.h + f.ov + H;
      if (f.vmode) {
        vidReady(f, y > f.top - H * 2.5 && y < f.top + f.h + f.ov + H * 1.5);
        f.pt = clamp((y - f.top) / f.h);
        const c = f.ov ? clamp((y - f.top - f.h) / f.ov) : 0; if (c !== f.c) { f.c = c; cover(f); }
        if (force) { f.p = f.pt; scrub(f); } else if (near && f.pt !== f.p) glide();
        return;
      }
      if (near) load(f, phone ? 'm' : 'd');
      if (!near && !force) return;
      f.pt = clamp((y - f.top) / f.h);
      const c = f.ov ? clamp((y - f.top - f.h) / f.ov) : 0;
      if (c !== f.c) { f.c = c; cover(f); }
      if (force) { f.p = f.pt; draw(f); } else if (f.pt !== f.p || f.last < 0) glide();
    });
    if (counter) {
      activeReel = films.findIndex(f => y >= f.top - H * .5 && y < f.top + f.h + f.ov * .5);
      counter.classList.toggle('is-on', activeReel >= 0);
      if (activeReel >= 0) {
        syncReel();
        counter.querySelector('b').textContent = String(activeReel + 1).padStart(2, '0');
        counter.style.setProperty('--p', clamp((y - films[activeReel].top) / films[activeReel].h));
      }
    }
  };
  /* the picture eases toward the scroll position (touch flicks and keyboard jumps glide instead of snapping) */
  let gliding = false, tPrev = 0;
  const RATE = lenis ? 9 : 7.5;    // softer follow: the film floats after the scroll and settles, instead of tracking every jitter
  const step = now => {
    const dt = Math.min(64, now - (tPrev || now)); tPrev = now;
    const k = 1 - Math.exp(-dt / 1000 * RATE);
    let busy = false;
    films.forEach(f => {
      const d = f.pt - f.p;
      if (Math.abs(d) > .0002) { f.p += d * k; busy = true; draw(f); }
      else if (d !== 0 || f.last < 0) { f.p = f.pt; draw(f); }
    });
    if (busy) requestAnimationFrame(step); else { gliding = false; tPrev = 0; }
  };
  function glide() { if (!gliding) { gliding = true; requestAnimationFrame(step); } }
  let queued = false;
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; tick(); }); } };
  addEventListener('scroll', onScroll, { passive: true });
  if (lenis) lenis.on('scroll', onScroll);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 120); });
  phoneQ.addEventListener('change', () => { setFold(phoneQ.matches); measure(); });
  addEventListener('load', measure); measure();
  if (document.fonts) document.fonts.ready.then(measure);

  /* header: hairline once the page moves; on phones it tucks away while you scroll down and returns when you scroll up */
  let lastY = scrollY;
  const headerState = () => {
    const y = scrollY; if (!bar) return;
    bar.classList.toggle('is-solid', y > 8);
    if (phone) { if (y > lastY + 6 && y > 160) bar.classList.add('is-tucked'); else if (y < lastY - 6 || y < 160) bar.classList.remove('is-tucked'); }
    else bar.classList.remove('is-tucked');
    lastY = y;
  };
  addEventListener('scroll', headerState, { passive: true }); headerState();
  document.addEventListener('focusin', e => { if (bar && bar.contains(e.target)) bar.classList.remove('is-tucked'); });
})();

/* Music: the visitor turns it on; fades in and out */
(() => {
  const btn = document.querySelector('.sound'), a = document.getElementById('music'); if (!btn || !a) return;
  let fade; const ramp = (to, done) => { clearInterval(fade); fade = setInterval(() => { const v = a.volume + (to > a.volume ? 0.05 : -0.05); a.volume = Math.min(1, Math.max(0, v)); if (Math.abs(a.volume - to) < 0.06) { a.volume = to; clearInterval(fade); done && done(); } }, 40); };
  btn.addEventListener('click', () => { const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); if (on) { a.volume = 0; a.play().then(() => ramp(0.7)).catch(() => {}); } else ramp(0, () => a.pause()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !a.paused) a.pause(); else if (!document.hidden && btn.getAttribute('aria-pressed') === 'true') a.play().catch(() => {}); });
})();

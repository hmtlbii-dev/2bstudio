/* 2bstudio portfolio — interactions (no dependencies) */
(() => {
  'use strict';

  const S = window.STUDIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtDur = (s) => { s = Math.round(s); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n) => `${pad2(n)} ${n === 1 ? 'work' : 'works'}`;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const byId = Object.fromEntries(S.works.map((w) => [w.id, w]));
  const catById = Object.fromEntries(S.categories.map((c) => [c.id, c]));
  const worksOf = (cat) => S.works.filter((w) => w.cat === cat);
  const videoSrc = (w) => 'media/' + w.file;
  const posterSrc = (w) => `assets/posters/${w.id}.jpg`;
  const previewSrc = (w) => 'media/preview/' + w.file; // silent 6 s loop, a few hundred KB

  /* ------------------------------------------------------------ render */
  const capsList = $('#capsList');
  capsList.innerHTML = S.categories.map((c, i) => `
    <li><a href="#cat-${c.id}" data-art="${c.art}">
      <span class="caps__no mono">${pad2(i + 1)}</span>
      <img class="caps__thumb" src="${c.art}" alt="" loading="lazy" width="1200" height="1200">
      <span class="caps__name">${esc(c.title)}</span>
      <span class="caps__sub mono">${esc(c.sub)}</span>
      <span class="caps__count mono">${plural(worksOf(c.id).length)}</span>
      <span class="caps__arrow" aria-hidden="true">↘</span>
    </a></li>`).join('');

  const card = (w, k) => {
    const wide = w.w > w.h;
    return `
    <button class="card${wide ? ' card--wide' : ''}" type="button" data-id="${w.id}" aria-label="Play ${esc(w.title)}, ${esc(w.client)}">
      <span class="card__media">
        <img src="${posterSrc(w)}" alt="" loading="lazy" draggable="false" width="${wide ? 1080 : 608}" height="${wide ? 608 : 1080}">
        <span class="card__no mono">${pad2(k + 1)}</span>
        <span class="card__dur mono">${fmtDur(w.d)}</span>
      </span>
      <span class="card__meta">
        <span class="card__title">${esc(w.title)}</span>
        <span class="card__client mono">${esc(w.client)} / ${esc(w.format)}</span>
      </span>
    </button>`;
  };

  const noteCard = `
    <div class="card card--note">
      <span class="card__media">
        <span class="mono">Also in this category</span>
        <strong>This website.</strong>
        <p>Concept, art direction, key visuals and code were all produced with AI. You have been scrolling a live sample.</p>
      </span>
      <span class="card__meta">
        <span class="card__title">The 2bstudio website</span>
        <span class="card__client mono">Studio / Web experience</span>
      </span>
    </div>`;

  $('#workCats').innerHTML = S.categories.map((c, i) => {
    const list = worksOf(c.id);
    return `
    <section class="cat" id="cat-${c.id}" aria-labelledby="h-${c.id}">
      <div class="wrap cat__head">
        <div class="cat__text" data-reveal>
          <p class="mono cat__no"><b>${pad2(i + 1)}</b> / ${pad2(S.categories.length)} &nbsp;&nbsp; ${esc(c.sub)}</p>
          <h3 id="h-${c.id}">${esc(c.title)}</h3>
          <p class="cat__desc">${esc(c.desc)}</p>
        </div>
        <div class="cat__side" data-reveal>
          <img class="cat__art" src="${c.art}" alt="" loading="lazy" width="1200" height="1200">
          <div class="cat__ctrl">
            <span class="mono cat__count">${plural(list.length)}</span>
            <button class="rbtn" type="button" data-dir="-1" aria-label="Scroll ${esc(c.title)} left">←</button>
            <button class="rbtn" type="button" data-dir="1" aria-label="Scroll ${esc(c.title)} right">→</button>
          </div>
        </div>
      </div>
      <div class="rail" data-rail>
        ${list.map(card).join('')}
        ${c.id === 'games' ? noteCard : ''}
      </div>
      <div class="wrap"><div class="rail__bar"><i></i></div></div>
    </section>`;
  }).join('');

  $('#factWorks').textContent = pad2(S.works.length);
  $('#factCats').textContent = pad2(S.categories.length);

  const brands = S.brands || [];
  $('#marquee').innerHTML = [0, 1].map((k) =>
    brands.map((b) => `<span${k ? ' aria-hidden="true"' : ''}>${esc(b)}</span>`).join('')).join('');

  /* ------------------------------------------------------------- loader */
  const hero = byId[S.hero.work];
  const heroImg = new Image();
  heroImg.src = posterSrc(hero);
  let assetsReady = false;
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, heroImg.decode().catch(() => {})]),
    new Promise((r) => setTimeout(r, 3500)),
  ]).then(() => { assetsReady = true; });
  const t0 = performance.now();
  const loaderNum = $('#loaderNum'), loaderBar = $('#loaderBar');
  (function tickLoader() {
    const p = Math.min((performance.now() - t0) / 1100, assetsReady ? 1 : 0.9);
    loaderNum.textContent = String(Math.floor(p * 100)).padStart(3, '0');
    loaderBar.style.width = p * 100 + '%';
    if (p >= 1) { document.body.classList.remove('is-loading'); render(true); }
    else setTimeout(tickLoader, 40);
  })();

  /* -------------------------------------------------------- intro story */
  const intro = $('#intro');
  const stage = $('.intro__stage', intro);
  const el = {
    title: $('#introTitle'), prompt: $('#prompt'), promptText: $('#promptText'), promptKey: $('#promptKey'),
    gen: $('#gen'), frame: $('#genFrame'), canvas: $('#genCanvas'), video: $('#genVideo'),
    status: $('#genStatus'), pct: $('#genPct'), bar: $('#genBar'), caption: $('#genCaption'),
    tag: $('#introTag'), horizon: $('#introHorizon'), hint: $('#scrollHint'),
    seed: $('#hudSeed'), state: $('#hudState'), steps: $$('#steps li'),
  };
  const promptStr = S.hero.prompt;
  const STATES = ['Awaiting prompt', 'Reading prompt', 'Generating', 'Render complete'];

  // "denoise" canvas: static resolves into the real frame as you scroll
  const gc = el.canvas.getContext('2d');
  const GW = el.canvas.width, GH = el.canvas.height;
  const small = document.createElement('canvas'), sc = small.getContext('2d');
  const noise = document.createElement('canvas'); noise.width = 90; noise.height = 160;
  const nc = noise.getContext('2d'), nd = nc.createImageData(90, 160);
  function drawDenoise(d) {
    gc.globalAlpha = 1;
    gc.fillStyle = '#050505';
    gc.fillRect(0, 0, GW, GH);
    if (heroImg.complete && heroImg.naturalWidth) {
      const w = Math.max(2, Math.round(2 + d * d * d * (GW - 2)));
      const h = Math.max(3, Math.round(w * GH / GW));
      small.width = w; small.height = h;
      sc.drawImage(heroImg, 0, 0, w, h);
      gc.imageSmoothingEnabled = true; gc.imageSmoothingQuality = 'high';
      gc.globalAlpha = clamp(d * 3);
      gc.drawImage(small, 0, 0, GW, GH);
    }
    const a = Math.pow(1 - d, 1.4);
    if (a > 0.01) {
      const px = nd.data;
      for (let i = 0; i < px.length; i += 4) {
        const v = Math.random() * 255;
        px[i] = v * 0.86; px[i + 1] = v; px[i + 2] = v * 0.55; px[i + 3] = 255;
      }
      nc.putImageData(nd, 0, 0);
      gc.imageSmoothingEnabled = false;
      gc.globalAlpha = a * 0.92;
      gc.drawImage(noise, 0, 0, GW, GH);
    }
    gc.globalAlpha = 1;
  }

  let videoArmed = false, lastTyped = -1, lastStep = -1, introVisible = true, lastD = -1;
  function armVideo() {
    if (videoArmed) return;
    videoArmed = true;
    const v = el.video;
    v.preload = 'auto';
    v.src = videoSrc(hero);
    v.addEventListener('loadedmetadata', () => { try { v.currentTime = S.hero.t; } catch (e) { /* ignore */ } }, { once: true });
  }
  const show = (node, o) => { node.style.opacity = o; node.style.visibility = o <= 0.001 ? 'hidden' : 'visible'; };

  function updateIntro(p) {
    const vh = innerHeight;
    // 00 · title
    const tOut = seg(p, 0.025, 0.12);
    show(el.title, 1 - tOut);
    el.title.style.transform = `translate3d(0, ${-tOut * 70}px, 0) scale(${1 - tOut * 0.04})`;
    el.title.style.filter = tOut > 0 && tOut < 1 ? `blur(${tOut * 12}px)` : 'none';
    show(el.hint, 1 - seg(p, 0.02, 0.08));

    // 01 · prompt types itself
    const pIn = seg(p, 0.085, 0.13);
    const typed = seg(p, 0.125, 0.385);
    const up = ease(seg(p, 0.4, 0.5));
    const out = seg(p, 0.865, 0.925);
    const n = Math.round(typed * promptStr.length);
    if (n !== lastTyped) { el.promptText.textContent = promptStr.slice(0, n); lastTyped = n; }
    el.promptKey.classList.toggle('is-armed', typed >= 1);
    const scale = 1 - up * 0.14;
    const target = el.frame.offsetTop - 22 - (el.prompt.offsetHeight * scale) / 2;
    const shift = up * (vh / 2 - Math.max(target, 74 + (el.prompt.offsetHeight * scale) / 2));
    show(el.prompt, pIn * (1 - out));
    el.prompt.style.transform = `translate3d(-50%, calc(-50% - ${shift}px), 0) scale(${scale})`;
    stage.style.setProperty('--hud', (1 - up * (1 - out)).toFixed(3));

    // 02 · generate
    const gIn = ease(seg(p, 0.41, 0.5));
    const d = seg(p, 0.47, 0.745);
    const done = p >= 0.755;
    show(el.gen, gIn * (1 - out));
    el.gen.style.transform = `scale(${0.93 + gIn * 0.07 - out * 0.05})`;
    el.frame.style.setProperty('--glow', (d * 0.5 + (done ? 0.5 : 0)).toFixed(3));
    if (gIn > 0 && !done && (d !== lastD || (d < 1 && !reduce))) { drawDenoise(d); lastD = d; }
    el.pct.textContent = Math.round(d * 100) + '%';
    el.bar.style.width = d * 100 + '%';
    el.status.textContent = done ? 'Complete' : d > 0 ? `Denoising / step ${pad2(Math.max(1, Math.round(d * 50)))} of 50` : 'Queued';

    // 03 · reality: the still becomes the actual film
    if (p > 0.3) armVideo();
    if (done && introVisible) {
      if (el.video.paused && el.video.readyState >= 2) el.video.play().catch(() => {});
      el.video.classList.toggle('is-on', el.video.readyState >= 2);
    } else {
      el.video.classList.remove('is-on');
      if (!el.video.paused) el.video.pause();
    }
    const cap = seg(p, 0.765, 0.82);
    el.caption.style.opacity = cap;
    el.caption.style.transform = `translate3d(0, ${(1 - cap) * 18}px, 0)`;
    el.gen.style.setProperty('--cap', cap.toFixed(3));

    // outro · tagline over the horizon
    const tag = ease(seg(p, 0.905, 0.985));
    show(el.tag, tag);
    el.tag.style.transform = `translate3d(0, ${(1 - tag) * 40}px, 0)`;
    el.horizon.style.setProperty('--hz', ease(seg(p, 0.62, 1)).toFixed(3));

    // HUD
    const step = p < 0.085 ? 0 : p < 0.41 ? 1 : p < 0.755 ? 2 : 3;
    if (step !== lastStep) {
      el.steps.forEach((li, i) => li.classList.toggle('is-on', i === step));
      el.state.textContent = STATES[step];
      lastStep = step;
    }
    el.seed.textContent = 'Seed 2B-' + String(Math.round(typed * 482913)).padStart(6, '0');
  }

  /* -------------------------------------------------------------- dust */
  const dust = $('#dust'), dc = dust.getContext('2d');
  let motes = [], dw = 0, dh = 0;
  function sizeDust() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    dw = dust.clientWidth; dh = dust.clientHeight;
    dust.width = dw * dpr; dust.height = dh * dpr;
    dc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, (dw * dh) / 14000));
    motes = Array.from({ length: count }, () => ({
      x: Math.random() * dw, y: Math.random() * dh, r: Math.random() * 1.3 + 0.3,
      s: Math.random() * 0.25 + 0.05, a: Math.random() * 0.5 + 0.1, lime: Math.random() < 0.3,
      ph: Math.random() * 6.28,
    }));
  }
  function drawDust(t, p) {
    dc.clearRect(0, 0, dw, dh);
    const boost = 1 + seg(p, 0.4, 0.75) * 5;
    for (const m of motes) {
      m.y -= m.s * boost; m.x += Math.sin(t / 1800 + m.ph) * 0.12;
      if (m.y < -4) { m.y = dh + 4; m.x = Math.random() * dw; }
      dc.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(t / 900 + m.ph));
      dc.fillStyle = m.lime ? '#c6ff3d' : '#ffffff';
      dc.beginPath(); dc.arc(m.x, m.y, m.r, 0, 6.283); dc.fill();
    }
    dc.globalAlpha = 1;
  }
  sizeDust();

  /* ----------------------------------------------------------- manifesto */
  const mText = $('#manifestoText'), mArt = $('#manifestoArt');
  const KEY = new Set(['describe', 'real.']);
  mText.innerHTML = mText.textContent.trim().split(/\s+/).map((w) =>
    `<span class="w${KEY.has(w) ? ' is-key' : ''}">${esc(w)}</span>`).join(' ');
  const mWords = $$('.w', mText);
  let lastLit = -1;
  function updateManifesto() {
    const r = mText.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    const p = clamp((vh * 0.86 - r.top) / (vh * 0.5 + r.height));
    const lit = Math.round(p * mWords.length);
    if (lit !== lastLit) { mWords.forEach((w, i) => w.classList.toggle('is-lit', i < lit)); lastLit = lit; }
    mArt.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1) + 'px');
  }
  if (reduce) mWords.forEach((w) => w.classList.add('is-lit'));

  /* ------------------------------------------------------------ main loop */
  let sp = 0, lastRaf = 0;
  const introP = () => {
    const r = intro.getBoundingClientRect();
    introVisible = r.bottom > 0;
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  };
  function render(snap, t = performance.now()) {
    const p = introP();
    sp = snap || reduce ? p : sp + (p - sp) * 0.14;
    if (Math.abs(p - sp) < 0.0004) sp = p;
    if (introVisible) { updateIntro(sp); if (!reduce) drawDust(t, sp); }
    else if (!el.video.paused) el.video.pause();
    if (!reduce) updateManifesto();
  }
  function loop(t) { lastRaf = t; render(false, t); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  // keep things correct even if rAF is throttled (background tab, embedded preview)
  addEventListener('scroll', () => { if (performance.now() - lastRaf > 250) render(true); }, { passive: true });
  addEventListener('resize', () => { sizeDust(); render(true); });

  /* ----------------------------------------------------------------- nav */
  const nav = $('#nav');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 0.6 && !document.body.classList.contains('is-locked'));
    lastY = y;
  }, { passive: true });

  /* -------------------------------------------------------------- reveal */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal]').forEach((n) => io.observe(n));
  } else {
    $$('[data-reveal]').forEach((n) => n.classList.add('in'));
  }

  /* ----------------------------------------------------- capabilities art */
  if (fine) {
    const fl = $('#capsFloat'), flImg = $('img', fl);
    let tx = 0, ty = 0, x = 0, y = 0, on = false;
    capsList.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    $$('a', capsList).forEach((a) => a.addEventListener('pointerenter', (e) => {
      flImg.src = a.dataset.art;
      if (!on) { x = tx = e.clientX; y = ty = e.clientY; }
      on = true; fl.classList.add('is-on');
    }));
    capsList.addEventListener('pointerleave', () => { on = false; fl.classList.remove('is-on'); });
    (function follow() {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      fl.style.transform = `translate3d(${x + 36}px, ${y - 190}px, 0) rotate(${(tx - x) * 0.03}deg)`;
      requestAnimationFrame(follow);
    })();
  }

  /* --------------------------------------------------------------- rails */
  $$('.cat').forEach((cat) => {
    const rail = $('[data-rail]', cat), bar = $('.rail__bar i', cat);
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const vis = rail.clientWidth / rail.scrollWidth;
      bar.style.width = vis * 100 + '%';
      bar.style.transform = `translate3d(${max > 0 ? (rail.scrollLeft / max) * (1 / vis - 1) * 100 : 0}%, 0, 0)`;
      cat.classList.toggle('no-scroll', max <= 4);
    };
    rail.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    addEventListener('load', update);
    update();

    $$('.rbtn', cat).forEach((b) => b.addEventListener('click', () =>
      rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })));

    // drag to scroll (mouse)
    let down = false, moved = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; rail.classList.add('is-drag'); }
      if (moved) rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false; rail.classList.remove('is-drag');
      setTimeout(() => { moved = false; }, 60);
    });
    rail.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); return; }
      const c = e.target.closest('.card[data-id]');
      if (c) openLb(c.dataset.id, c);
    }, true);
  });

  /* ------------------------------------------------- hover video previews */
  const cursor = $('#cursor');
  if (fine) {
    let cx = 0, cy = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function follow() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    })();

    $$('.card[data-id]').forEach((c) => {
      const w = byId[c.dataset.id];
      let v = null, timer = 0;
      c.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        cursor.classList.add('is-on');
        timer = setTimeout(() => {
          v = document.createElement('video');
          v.className = 'card__video';
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.src = previewSrc(w);
          $('.card__media', c).appendChild(v);
          v.addEventListener('playing', () => v && v.classList.add('is-on'), { once: true });
          v.play().catch(() => {});
        }, 160);
      });
      c.addEventListener('pointerleave', () => {
        cursor.classList.remove('is-on');
        clearTimeout(timer);
        if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); v = null; }
      });
    });
  }

  /* ------------------------------------------------------------ lightbox */
  const lb = $('#lb'), lbVideo = $('#lbVideo');
  const lbEl = {
    count: $('#lbCount'), cat: $('#lbCat'), title: $('#lbTitle'), client: $('#lbClient'),
    format: $('#lbFormat'), length: $('#lbLength'), res: $('#lbRes'),
    prev: $('#lbPrev'), next: $('#lbNext'), close: $('#lbClose'),
  };
  let lbList = [], lbIndex = 0, lbOpener = null;

  function showWork(i) {
    lbIndex = i;
    const w = lbList[i], c = catById[w.cat];
    lbEl.count.textContent = `${pad2(i + 1)} / ${pad2(lbList.length)}`;
    lbEl.cat.textContent = c.title;
    lbEl.title.textContent = w.title;
    lbEl.client.textContent = w.client;
    lbEl.format.textContent = w.format;
    lbEl.length.textContent = fmtDur(w.d);
    lbEl.res.textContent = `${w.w} × ${w.h}`;
    lbEl.prev.disabled = i === 0;
    lbEl.next.disabled = i === lbList.length - 1;
    lbVideo.poster = posterSrc(w);
    lbVideo.src = videoSrc(w);
    lbVideo.play().catch(() => {});
  }
  function openLb(id, opener) {
    const w = byId[id];
    if (!w) return;
    lbList = worksOf(w.cat);
    lbOpener = opener || null;
    cursor.classList.remove('is-on');
    lb.hidden = false;
    document.body.classList.add('is-locked');
    showWork(lbList.indexOf(w));
    lbEl.close.focus();
  }
  function closeLb() {
    if (lb.hidden) return;
    lbVideo.pause(); lbVideo.removeAttribute('src'); lbVideo.load();
    lb.hidden = true;
    document.body.classList.remove('is-locked');
    if (lbOpener) lbOpener.focus({ preventScroll: true });
  }
  lbEl.close.addEventListener('click', closeLb);
  lbEl.prev.addEventListener('click', () => lbIndex > 0 && showWork(lbIndex - 1));
  lbEl.next.addEventListener('click', () => lbIndex < lbList.length - 1 && showWork(lbIndex + 1));
  $('#lbCta').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__body') || e.target.id === 'lbMedia') closeLb(); });
  addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowRight' && document.activeElement !== lbVideo) lbEl.next.click();
    else if (e.key === 'ArrowLeft' && document.activeElement !== lbVideo) lbEl.prev.click();
    else if (e.key === 'Tab') {
      const f = $$('button:not([disabled]), a[href], video', lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------------------------------------------------------- misc */
  const copyBtn = $('#copyMail');
  copyBtn.addEventListener('click', async () => {
    const label = $('span', copyBtn);
    try {
      await navigator.clipboard.writeText(S.email);
      label.textContent = 'Copied';
    } catch (e) {
      label.textContent = S.email;
    }
    setTimeout(() => { label.textContent = 'Copy email'; }, 2200);
  });
})();

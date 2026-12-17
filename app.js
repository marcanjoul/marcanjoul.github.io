/* The living room: a real photo, a TV that changes channel, a record on the bench, tri-fold gatefolds. */
(() => {
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (fine && !reduce && window.Lenis) {
    lenis = window.lenis = new window.Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToY = (y, smooth = true) => (lenis ? lenis.scrollTo(y, { duration: smooth ? 1.2 : 0, immediate: !smooth }) : window.scrollTo({ top: y, behavior: smooth && !reduce ? 'smooth' : 'auto' }));

  /* ---------- the wall switch ---------- */
  const sw = $('.switch');
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-pressed') !== 'true';
    sw.setAttribute('aria-pressed', String(on));
    root.classList.toggle('is-dark', !on);
  });

  /* ---------- credits roll forever ---------- */
  const roll = $('.credits-roll');
  if (!reduce) {
    const copy = $('.credits-list', roll).cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    roll.append(copy);
  }

  /* ---------- icons for projects that don't ship one ---------- */
  const ICONS = {
    ois: `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#0e1b45"/><rect width="100" height="100" fill="url(#oisGlow)"/><defs><radialGradient id="oisGlow" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#2a3f8f"/><stop offset="1" stop-color="#0e1b45" stop-opacity="0"/></radialGradient></defs><rect x="9" y="9" width="82" height="82" rx="7" fill="none" stroke="#3fa8ff" stroke-width="2.2"/><path d="M17 24 V17 H24 M76 17 H83 V24 M83 76 V83 H76 M24 83 H17 V76" stroke="#ffd23f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M39 33 l5 -8 l6 6 l6 -6 l5 8 v4 h-22 z" fill="#ffd23f"/><text x="50" y="66" text-anchor="middle" font-family="Mona Sans, sans-serif" font-weight="800" font-size="27" letter-spacing="1" fill="#ffd23f" style="font-stretch:75%">OIS</text><rect x="30" y="72" width="40" height="3" rx="1.5" fill="#e14bd1"/></svg>`,
    groov: `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#f2e3cc"/><circle cx="50" cy="50" r="36" fill="#1d1a18"/><g fill="none" stroke="#3a3532" stroke-width=".8"><circle cx="50" cy="50" r="31"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="23"/><circle cx="50" cy="50" r="19"/></g><path d="M24 32 A32 32 0 0 1 44 18" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="12" fill="#d9613a"/><circle cx="50" cy="50" r="2.2" fill="#f2e3cc"/></svg>`,
    spotify: `<svg viewBox="0 0 100 100"><defs><linearGradient id="hitG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a4e"/><stop offset="1" stop-color="#b8231d"/></linearGradient></defs><rect width="100" height="100" fill="url(#hitG)"/><g fill="#fff"><rect x="18" y="52" width="9" height="26" rx="4.5"/><rect x="31" y="38" width="9" height="40" rx="4.5"/><rect x="44" y="28" width="9" height="50" rx="4.5"/><rect x="57" y="44" width="9" height="34" rx="4.5"/></g><rect x="70.5" y="22.5" width="8" height="55" rx="4" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2.4"/><text x="74.5" y="18" text-anchor="middle" font-family="Mona Sans, sans-serif" font-weight="800" font-size="13" fill="#fff">?</text></svg>`,
    noteweb: `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#3f4a1f"/><g stroke="#e8e39a" stroke-opacity=".55" stroke-width="1.4"><path d="M50 50 L24 28 M50 50 L78 26 M50 50 L80 70 M50 50 L22 72 M50 50 L50 18 M24 28 L50 18 L78 26 M22 72 L50 84 L80 70"/></g><g fill="#e8e39a"><circle cx="24" cy="28" r="4"/><circle cx="78" cy="26" r="4"/><circle cx="80" cy="70" r="4"/><circle cx="22" cy="72" r="4"/><circle cx="50" cy="18" r="3"/><circle cx="50" cy="84" r="3"/></g><rect x="40" y="38" width="20" height="25" rx="2.5" fill="#fbf8e4"/><path d="M44 45 h12 M44 50 h12 M44 55 h8" stroke="#3f4a1f" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  };
  const iconHTML = (p) => (p.logo ? `<img src="${esc(p.logo)}" alt="" loading="lazy" decoding="async">` : ICONS[p.id] || '');

  /* sleeves: a record-label house style in three layouts, all from p.sleeve
     phone: the real app screen in a thin phone, bleeding off the bottom
     crop:  a full-bleed crop of real UI or a chart, toned into the sleeve color (or left as a photo)
     type:  the title, huge, for projects without a strong screenshot */
  const lightness = (c = '') => parseFloat((/oklch\(\s*([\d.]+)%/.exec(c) || [])[1] || 50);
  // type and year, skipping [placeholders] not filled in yet
  const meta = (p) => [p.shortType || p.type, p.year].filter((v) => v && !/^\[/.test(v)).join(' · ');
  const sleeveHTML = (p, tag, extra = '') => {
    const s = p.sleeve || { layout: 'type' };
    const c = s.color || 'oklch(45% .05 260)';
    const ink = lightness(c) > 66 ? 'var(--ink)' : 'oklch(97% .01 85)';
    const title = esc(p.shortTitle || p.title);
    const art = s.layout === 'phone' && s.image
      ? `<span class="sl-phone"><img src="${esc(s.image)}" alt="" loading="lazy" decoding="async"></span>`
      : s.layout === 'crop' && s.image
        ? `<img class="sl-crop sl-tone-${esc(s.tone || 'duo')}" src="${esc(s.image)}" style="object-position:${esc(s.position || '50% 50%')};scale:${+s.zoom || 1}" alt="" loading="lazy" decoding="async">`
        : `<span class="sl-type" aria-hidden="true">${title}</span>`;
    return `<${tag} class="sleeve sl--${esc(s.layout)}" style="--c:${esc(c)};--sleeve-ink:${ink}" ${extra}>
      ${art}
      <span class="sleeve-text"><span class="sleeve-title">${title}</span><span class="sleeve-sub">${esc(p.shortType || p.type)}</span></span>
      <span class="sleeve-cat">${esc(p.catalog || '')}</span>
      <span class="sleeve-label">${iconHTML(p)}</span>
      ${p.sticker && !p.sticker.includes('[') ? `<span class="sleeve-sticker">${esc(p.sticker)}</span>` : ''}
    </${tag}>`;
  };

  const shelfHTML = (p, i) => `<li class="shelf-item" data-i="${i}">${sleeveHTML(p, 'button', `type="button" aria-label="${esc(p.title)}" aria-haspopup="dialog"`)}</li>`;

  /* ---------- the gatefold ---------- */
  const layer = $('.gf-layer');
  const gfScroll = $('.gf-scroll', layer);
  const gfTrack = $('.gf-track', layer);
  const gf = $('.gf', layer);
  const center = $('.gf-center', gf);
  const flapL = $('.gf-flap--left', gf);
  const flapR = $('.gf-flap--right', gf);
  const front = $('.gf-front', gf);
  const leftP = $('.gf-left', gf);
  const rightP = $('.gf-right', gf);
  const hint = $('.gf-hint-scroll', layer);
  let open = null, tourST = null;

  const linkLabel = (l) => (/github/i.test(l.label) ? 'GitHub' : /live/i.test(l.label) ? 'Live site' : l.label);
  const leftHTML = (p) => {
    const credits = [['Role', p.role], ['Team', p.team], ['Timeline', p.timeline], ['Tools', p.stack], ['Status', p.status]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    const links = [];
    if (p.caseStudy) links.push(`<a class="btn btn-primary" href="${esc(p.caseStudy)}">Read the case study&nbsp;↗</a>`);
    (p.links || []).forEach((l) => links.push(`<a class="btn btn-secondary" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(linkLabel(l))}&nbsp;↗</a>`));
    return `<div class="gf-icon">${iconHTML(p)}</div>
      <p class="gf-meta">${esc(meta(p))}</p>
      <h2 class="gf-title" id="gf-title" tabindex="-1">${esc(p.title)}</h2>
      <p class="gf-tagline">${esc(p.tagline)}</p>
      <dl class="gf-credits">${credits}</dl>
      ${links.length ? `<div class="gf-links">${links.join('')}</div>` : ''}`;
  };
  const shotsHTML = (p) => {
    const g = p.gallery || { items: [] };
    const wide = g.frame !== 'phone';
    const hasDark = g.items.some((it) => it.dark);
    const shots = g.items.map((it) => `<figure class="${wide ? 'wide' : ''}"><img src="${esc(it.src)}" ${it.dark ? `data-light="${esc(it.src)}" data-dark="${esc(it.dark)}"` : ''} alt="${esc(p.title)}: ${esc(it.label)}" loading="lazy" decoding="async"><figcaption>${esc(it.label)}</figcaption></figure>`)
      .concat((p.screens || []).map((it) => `<figure><img src="${esc(it.src)}" alt="${esc(p.title)}: ${esc(it.label)}" loading="lazy" decoding="async"><figcaption>${esc(it.label)}</figcaption></figure>`)).join('');
    return shots ? `<div class="gf-screens-head"><h3 class="gf-h">Screens</h3>${hasDark ? `<button class="slide-switch" type="button" role="switch" aria-checked="false"><span class="track-sw"><span class="nub"></span></span>Dark mode</button>` : ''}</div><div class="gf-screens">${shots}</div>` : '';
  };
  const aboutText = (p) => p.about || `${p.tagline} The full process, from interviews to edge cases, is in the case study.`;
  const featuresHTML = (p) => (p.features ? `<h3 class="gf-h">Features</h3><ol class="gf-features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : '');

  /* center panel: a zoom tour through the screens, driven by scrolling */
  const buildTour = (p) => {
    const stops = p.tour || [];
    if (!stops.length) {
      center.innerHTML = `<div class="gf-panel" style="position:absolute;inset:0;width:auto;height:auto;left:0"><h3 class="gf-h">About</h3><p class="gf-about-big">${esc(aboutText(p))}</p></div>`;
      gfTrack.style.height = '100%';
      return;
    }
    const srcs = [...new Set(stops.map((s) => s.src))];
    center.innerHTML = `<div class="tour">
      ${srcs.map((src) => `<img class="tour-img" src="${esc(src)}" alt="">`).join('')}
      <p class="tour-step">Detail <span class="tour-n">1</span> of ${stops.length}</p>
      <div class="tour-dots" aria-hidden="true">${stops.map(() => '<i></i>').join('')}</div>
      <p class="tour-cap" aria-live="polite"></p>
    </div>`;
    const imgs = Object.fromEntries(srcs.map((src, i) => [src, $$('.tour-img', center)[i]]));
    const cap = $('.tour-cap', center), dots = $$('.tour-dots i', center), num = $('.tour-n', center);
    const first = imgs[stops[0].src];
    gsap.set(Object.values(imgs), { transformOrigin: '0 0', x: 0, y: 0, scale: 1, opacity: 0 });
    gsap.set(first, { opacity: 1 });

    if (reduce) {
      cap.textContent = stops.map((s) => s.text).join(' · ');
      gsap.set(cap, { opacity: 1 });
      gfTrack.style.height = '100%';
      return;
    }

    const ready = Promise.all(Object.values(imgs).map((im) => im.decode().catch(() => {})));
    ready.then(() => {
      Object.values(imgs).forEach((im) => im.classList.toggle('is-wide', im.naturalWidth > im.naturalHeight));
      const vh = innerHeight;
      gfTrack.style.height = `${vh + stops.length * vh * 0.9 + vh * 0.5}px`;
      const target = (s) => () => {
        const im = imgs[s.src];
        const cw = center.clientWidth, ch = center.clientHeight;
        return { x: cw / 2 - im.offsetLeft - s.s * im.offsetWidth * (s.x / 100), y: ch / 2 - im.offsetTop - s.s * im.offsetHeight * (s.y / 100) };
      };
      const spans = [];
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      let cur = first;
      stops.forEach((s, i) => {
        const im = imgs[s.src];
        if (im !== cur) {
          tl.to(cur, { x: 0, y: 0, scale: 1, duration: 0.5 })
            .to(cur, { opacity: 0, duration: 0.25 })
            .fromTo(im, { opacity: 0, x: 0, y: 0, scale: 1 }, { opacity: 1, duration: 0.25 }, '<');
          cur = im;
        }
        const t = target(s);
        const start = tl.duration();
        tl.to(im, { x: () => t().x, y: () => t().y, scale: s.s, duration: 1 });
        tl.to({}, { duration: 0.6 });
        spans.push([start + 0.55, tl.duration() + 0.1, i]);
      });
      tl.to(cur, { x: 0, y: 0, scale: 1, duration: 0.8 });
      let shown = -1;
      tl.eventCallback('onUpdate', () => {
          const t = tl.time();
          const hit = spans.find(([a, b]) => t >= a && t <= b);
          const idx = hit ? hit[2] : -1;
          if (idx !== shown) {
            shown = idx;
            if (idx >= 0) { cap.textContent = stops[idx].text; num.textContent = idx + 1; }
            gsap.to(cap, { opacity: idx >= 0 ? 1 : 0, y: idx >= 0 ? 0 : 6, duration: 0.25, overwrite: 'auto' });
            dots.forEach((d, k) => d.classList.toggle('is-on', k === idx));
          }
      });
      tourST = ScrollTrigger.create({
        scroller: gfScroll, trigger: gfTrack, start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl, invalidateOnRefresh: true,
        onUpdate: () => { if (gfScroll.scrollTop > 20) gsap.to(hint, { opacity: 0, duration: 0.3, overwrite: 'auto' }); },
      });
    });
  };

  const vertical = () => innerWidth < 760 || innerWidth / innerHeight < 1;
  const rot = (v, side, openIt) => (v ? { rotationX: openIt ? (side === 'L' ? -180 : 180) : 0, rotationY: 0 } : { rotationY: openIt ? (side === 'L' ? -180 : 180) : 0, rotationX: 0 });

  const openGatefold = (p, sleeve) => {
    open = { p, sleeve };
    front.innerHTML = sleeveHTML(p, 'div', 'aria-hidden="true"');
    leftP.innerHTML = leftHTML(p);
    rightP.innerHTML = p.tour
      ? `<h3 class="gf-h">About</h3><p>${esc(aboutText(p))}</p>${featuresHTML(p)}${shotsHTML(p)}`
      : `${featuresHTML(p)}${shotsHTML(p)}`;
    const sw = $('.slide-switch', rightP);
    if (sw) sw.addEventListener('click', () => {
      const dark = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(dark));
      $$('img[data-dark]', rightP).forEach((img) => { img.src = dark ? img.dataset.dark : img.dataset.light; });
    });

    const v = vertical();
    gf.classList.toggle('is-vertical', v);
    layer.hidden = false;
    gfScroll.scrollTop = 0;
    leftP.scrollTop = rightP.scrollTop = 0;
    lenis && lenis.stop();
    root.style.overflow = 'hidden';
    buildTour(p);

    gsap.set(gf, { x: 0, y: 0, scale: 1, transformOrigin: '50% 50%' });
    gsap.set(flapL, { ...rot(v, 'L', false), z: 2 });
    gsap.set(flapR, { ...rot(v, 'R', false), z: 1 });
    gsap.set(hint, { opacity: 0 });
    const cr = flapL.getBoundingClientRect();
    const sr = sleeve.getBoundingClientRect();
    const from = { x: sr.left + sr.width / 2 - (cr.left + cr.width / 2), y: sr.top + sr.height / 2 - (cr.top + cr.height / 2), scale: sr.width / cr.width };
    sleeve.style.visibility = 'hidden';

    if (reduce) {
      gsap.set(flapL, rot(v, 'L', true));
      gsap.set(flapR, rot(v, 'R', true));
      gsap.fromTo(layer, { opacity: 0 }, { opacity: 1, duration: 0.15 });
    } else {
      gsap.timeline()
        .fromTo('.gf-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'quart.out' }, 0)
        .fromTo(gf, from, { x: 0, y: 0, scale: 1, duration: 0.65, ease: 'expo.out' }, 0)
        .to(flapL, { ...rot(v, 'L', true), duration: 0.85, ease: 'quart.inOut' }, 0.45)
        .to(flapR, { ...rot(v, 'R', true), duration: 0.85, ease: 'quart.inOut' }, 0.85)
        .to(hint, { opacity: p.tour ? 1 : 0, duration: 0.4 }, 1.6);
    }
    setTimeout(() => $('#gf-title').focus({ preventScroll: true }), reduce ? 0 : 1000);
  };

  const closeGatefold = () => {
    if (!open) return;
    const { sleeve } = open;
    const v = gf.classList.contains('is-vertical');
    const done = () => {
      tourST && tourST.kill(); tourST = null;
      layer.hidden = true;
      sleeve.style.visibility = '';
      root.style.overflow = '';
      lenis && lenis.start();
      sleeve.focus({ preventScroll: true });
      open = null;
    };
    if (reduce) return done();
    tourST && tourST.disable(false);
    const sr = sleeve.getBoundingClientRect();
    gsap.timeline({ onComplete: done })
      .to(hint, { opacity: 0, duration: 0.2 }, 0)
      .to(flapR, { ...rot(v, 'R', false), duration: 0.6, ease: 'quart.inOut' }, 0)
      .to(flapL, { ...rot(v, 'L', false), duration: 0.6, ease: 'quart.inOut' }, 0.35)
      .add(() => {
        const cr = flapL.getBoundingClientRect();
        gsap.to(gf, { x: `+=${sr.left + sr.width / 2 - (cr.left + cr.width / 2)}`, y: `+=${sr.top + sr.height / 2 - (cr.top + cr.height / 2)}`, scale: sr.width / cr.width, duration: 0.5, ease: 'expo.inOut' });
      }, 0.95)
      .to('.gf-backdrop', { opacity: 0, duration: 0.4 }, 1.05)
      .to({}, { duration: 0.01 }, 1.45);
  };

  $('.gf-close').addEventListener('click', closeGatefold);
  $('.gf-backdrop').addEventListener('click', closeGatefold);
  gfScroll.addEventListener('click', (e) => { if (e.target === gfScroll || e.target.classList.contains('gf-stage')) closeGatefold(); });
  layer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeGatefold();
    if (e.key !== 'Tab') return;
    const f = $$('a, button', layer).filter((el) => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- the room: one pinned photo, the TV changes channel as you scroll ----------
     Stops: the intro, one per project, then contact. Phones get one extra stop after the
     intro, where the camera has moved into the TV and the screen fills the phone.
     Scrolling snaps between stops; clicks and nav links scroll to a stop. */
  const room = $('.room');
  const stage = $('.stage');
  const photo = $('.photo');
  const tv = $('.tv');
  const shelf = $('.shelf');
  const lean = $('.lean');
  const phoneMQ = matchMedia('(max-aspect-ratio: 1/1)');
  let projects = [], stops = [], st = null, stop = -1, cam = null;

  const makeStops = () => {
    stops = [{ scene: 'intro' }];
    if (phoneMQ.matches) stops.push({ scene: 'intro' });
    projects.forEach((p, i) => stops.push({ scene: 'projects', i }));
    stops.push({ scene: 'contact' });
  };
  const last = () => stops.length - 1;

  const show = (k) => {
    k = Math.max(0, Math.min(last(), k));
    if (k === stop) return;
    stop = k;
    const { scene, i } = stops[k];
    room.dataset.scene = scene;
    $('.screen--intro').inert = scene !== 'intro';
    $('.screen--projects').inert = scene !== 'projects';
    $('#contact').inert = scene !== 'contact';
    if (scene !== 'projects') return;
    const p = projects[i];
    shelf.style.setProperty('--i', i);
    $$('.shelf-item', shelf).forEach((el, j) => el.classList.toggle('is-on', j === i));
    $('.now-title').textContent = p.title;
    $('.now-meta').textContent = meta(p);
    $('.os-n').textContent = i + 1;
    room.style.setProperty('--tint', p.label?.color || 'oklch(78% .08 250)');
    lean.innerHTML = sleeveHTML(p, 'button', `type="button" data-i="${i}" aria-label="Open ${esc(p.title)}" aria-haspopup="dialog"`) + '<span class="lean-light" aria-hidden="true"></span>';
  };

  /* the camera, phones only: z = 0 is the whole room, z = 1 is inside the TV.
     The photo scales and pans toward the TV; the TV itself is laid out in page pixels as the
     part of its zoomed rectangle that is on screen, so its content reflows instead of scaling. */
  const ease = (x) => x * x * (3 - 2 * x);
  const measureCam = () => {
    if (!phoneMQ.matches) { cam = null; return; }
    photo.style.transform = '';
    const pr = photo.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const r0 = { x: pr.left - sr.left + pr.width * .2301, y: pr.top - sr.top + pr.height * .0888, w: pr.width * .514, h: pr.height * .4422 };
    const c0 = { x: r0.x + r0.w / 2, y: r0.y + r0.h / 2 };
    const vw = sr.width, vh = sr.height;
    cam = { r0, c0, vw, vh, smax: Math.max(vw / r0.w, vh / r0.h) * 1.04, ox: c0.x - (pr.left - sr.left), oy: c0.y - (pr.top - sr.top) };
    photo.style.transformOrigin = `${cam.ox}px ${cam.oy}px`;
  };
  const camera = (z) => {
    if (!cam) return;
    const e = ease(Math.max(0, Math.min(1, z)));
    const S = 1 + (cam.smax - 1) * e;
    const cx = cam.c0.x + (cam.vw / 2 - cam.c0.x) * e, cy = cam.c0.y + (cam.vh / 2 - cam.c0.y) * e;
    photo.style.transform = `translate(${cx - cam.c0.x}px, ${cy - cam.c0.y}px) scale(${S})`;
    const w = cam.r0.w * S, h = cam.r0.h * S;
    const x1 = Math.max(0, cx - w / 2), y1 = Math.max(0, cy - h / 2);
    const x2 = Math.min(cam.vw, cx + w / 2), y2 = Math.min(cam.vh, cy + h / 2);
    Object.assign(tv.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
    tv.style.setProperty('--z', e.toFixed(3));
    tv.classList.toggle('is-full', e > 0.98);
    root.classList.toggle('is-inside', e > 0.6);
  };
  // phones keep the TV in the stage (outside the zooming photo); bigger screens keep it on the photo
  const placeTV = () => {
    if (phoneMQ.matches) { if (tv.parentNode !== stage) stage.insertBefore(tv, $('.scroll-cue')); }
    else {
      if (tv.parentNode !== photo) photo.insertBefore(tv, lean);
      tv.removeAttribute('style'); photo.style.transform = ''; tv.classList.remove('is-full'); root.classList.remove('is-inside');
    }
  };
  const zoomAt = (pos) => (pos <= 1 ? pos : pos >= last() - 1 ? last() - pos : 1);

  const stopY = (k) => (st ? st.start + (st.end - st.start) * (k / last()) : 0);
  const goTo = (k, smooth = true) => { if (!st) return show(k); scrollToY(stopY(k), smooth); };

  const build = () => {
    const keep = stops[stop] ? { ...stops[stop] } : null;
    st && st.kill(true);
    makeStops(); placeTV(); measureCam();
    stop = -1;
    st = ScrollTrigger.create({
      trigger: room, pin: stage, start: 'top top', end: () => '+=' + last() * innerHeight * 0.6,
      snap: { snapTo: 1 / last(), duration: { min: 0.2, max: 0.5 }, delay: 0.05, ease: 'power2.out' },
      onUpdate: (self) => {
        const pos = self.progress * last();
        show(Math.round(pos));
        camera(reduce ? (zoomAt(Math.round(pos)) > 0.5 ? 1 : 0) : zoomAt(pos));
      },
      onRefresh: (self) => { measureCam(); camera(zoomAt(self.progress * last())); },
    });
    show(keep ? Math.max(0, stops.findIndex((s) => s.scene === keep.scene && s.i === keep.i)) : 0);
    camera(zoomAt(st.progress * last()));
  };

  $$('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
    if (!st) return;
    e.preventDefault();
    goTo(a.dataset.jump === 'contact' ? last() : stops.findIndex((s) => s.scene === 'projects'));
  }));
  $('.nav-mark').addEventListener('click', (e) => { e.preventDefault(); goTo(0); });
  $('.skip').addEventListener('click', (e) => {
    if (!st) return;
    e.preventDefault();
    goTo(stops.findIndex((s) => s.scene === 'projects'), false);
    setTimeout(() => $('.shelf-item .sleeve').focus({ preventScroll: true }), 60);
  });

  const stopOf = (i) => stops.findIndex((s) => s.scene === 'projects' && s.i === i);
  const openFrom = (el) => { const i = +el.closest('[data-i]').dataset.i; openGatefold(projects[i], el.closest('.sleeve') || $('.sleeve', el)); };
  shelf.addEventListener('click', (e) => {
    const item = e.target.closest('.shelf-item');
    if (!item) return;
    const i = +item.dataset.i;
    if (stop === stopOf(i)) openFrom(item); else goTo(stopOf(i));
  });
  shelf.addEventListener('focusin', (e) => {
    const item = e.target.closest('.shelf-item');
    if (item && !open && stop !== stopOf(+item.dataset.i)) goTo(stopOf(+item.dataset.i), false);
  });
  lean.addEventListener('click', (e) => { const b = e.target.closest('.sleeve'); if (b) openFrom(b); });

  fetch('projects.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      projects = data.projects;
      shelf.innerHTML = projects.map(shelfHTML).join('');
      $('.os-total').textContent = projects.length;
      makeStops(); show(stops.findIndex((s) => s.scene === 'projects')); // fill the shelf and the leaning sleeve
      stop = -1; // then start on the intro
      build();
      let w = innerWidth, phone = phoneMQ.matches;
      addEventListener('resize', () => {
        if (innerWidth === w && phoneMQ.matches === phone) return;
        w = innerWidth;
        if (phoneMQ.matches !== phone) { phone = phoneMQ.matches; build(); }
        ScrollTrigger.refresh();
      });
    })
    .catch(() => {
      $('.screen--projects').innerHTML = `<p class="os-hint" style="top:45%">The projects didn’t load. Everything is also on <a href="https://github.com/marcanjoul">GitHub</a>.</p>`;
    });

  /* ---------- copy email (pointer devices); phones keep mailto ---------- */
  const status = $('#copy-status');
  $$('[data-copy]').forEach((a) => {
    if (!fine || !navigator.clipboard) return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(a.dataset.copy).then(() => {
        const label = a.textContent;
        a.textContent = 'Copied';
        status.textContent = 'Email address copied';
        setTimeout(() => { a.textContent = label; status.textContent = ''; }, 1800);
      }, () => { location.href = a.href; });
    });
  });
})();

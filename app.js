(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const MEDIA = window.MEDIA || [];
  const PALETTE = ['#F6B7C9', '#EE8FAD', '#FDE7EE', '#FFF1DE', '#FFFFFF', '#F9CFDA', '#E9B9A0'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => innerWidth <= 760;

  /* ---------------- FX canvas: confetti + drifting petals ---------------- */
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H, DPR;
  const resize = () => { DPR = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR; };
  resize(); addEventListener('resize', resize);
  const parts = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, n = 160, spread = 1) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(4, 15) * spread;
      parts.push({ x: x * DPR, y: y * DPR, vx: Math.cos(a) * sp * DPR, vy: (Math.sin(a) * sp - rnd(4, 9)) * DPR,
        w: rnd(6, 12) * DPR, h: rnd(3, 7) * DPR, r: rnd(0, 6), vr: rnd(-.3, .3), c: PALETTE[i % PALETTE.length],
        life: 1, decay: rnd(.004, .009), shape: Math.random() < .25 ? 'heart' : Math.random() < .5 ? 'dot' : 'rect' });
    }
  }
  function rain(n = 140) {
    for (let i = 0; i < n; i++) setTimeout(() => parts.push({ x: rnd(0, W), y: -20 * DPR, vx: rnd(-1, 1) * DPR, vy: rnd(2, 5) * DPR,
      w: rnd(6, 11) * DPR, h: rnd(3, 6) * DPR, r: rnd(0, 6), vr: rnd(-.2, .2), c: PALETTE[i % PALETTE.length], life: 1, decay: .0025,
      shape: Math.random() < .3 ? 'heart' : 'rect' }), i * 18);
  }
  const petals = [];
  const PET = isPhone() ? 10 : 18;
  for (let i = 0; i < PET; i++) petals.push({ x: rnd(0, 1), y: rnd(0, 1), s: rnd(6, 13), sp: rnd(.00025, .0007), sw: rnd(0, 6.28), r: rnd(0, 6.28), c: ['#F6B7C9', '#FBD3DE', '#FFE9D6'][i % 3], heart: i % 4 === 0 });
  function heart(x, y, s) {
    ctx.beginPath(); ctx.moveTo(x, y + s * .3);
    ctx.bezierCurveTo(x, y - s * .2, x - s, y - s * .2, x - s, y + s * .3);
    ctx.bezierCurveTo(x - s, y + s * .8, x, y + s, x, y + s * 1.3);
    ctx.bezierCurveTo(x, y + s, x + s, y + s * .8, x + s, y + s * .3);
    ctx.bezierCurveTo(x + s, y - s * .2, x, y - s * .2, x, y + s * .3); ctx.fill();
  }
  let showPetals = false;
  function tick(t) {
    ctx.clearRect(0, 0, W, H);
    if (showPetals && !reduce) for (const p of petals) {
      p.y += p.sp; p.sw += .012; p.r += .01;
      if (p.y > 1.05) { p.y = -.05; p.x = rnd(0, 1); }
      const x = (p.x + Math.sin(p.sw) * .02) * W, y = p.y * H, s = p.s * DPR;
      ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = p.c; ctx.translate(x, y); ctx.rotate(p.r);
      if (p.heart) heart(0, -s * .5, s * .55); else { ctx.beginPath(); ctx.ellipse(0, 0, s, s * .55, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += .22 * DPR; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.decay;
      if (p.life <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 1.5); ctx.fillStyle = p.c; ctx.translate(p.x, p.y); ctx.rotate(p.r);
      if (p.c === '#FFFFFF') { ctx.shadowColor = 'rgba(217,100,138,.35)'; ctx.shadowBlur = 4; }
      if (p.shape === 'heart') heart(0, -p.w * .4, p.w * .5);
      else if (p.shape === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.h * .7, 0, 7); ctx.fill(); }
      else { ctx.scale(1, Math.cos(p.r * 2)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------------- hero: split letters + balloons ---------------- */
  let ci = 0;
  document.querySelectorAll('[data-split]').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => `<span class="ch" style="--i:${ci++}">${c}</span>`).join('');
  });
  const bw = $('.balloons');
  const BN = isPhone() ? 7 : 13;
  for (let i = 0; i < BN; i++) {
    const b = document.createElement('span'); b.className = 'balloon';
    b.style.cssText = `left:${rnd(2, 94)}%;--s:${rnd(46, 92)}px;--c:${['#F6B7C9', '#FDE2EA', '#FFF3E4', '#F3A5BC', '#FFFFFF'][i % 5]};--d:${rnd(14, 24)}s;--delay:${-rnd(0, 20)}s;--x:${rnd(-60, 60)}px`;
    bw.appendChild(b);
  }

  /* ---------------- intro gift ---------------- */
  const gift = $('#gift');
  let opened = false;
  function open() {
    if (opened) return; opened = true;
    gift.classList.add('open');
    const r = gift.getBoundingClientRect();
    setTimeout(() => { burst(r.left + r.width / 2, r.top + r.height * .35, 220, 1.1); }, 250);
    setTimeout(() => {
      $('#intro').classList.add('gone');
      document.body.classList.remove('locked');
      document.body.classList.add('revealed');
      showPetals = true;
      setTimeout(() => rain(90), 700);
      prime();
    }, 950);
  }
  gift.addEventListener('click', open);
  addEventListener('keydown', e => { if (!opened && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });

  /* ---------------- marquee ---------------- */
  const mq = $('#mq');
  const phrase = '<span>happy birthday</span><b>✦</b><span>make a wish</span><b>♡</b><span>happy birthday</span><b>✦</b><span>birthday girl</span><b>♡</b>';
  mq.innerHTML = phrase.repeat(6);
  let mqX = 0;
  (function mqLoop() {
    mqX -= .5;
    const half = mq.scrollWidth / 2;
    const off = ((mqX - scrollY * .6) % half + half) % half;
    mq.style.transform = `translate3d(${-off}px,0,0)`;
    requestAnimationFrame(mqLoop);
  })();

  /* ---------------- memory board ---------------- */
  const board = $('#board');
  const DECOS = [
    () => `<div class="word">happy<br>birthday<small>✦ ✦ ✦</small></div>`,
    () => `<svg viewBox="0 0 120 150"><g><path d="M60 8c26 0 40 20 40 42 0 28-22 46-40 50-18-4-40-22-40-50C20 28 34 8 60 8z" fill="#F6B7C9"/><path d="M44 26c-6 6-9 14-9 22" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/><path d="M56 100h8l-4 8z" fill="#EE8FAD"/><path d="M60 108c-6 12 6 18 0 30" stroke="#C99" stroke-width="1.5" fill="none"/></g></svg>`,
    () => `<div class="badge"><span>birthday<br>girl ♡</span></div>`,
    () => `<div class="word">make a<br>wish<small>— and make it big —</small></div>`,
    () => `<svg viewBox="0 0 120 120"><g fill="#EE8FAD"><path d="M60 6l10 34 34 10-34 10-10 34-10-34-34-10 34-10z"/></g><g fill="#F9CFDA"><path d="M100 78l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M18 76l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></g></svg>`,
    () => `<div class="word">cheers<br>to you<small>✦</small></div>`,
    () => `<svg viewBox="0 0 140 130"><path d="M20 70h100v48a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#FBE3EA"/><path d="M20 70h100v12c-10 8-16-4-25 2s-16-6-25 1-16-6-25 1-15-6-25 0z" fill="#fff"/><path d="M34 44h72v28H34z" fill="#F6B7C9"/><path d="M34 44h72v8c-8 7-12-3-18 1s-12-4-18 1-12-4-18 1-12-4-18-1z" fill="#fff"/><rect x="67" y="22" width="6" height="22" rx="2" fill="#FFF6EC" stroke="#F3B2C4"/><path d="M70 6c5 7 4 11 0 13-4-2-5-6 0-13z" fill="#FFC86B"/></svg>`,
    () => `<div class="badge"><span>hip hip<br>hooray!</span></div>`,
    () => `<div class="word">best day<br>ever<small>♡ ♡ ♡</small></div>`,
    () => `<svg viewBox="0 0 120 110"><path d="M60 100C20 72 6 52 6 32 6 16 18 6 32 6c12 0 22 8 28 18 6-10 16-18 28-18 14 0 26 10 26 26 0 20-14 40-54 68z" fill="#F6B7C9"/><path d="M30 26c-6 3-9 9-9 15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></svg>`,
  ];
  const INTERLUDES = [['happy birthday', 'to the birthday girl, aafi'], ['make a wish', 'and keep scrolling'], ['the best is yet to come', '✦'], ['happy birthday', '♡']];
  let deco = 0, inter = 0;
  const rows = [];
  const videos = [];

  MEDIA.forEach((m, i) => {
    const side = i % 2 === 0 ? 'left' : 'right';
    const row = document.createElement('div');
    row.className = `row ${side}`;
    const tilt = (side === 'left' ? -1 : 1) * rnd(1.2, 3.6);
    const ratio = `${m.w} / ${m.h}`;
    const inner = m.t === 'v'
      ? `<video muted loop playsinline webkit-playsinline preload="none" poster="${m.poster}" data-src="${m.src}" style="aspect-ratio:${ratio}"></video><span class="live">live</span>`
      : `<img src="${m.src}" alt="" loading="lazy" decoding="async" width="${m.w}" height="${m.h}" style="aspect-ratio:${ratio}">`;
    const pin = Math.random() < .5 ? `<i class="pin" style="top:-6px;${side === 'left' ? 'right' : 'left'}:14px"></i>` : '';
    row.innerHTML = `<i class="dot"></i>
      <figure class="card ${m.t === 'v' ? 'vid' : ''}" style="--tilt:${tilt}deg" data-i="${i}">
        <span class="tape" style="--tr:${rnd(-6, 6)}deg"></span>${pin}<div class="frame">${inner}</div>
      </figure>
      <div class="deco" style="--dr:${rnd(-8, 8)}deg">${DECOS[deco++ % DECOS.length]()}</div>`;
    board.appendChild(row); rows.push(row);
    if (m.t === 'v') videos.push(row.querySelector('video'));

    // on phones the side decorations become their own little moments every few cards
    if (i % 3 === 2 && i < MEDIA.length - 1) {
      const dm = document.createElement('div');
      dm.className = 'row deco-mobile';
      dm.innerHTML = `<div class="deco" style="--dr:${rnd(-6, 6)}deg">${DECOS[(deco + 3) % DECOS.length]()}</div>`;
      dm.style.display = 'none';
      dm.dataset.mobileOnly = '1';
      board.appendChild(dm); rows.push(dm);
    }
    if ((i + 1) % 10 === 0 && i < MEDIA.length - 2) {
      const [a, b] = INTERLUDES[inter++ % INTERLUDES.length];
      const il = document.createElement('div');
      il.className = 'interlude';
      il.innerHTML = `<p>${a}</p><span>${b}</span>`;
      board.appendChild(il); rows.push(il);
    }
  });
  const syncMobile = () => document.querySelectorAll('[data-mobile-only]').forEach(el => el.style.display = isPhone() ? 'block' : 'none');
  syncMobile(); addEventListener('resize', syncMobile);

  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }), { threshold: .18, rootMargin: '0px 0px -8% 0px' });

  const play = v => {
    if (!v.src) { v.src = v.dataset.src; }
    v.muted = true;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  const vidIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) play(v); else if (!v.paused) v.pause();
  }), { rootMargin: '250px 0px 250px 0px' });

  function prime() {
    rows.forEach(r => revealIO.observe(r));
    videos.forEach(v => vidIO.observe(v));
  }
  if (reduce) { /* still reveal, just without the big motion (handled in css) */ }

  // soft parallax drift on the cards while scrolling
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking || reduce || isPhone()) return; ticking = true;
    requestAnimationFrame(() => {
      const vh = innerHeight;
      rows.forEach(r => {
        if (!r.classList.contains('in')) return;
        const d = r.querySelector('.deco'); if (!d) return;
        const rc = r.getBoundingClientRect();
        const k = (rc.top + rc.height / 2 - vh / 2) / vh;
        d.style.translate = `0 ${k * -60}px`;
      });
      ticking = false;
    });
  }, { passive: true });

  /* ---------------- lightbox ---------------- */
  const lb = $('#lightbox'), lbi = $('.lb-inner');
  board.addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card) return;
    const m = MEDIA[+card.dataset.i];
    lbi.innerHTML = m.t === 'v'
      ? `<video src="${m.src}" autoplay muted loop playsinline></video>`
      : `<img src="${m.src}" alt="">`;
    lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false');
  });
  const closeLb = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); setTimeout(() => lbi.innerHTML = '', 500); };
  lb.addEventListener('click', closeLb);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  /* ---------------- finale: blow out the candles ---------------- */
  const cake = $('#cake'), after = $('#afterWish'), hint = $('#wishHint');
  function blow() {
    if (cake.classList.contains('out')) return;
    cake.classList.add('out'); hint.style.opacity = 0;
    cake.querySelectorAll('.flame').forEach(f => {
      const r = f.getBoundingClientRect();
      for (let k = 0; k < 3; k++) {
        const s = document.createElement('span'); s.className = 'smoke';
        s.style.cssText = `left:${r.left + r.width / 2 + scrollX}px;top:${r.top + scrollY}px;--sx:${rnd(-30, 30)}px;animation-delay:${k * .15}s;position:absolute`;
        document.body.appendChild(s); setTimeout(() => s.remove(), 2400);
      }
    });
    setTimeout(() => {
      const r = cake.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * .3, 260, 1.25);
      burst(innerWidth * .15, innerHeight * .6, 120, .9);
      burst(innerWidth * .85, innerHeight * .6, 120, .9);
      rain(160);
      after.classList.add('show');
      setTimeout(() => after.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
    }, 650);
  }
  cake.addEventListener('click', blow);
  $('#again').addEventListener('click', () => {
    cake.classList.remove('out'); hint.style.opacity = 1;
    burst(innerWidth / 2, innerHeight / 2, 200, 1.2); rain(120);
  });
})();

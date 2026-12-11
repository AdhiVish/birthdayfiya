(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const MEDIA = window.MEDIA || [];
  const PALETTE = ['#F6B7C9', '#EE8FAD', '#FDE7EE', '#FFF1DE', '#FFFFFF', '#F9CFDA', '#E9B9A0'];
  const SH_BOW_RAW = '<path d="M80 52C60 20 18 8 12 30c-6 22 30 40 68 30z" fill="#F6B7C9"/><path d="M80 52c20-32 62-44 68-22 6 22-30 40-68 30z" fill="#F6B7C9"/><path d="M74 58 54 112l16-6 8 12 6-56z" fill="#EE8FAD"/><path d="M86 58l20 54-16-6-8 12-6-56z" fill="#F29BB5"/><ellipse cx="80" cy="56" rx="12" ry="11" fill="#E8789A"/>';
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
    try { window.BdayMusic && BdayMusic.start(); document.body.classList.add('music-on'); } catch (e) {}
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
  const mb = $('#musicBtn');
  mb.addEventListener('click', () => { const on = BdayMusic.toggle(); mb.classList.toggle('off', !on); mb.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); });

  /* pearl garland swags across the top of the hero */
  (function pearls() {
    const svg = $('#pearls'); if (!svg) return;
    const draw = () => {
      const w = innerWidth, swags = w < 760 ? 3 : 5, seg = w / swags, out = [];
      svg.setAttribute('viewBox', `0 0 ${w} 120`);
      for (let s = 0; s < swags; s++) {
        const x0 = s * seg, x1 = x0 + seg, depth = w < 760 ? 46 : 70;
        const n = Math.round(seg / 15);
        for (let k = 0; k <= n; k++) {
          const t = k / n, x = x0 + (x1 - x0) * t, y = 8 + 4 * depth * t * (1 - t);
          const r = k % 6 === 3 ? 6.5 : 4.6;
          out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#pearl)"/>`);
        }
        out.push(`<g transform="translate(${x0} 6) scale(.32) translate(-80 -40)">${SH_BOW_RAW}</g>`);
      }
      out.push(`<g transform="translate(${w} 6) scale(.32) translate(-80 -40)">${SH_BOW_RAW}</g>`);
      svg.innerHTML = `<defs><radialGradient id="pearl" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#FCEFF3"/><stop offset="1" stop-color="#E9C9D3"/></radialGradient></defs>` + out.join('');
    };
    draw(); addEventListener('resize', draw);
  })();

  /* twinkling sparkles around her name */
  (function twinkles() {
    const box = $('#twinkles'); if (!box) return;
    const pos = [[12, 22], [86, 18], [8, 58], [92, 52], [20, 80], [78, 84], [50, 10], [30, 40], [70, 36]];
    box.innerHTML = pos.map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--tw:${(i * .37) % 2.4}s;--ts:${12 + (i * 7) % 14}px"><svg viewBox="0 0 20 20"><path d="M10 0l2.4 7.6L20 10l-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z" fill="${i % 3 ? '#F29BB5' : '#E8C27A'}"/></svg></i>`).join('');
  })();

  /* little hearts + sparkles wherever she taps */
  addEventListener('pointerdown', e => {
    if (!opened || e.target.closest('#cake, #lightbox, .card')) return;
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(2, 6);
      parts.push({ x: e.clientX * DPR, y: e.clientY * DPR, vx: Math.cos(a) * sp * DPR, vy: (Math.sin(a) * sp - 3) * DPR,
        w: rnd(9, 15) * DPR, h: rnd(4, 7) * DPR, r: rnd(-.4, .4), vr: rnd(-.1, .1), c: ['#F6B7C9', '#EE8FAD', '#FDE7EE', '#E8789A'][i % 4],
        life: 1, decay: .018, shape: i % 3 === 0 ? 'dot' : 'heart' });
    }
  }, { passive: true });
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
  /* shapes: no words, so nothing repeats as text */
  const SH = {
    heart: `<svg viewBox="0 0 120 110"><path d="M60 100C20 72 6 52 6 32 6 16 18 6 32 6c12 0 22 8 28 18 6-10 16-18 28-18 14 0 26 10 26 26 0 20-14 40-54 68z" fill="#F6B7C9"/><path d="M30 26c-6 3-9 9-9 15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></svg>`,
    bow: `<svg viewBox="0 0 160 120"><path d="M80 52C60 20 18 8 12 30c-6 22 30 40 68 30z" fill="#F6B7C9"/><path d="M80 52c20-32 62-44 68-22 6 22-30 40-68 30z" fill="#F6B7C9"/><path d="M80 54C64 34 36 26 30 36" stroke="#EE8FAD" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M80 54c16-20 44-28 50-18" stroke="#EE8FAD" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M74 58 54 112l16-6 8 12 6-56z" fill="#EE8FAD"/><path d="M86 58l20 54-16-6-8 12-6-56z" fill="#F29BB5"/><ellipse cx="80" cy="56" rx="12" ry="11" fill="#E8789A"/></svg>`,
    sparkles: `<svg viewBox="0 0 120 120"><g fill="#EE8FAD"><path d="M60 6l10 34 34 10-34 10-10 34-10-34-34-10 34-10z"/></g><g fill="#F9CFDA"><path d="M100 78l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M18 76l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></g></svg>`,
    balloons: `<svg viewBox="0 0 160 170"><path d="M50 84c-4 30 20 40 30 80M110 80c4 34-24 44-30 84M80 70v94" stroke="#D7AAB7" stroke-width="1.4" fill="none"/><ellipse cx="50" cy="52" rx="30" ry="36" fill="#F6B7C9"/><ellipse cx="110" cy="48" rx="30" ry="36" fill="#FFF1DE" stroke="#F3D3C0"/><ellipse cx="80" cy="40" rx="30" ry="36" fill="#EE8FAD"/><path d="M68 20c-6 4-9 10-9 17" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/><path d="M38 34c-5 4-8 9-8 15" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></svg>`,
    cake: `<svg viewBox="0 0 140 130"><path d="M20 70h100v48a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z" fill="#FBE3EA"/><path d="M20 70h100v12c-10 8-16-4-25 2s-16-6-25 1-16-6-25 1-15-6-25 0z" fill="#fff"/><path d="M34 44h72v28H34z" fill="#F6B7C9"/><path d="M34 44h72v8c-8 7-12-3-18 1s-12-4-18 1-12-4-18 1-12-4-18-1z" fill="#fff"/><rect x="67" y="22" width="6" height="22" rx="2" fill="#FFF6EC" stroke="#F3B2C4"/><path d="M70 6c5 7 4 11 0 13-4-2-5-6 0-13z" fill="#FFC86B"/></svg>`,
    flower: `<svg viewBox="0 0 120 120"><g transform="translate(60 60)" fill="#F9CFDA" stroke="#F1A9BE" stroke-width="1.5"><ellipse rx="16" ry="30" cy="-28"/><ellipse rx="16" ry="30" cy="-28" transform="rotate(72)"/><ellipse rx="16" ry="30" cy="-28" transform="rotate(144)"/><ellipse rx="16" ry="30" cy="-28" transform="rotate(216)"/><ellipse rx="16" ry="30" cy="-28" transform="rotate(288)"/></g><circle cx="60" cy="60" r="14" fill="#FFE1A8"/><circle cx="60" cy="60" r="14" fill="none" stroke="#F3C27A" stroke-dasharray="2 4" stroke-width="3"/></svg>`,
    gift: `<svg viewBox="0 0 140 140"><rect x="22" y="58" width="96" height="70" rx="6" fill="#FBE3EA"/><rect x="16" y="44" width="108" height="22" rx="5" fill="#F6B7C9"/><rect x="62" y="44" width="16" height="84" fill="#FFFDF8"/><path d="M70 44c-16-26-40-20-30-4 4 6 18 6 30 4zM70 44c16-26 40-20 30-4-4 6-18 6-30 4z" fill="#EE8FAD"/><circle cx="70" cy="43" r="6" fill="#E8789A"/></svg>`,
    cupcake: `<svg viewBox="0 0 120 140"><path d="M28 74h64l-10 56H38z" fill="#F6B7C9"/><path d="M40 74l4 56M60 74v56M80 74l-4 56" stroke="#EE8FAD" stroke-width="2"/><path d="M22 76c-6-22 14-28 18-26 0-18 22-26 32-14 12-10 34 0 26 18 12 4 10 22 0 22z" fill="#FFFDF8" stroke="#F3D3C0" stroke-width="2"/><circle cx="60" cy="26" r="9" fill="#E8789A"/><path d="M60 17c2-8 8-10 12-10" stroke="#9BBF8A" stroke-width="2.5" fill="none"/><g fill="#F29BB5"><rect x="38" y="58" width="7" height="3" rx="1.5" transform="rotate(30 41 59)"/><rect x="66" y="50" width="7" height="3" rx="1.5" transform="rotate(-20 69 51)"/><rect x="80" y="64" width="7" height="3" rx="1.5" transform="rotate(50 83 65)"/></g></svg>`,
    crown: `<svg viewBox="0 0 140 110"><path d="M16 36l28 26 26-44 26 44 28-26-10 60H26z" fill="#FFE1A8" stroke="#F3C27A" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="90" width="92" height="12" rx="4" fill="#F6B7C9"/><g fill="#EE8FAD"><circle cx="16" cy="34" r="6"/><circle cx="70" cy="16" r="7"/><circle cx="124" cy="34" r="6"/></g><circle cx="70" cy="70" r="7" fill="#fff"/></svg>`,
    butterfly: `<svg viewBox="0 0 140 120"><g class="wing-l"><path d="M68 56C44 10 6 14 12 42c4 18 30 22 56 14z" fill="#F6B7C9"/><path d="M68 62c-30 0-46 22-34 38 10 12 30-6 34-38z" fill="#F9CFDA"/></g><g><path d="M72 56c24-46 62-42 56-14-4 18-30 22-56 14z" fill="#F6B7C9"/><path d="M72 62c30 0 46 22 34 38-10 12-30-6-34-38z" fill="#F9CFDA"/></g><ellipse cx="70" cy="62" rx="4" ry="22" fill="#B5687F"/><path d="M68 42c-6-12-14-16-18-16M72 42c6-12 14-16 18-16" stroke="#B5687F" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="34" cy="38" r="6" fill="#fff" opacity=".7"/><circle cx="106" cy="38" r="6" fill="#fff" opacity=".7"/></svg>`,
    hearts: `<svg viewBox="0 0 160 140"><g transform="translate(10 30) scale(.8)"><path d="M60 100C20 72 6 52 6 32 6 16 18 6 32 6c12 0 22 8 28 18 6-10 16-18 28-18 14 0 26 10 26 26 0 20-14 40-54 68z" fill="#F6B7C9"/></g><g transform="translate(92 6) scale(.45) rotate(14)"><path d="M60 100C20 72 6 52 6 32 6 16 18 6 32 6c12 0 22 8 28 18 6-10 16-18 28-18 14 0 26 10 26 26 0 20-14 40-54 68z" fill="#EE8FAD"/></g><g transform="translate(108 84) scale(.32) rotate(-16)"><path d="M60 100C20 72 6 52 6 32 6 16 18 6 32 6c12 0 22 8 28 18 6-10 16-18 28-18 14 0 26 10 26 26 0 20-14 40-54 68z" fill="#FDE7EE" stroke="#F1A9BE" stroke-width="5"/></g></svg>`,
    ribbonheart: `<svg viewBox="0 0 140 130"><path d="M70 118C26 86 10 62 10 38 10 20 24 8 40 8c13 0 24 8 30 20 6-12 17-20 30-20 16 0 30 12 30 30 0 24-16 48-60 80z" fill="none" stroke="#EE8FAD" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/><path d="M70 30c-10-16-26-14-24-4 2 8 14 8 24 4zM70 30c10-16 26-14 24-4-2 8-14 8-24 4z" fill="#F6B7C9"/><path d="M66 32l-8 20 8-4 4 6 0-22zM74 32l8 20-8-4-4 6 0-22z" fill="#EE8FAD"/><circle cx="70" cy="30" r="5" fill="#E8789A"/></svg>`,
  };
  const SHAPES = Object.keys(SH);
  window.__bow = SH.bow;
  /* each word appears once only */
  const WORDS = {
    wish: `<div class="word">make a<br>wish<small>— and make it big —</small></div>`,
    girl: `<div class="badge"><span>birthday<br>girl ♡</span></div>`,
    best: `<div class="word">best day<br>ever<small>♡ ♡ ♡</small></div>`,
    hooray: `<div class="badge"><span>hip hip<br>hooray!</span></div>`,
    cheers: `<div class="word">cheers<br>to you<small>✦</small></div>`,
  };
  const DESK_WORDS = { 2: 'wish', 8: 'girl', 14: 'best', 20: 'hooray', 25: 'cheers' };
  const MOB_WORDS = { 1: 'girl', 4: 'wish', 7: 'best' };
  let shapeI = 0;
  const nextShape = () => SH[SHAPES[shapeI++ % SHAPES.length]];
  const INTERLUDES = [['let the celebrations begin', '✦'], ['you deserve the whole world', '♡']];
  let inter = 0, mob = 0;
  const STICK = ['bow', 'heart', 'sparkles', 'flower', 'butterfly'];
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
    // a little sticker on the card corner (bow, heart, sparkle, flower, butterfly)
    const st = STICK[i % STICK.length];
    const corner = i % 2 === 0 ? `bottom:-18px;${side === 'left' ? 'right' : 'left'}:-16px` : `top:-20px;${side === 'left' ? 'right' : 'left'}:-14px`;
    const sticker = `<i class="sticker" style="${corner};--sr:${rnd(-18, 18)}deg">${SH[st]}</i>`;
    const decoHTML = DESK_WORDS[i] ? WORDS[DESK_WORDS[i]] : nextShape();
    row.innerHTML = `<i class="dot"></i>
      <figure class="card ${m.t === 'v' ? 'vid' : ''}" style="--tilt:${tilt}deg" data-i="${i}">
        <span class="tape" style="--tr:${rnd(-6, 6)}deg"></span>${sticker}<div class="frame">${inner}</div>
      </figure>
      <div class="deco" style="--dr:${rnd(-8, 8)}deg">${decoHTML}</div>`;
    board.appendChild(row); rows.push(row);
    if (m.t === 'v') videos.push(row.querySelector('video'));

    // on phones the side decorations become their own little moments every few cards
    if (i % 3 === 2 && i < MEDIA.length - 1) {
      const dm = document.createElement('div');
      dm.className = 'row deco-mobile';
      const html = MOB_WORDS[mob] ? WORDS[MOB_WORDS[mob]] : SH[SHAPES[(mob * 5 + 3) % SHAPES.length]];
      mob++;
      dm.innerHTML = `<div class="deco" style="--dr:${rnd(-6, 6)}deg">${html}</div>`;
      dm.style.display = 'none';
      dm.dataset.mobileOnly = '1';
      board.appendChild(dm); rows.push(dm);
    }
    if ((i + 1) % 10 === 0 && i < MEDIA.length - 2 && inter < INTERLUDES.length) {
      const [a, b] = INTERLUDES[inter++];
      const il = document.createElement('div');
      il.className = 'interlude';
      il.innerHTML = `<i class="il-bow">${SH.bow}</i><p class="ink">${a}</p><span>${b}</span><i class="il-line"></i>`;
      board.appendChild(il); rows.push(il);
    }
  });

  // tiny floating hearts, bows and sparkles drifting around the board
  const FLO = ['heart', 'bow', 'sparkles', 'flower', 'heart', 'butterfly'];
  const floatN = Math.round(MEDIA.length * 0.9);
  for (let k = 0; k < floatN; k++) {
    const f = document.createElement('i');
    f.className = 'floaty';
    const edge = k % 2 === 0 ? `left:${rnd(0, 7)}%` : `right:${rnd(0, 7)}%`;
    f.style.cssText = `top:${(k + rnd(.1, .9)) / floatN * 100}%;${edge};--fs:${rnd(22, 42)}px;--fd:${rnd(5, 9)}s;--fdl:${-rnd(0, 6)}s;--fr:${rnd(-25, 25)}deg`;
    f.innerHTML = SH[FLO[k % FLO.length]];
    board.appendChild(f);
  }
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
  // start downloading a video ~2 screens before it arrives, play only while on screen
  const loadIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { const v = e.target; if (!v.src) { v.preload = 'auto'; v.src = v.dataset.src; v.load(); } loadIO.unobserve(v); }
  }), { rootMargin: '1800px 0px 1800px 0px' });
  const vidIO = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) play(v); else if (!v.paused) v.pause();
  }), { rootMargin: '150px 0px 150px 0px' });

  const inkIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); inkIO.unobserve(e.target); } }), { threshold: .6 });
  document.querySelectorAll('.write-on-view').forEach(el => inkIO.observe(el));
  videos.forEach(v => loadIO.observe(v)); // begin downloading the first clips while the gift is showing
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

  addEventListener('touchend', () => videos.forEach(v => { if (v.src && v.paused) { const r = v.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) play(v); } }), { passive: true });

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
      after.classList.add('show'); after.classList.add('go');
      setTimeout(() => after.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
    }, 650);
  }
  cake.addEventListener('click', blow);
  $('#again').addEventListener('click', () => {
    cake.classList.remove('out'); hint.style.opacity = 1;
    burst(innerWidth / 2, innerHeight / 2, 200, 1.2); rain(120);
  });
})();

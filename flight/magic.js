// Магия поверх сцены: редкая звёздная пыль за курсором в небе, падающие звёзды,
// несколько светлячков над прудом. Один лёгкий 2D-холст, не мешает нажатиям.
// При «уменьшении движения» и в статичном режиме не запускается.
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function start() {
  if (calm || root.classList.contains('static') || matchMedia('(pointer: coarse)').matches) return; // на телефоне второй холст поверх сцены стоит кадров
  const cv = document.createElement('canvas');
  cv.id = 'magic'; cv.setAttribute('aria-hidden', 'true');
  document.getElementById('world').after(cv);
  const g = cv.getContext('2d');
  const small = matchMedia('(max-width: 700px)').matches;
  let W = 0, H = 0, dpr = 1;
  const fit = () => { if (small && innerWidth === W) return; dpr = small ? 1 : Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); addEventListener('resize', fit);

  // заранее нарисованные спрайты: мягкое свечение и четырёхлучевая звезда
  const sprite = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); return c; };
  const glow = (rgb) => sprite((x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.25, `rgba(${rgb},.55)`); r.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
  const star = (rgb) => sprite((x) => {
    const r = x.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, `rgba(${rgb},.9)`); r.addColorStop(.3, `rgba(${rgb},.22)`); r.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
    x.fillStyle = `rgb(${rgb})`; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? 3.4 : 30; x.lineTo(32 + Math.cos(a) * d, 32 + Math.sin(a) * d); }
    x.closePath(); x.fill();
  });
  const GOLD = '255,214,138', CREAM = '255,244,216', MINT = '196,255,226';
  const S = { dust: glow(GOLD), dustC: glow(CREAM), star: star(CREAM), starG: star(GOLD), fly: glow(MINT) };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const P = []; const MAXP = small ? 90 : 170;
  const add = (x, y, vx, vy, life, size, img, spin = 0) => { if (P.length >= MAXP) P.shift(); P.push({ x, y, vx, vy, life, t: 0, size, img, spin, rot: rnd(0, 6.28) }); };

  // пыль за указателем
  let lx = -1, ly = -1, moved = 0, skyNow = true;
  addEventListener('pointermove', (e) => {
    const d = lx < 0 ? 0 : Math.hypot(e.clientX - lx, e.clientY - ly); moved += d; lx = e.clientX; ly = e.clientY;
    while (moved > 30) { moved -= 30; if (!skyNow) continue; const big = Math.random() < .12; add(lx + rnd(-9, 9), ly + rnd(-9, 9), rnd(-22, 22), rnd(-10, 30), rnd(.9, 1.7), big ? rnd(14, 22) : rnd(5, 10), big ? S.star : Math.random() < .5 ? S.dust : S.dustC, rnd(-1.5, 1.5)); }
  }, { passive: true });
  addEventListener('pointerleave', () => { lx = -1; });

  // падающие звёзды
  const shots = []; let nextShot = 3.5;
  // светлячки
  const flies = Array.from({ length: small ? 3 : 5 }, (_, i) => ({ x: rnd(.04, .96), y: rnd(.1, .9), a: rnd(0, 6.28), s: rnd(.4, 1), ph: rnd(0, 6.28), k: i }));

  let last = performance.now(), time = 0, vis = true, dirty = false;
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; last = performance.now(); });
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!vis) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const sp = window.__flight ? window.__flight.p : scrollY / max;
    const sky = 1 - ss(.52, .64, sp), pond = ss(.6, .72, sp);
    skyNow = sky > .5;
    // нечего рисовать — холст не трогаем
    const busy = P.length || shots.length || pond > .01 || nextShot - dt < 0;
    if (!busy) { if (dirty) { g.clearRect(0, 0, W, H); dirty = false; } nextShot -= dt; return; }
    dirty = true; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';

    // падающие звёзды — только пока мы в небе
    nextShot -= dt;
    if (nextShot < 0 && sky > .5) { nextShot = rnd(4, 9); const left = Math.random() < .5; shots.push({ x: left ? rnd(.05, .45) * W : rnd(.55, .95) * W, y: rnd(.04, .3) * H, vx: (left ? 1 : -1) * rnd(520, 760), vy: rnd(190, 300), t: 0, life: rnd(.7, 1.05) }); }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt; if (s.t > s.life) { shots.splice(i, 1); continue; }
      const k = s.t / s.life, a = Math.sin(k * Math.PI) * sky, x = s.x + s.vx * s.t, y = s.y + s.vy * s.t, len = .22;
      const gr = g.createLinearGradient(x, y, x - s.vx * len, y - s.vy * len); gr.addColorStop(0, `rgba(${CREAM},${a})`); gr.addColorStop(1, `rgba(${GOLD},0)`);
      g.strokeStyle = gr; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s.vx * len, y - s.vy * len); g.stroke();
      g.globalAlpha = a; g.drawImage(S.star, x - 15, y - 15, 30, 30); g.globalAlpha = 1;
      if (Math.random() < .5) add(x, y, rnd(-20, 20), rnd(0, 40), rnd(.3, .6), rnd(3, 6), S.dustC);
    }

    // светлячки над прудом
    if (pond > .01) for (const f of flies) {
      f.a += rnd(-1, 1) * dt * 1.6; f.x += Math.cos(f.a) * dt * .018 * f.s; f.y += Math.sin(f.a) * dt * .014 * f.s + Math.sin(time * .7 + f.ph) * dt * .004;
      if (f.x < .02 || f.x > .98) f.a = Math.PI - f.a; if (f.y < .06 || f.y > .94) f.a = -f.a;
      f.x = Math.min(.98, Math.max(.02, f.x)); f.y = Math.min(.94, Math.max(.06, f.y));
      const blink = .35 + .65 * Math.max(0, Math.sin(time * (1.1 + f.s) + f.ph)) ** 2, r = (7 + 9 * f.s) * (small ? .8 : 1);
      g.globalAlpha = pond * blink * .85; g.drawImage(S.fly, f.x * W - r, f.y * H - r, r * 2, r * 2);
      g.globalAlpha = pond * blink; g.drawImage(S.dustC, f.x * W - r * .34, f.y * H - r * .34, r * .68, r * .68);
    }

    // частицы
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; if (p.t > p.life) { P.splice(i, 1); continue; }
      p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.2 * dt) + 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      const k = p.t / p.life, a = Math.min(1, k * 8) * (1 - k) ** 1.4, s = p.size * (.6 + .4 * Math.sin(time * 9 + p.rot) ** 2);
      g.globalAlpha = a;
      if (p.spin) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(p.img, -s / 2, -s / 2, s, s); g.restore(); } else g.drawImage(p.img, p.x - s / 2, p.y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  };
  requestAnimationFrame(frame);
}

// ждём, пока сцена решит, статичная она или живая
if (document.readyState === 'complete') setTimeout(start, 600); else addEventListener('load', () => setTimeout(start, 600));

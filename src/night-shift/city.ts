// Night Shift: a city drawn on a canvas. Scrolling moves the clock from 18:00 to 06:00.
// Every window keeps its own hours, and the pointer turns lights on as it passes.
type RGB = [number, number, number];
interface Win { x: number; y: number; w: number; h: number; on: number; off: number; early: number; warm: RGB; tv: boolean; poke: number }
interface Building { x: number; y: number; w: number; h: number; layer: number; top: number; blink: boolean }
interface Car { x: number; speed: number; lane: number; hue: number }

const START = 18, END = 30; // hours; 30 is 06:00 the next day
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const smooth = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
function seeded(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

// Sky colours through the night: [hour, top, horizon].
const SKY: [number, RGB, RGB][] = [
  [18, hex('#3a5d93'), hex('#f2a072')], [19, hex('#24346a'), hex('#c8697a')], [20.5, hex('#0e1634'), hex('#33285a')],
  [24, hex('#05070f'), hex('#0d1428')], [27.5, hex('#06091a'), hex('#111833')], [28.8, hex('#1a2550'), hex('#5a3a6a')],
  [29.5, hex('#30478a'), hex('#e08a6e')], [30, hex('#6d9ad0'), hex('#f8c890')],
];
function sky(t: number): [RGB, RGB] {
  let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const [a, at, ah] = SKY[i], [b, bt, bh] = SKY[i + 1], k = smooth(a, b, t);
  return [mix(at, bt, k), mix(ah, bh, k)];
}
// How dark it is, 0 at dusk and dawn, 1 in the dead of night.
const darkness = (t: number) => smooth(18.2, 20.5, t) * (1 - smooth(28.6, 30, t));
// Cars on the street per minute, roughly: busy at dusk, a trickle at 3 a.m., rising before dawn.
const traffic = (t: number) => 0.15 + 0.85 * (1 - smooth(19.5, 25, t)) + 0.6 * smooth(28, 30, t);

export function startCity() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-city]')!;
  const ctx = canvas.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const track = document.querySelector<HTMLElement>('[data-track]')!;
  const clockEl = document.querySelector<HTMLElement>('[data-clock]')!;
  const captions = [...document.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({ el, at: Number(el.dataset.at), until: Number(el.dataset.until) }));
  const bar = document.querySelector<HTMLElement>('[data-progress]')!;
  const hint = document.querySelector<HTMLElement>('[data-hint]')!;

  let W = 0, H = 0, dpr = 1, horizon = 0, street = 0;
  let buildings: Building[] = [], windows: Win[][] = [[], [], []], stars: [number, number, number, number][] = [], lamps: number[] = [];
  const cars: Car[] = [];

  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    // Leave the road clear of the hour bar at the bottom of the screen.
    street = H - Math.max(H * 0.14, 150); horizon = street;
    const rand = seeded(20251220);
    stars = Array.from({ length: Math.round((W * H) / 2600) }, () => [rand() * W, rand() * street * 0.85, 0.4 + rand() * 1.2, rand() * Math.PI * 2]);
    buildings = []; windows = [[], [], []];
    // Three layers, far to near: shorter and denser far away, taller and wider up close.
    const unit = Math.max(1, Math.min(W, 1600) / 1000);
    const layers = [
      { min: 0.18, max: 0.42, wmin: 30, wmax: 70, win: 3.2, gap: 3.4 },
      { min: 0.2, max: 0.55, wmin: 45, wmax: 100, win: 4.4, gap: 4.6 },
      { min: 0.12, max: 0.46, wmin: 70, wmax: 150, win: 6.5, gap: 6.5 },
    ];
    layers.forEach((L, layer) => {
      let x = -20 - rand() * 40;
      while (x < W + 20) {
        const w = (L.wmin + rand() * (L.wmax - L.wmin)) * unit, h = H * (L.min + rand() ** 1.4 * (L.max - L.min));
        const b: Building = { x, y: street - h, w, h, layer, top: rand(), blink: rand() < 0.25 && h > H * 0.3 };
        buildings.push(b);
        // Windows: a grid with margins; some rooms stay dark all night.
        const ww = L.win * unit, wh = ww * (layer === 2 ? 1.4 : 1.25), gx = L.gap * unit, gy = gx * 1.1;
        const cols = Math.floor((w - gx * 2) / (ww + gx)), rows = Math.floor((h - gy * 3) / (wh + gy));
        const ox = x + (w - cols * (ww + gx) + gx) / 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          if (rand() < 0.22) continue;
          const night = rand() < 0.05, early = rand() < 0.16;
          windows[layer].push({
            x: ox + c * (ww + gx), y: b.y + gy * 2 + r * (wh + gy), w: ww, h: wh,
            on: 17.6 + rand() * 3.4, off: night ? 99 : 21.3 + rand() ** 0.8 * 5.2, early: early ? 27.8 + rand() * 1.8 : 99,
            warm: rand() < 0.8 ? mix(hex('#ffd27a'), hex('#ffb35c'), rand()) : mix(hex('#fff1cf'), hex('#ffe0a0'), rand()),
            tv: rand() < 0.08, poke: -99,
          });
        }
        x += w + (layer === 2 ? 6 + rand() * 30 : rand() * 8) * unit;
      }
    });
    lamps = Array.from({ length: Math.ceil(W / 140) + 1 }, (_, i) => i * 140 + 40);
    cars.length = 0;
  }

  function hours() {
    const max = track.offsetHeight - innerHeight;
    const p = clamp((scrollY - track.offsetTop) / Math.max(1, max));
    const t = START + p * (END - START);
    return still.matches ? Math.round(t * 2) / 2 : t;
  }
  const label = (t: number) => { const m = Math.round(t * 60) % (24 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

  // Pointer: windows near it light up for a few seconds.
  let px = -999, py = -999;
  function poke(x: number, y: number, now: number) {
    px = x; py = y;
    for (const layer of windows) for (const w of layer) { const dx = w.x - x, dy = w.y - y; if (dx * dx + dy * dy < 70 * 70) w.poke = now; }
  }
  addEventListener('pointermove', (e) => poke(e.clientX, e.clientY, performance.now() / 1000), { passive: true });
  addEventListener('pointerdown', (e) => poke(e.clientX, e.clientY, performance.now() / 1000), { passive: true });

  let last = 0, lastT = -1, lastTime = 0;
  function draw(ms: number) {
    const now = ms / 1000, dt = Math.min(0.05, now - lastTime); lastTime = now;
    const t = hours(), dark = darkness(t), calm = still.matches;
    if (calm && t === lastT && now - last < 2) { requestAnimationFrame(draw); return; }
    last = now; lastT = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sky
    const [top, low] = sky(t);
    const g = ctx.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, css(top)); g.addColorStop(1, css(low));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Stars come out as it gets dark.
    if (dark > 0.05) for (const [x, y, r, ph] of stars) {
      ctx.fillStyle = `rgba(235,240,255,${dark * (calm ? 0.7 : 0.45 + 0.4 * Math.sin(now * 1.3 + ph))})`;
      ctx.fillRect(x, y, r, r);
    }
    // Sun at either end of the night, moon in between.
    const sunUp = t < 18.8 ? 1 - smooth(18, 18.8, t) : smooth(29.2, 30, t);
    if (sunUp > 0) {
      const sx = t < 24 ? W * 0.78 : W * 0.2, sy = horizon - H * 0.06 + (1 - sunUp) * H * 0.12;
      const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.35); sg.addColorStop(0, `rgba(255,210,140,${0.55 * sunUp})`); sg.addColorStop(1, 'rgba(255,180,120,0)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(255,226,170,${sunUp})`; ctx.beginPath(); ctx.arc(sx, sy, Math.min(W, H) * 0.045, 0, Math.PI * 2); ctx.fill();
    }
    const mk = clamp((t - 19) / 10);
    if (mk > 0 && mk < 1) {
      const mx = W * (0.1 + 0.8 * mk), my = horizon - Math.sin(mk * Math.PI) * horizon * 0.78 + H * 0.06, mr = Math.min(W, H) * 0.03;
      const vis = smooth(0, 0.06, mk) * (1 - smooth(0.94, 1, mk));
      const mg = ctx.createRadialGradient(mx, my, mr, mx, my, mr * 6); mg.addColorStop(0, `rgba(220,230,255,${0.18 * vis})`); mg.addColorStop(1, 'rgba(220,230,255,0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
      ctx.fillStyle = `rgba(240,243,255,${vis})`; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = css(top, vis * 0.9); ctx.beginPath(); ctx.arc(mx + mr * 0.42, my - mr * 0.2, mr * 0.9, 0, Math.PI * 2); ctx.fill();
    }

    // Buildings and windows, far to near. Far layers take on more of the sky colour.
    for (let layer = 0; layer < 3; layer++) {
      const shade = mix(low, [6, 8, 14], [0.5, 0.7, 0.86][layer] + dark * 0.08);
      ctx.fillStyle = css(shade);
      for (const b of buildings) if (b.layer === layer) {
        ctx.fillRect(b.x, b.y, b.w, b.h);
        // Rooftop details: a water tank on some, a stepped crown on others, an antenna with a red light on the tallest.
        if (b.top < 0.25) { ctx.fillRect(b.x + b.w * 0.2, b.y - b.w * 0.18, b.w * 0.22, b.w * 0.18); }
        else if (b.top < 0.45) { ctx.fillRect(b.x + b.w * 0.15, b.y - b.w * 0.08, b.w * 0.7, b.w * 0.08); }
        if (b.blink) {
          const ax = b.x + b.w * 0.6; ctx.fillRect(ax, b.y - b.h * 0.12, 2, b.h * 0.12);
          const on = calm ? 1 : (Math.sin(now * 2.2 + b.x) > 0.3 ? 1 : 0.15);
          ctx.fillStyle = `rgba(255,70,60,${on * clamp(dark * 1.5)})`; ctx.beginPath(); ctx.arc(ax + 1, b.y - b.h * 0.12, layer === 2 ? 3 : 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = css(shade);
        }
      }
      const dim = [0.55, 0.75, 1][layer];
      for (const w of windows[layer]) {
        let lit = (t >= w.on && t < w.off) || t >= w.early ? 1 : 0;
        const age = now - w.poke;
        if (age < 3.5) lit = Math.max(lit, calm ? 1 : 1 - smooth(2.2, 3.5, age));
        // Lit windows show against the dusk sky too, but read most at night.
        const a = lit * dim * (0.35 + 0.65 * clamp(dark * 1.4));
        if (a < 0.02) { ctx.fillStyle = css(mix(shade, low, 0.12)); ctx.fillRect(w.x, w.y, w.w, w.h); continue; }
        let c = w.warm;
        if (w.tv && lit && !calm) c = mix(hex('#9fc0ff'), hex('#dbe6ff'), 0.5 + 0.5 * Math.sin(now * 9 + w.x));
        ctx.fillStyle = css(c, a); ctx.fillRect(w.x, w.y, w.w, w.h);
      }
    }

    // Street, lamps and traffic.
    ctx.fillStyle = css(mix(low, [4, 5, 9], 0.9)); ctx.fillRect(0, street, W, H - street);
    const lampOn = clamp((dark - 0.1) * 3);
    for (const x of lamps) {
      ctx.fillStyle = 'rgba(20,22,30,1)'; ctx.fillRect(x, street - H * 0.07, 2, H * 0.07);
      if (lampOn > 0) {
        const lg = ctx.createRadialGradient(x + 1, street - H * 0.07, 0, x + 1, street - H * 0.07, H * 0.09);
        lg.addColorStop(0, `rgba(255,200,120,${0.45 * lampOn})`); lg.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = lg; ctx.fillRect(x - H * 0.09, street - H * 0.16, H * 0.18, H * 0.18);
        ctx.fillStyle = `rgba(255,220,160,${lampOn})`; ctx.fillRect(x - 3, street - H * 0.072, 8, 3);
      }
    }
    if (!calm && Math.random() < traffic(t) * dt * 2.2) {
      const lane = Math.random() < 0.5 ? 0 : 1;
      cars.push({ lane, x: lane ? -40 : W + 40, speed: (lane ? 1 : -1) * (90 + Math.random() * 90), hue: Math.random() });
    }
    if (calm && cars.length === 0) for (let i = 0; i < Math.round(traffic(t) * 6); i++) cars.push({ lane: i % 2, x: ((i * 0.37) % 1) * W, speed: 0, hue: 0.5 });
    for (let i = cars.length - 1; i >= 0; i--) {
      const c = cars[i]; c.x += c.speed * dt;
      if (c.x < -60 || c.x > W + 60) { cars.splice(i, 1); continue; }
      const y = street + (H - street) * (c.lane ? 0.62 : 0.34), dir = c.lane ? 1 : -1;
      const front = c.x + dir * 14, back = c.x - dir * 14;
      ctx.fillStyle = 'rgba(12,14,20,0.9)'; ctx.fillRect(Math.min(front, back), y - 4, 28, 8);
      const head = ctx.createLinearGradient(front, y, front + dir * 70, y);
      head.addColorStop(0, `rgba(255,244,214,${0.5 * (0.3 + dark)})`); head.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.fillStyle = head; ctx.beginPath(); ctx.moveTo(front, y - 2); ctx.lineTo(front + dir * 70, y - 9); ctx.lineTo(front + dir * 70, y + 9); ctx.lineTo(front, y + 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,60,50,0.9)'; ctx.fillRect(back - 1, y - 3, 2, 2); ctx.fillRect(back - 1, y + 1, 2, 2);
    }
    if (calm && cars.length && cars[0].speed === 0 && Math.abs(lastCarsT - t) > 0.4) { cars.length = 0; lastCarsT = t; }

    // Soft light around the pointer, so it's clear something is happening.
    if (px > -900 && !calm) {
      const pg = ctx.createRadialGradient(px, py, 0, px, py, 90); pg.addColorStop(0, `rgba(255,220,150,${0.1 * (0.3 + dark)})`); pg.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = pg; ctx.fillRect(px - 90, py - 90, 180, 180);
    }

    // The words on top.
    clockEl.textContent = label(t);
    bar.style.transform = `scaleX(${(t - START) / (END - START)})`;
    for (const c of captions) {
      const k = Math.min(smooth(c.at - 0.25, c.at + 0.1, t), 1 - smooth(c.until - 0.2, c.until + 0.15, t));
      c.el.style.opacity = String(k); c.el.style.transform = calm ? '' : `translateY(${(1 - k) * 12}px)`;
      c.el.style.visibility = k > 0.01 ? 'visible' : 'hidden';
    }
    hint.style.opacity = String(1 - smooth(18.05, 18.4, t));
    requestAnimationFrame(draw);
  }
  let lastCarsT = -1;

  // Hour buttons and the jump to the visitor's own time.
  const goTo = (t: number) => {
    const max = track.offsetHeight - innerHeight;
    scrollTo({ top: track.offsetTop + ((t - START) / (END - START)) * max, behavior: still.matches ? 'auto' : 'smooth' });
  };
  document.querySelectorAll<HTMLButtonElement>('[data-hour]').forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.hour))));
  const nowBtn = document.querySelector<HTMLButtonElement>('[data-now]')!, nowNote = document.querySelector<HTMLElement>('[data-now-note]')!;
  nowBtn.addEventListener('click', () => {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, t = h >= 18 ? h : h < 6 ? h + 24 : -1;
    if (t < 0) { nowNote.textContent = `It's ${label(h)} where you are, so the night hasn't started yet. Here's how it begins.`; goTo(START); }
    else { nowNote.textContent = `It's ${label(h)} where you are.`; goTo(t); }
  });

  // Rebuild on real size changes, not when a phone's address bar slides in or out.
  addEventListener('resize', () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 140) build(); else { H = innerHeight; canvas.height = Math.round(H * dpr); canvas.style.height = `${H}px`; } });
  build();
  requestAnimationFrame(draw);
}

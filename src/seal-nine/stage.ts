import { DirectionalLight, type Group, MathUtils, NeutralToneMapping, type Object3D, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createDevice } from './device';
import { createScreen } from './screen';
import { parts, poses, type Pose, senses } from './senses';

const { clamp, lerp, smoothstep } = MathUtils;
const $$ = <T extends HTMLElement>(q: string) => [...document.querySelectorAll<T>(q)];

function createModel(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 1, 200);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.7; pmrem.dispose();
  // Studio lighting: a soft key from the front, two rims from behind to draw the edges against black.
  const light = (color: string, power: number, x: number, y: number, z: number) => { const l = new DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
  light('#ffffff', 1.4, -4, 8, 10); light('#dfe8ff', 3.2, 8, 5, -8); light('#5b7cff', 2.4, -9, -3, -6);
  const device = createDevice(); scene.add(device.root);
  // Three finishes for the lineup, laid on a diagonal so the nearest one is cropped by the frame.
  const lineup = [
    createDevice({ front: '#c4cad3', back: '#30353d', metalness: 0.95, roughness: 0.26 }),
    createDevice(),
    createDevice({ front: '#3a3e45', back: '#121417', metalness: 0.8, roughness: 0.4 }),
  ];
  lineup.forEach((d, n) => { d.drawScreen({ mode: 'boot', time: 0.4 + n * 0.5, roll: 0 }); d.root.visible = false; scene.add(d.root); });
  document.fonts.load('500 40px "Geist Variable"').then(() => [device, ...lineup].forEach((d) => d.drawLabel()));
  return { renderer, scene, camera, device, lineup };
}

export function startStage() {
  const canvas = document.querySelector<HTMLCanvasElement>('body > canvas')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let model: ReturnType<typeof createModel> | null = null;
  try { model = createModel(canvas); } catch (error) { console.warn('3D unavailable', error); canvas.hidden = true; }

  const stops = $$('[data-stop]'), keys = stops.map((s) => s.dataset.stop!);
  const senseIds: string[] = senses.map((s) => s.id);
  const items = $$<HTMLAnchorElement>('.sense-list a'), senseText = document.querySelector<HTMLElement>('[data-sense-text]')!, senseName = document.querySelector<HTMLElement>('[data-sense-name]')!, detail = senseText.parentElement!;
  const words = $$('.statement span'), statement = document.querySelector<HTMLElement>('.statement')!;
  const glow = document.querySelector<HTMLElement>('.glow')!;
  const tiles = $$('[data-tile]').map((el, n) => { const s = createScreen(); s.canvas.setAttribute('aria-hidden', 'true'); el.append(s.canvas); return { el: el.closest('figure')!, ...s, n, delay: ((n % 3) + Math.floor(n / 3)) * 0.12 }; });
  let tileDraw = -1;
  const rise = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); rise.unobserve(en.target); } }), { threshold: 0.25 });
  $$('[data-rise]').forEach((el) => rise.observe(el));
  const labelBox = document.querySelector<HTMLElement>('.labels')!, header = document.querySelector('header')!;
  const pins = $$('[data-from]').map((el) => ({ el, from: keys.indexOf(el.dataset.from!), to: keys.indexOf(el.dataset.to!), near: Number(el.dataset.near ?? 0.55) }));
  const labels = parts.map((p) => ({ id: p.id, el: document.querySelector<HTMLElement>(`[data-part-label="${p.id}"]`)! }));
  let centers: number[] = [], vw = 0, vh = 0, wh = 0, wide = true;
  const count = document.querySelector<HTMLElement>('[data-sense-count]')!, pills = items[0]?.closest('ol');

  // Phone menu: a full-screen sheet of section links.
  const menu = header.querySelector<HTMLButtonElement>('.menu')!;
  const setMenu = (open: boolean) => {
    header.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close sections' : 'Sections');
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  header.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('open')) { setMenu(false); menu.focus(); } });

  function measure() {
    vw = document.documentElement.clientWidth; wh = innerHeight; wide = vw > 900;
    // The canvas is sized to the large viewport, so it doesn't resize when a phone's address bar slides away.
    vh = canvas.clientHeight || wh;
    if (wide && header.classList.contains('open')) setMenu(false);
    centers = stops.map((s) => { const r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
    if (model) {
      model.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); model.renderer.setSize(vw, vh, false);
      model.camera.aspect = vw / vh; model.camera.updateProjectionMatrix();
    }
  }
  addEventListener('resize', measure); document.fonts.ready.then(measure); measure();

  function position() {
    const y = scrollY + wh / 2; let i = 0;
    while (i < centers.length - 2 && y > centers[i + 1]) i++;
    return clamp(i + (y - centers[i]) / (centers[i + 1] - centers[i]), 0, stops.length - 1);
  }
  const goTo = (i: number) => stops[clamp(i, 0, stops.length - 1)].scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'center' });
  items.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goTo(keys.indexOf(a.hash.slice(1))); }));

  const offset = { yaw: 0, pitch: 0, roll: 0 };
  let drag: { x: number; y: number; moved: number } | null = null, press = 0, pressSide = 1;
  const ray = new Raycaster(), at = new Vector2(), hit = new Vector3();
  function button(e: PointerEvent) {
    if (!model || canvas.style.opacity === '0') return 0;
    at.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2); ray.setFromCamera(at, model.camera);
    const found = ray.intersectObjects([model.device.pad, model.device.backButton] as Object3D[], true)[0];
    if (!found) return 0;
    if (found.object === model.device.backButton) return -1;
    (model.device.pad as Group).worldToLocal(hit.copy(found.point)); return hit.x < -0.2 ? -1 : 1;
  }
  // The canvas sits behind the page, so drags are read from the window and only count when they start on the device.
  addEventListener('pointerdown', (e) => {
    if (!model || (e.target as HTMLElement).closest('a, button')) return;
    at.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2); model.camera && ray.setFromCamera(at, model.camera);
    if (Number(canvas.style.opacity || 1) > 0.5 && ray.intersectObject(model.device.root, true).length) drag = { x: e.clientX, y: e.clientY, moved: 0 };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) { document.body.style.cursor = e.pointerType === 'mouse' && button(e) ? 'pointer' : ''; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, key = keys[active];
    if (key === 'level' || key === 'compass') offset.roll = clamp(offset.roll - dx * 0.005, -3.1, 3.1);
    else { offset.yaw += dx * 0.008; offset.pitch = clamp(offset.pitch + dy * 0.005, -0.7, 0.7); }
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
  });
  addEventListener('pointerup', (e) => { const step = button(e); if (drag && drag.moved < 6 && step) goTo(active + step); drag = null; });
  addEventListener('pointercancel', () => { drag = null; });

  let active = -1, smooth = position(), last = 0, lastDraw = -1, intro = still.matches ? 1 : 0;
  const v = new Vector3(), pose = { ...poses.hero } as Pose;

  function frame(ms: number) {
    const real = ms / 1000, dt = Math.min(real - last, 0.05); last = real;
    const calm = still.matches, t = calm ? 0.6 : real;
    smooth = calm ? Math.round(position()) : lerp(smooth, position(), 1 - Math.exp(-8 * dt));
    intro = Math.min(1, intro + dt / 2.2);
    const now = Math.round(smooth);
    if (now !== active) {
      pressSide = now > active ? 1 : -1; press = active < 0 ? 0 : 1; active = now;
      const s = senseIds.indexOf(keys[now]);
      if (s >= 0 && senseName.textContent !== senses[s].name) {
        senseName.textContent = senses[s].name; senseText.textContent = senses[s].text;
        detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
      }
      if (s >= 0) {
        items.forEach((a, n) => (n === s ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
        count.textContent = String(s + 1);
        // On phones the senses are one swipeable row: keep the current one in view without moving the page.
        if (!wide && pills) {
          const a = items[s];
          pills.scrollTo({ left: a.parentElement!.offsetLeft - (pills.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
        }
      }
    }
    press *= Math.exp(-6 * dt);
    for (const p of pins) {
      const before = p.from - smooth, out = Math.max(before, smooth - p.to, 0);
      p.el.style.opacity = String(1 - smoothstep(out, p.near * 0.36, p.near)); p.el.style.visibility = out > p.near + 0.05 ? 'hidden' : 'visible';
      // Pinned copy rises in from below and leaves upward.
      p.el.style.setProperty('--lift', calm ? '0px' : `${smoothstep(out, 0.05, 0.55) * (before > 0 ? 48 : -48)}px`);
    }
    // Nine screens rise in a staggered wave.
    const all = keys.indexOf('all'), u = smooth - all;
    if (all >= 0 && Math.abs(u) < 1.2) {
      const draw = real - tileDraw > 1 / 15; if (draw) tileDraw = real;
      for (const tile of tiles) {
        const k = calm ? 1 : smoothstep((u + 0.8) * 2.2 - tile.delay, 0, 1);
        tile.el.style.transform = `translateY(${(1 - k) * 55}vh)`; tile.el.style.opacity = String(k);
        if (draw) tile.render({ mode: tile.n, time: t + tile.n * 0.7, roll: Math.sin(t * 0.7 + tile.n) * 0.4 });
      }
    }
    header.classList.toggle('solid', scrollY > wh * 0.6);

    const lit = clamp((scrollY + vh * 0.8 - statement.offsetTop) / (statement.offsetHeight * 0.75), 0, 1) * words.length;
    words.forEach((w, n) => { w.style.opacity = calm ? '1' : String(0.18 + 0.82 * clamp(lit - n, 0, 1)); });

    const i = Math.min(Math.floor(smooth), stops.length - 2), k = smoothstep(smooth - i, 0.15, 0.85);
    const a = poses[keys[i]], b = poses[keys[i + 1]];
    for (const key of Object.keys(pose) as (keyof Pose)[]) pose[key] = lerp(a[key], b[key], k);
    const level = Math.max(0, 1 - Math.abs(smooth - keys.indexOf('level')) * 1.6), compass = Math.max(0, 1 - Math.abs(smooth - keys.indexOf('compass')) * 1.6);
    const relax = drag ? 1 : Math.exp(-(level + compass > 0.5 ? 0.5 : 1.6) * dt);
    offset.yaw *= relax; offset.pitch *= relax; offset.roll *= relax;
    const sway = calm ? 0 : 1, e = 1 - (1 - intro) ** 3;
    const roll = pose.roll + offset.roll + level * Math.sin(t * 1.1) * 0.14 * sway + compass * Math.sin(t * 0.5) * 0.7 * sway;
    // When the device swaps for the lineup, the canvas dips to black at the halfway point so the cut is never seen.
    const swap = Math.min(1, Math.abs(1 - 2 * pose.line) * 2.5), shown = pose.alpha * e * swap;
    canvas.style.opacity = String(shown);

    if (model && shown > 0.01) {
      const { device, camera, renderer, scene, lineup } = model, aspect = vw / vh, tan = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const lined = pose.line > 0.5; device.root.visible = !lined; lineup.forEach((d) => (d.root.visible = lined));
      // On phones the device sits in the space above the senses text.
      const x = wide ? pose.x : pose.open * 0.07, y = wide ? pose.y : pose.open ? 0.06 : pose.x ? -0.12 : pose.y;
      device.root.rotation.set(pose.pitch + offset.pitch, pose.yaw + offset.yaw - (1 - e) * 1.1, roll);
      device.pad.rotation.y = press * 0.12 * pressSide; device.pad.position.z = 1.24 - press * 0.04;
      device.setOpen(pose.open);
      const fit = wide ? 0.42 * pose.size : Math.min(0.86 * Math.max(pose.size, 1), 0.9), closedH = wide ? Math.max(10.4 / (fit * aspect), 10.4 / (0.4 * pose.size)) : 10.4 / (fit * aspect);
      const viewH = lerp(closedH, wide ? Math.max(11 / (0.5 * aspect), 16) : Math.max(15.5 / aspect, 16), pose.open);
      // The dive: zoom on a log scale until the display covers the view (on phones, until it spans the width).
      const d = smoothstep(pose.dive, 0, 1), sc = device.screen;
      const fillH = wide ? Math.min(sc.h, sc.w / aspect) * 0.96 : Math.max(sc.h, sc.w / aspect) * 1.06;
      const h = Math.exp(lerp(Math.log(viewH), Math.log(fillH), d));
      camera.position.set(0, 0, sc.z * d + h / 2 / tan);
      device.root.position.set(
        lerp(x * viewH * aspect / 2, -sc.x, d),
        lerp(-y * viewH - (1 - e) * 1.2 + Math.sin(t * 0.8) * 0.06 * sway - pose.open * 0.8, -sc.y, d), 0);
      glow.style.setProperty('--gx', `${50 + x * 100}%`);
      if (lined) {
        // The lineup slides along its diagonal; nearer devices travel further, which reads as depth.
        const f = smooth - keys.indexOf('finishes'), lh = wide ? Math.max(11, 12.5 / aspect) : 12 / aspect;
        camera.position.set(0, 0, lh / 2 / tan);
        lineup.forEach((dv, n) => {
          const depth = n - 1, travel = calm ? 0 : -f * (1.2 + n * 0.7);
          dv.root.rotation.set(-0.42, -0.62 + depth * 0.04, 0.16);
          if (wide) dv.root.position.set(2.2 + depth * 4.3 + travel, 0.2 - depth * 1.3 - travel * 0.3, depth * 1.6);
          else dv.root.position.set(depth * 1.1 + travel * 0.4, 1.4 - depth * 3.4 - travel * 0.3, depth * 1.6);
        });
      }
      if (real - lastDraw > 1 / 20) {
        lastDraw = real; const s = senseIds.indexOf(keys[active]);
        device.drawScreen({ mode: s >= 0 ? s : ['end', 'specs', 'finishes'].includes(keys[active]) ? 'sleep' : 'boot', time: t, roll });
      }
      renderer.render(scene, camera);
      labelBox.style.opacity = String(smoothstep(pose.open, 0.8, 1));
      if (pose.open > 0.75) {
        const placed: { x: number; y: number; w: number }[] = [];
        const marks = labels.map(({ el, id }) => {
          device.anchor(id, v).project(camera);
          const w = el.firstElementChild!.clientWidth + 8;
          return { el, w, x: clamp(((v.x + 1) / 2) * vw, w / 2 + 8, vw - w / 2 - 8), y: ((1 - v.y) / 2) * vh };
        }).sort((m, n) => m.y - n.y);
        // Push a label down when it would sit on top of one already placed.
        for (const m of marks) {
          for (const o of placed) if (Math.abs(m.x - o.x) < (m.w + o.w) / 2 && Math.abs(m.y - o.y) < 30) m.y = o.y + 30;
          placed.push(m); m.el.style.transform = `translate(${m.x}px, ${m.y}px)`;
        }
      }
    } else labelBox.style.opacity = '0';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add('ready');
}

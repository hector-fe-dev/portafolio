// The Seal Nine case, modelled in code. Units are centimetres.
// Its proportions follow the published outline drawing of the Flipper Zero. No Flipper file, logo or artwork is used.
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NearestFilter, Path, PlaneGeometry,
  Shape, ShapeGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { createScreen, type ScreenState } from './screen';
import type { parts } from './senses';

type PartId = (typeof parts)[number]['id'];
type Corner = readonly [number, number];
const EDGE: Corner[] = [[-3.46, 2.005], [-5.07, -0.32], [-3.84, -2.005], [5.015, -2.005], [5.015, 0.32], [3.84, 2.005]];
const FACE: Corner[] = [[-2.49, 1.67], [-3.95, -0.31], [-3.29, -1.22], [4.64, -1.22], [4.64, 0.02], [3.47, 1.67]];
const BASE: Corner[] = [[-2.95, 1.55], [-3.95, -0.3], [-3.2, -1.55], [4.6, -1.55], [4.6, 0.2], [3.55, 1.55]];
const SPLIT = 0.4, TOP = 1.24, BOTTOM = -1.24;
const PAD = new Vector2(2.53, 0.41), BACK = new Vector2(3.97, -0.35);
const SCREEN = { x: -0.665, y: 0.405, w: 3.73, h: 2.22 };

// A polygon with rounded corners, always with the same number of points so rings can be joined.
function rounded(corners: Corner[], radius: number, scale = 1) {
  const out: Vector2[] = [];
  corners.forEach((c, i) => {
    const p = new Vector2(...c), prev = new Vector2(...corners.at(i - 1)!), next = new Vector2(...corners[(i + 1) % corners.length]);
    const a = p.clone().add(prev.sub(p).setLength(radius)), b = p.clone().add(next.sub(p).setLength(radius));
    for (let k = 0; k <= 8; k++) {
      const t = k / 8, u = 1 - t;
      out.push(new Vector2(u * u * a.x + 2 * u * t * p.x + t * t * b.x, u * u * a.y + 2 * u * t * p.y + t * t * b.y).multiplyScalar(scale));
    }
  });
  return out;
}

// Joins stacked outlines into a wall, softening each ridge between them.
function loft(keys: { z: number; pts: Vector2[] }[]) {
  const mix = (a: Vector3[], b: Vector3[], t: number) => a.map((p, i) => p.clone().lerp(b[i], t));
  const rings = keys.map((k) => k.pts.map((p) => new Vector3(p.x, p.y, k.z)));
  const soft: Vector3[][] = [rings[0]];
  for (let i = 1; i < rings.length - 1; i++) {
    const a = mix(rings[i], rings[i - 1], 0.18), b = mix(rings[i], rings[i + 1], 0.18);
    for (let k = 0; k <= 6; k++) { const t = k / 6; soft.push(mix(mix(a, rings[i], t), mix(rings[i], b, t), t)); }
  }
  soft.push(rings.at(-1)!);
  const pos: number[] = [], n = soft[0].length;
  const put = (...v: Vector3[]) => v.forEach((p) => pos.push(p.x, p.y, p.z));
  for (let r = 0; r < soft.length - 1; r++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = soft[r][i], b = soft[r][j], c = soft[r + 1][j], d = soft[r + 1][i];
    put(a, b, c, a, c, d);
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  return toCreasedNormals(geo, 0.7);
}

function roundRect(w: number, h: number, r: number, x = 0, y = 0) {
  const s = new Shape(), l = x - w / 2, b = y - h / 2;
  s.moveTo(l + r, b); s.lineTo(l + w - r, b); s.absarc(l + w - r, b + r, r, -Math.PI / 2, 0, false);
  s.lineTo(l + w, b + h - r); s.absarc(l + w - r, b + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(l + r, b + h); s.absarc(l + r, b + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(l, b + r); s.absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

// The teardrop around the round pad and the small back button.
function padOutline(grow: number) {
  const R = 1.12 + grow, r = 0.4 + grow, d = BACK.clone().sub(PAD), a = d.angle(), k = Math.acos((R - r) / d.length());
  const s = new Shape();
  s.absarc(PAD.x, PAD.y, R, a + k, a - k + Math.PI * 2, false);
  s.absarc(BACK.x, BACK.y, r, a - k, a + k, false);
  return s;
}

export interface Finish { front: string; back: string; metalness?: number; roughness?: number }
export const NAVY: Finish = { front: '#2b3445', back: '#10141c' };

export function createDevice(finish: Finish = NAVY) {
  const skin = new MeshPhysicalMaterial({ color: finish.front, metalness: finish.metalness ?? 0.82, roughness: finish.roughness ?? 0.34, clearcoat: 0.25, clearcoatRoughness: 0.4, side: DoubleSide });
  const shell = new MeshPhysicalMaterial({ color: finish.back, metalness: 0.55, roughness: 0.48, clearcoat: 0.15, side: DoubleSide });
  const silver = new MeshPhysicalMaterial({ color: '#c3c9d2', metalness: 1, roughness: 0.22 });
  const dark = new MeshPhysicalMaterial({ color: '#07090d', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide });
  const glass = new MeshPhysicalMaterial({ color: '#141a24', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const metal = new MeshStandardMaterial({ color: '#b9c0c9', roughness: 0.3, metalness: 1 });
  const copper = new MeshStandardMaterial({ color: '#c9a36b', roughness: 0.32, metalness: 1 });
  const green = new MeshStandardMaterial({ color: '#0d1b24', roughness: 0.6 });
  const root = new Group();
  const layer = (spread: number) => { const g = new Group(); g.userData.spread = spread; root.add(g); return g; };
  const add = (parent: Group, geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const disc = (r: number, h: number, seg = 64) => new CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2);
  const slab = (s: Shape, depth: number) => new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 32 });

  const front = layer(6.2);
  add(front, loft([{ z: SPLIT, pts: rounded(EDGE, 0.5) }, { z: 0.79, pts: rounded(EDGE, 0.5, 0.995) }, { z: TOP, pts: rounded(FACE, 0.42) }]), skin);
  const face = new Shape(rounded(FACE, 0.42));
  const holes = [roundRect(SCREEN.w, SCREEN.h, 0.25, SCREEN.x, SCREEN.y), padOutline(0.05)];
  face.holes = holes.map((h) => new Path(h.getPoints(24)));
  add(front, new ShapeGeometry(face, 24), skin, 0, 0, TOP);
  for (const h of holes) {
    const pts = h.getPoints(24);
    const wall = (z: number) => ({ z, pts });
    add(front, loft([wall(TOP), wall(TOP - 0.18)]), skin);
  }
  add(front, disc(0.07, 0.05, 24), new MeshBasicMaterial({ color: '#8fb7ff' }), 1.49, -0.59, TOP);

  const buttons = layer(2.6);
  add(buttons, slab(padOutline(0.14), 0.12), dark, 0, 0, TOP - 0.31);
  const pad = new Group(); pad.position.set(PAD.x, PAD.y, TOP); buttons.add(pad);
  const rest = pad;
  add(rest, disc(1.02, 0.2), glass); add(rest, disc(0.36, 0.14), silver, 0, 0, 0.1);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, tri = new Shape([new Vector2(0.14, 0), new Vector2(-0.09, 0.15), new Vector2(-0.09, -0.15)]);
    add(rest, new ShapeGeometry(tri), silver, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.105).rotation.z = a;
  }
  const backButton = add(buttons, disc(0.31, 0.2), glass, BACK.x, BACK.y, TOP);

  const display = layer(2.6);
  const { canvas, render } = createScreen();
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.magFilter = NearestFilter; texture.anisotropy = 8;
  add(display, slab(roundRect(SCREEN.w - 0.03, SCREEN.h - 0.03, 0.24), 0.14), dark, SCREEN.x, SCREEN.y, TOP - 0.15);
  add(display, new PlaneGeometry(3.44, 1.72), new MeshBasicMaterial({ map: texture, toneMapped: false }), SCREEN.x, SCREEN.y, TOP + 0.004);

  const mid = layer(0.4);
  add(mid, slab(new Shape(rounded(EDGE, 0.5, 0.88)), 0.1), green, 0, 0, 0.1);
  ([[-2.4, 0.5, 1, 1], [-0.7, 0.9, 1.4, 0.8], [-0.9, -0.7, 0.7, 0.7], [0.6, -0.6, 0.9, 0.9], [3.6, -0.9, 0.7, 0.5]] as const).forEach(([x, y, w, h]) => { add(mid, new BoxGeometry(w, h, 0.16), dark, x, y, 0.26); });
  for (let i = 0; i < 30; i++) add(mid, new BoxGeometry(0.14, 0.08, 0.07), i % 3 ? metal : copper, -2.6 + (i % 15) * 0.42, i < 15 ? 1.52 : -1.5, 0.23);
  for (const r of [0.5, 0.62, 0.74, 0.86]) add(mid, new TorusGeometry(r, 0.028, 8, 56), copper, PAD.x, 0.35, 0.22);

  const battery = layer(-1.3);
  add(battery, new BoxGeometry(5.4, 2.6, 0.6), metal, 0.1, -0.1, -0.4);
  add(battery, new BoxGeometry(0.9, 2.64, 0.64), dark, -1.9, -0.1, -0.4);

  const back = layer(-3.2);
  add(back, loft([{ z: SPLIT, pts: rounded(EDGE, 0.5) }, { z: -0.8, pts: rounded(EDGE, 0.5, 0.985) }, { z: BOTTOM, pts: rounded(BASE, 0.42) }]), shell);
  add(back, new ShapeGeometry(new Shape(rounded(BASE, 0.42))), shell, 0, 0, BOTTOM);
  ([[-2.93, -0.8, 8], [0.62, 3.27, 10]] as const).forEach(([a, b, n]) => {
    add(back, new BoxGeometry(b - a, 0.1, 0.3), dark, (a + b) / 2, 1.97, -0.2);
    for (let i = 0; i < n; i++) add(back, new BoxGeometry(0.09, 0.02, 0.09), copper, a + 0.17 + i * 0.254, 2.025, -0.2);
  });
  add(back, new CapsuleGeometry(0.16, 0.6, 6, 16).rotateZ(Math.PI / 2), dark, 2.8, -1.87, -0.2);
  const label = document.createElement('canvas'); label.width = 768; label.height = 256;
  const labelTexture = new CanvasTexture(label); labelTexture.colorSpace = SRGBColorSpace; labelTexture.anisotropy = 8;
  add(back, new PlaneGeometry(5.4, 1.8), new MeshStandardMaterial({ map: labelTexture, transparent: true, roughness: 0.5 }), 0.3, 0, BOTTOM - 0.01).rotation.y = Math.PI;

  function drawLabel() {
    const g = label.getContext('2d')!; g.clearRect(0, 0, 768, 256); g.fillStyle = '#fff'; g.textAlign = 'center';
    g.fillStyle = '#9aa3b2';
    g.font = '500 92px "Geist Variable", sans-serif'; g.fillText('Seal Nine', 384, 140);
    g.font = '400 30px "Geist Variable", sans-serif'; g.fillText('A fictional product', 384, 200);
    labelTexture.needsUpdate = true;
  }
  drawLabel();

  const layers = [front, buttons, display, mid, battery, back];
  const anchors: Record<PartId, [Group, number, number, number]> = {
    front: [front, -5, -0.3, 0.6], buttons: [buttons, 4.4, -0.2, TOP], screen: [display, -2.6, 0.4, TOP],
    board: [mid, 4.5, 0, 0.1], battery: [battery, -2.6, -0.3, -0.4], back: [back, 5, -0.8, 0],
  };

  return {
    root, pad, backButton, drawLabel, screen: { x: SCREEN.x, y: SCREEN.y, z: TOP, w: 3.44, h: 1.72 },
    setOpen(t: number) { for (const l of layers) l.position.z = l.userData.spread * t; },
    drawScreen(state: ScreenState) { render(state); texture.needsUpdate = true; },
    anchor(id: PartId, out: Vector3) { const [l, x, y, z] = anchors[id]; return l.localToWorld(out.set(x, y, z)); },
  };
}

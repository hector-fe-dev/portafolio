// Draws the display on a small canvas, then reduces it to two tones so it reads as real pixels.
import { senses } from './senses';
export const WIDTH = 160, HEIGHT = 80;
const X = WIDTH / 2, Y = 46, TAU = Math.PI * 2;
const ON = [222, 232, 255], OFF = [5, 8, 13];

export interface ScreenState { mode: number | 'boot' | 'sleep'; time: number; roll: number }

export function createScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH; canvas.height = HEIGHT;
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  const line = (...q: number[]) => { g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke(); };
  const ring = (x: number, y: number, r: number, a = 0, b = TAU) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), a, b); g.stroke(); };
  const dot = (x: number, y: number, r: number) => { g.beginPath(); g.arc(x, y, Math.max(r, 0), 0, TAU); g.fill(); };
  const text = (s: string, x: number, y: number, size: number, weight = 600) => { g.font = `${weight} ${size}px "Geist Variable", sans-serif`; g.fillText(s, x, y); };

  // The mark: nine dots, one per sense. Asleep, only the centre one breathes.
  function mark(t: number, asleep: boolean) {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const centre = r === 1 && c === 1, wave = Math.max(0, Math.sin(t * 2.2 - (r + c) * 0.6));
      dot(X - 12 + c * 12, 30 + r * 12 - (asleep ? 0 : 0), asleep ? (centre ? 2 + Math.sin(t * 1.4) * 1.5 : 1.2) : 2.4 + wave * 1.6);
    }
    text(asleep ? 'Sleeping' : 'Seal Nine', X, 72, 10, 500);
  }

  const draw: ((roll: number, t: number) => void)[] = [
    (_, t) => { dot(24, Y, 5); for (let i = 0; i < 5; i++) ring(24, Y, 12 + ((t * 30 + i * 24) % 120), -0.45, 0.45); },
    (_, t) => {
      g.strokeRect(X - 32, 26, 64, 40); g.strokeRect(X - 22, 37, 14, 12); line(X + 4, 40, X + 22, 40); line(X + 4, 48, X + 16, 48);
      const x = X + Math.sin(t * 2) * 46; line(x, 22, x, 70);
    },
    (_, t) => { for (let i = 0; i < 36; i++) { const h = 2 + 40 * Math.abs(Math.sin(i * 1.7 + t * 1.3) * Math.sin(i * 0.5 + t * 0.6)); g.fillRect(8 + i * 4.1, 72 - h, 2, h); } },
    (_, t) => {
      for (const r of [10, 20, 30]) ring(X, Y, r);
      const a = t * 1.5; line(X, Y, X + Math.cos(a) * 30, Y + Math.sin(a) * 30);
      [[0.6, 18], [2.4, 27], [4.3, 11], [5.4, 24]].forEach(([b, r]) => { const age = (((a - b) % TAU) + TAU) % TAU; if (age < 4) dot(X + Math.cos(b) * r, Y + Math.sin(b) * r, 3.5 - age * 0.6); });
    },
    (_, t) => { g.beginPath(); for (let x = -74; x <= 74; x++) g.lineTo(X + x, Y + Math.sin(x * 0.2 + t * 7) * 22 * Math.exp(-((x / 42) ** 2)) * (0.6 + 0.4 * Math.sin(t * 2.3))); g.stroke(); },
    (_, t) => { dot(X, Y, 9); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + t * 0.15, r = 24 + Math.sin(t * 2 + i) * 3; line(X + Math.cos(a) * 14, Y + Math.sin(a) * 14, X + Math.cos(a) * r, Y + Math.sin(a) * r); } },
    (_, t) => { text('21.4°', 38, Y, 22); g.beginPath(); for (let x = 74; x <= 152; x += 2) g.lineTo(x, Y + Math.sin(x * 0.08 + t * 0.6) * 10 + Math.sin(x * 0.21) * 3); g.stroke(); },
    (roll) => {
      g.save(); g.translate(X, Y); g.rotate(roll); line(-70, 0, 70, 0); g.restore();
      ring(X, Y, 12); dot(X - Math.max(-60, Math.min(60, roll * 130)), Y, 7);
      text(`${Math.abs(Math.round((roll * 180) / Math.PI))}°`, 140, 12, 12);
    },
    (roll) => {
      ring(X, Y, 28); g.save(); g.translate(X, Y); g.rotate(roll);
      g.beginPath(); g.moveTo(0, -24); g.lineTo(6, 0); g.lineTo(-6, 0); g.fill(); line(-5, 0, 0, 22, 5, 0); g.restore();
      text(`${(((Math.round((-roll * 180) / Math.PI)) % 360) + 360) % 360}°`, 138, 12, 12);
    },
  ];

  function render({ mode, time, roll }: ScreenState) {
    g.fillStyle = '#000'; g.fillRect(0, 0, WIDTH, HEIGHT);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.lineCap = g.lineJoin = 'round'; g.textBaseline = 'middle'; g.textAlign = 'center';
    if (typeof mode === 'number') { draw[mode](roll, time); g.textAlign = 'left'; text(senses[mode].name, 6, 10, 10, 500); }
    else mark(time, mode === 'sleep');
    const img = g.getImageData(0, 0, WIDTH, HEIGHT), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const c = d[i] > 100 ? ON : OFF; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    g.putImageData(img, 0, 0);
  }
  return { canvas, render };
}

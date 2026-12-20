export const senses = [
  { id: 'infrared', name: 'Infrared', text: 'Point it at any remote and press a button. Seal Nine learns the signal, saves it with a name and plays it back whenever you need it, from the TV to the air conditioner.' },
  { id: 'tags', name: 'Tags', text: 'Hold a card, a label or a key fob against the back. It reads the small chip inside and shows what kind it is and what it stores, without changing a thing.' },
  { id: 'radio', name: 'Radio', text: 'A live view of the airwaves. It scans the frequencies around you and draws which ones are busy, so you can watch garage doors, weather stations and car keys talk.' },
  { id: 'bluetooth', name: 'Bluetooth', text: 'Lists the devices nearby and how far away each one is. Walk around the room and watch them come closer, or fade as you leave them behind.' },
  { id: 'sound', name: 'Sound', text: 'A tiny microphone turns the noise in the room into a moving line. Loud moments rise, quiet ones settle, and you can see what you only half heard.' },
  { id: 'light', name: 'Light', text: 'Measures how bright a spot really is, not how bright it feels. Useful for plants, for photos and for finding the best desk by the window.' },
  { id: 'heat', name: 'Heat', text: 'Keeps an eye on the temperature and draws the last hour as a line. Leave it on a shelf and see how a room warms up and cools down.' },
  { id: 'level', name: 'Level', text: 'Lay it on a shelf or a picture frame and it tells you when it is straight. The bubble follows the real angle of the model. Drag it to tilt.' },
  { id: 'compass', name: 'Compass', text: 'Points north wherever you are and shows your heading in degrees. The needle follows the model on this page. Drag it to turn.' },
] as const;

export const parts = [
  { id: 'front', name: 'Aluminium front' },
  { id: 'buttons', name: 'Control pad' },
  { id: 'screen', name: 'Display' },
  { id: 'board', name: 'Main board' },
  { id: 'battery', name: 'Battery' },
  { id: 'back', name: 'Back shell' },
] as const;

// Where the device sits at each stop on the page. yaw, pitch and roll in radians;
// x and y as fractions of the view, measured from the centre; size relative to the default framing.
// dive: 0 to 1, how far the camera has flown into the display. line: 0 to 1, swaps the device for the three finishes.
export interface Pose { yaw: number; pitch: number; roll: number; x: number; y: number; size: number; alpha: number; open: number; dive: number; line: number }
const p = (yaw: number, pitch: number, roll: number, x = 0, y = 0, size = 1, alpha = 1, open = 0, dive = 0, line = 0): Pose => ({ yaw, pitch, roll, x, y, size, alpha, open, dive, line });
const sensePoses = [p(0.55, -0.1, -0.04), p(-0.25, -0.72, 0.08), p(-0.5, 0.1, 0.06), p(0.3, -0.3, 0.06), p(-0.1, 0.06, -0.03), p(0.42, 0.3, -0.04), p(-0.42, -0.36, -0.08), p(0, 0, 0), p(0, -0.8, 0)];

export const poses: Record<string, Pose> = {
  hero: p(-0.3, -0.16, 0.05, 0, 0.12, 1.3),
  statement: p(0.5, -0.45, 0.16, 0, 0.12, 0.85, 0),
  approach: p(0, 0, 0, 0, 0.12, 1.05),
  dive: p(0, 0, 0, 0, 0.12, 1.05, 1, 0, 1),
  ...Object.fromEntries(senses.map((s, i) => [s.id, { ...sensePoses[i], x: 0.02, y: 0.02, size: 0.92 }])),
  all: p(0.5, -0.5, 0.1, 0.02, 0.02, 0.92, 0),
  inside: p(-0.42, -0.92, 0.1, 0.25, 0.06, 1, 1, 1),
  finishes: p(0, 0, 0, 0, 0, 1, 1, 0, 0, 1),
  specs: p(-0.42 + Math.PI, -0.4, 0, 0, 0, 0.9, 0, 0, 0, 1),
  end: p(-0.3 + Math.PI * 2, -0.16, 0.05, 0, 0.12, 1.15),
};

/**
 * What the pieces of the film build. Every shape is a list of boxes: boards, tiles, studs and stones. The stage gives each piece
 * of one shape a place in the next, so the same pieces build all of them.
 *
 * The ground is at y = 0, the street is at positive z, and one unit is about four and a half feet of the house.
 */
import { PLANS } from '../data/plans.ts';

/** How many pieces there are. A shape with fewer hides the rest inside the others. */
export const COUNT = 1400;
/** x, y, z, color, width, height, depth, turn (a quaternion of four numbers). */
export const NUMBERS = 11;

/** The colors --c0 to --c6 of a field, see styles.scss. */
export const WALL = 0;
export const ROOF = 1;
export const WOOD = 2;
export const GROUND = 3;
/** Shines when the scene is lit from inside. */
export const GLASS = 4;
export const LEAF = 5;
export const DARK = 6;

type Turn = [x: number, y: number, z: number, w: number];
export type Piece = [x: number, y: number, z: number, color: number, width: number, height: number, depth: number, ...turn: Turn];

/** The same numbers every time, so that every visitor sees the same house. */
export function dice(seed: number): () => number {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

const STRAIGHT: Turn = [0, 0, 0, 1];
const aroundX = (a: number): Turn => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
const aroundY = (a: number): Turn => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
const aroundZ = (a: number): Turn => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
/** First the second turn, then the first one. */
const both = ([ax, ay, az, aw]: Turn, [bx, by, bz, bw]: Turn): Turn => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
];

/** A box by its middle. */
const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, turn: Turn = STRAIGHT): Piece => [x, y, z, color, w, h, d, ...turn];
/** A box by its edges. */
const block = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number): Piece =>
  box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, color);

/** Moves, turns and scales a finished group of pieces. */
function put(pieces: Piece[], x: number, z: number, { turn = 0, size = 1, y = 0 } = {}): Piece[] {
  const [c, s, q] = [Math.cos(turn), Math.sin(turn), aroundY(turn)];
  return pieces.map(([px, py, pz, color, w, h, d, ...own]) => [
    x + (px * c + pz * s) * size,
    y + py * size,
    z + (pz * c - px * s) * size,
    color,
    w * size,
    h * size,
    d * size,
    ...both(q, own),
  ]);
}

/** Cuts a length into pieces of about the same size. */
function cut(from: number, to: number, long: number): [number, number][] {
  const count = Math.max(1, Math.round((to - from) / long));
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, i) => [from + i * step, from + (i + 1) * step]);
}

// ---------------------------------------------------------------------------------------------------------- The house

type Hole = { a: number; b: number; y0: number; y1: number; door?: boolean };
type Face = { along: 'x' | 'z'; at: number; out: 1 | -1; a: number; b: number; y0: number; y1: number; holes: Hole[] };

/** Puts something on a face: from a to b along it, and `near` to `far` in front of it. */
const on = (face: Face, a: number, b: number, y0: number, y1: number, near: number, far: number, color: number): Piece => {
  const [n, f] = [face.at + near * face.out, face.at + far * face.out];
  return face.along === 'x' ? block(a, b, y0, y1, Math.min(n, f), Math.max(n, f), color) : block(Math.min(n, f), Math.max(n, f), y0, y1, a, b, color);
};

const HIGH = 0.15;
/** Boards one above the other, around the windows and doors. */
function boards(face: Face, color = WALL, long = 1.5): Piece[] {
  const all: Piece[] = [];
  const rows = Math.round((face.y1 - face.y0) / HIGH);
  for (let row = 0; row < rows; row++) {
    const [low, top] = [face.y0 + row * HIGH, face.y0 + (row + 1) * HIGH];
    let free: [number, number][] = [[face.a, face.b]];
    for (const hole of face.holes) {
      if (hole.y0 >= top - 0.02 || hole.y1 <= low + 0.02) continue;
      free = free.flatMap(([a, b]) => ([[a, Math.min(b, hole.a)], [Math.max(a, hole.b), b]] as [number, number][]).filter(([p, q]) => q - p > 0.02));
    }
    for (const [a, b] of free) for (const [p, q] of cut(a, b, long * (row % 2 ? 1 : 1.35))) all.push(on(face, p + 0.006, q - 0.006, low + 0.016, top, 0, 0.09, color));
  }
  return all;
}

/** Glass, a frame and a sill, or a door. */
function openings(face: Face): Piece[] {
  return face.holes.flatMap(({ a, b, y0, y1, door }) => {
    const frame = 0.07;
    const edge = [
      on(face, a, a + frame, y0, y1, 0, 0.13, WALL),
      on(face, b - frame, b, y0, y1, 0, 0.13, WALL),
      on(face, a, b, y1 - frame, y1, 0, 0.14, WALL),
    ];
    if (door) return [...edge, on(face, a + frame, b - frame, y0, y1 - frame, 0, 0.05, WOOD), on(face, b - 0.2, b - 0.15, y0 + 0.5, y0 + 0.66, 0.05, 0.1, WALL)];
    const middle = (a + b) / 2;
    return [
      ...edge,
      on(face, a - 0.05, b + 0.05, y0 - 0.03, y0 + 0.05, 0, 0.2, WALL),
      on(face, a + frame, middle, y0, y1 - frame, 0, 0.04, GLASS),
      on(face, middle, b - frame, y0, y1 - frame, 0, 0.04, GLASS),
      on(face, middle - 0.02, middle + 0.02, y0, y1 - frame, 0.03, 0.08, WALL),
      on(face, a + frame, b - frame, (y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02, 0.03, 0.08, WALL),
    ];
  });
}

type Roof = { x0: number; x1: number; z: number; run: number; eave: number; rise: number };
/** One half of a roof, front (1) or back (-1), as rows of shingles or as sheets of wood. */
function slope({ x0, x1, z, run, eave, rise }: Roof, side: 1 | -1, columns: number, rows: number, color = ROOF, keep: (column: number, row: number) => boolean = () => true): Piece[] {
  const angle = Math.atan2(rise, run);
  const long = Math.hypot(rise, run);
  const [w, d] = [(x1 - x0) / columns, long / rows];
  const all: Piece[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (!keep(column, row)) continue;
      const t = (row + 0.5) / rows;
      // Every row lies a little on the one below it.
      all.push(box(x0 + (column + 0.5) * w, eave + rise * t + 0.07, z + side * run * (1 - t), w * 0.97, 0.06, d * 1.16, color, aroundX(side * (angle - 0.07))));
    }
  }
  return all;
}
const rafter = ({ z, run, eave, rise }: Roof, side: 1 | -1, x: number, thick = 0.07): Piece =>
  box(x, eave + rise / 2 - 0.04, z + (side * run) / 2, thick, 0.15, Math.hypot(rise, run), WOOD, aroundX(side * Math.atan2(rise, run)));

const BASE = 0.24;
const TOP = BASE + 3;
const [LEFT, RIGHT, BACK, FRONT] = [-3, 2.2, -2, 2];
const MAIN: Roof = { x0: LEFT - 0.32, x1: RIGHT + 0.32, z: 0, run: 2.34, eave: TOP - 0.18, rise: 1.75 };
const GARAGE = { x0: RIGHT, x1: 4.9, z0: -1.7, z1: 1.6, top: BASE + 1.65 };
const LOW: Roof = { x0: RIGHT, x1: 5.15, z: -0.05, run: 1.92, eave: GARAGE.top - 0.12, rise: 0.95 };
const PORCH = { x0: LEFT, x1: 0.75, z: 3.05, top: BASE + 1.62 };

const FACES: Face[] = [
  {
    along: 'x', at: FRONT, out: 1, a: LEFT, b: RIGHT, y0: BASE, y1: TOP,
    holes: [
      { a: -2.6, b: -1.4, y0: BASE + 0.45, y1: BASE + 1.35 },
      { a: -0.55, b: 0.2, y0: BASE, y1: BASE + 1.35, door: true },
      { a: 1, b: 1.95, y0: BASE + 0.45, y1: BASE + 1.35 },
      { a: -2.5, b: -1.5, y0: BASE + 1.95, y1: BASE + 2.7 },
      { a: -0.7, b: 0.3, y0: BASE + 1.95, y1: BASE + 2.7 },
      { a: 1, b: 1.95, y0: BASE + 1.95, y1: BASE + 2.7 },
    ],
  },
  {
    along: 'x', at: BACK, out: -1, a: LEFT, b: RIGHT, y0: BASE, y1: TOP,
    holes: [
      { a: -2.4, b: -0.9, y0: BASE + 0.45, y1: BASE + 1.35 },
      { a: 0.4, b: 1.6, y0: BASE + 1.95, y1: BASE + 2.7 },
    ],
  },
  {
    along: 'z', at: LEFT, out: -1, a: BACK, b: FRONT, y0: BASE, y1: TOP,
    holes: [
      { a: -1.4, b: -0.4, y0: BASE + 0.45, y1: BASE + 1.35 },
      { a: 0.5, b: 1.4, y0: BASE + 0.45, y1: BASE + 1.35 },
      { a: -0.5, b: 0.5, y0: BASE + 1.95, y1: BASE + 2.7 },
    ],
  },
  { along: 'z', at: RIGHT, out: 1, a: BACK, b: FRONT, y0: BASE, y1: TOP, holes: [{ a: 0.5, b: 1.4, y0: BASE + 2.05, y1: BASE + 2.7 }] },
];

/** The triangle of boards under a roof, above a wall that ends at `low`. */
function gable(x: number, out: 1 | -1, low: number, { z, run, eave, rise }: Roof, color = WALL): Piece[] {
  const all: Piece[] = [];
  for (let y = low; y < eave + rise - 0.1; y += HIGH) {
    const half = run * (1 - (y + HIGH * 0.8 - eave) / rise) - 0.04;
    if (half < 0.06) break;
    for (const [a, b] of cut(z - half, z + half, 1.6)) all.push(block(Math.min(x, x + 0.09 * out), Math.max(x, x + 0.09 * out), y + 0.016, y + HIGH, a + 0.006, b - 0.006, color));
  }
  return all;
}

/** The lot: grass in squares, and a path to the street. */
function lot(columns = 14, rows = 10, w = 13.4, d = 9.4): Piece[] {
  const all: Piece[] = [];
  const [cw, cd] = [w / columns, d / rows];
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) all.push(box(0.5 + (c + 0.5) * cw - w / 2, -0.09, 0.4 + (r + 0.5) * cd - d / 2, cw * 0.985, 0.18, cd * 0.985, GROUND));
  }
  return all;
}
const path = (): Piece[] => [
  ...[3.95, 4.45, 4.95].map((z, i) => box(-0.18 + (i % 2) * 0.06, 0.02, z, 0.95, 0.06, 0.38, WALL)),
  ...cut(1.75, 5.05, 0.55).flatMap(([z0, z1]) => [box(2.98, 0.015, (z0 + z1) / 2, 1.12, 0.05, z1 - z0 - 0.03, WALL), box(4.13, 0.015, (z0 + z1) / 2, 1.12, 0.05, z1 - z0 - 0.03, WALL)]),
];

function tree(x: number, z: number, size: number, seed: number): Piece[] {
  const roll = dice(seed);
  const all = [box(x, 0.45 * size, z, 0.14 * size, 0.9 * size, 0.14 * size, WOOD)];
  for (let i = 0; i < 34; i++) {
    // Points spread evenly over a ball, a little smaller at the top.
    const up = 1 - (2 * (i + 0.5)) / 34;
    const angle = i * 2.39996;
    const far = Math.sqrt(1 - up * up) * (up > 0 ? 0.74 : 0.86) * size;
    const s = (0.42 + roll() * 0.2) * size;
    all.push(box(x + Math.cos(angle) * far * 0.72, (1.55 + up * 0.85) * size, z + Math.sin(angle) * far * 0.72, s, s, s, LEAF, both(aroundY(roll() * 3), aroundX(roll() * 0.8))));
  }
  return all;
}
const hedge = (x0: number, x1: number, z: number, seed: number): Piece[] => {
  const roll = dice(seed);
  return cut(x0, x1, 0.42).map(([a, b]) => box((a + b) / 2, 0.2 + roll() * 0.05, z, b - a + 0.06, 0.4 + roll() * 0.12, 0.42, LEAF, aroundY((roll() - 0.5) * 0.3)));
};

const foundation = (): Piece[] => [
  ...cut(LEFT, RIGHT, 0.9).flatMap(([a, b]) => cut(BACK, FRONT, 1).map(([c, d]) => block(a + 0.01, b - 0.01, 0, BASE, c + 0.01, d - 0.01, WALL))),
  ...cut(GARAGE.x0, GARAGE.x1, 0.9).flatMap(([a, b]) => cut(GARAGE.z0, GARAGE.z1, 1.1).map(([c, d]) => block(a + 0.01, b - 0.01, 0, BASE - 0.1, c + 0.01, d - 0.01, WALL))),
];

function porch(): Piece[] {
  const { x0, x1, z, top } = PORCH;
  const posts = [x0 + 0.1, x0 + 1.3, x1 - 1.12, x1 - 0.1];
  const angle = Math.atan2(0.5, 1.2);
  return [
    ...cut(x0, x1, 0.31).map(([a, b]) => block(a + 0.008, b - 0.008, 0.02, BASE - 0.02, FRONT + 0.09, z + 0.12, WOOD)),
    ...posts.map((x) => block(x - 0.065, x + 0.065, BASE - 0.02, top, z - 0.1, z + 0.03, WALL)),
    block(x0, x1, top, top + 0.14, z - 0.12, z + 0.05, WALL),
    // The railing leaves the way to the door open.
    ...[[posts[0]!, posts[1]!], [posts[1]!, posts[2]!]].flatMap(([a, b]) => [
      block(a! + 0.06, b! - 0.06, BASE + 0.52, BASE + 0.58, z - 0.08, z + 0.01, WALL),
      ...cut(a! + 0.08, b! - 0.08, 0.17).map(([p, q]) => box((p + q) / 2, BASE + 0.27, z - 0.035, 0.035, 0.5, 0.035, WALL)),
    ]),
    ...[0, 1].map((i) => block(-0.65, 0.3, 0, BASE - 0.08 - i * 0.09, z + 0.12 + i * 0.22, z + 0.34 + i * 0.22, WALL)),
    ...cut(x0 - 0.15, x1 + 0.15, 0.36).flatMap(([a, b]) =>
      [0, 1, 2, 3].map((row) => {
        const t = (row + 0.5) / 4;
        return box((a + b) / 2, top + 0.2 + 0.5 * t, FRONT + 0.09 + 1.2 * (1 - t), (b - a) * 0.97, 0.05, 0.39, ROOF, aroundX(angle - 0.06));
      }),
    ),
  ];
}

const DOOR = { a: GARAGE.x0 + 0.42, b: GARAGE.x1 - 0.42, y1: BASE + 1.22 };
function garage(): Piece[] {
  const { x0, x1, z0, z1, top } = GARAGE;
  const front: Face = { along: 'x', at: z1, out: 1, a: x0 + 0.09, b: x1, y0: BASE - 0.1, y1: top, holes: [{ a: DOOR.a, b: DOOR.b, y0: 0, y1: DOOR.y1 }] };
  const side: Face = { along: 'z', at: x1, out: 1, a: z0, b: z1, y0: BASE - 0.1, y1: top, holes: [{ a: -0.6, b: 0.5, y0: BASE + 0.55, y1: BASE + 1.2 }] };
  const back: Face = { along: 'x', at: z0, out: -1, a: x0, b: x1, y0: BASE - 0.1, y1: top, holes: [] };
  return [
    block(x0, x1 - 0.02, BASE - 0.1, top, z0 + 0.02, z1 - 0.02, DARK),
    ...boards(front),
    ...boards(side),
    ...boards(back),
    ...openings(side),
    ...cut(BASE - 0.1, DOOR.y1, 0.33).flatMap(([y0, y1]) => cut(DOOR.a, DOOR.b, 0.46).map(([a, b]) => on(front, a + 0.012, b - 0.012, y0 + 0.012, y1 - 0.012, 0, 0.04, WOOD))),
    ...gable(x1, 1, top, LOW),
    ...slope(LOW, 1, 8, 6),
    ...slope(LOW, -1, 8, 6),
  ];
}

const chimney = (): Piece[] => [
  ...cut(3.6, 5.4, 0.2).flatMap(([y0, y1], row) =>
    row % 2
      ? [block(-2.32, -2.06, y0 + 0.01, y1 - 0.01, -1.05, -0.55, WOOD), block(-2.04, -1.78, y0 + 0.01, y1 - 0.01, -1.05, -0.55, WOOD)]
      : [block(-2.32, -1.78, y0 + 0.01, y1 - 0.01, -1.05, -0.81, WOOD), block(-2.32, -1.78, y0 + 0.01, y1 - 0.01, -0.79, -0.55, WOOD)],
  ),
  block(-2.4, -1.7, 5.4, 5.5, -1.13, -0.47, WALL),
];

/** The finished house on its lot. */
function home(): Piece[] {
  return [
    ...lot(),
    ...path(),
    ...foundation(),
    block(LEFT + 0.02, RIGHT - 0.02, BASE, TOP, BACK + 0.02, FRONT - 0.02, DARK),
    ...FACES.flatMap((face) => [...boards(face), ...openings(face)]),
    ...[[LEFT, FRONT], [LEFT, BACK], [RIGHT, BACK], [RIGHT, FRONT]].map(([x, z]) => box(x!, (BASE + TOP) / 2, z!, 0.22, TOP - BASE, 0.22, WALL)),
    ...gable(LEFT, -1, TOP, MAIN),
    ...gable(RIGHT, 1, TOP, MAIN),
    ...slope(MAIN, 1, 16, 11),
    ...slope(MAIN, -1, 16, 11),
    box((LEFT + RIGHT) / 2, MAIN.eave + MAIN.rise + 0.12, 0, RIGHT - LEFT + 0.7, 0.09, 0.22, ROOF),
    ...porch(),
    ...garage(),
    ...chimney(),
    ...tree(-5, 1.5, 1.25, 3),
    ...tree(5.9, 3.2, 0.85, 5),
    ...tree(-4.3, -2.7, 1.5, 8),
    ...hedge(-5.6, -3.4, 4.3, 2),
    ...hedge(0.8, 2.1, 4.3, 4),
  ];
}

/** Studs and plates of one wall. */
function studs(face: Face, floors: [number, number][]): Piece[] {
  return floors.flatMap(([low, top]) => {
    const holes = face.holes.filter((hole) => hole.y0 < top && hole.y1 > low);
    const inHole = (at: number) => holes.some(({ a, b }) => at > a + 0.02 && at < b - 0.02);
    const spots = [...cut(face.a, face.b, 0.4).map(([a]) => a + 0.04), face.b - 0.04];
    return [
      ...cut(face.a, face.b, 1.4).flatMap(([a, b]) => [on(face, a, b, low, low + 0.07, -0.16, 0, WOOD), on(face, a, b, top - 0.09, top, -0.16, 0, WOOD)]),
      ...spots.filter((at) => !inHole(at)).map((at) => on(face, at - 0.032, at + 0.032, low + 0.07, top - 0.09, -0.16, 0, WOOD)),
      ...holes.flatMap(({ a, b, y0, y1, door }) => [
        on(face, a - 0.07, a, low + 0.07, top - 0.09, -0.16, 0, WOOD),
        on(face, b, b + 0.07, low + 0.07, top - 0.09, -0.16, 0, WOOD),
        on(face, a, b, y1, y1 + 0.13, -0.16, 0, WOOD),
        ...(door ? [] : [on(face, a, b, y0 - 0.07, y0, -0.16, 0, WOOD)]),
      ]),
    ];
  });
}

const FLOORS: [number, number][] = [[BASE, BASE + 1.5], [BASE + 1.62, TOP]];
const joists = (): Piece[] => cut(LEFT, RIGHT, 0.4).map(([a, b]) => block((a + b) / 2 - 0.035, (a + b) / 2 + 0.035, BASE + 1.5, BASE + 1.62, BACK, FRONT, WOOD));

/** A roof truss: two rafters, a tie and the parts between them. */
const truss = (roof: Roof, x: number): Piece[] => [
  rafter(roof, 1, x),
  rafter(roof, -1, x),
  block(x - 0.035, x + 0.035, roof.eave + 0.16, roof.eave + 0.28, roof.z - roof.run + 0.35, roof.z + roof.run - 0.35, WOOD),
  block(x - 0.03, x + 0.03, roof.eave + 0.28, roof.eave + roof.rise - 0.08, roof.z - 0.04, roof.z + 0.04, WOOD),
  ...([1, -1] as const).map((side) => box(x, roof.eave + 0.62, roof.z + side * roof.run * 0.24, 0.05, 0.08, 1.02, WOOD, aroundX(side * -0.82))),
];

const stack = (x: number, z: number, turn: number, rows: number): Piece[] =>
  put(
    Array.from({ length: rows }, (_, row) => [0, 1, 2, 3].map((i) => box(0, 0.05 + row * 0.1, (i - 1.5) * 0.17, 1.9, 0.08, 0.14, WOOD))).flat(),
    x,
    z,
    { turn },
  );

/** Only the wood: every part of the house, before anything is closed. */
function frame(): Piece[] {
  const { x0, x1, z0, z1, top } = GARAGE;
  const around: Face[] = [
    { along: 'x', at: z1, out: 1, a: x0, b: x1, y0: 0, y1: top, holes: [{ a: DOOR.a, b: DOOR.b, y0: 0, y1: DOOR.y1, door: true }] },
    { along: 'z', at: x1, out: 1, a: z0, b: z1, y0: 0, y1: top, holes: [{ a: -0.6, b: 0.5, y0: BASE + 0.55, y1: BASE + 1.2 }] },
    { along: 'x', at: z0, out: -1, a: x0, b: x1, y0: 0, y1: top, holes: [] },
  ];
  return [
    ...lot(),
    ...foundation(),
    ...FACES.flatMap((face) => studs(face, FLOORS)),
    // A wall between the rooms, and the braces that keep everything upright.
    ...studs({ along: 'z', at: -0.8, out: 1, a: BACK, b: FRONT, y0: BASE, y1: TOP, holes: [] }, FLOORS),
    ...joists(),
    ...cut(LEFT, RIGHT, 0.52).flatMap(([a, b]) => truss(MAIN, (a + b) / 2)),
    box((LEFT + RIGHT) / 2, MAIN.eave + MAIN.rise + 0.02, 0, RIGHT - LEFT + 0.6, 0.16, 0.06, WOOD),
    ...around.flatMap((face) => studs(face, [[BASE - 0.1, top]])),
    ...cut(LOW.x0, LOW.x1 - 0.2, 0.5).flatMap(([a, b]) => [rafter(LOW, 1, (a + b) / 2), rafter(LOW, -1, (a + b) / 2)]),
    ...[LEFT + 0.1, LEFT + 1.3, -0.37, 0.65].map((x) => block(x - 0.06, x + 0.06, 0, PORCH.top, PORCH.z - 0.1, PORCH.z + 0.02, WOOD)),
    block(PORCH.x0, PORCH.x1, PORCH.top, PORCH.top + 0.14, PORCH.z - 0.1, PORCH.z + 0.02, WOOD),
    ...stack(-4.7, 2.6, 0.2, 5),
    ...stack(-4.8, -0.4, 1.45, 3),
    ...stack(2.6, 4.1, -0.1, 4),
  ];
}

/** Halfway: the left part is closed and has its roof, the right part still shows the wood. */
function rising(): Piece[] {
  const done = -0.5;
  const partOf = (face: Face, a: number, b: number): Face => ({ ...face, a, b, holes: face.holes.filter((hole) => hole.a >= a - 0.01 && hole.b <= b + 0.01) });
  const [front, back, left, right] = FACES as [Face, Face, Face, Face];
  // The boards climb like stairs to the part that is still open.
  const climbing = (face: Face) => boards(face).filter(([x, y]) => x < done + 1.1 - (y - BASE) * 0.62);
  const poles = [-3.3, -2.05, -0.8, 0.45, 1.7];
  return [
    ...lot(),
    ...foundation(),
    block(LEFT + 0.02, done - 0.6, BASE, TOP, BACK + 0.02, FRONT - 0.02, DARK),
    ...climbing(partOf(front, LEFT, RIGHT)),
    ...climbing(partOf(back, LEFT, RIGHT)),
    ...openings({ ...front, holes: front.holes.filter((hole) => hole.b < done) }),
    ...boards(left),
    ...openings(left),
    ...gable(LEFT, -1, TOP, MAIN),
    ...studs(partOf(front, done, RIGHT), FLOORS),
    ...studs(partOf(back, done, RIGHT), FLOORS),
    ...studs(right, FLOORS),
    ...joists(),
    ...cut(LEFT, RIGHT, 0.52).flatMap(([a, b]) => truss(MAIN, (a + b) / 2)),
    ...slope(MAIN, 1, 16, 11, ROOF, (column, row) => column + row * 0.75 < 8.5),
    ...slope(MAIN, -1, 16, 11, ROOF, (column) => column < 9),
    ...foundationOfGarage(),
    // The scaffold in front.
    ...poles.flatMap((x) => [box(x, 1.75, FRONT + 0.55, 0.05, 3.5, 0.05, DARK), box(x, 1.75, FRONT + 1.15, 0.05, 3.5, 0.05, DARK), ...[1.35, 2.75].map((y) => box(x, y, FRONT + 0.85, 0.045, 0.045, 0.65, DARK))]),
    ...[1.42, 2.82].flatMap((y) => poles.slice(1).flatMap((x, i) => [0.66, 0.86, 1.06].map((z) => block(poles[i]! + 0.02, x - 0.02, y, y + 0.05, FRONT + z - 0.09, FRONT + z + 0.09, WOOD)))),
    ...[1.95, 3.35].flatMap((y) => poles.slice(1).map((x, i) => block(poles[i]!, x, y, y + 0.045, FRONT + 1.13, FRONT + 1.17, DARK))),
    ...ladder(1.1, 0, FRONT + 1.55, 1.75),
    ...stack(4.2, 3.4, 0.35, 5),
    ...stack(-5.1, 0.6, 1.5, 4),
    ...tree(-4.3, -2.7, 1.5, 8),
    // Shingles that wait for their turn.
    ...Array.from({ length: 24 }, (_, i) => box(2.9 + (i % 3) * 0.42, 0.04 + Math.floor(i / 6) * 0.07, 4.35 + (Math.floor(i / 3) % 2) * 0.36, 0.39, 0.06, 0.33, ROOF)),
  ];
}
const foundationOfGarage = (): Piece[] => {
  const { x0, x1, z0, z1, top } = GARAGE;
  return studs({ along: 'z', at: x1, out: 1, a: z0, b: z1, y0: 0, y1: top, holes: [] }, [[BASE - 0.1, top]]);
};
const ladder = (x: number, y: number, z: number, high: number): Piece[] => {
  const lean = -0.28;
  const at = (t: number, dx: number, w: number, h: number): Piece => box(x + dx, y + t * Math.cos(lean), z + t * Math.sin(lean), w, h, 0.05, WOOD, aroundX(lean));
  return [at(high / 2, -0.2, 0.05, high), at(high / 2, 0.2, 0.05, high), ...cut(0.1, high, 0.22).map(([a]) => at(a + 0.1, 0, 0.4, 0.045))];
};

// ------------------------------------------------------------------------------------------------------- The other shapes

/** The first floor of Alder House, with low walls: the same plan that the page of plans draws. */
function plan(): Piece[] {
  const { rooms, doors, stairs } = PLANS[0]!.floors[0]!;
  const scale = 0.168;
  const [mx, my] = [31, 14];
  const X = (x: number) => (x - mx) * scale;
  const Z = (y: number) => (y - my) * scale;
  const all: Piece[] = [];
  const [columns, rows, w, d] = [15, 8, 12, 6.4];
  // The sheet of paper, and the desk under it.
  for (let c = 0; c < columns; c++) for (let r = 0; r < rows; r++) all.push(box((c + 0.5) * (w / columns) - w / 2, 0.03, (r + 0.5) * (d / rows) - d / 2, w / columns, 0.06, d / rows, GROUND));

  // Every edge of a room, in steps of a foot, once. Doors and passages stay open.
  const walls = new Set<string>();
  const outer = new Map<string, number>();
  const edges = ([, x, y, rw, rh]: (typeof rooms)[number]) => [
    ...Array.from({ length: rw }, (_, i) => [`h,${x + i},${y}`, `h,${x + i},${y + rh}`]).flat(),
    ...Array.from({ length: rh }, (_, i) => [`v,${x},${y + i}`, `v,${x + rw},${y + i}`]).flat(),
  ];
  for (const room of rooms) for (const edge of edges(room)) (walls.add(edge), outer.set(edge, (outer.get(edge) ?? 0) + 1));
  for (const [first, second, open] of doors) {
    const theirs = new Set(edges(rooms[second]!));
    const shared = edges(rooms[first]!).filter((edge) => theirs.has(edge));
    const [from, to] = open ? [1, shared.length - 1] : [1, 4];
    shared.slice(from, to).forEach((edge) => walls.delete(edge));
  }
  for (const x of [20, 21, 22]) walls.delete(`h,${x},28`);
  for (let x = 43; x < 59; x++) walls.delete(`h,${x},28`);
  // Walls become longer pieces, so that they look like walls and not like beads.
  const taken = new Set<string>();
  for (const edge of walls) {
    if (taken.has(edge)) continue;
    const [way, sx, sy] = edge.split(',') as [string, string, string];
    let [x, y, long] = [Number(sx), Number(sy), 1];
    const name = (n: number) => (way === 'h' ? `h,${x + n},${y}` : `v,${x},${y + n}`);
    if (walls.has(name(-1)) && !taken.has(name(-1))) {
      while (walls.has(name(-1)) && !taken.has(name(-1))) way === 'h' ? x-- : y--;
    }
    while (long < 3 && walls.has(name(long)) && !taken.has(name(long)) && outer.get(name(long)) === outer.get(name(0))) long++;
    for (let n = 0; n < long; n++) taken.add(name(n));
    const isOuter = outer.get(name(0)) === 1;
    const thick = isOuter ? 0.13 : 0.08;
    const high = isOuter ? 0.62 : 0.52;
    all.push(
      way === 'h'
        ? box(X(x + long / 2), 0.06 + high / 2, Z(y), long * scale + thick * 0.98, high, thick, WALL)
        : box(X(x), 0.06 + high / 2, Z(y + long / 2), thick, high, long * scale + thick * 0.98, WALL),
    );
  }

  const thing = (x: number, y: number, tw: number, th: number, high: number, color: number, low = 0) => all.push(block(X(x), X(x + tw), 0.06 + low, 0.06 + low + high, Z(y), Z(y + th), color));
  for (const [, x, y, rw, rh, kind] of rooms) {
    if (kind === 'bed') {
      thing(x + 3.5, y + 0.8, 6, 7.4, 0.2, WOOD);
      thing(x + 3.7, y + 2.9, 5.6, 5.2, 0.1, WALL, 0.18);
      thing(x + 3.9, y + 1.1, 2.4, 1.5, 0.12, WALL, 0.2);
      thing(x + 6.7, y + 1.1, 2.4, 1.5, 0.12, WALL, 0.2);
    } else if (kind === 'living') {
      thing(x + 1.1, y + 3.5, 1.2, 8, 0.4, LEAF);
      thing(x + 2.3, y + 3.5, 2.2, 3.9, 0.22, LEAF);
      thing(x + 2.3, y + 7.6, 2.2, 3.9, 0.22, LEAF);
      thing(x + 6.4, y + 5.5, 2.4, 4, 0.16, WOOD);
      thing(x + 5.3, y + 2.6, 8, 9.8, 0.015, ROOF);
    } else if (kind === 'dining') {
      thing(x + 3, y + 4.4, 6, 3.4, 0.26, WOOD);
      for (const i of [0, 1, 2]) (thing(x + 3.4 + i * 2, y + 2.8, 1.2, 1.2, 0.2, ROOF), thing(x + 3.4 + i * 2, y + 8.2, 1.2, 1.2, 0.2, ROOF));
    } else if (kind === 'kitchen') {
      thing(x + 0.6, y + 0.6, rw - 3, 2.2, 0.3, WOOD);
      thing(x + 0.6, y + 2.8, 2.2, rh - 6, 0.3, WOOD);
      thing(x + 5.4, y + 5.4, 6.4, 2.4, 0.32, ROOF);
      thing(x + 6, y + 0.8, 2, 1.7, 0.03, DARK, 0.3);
    } else if (kind === 'bath') {
      thing(x + 0.7, y + 0.7, rw - 1.4, 2.4, 0.18, GLASS);
      thing(x + rw - 2.2, y + 4.4, 1.5, 1.7, 0.2, WALL);
    } else if (kind === 'util') {
      thing(x + rw - 2.8, y + 0.7, 2.2, 2.2, 0.3, DARK);
    } else if (kind === 'garage') {
      for (const cx of [x + 3, x + 12.6]) {
        thing(cx, y + 5, 6.2, 14, 0.2, ROOF, 0.05);
        thing(cx + 0.6, y + 8.4, 5, 7, 0.16, GLASS, 0.25);
        for (const wy of [6.6, 15.4]) (thing(cx - 0.15, y + wy, 0.7, 2, 0.14, DARK), thing(cx + 5.65, y + wy, 0.7, 2, 0.14, DARK));
      }
    }
  }
  if (stairs) {
    const [sx, sy, sw, sh] = stairs;
    for (let i = 0; i < 9; i++) thing(sx, sy + (i * sh) / 9, sw, sh / 9 - 0.12, 0.06 + i * 0.055, WOOD);
  }
  // A pencil beside the plan, and a ruler.
  const pencil = put([...cut(-1.6, 1.4, 0.5).map(([a, b]) => block(a, b, 0, 0.16, -0.08, 0.08, ROOF)), block(1.4, 1.62, 0.02, 0.14, -0.06, 0.06, WALL), block(1.62, 1.74, 0.05, 0.11, -0.03, 0.03, DARK), block(-1.78, -1.6, 0, 0.16, -0.08, 0.08, DARK)], 3.2, 4, { turn: 0.16 });
  const ruler = put([...cut(-2.2, 2.2, 0.55).map(([a, b]) => block(a, b, 0, 0.05, -0.24, 0.24, WOOD)), ...cut(-2.15, 2.15, 0.215).map(([a], i) => block(a, a + 0.03, 0.05, 0.065, i % 5 ? 0.12 : 0.02, 0.24, DARK))], -2.7, 4.05, { turn: -0.05 });
  return [...all, ...pencil, ...ruler];
}

/** One hard hat, made of plates. */
function hat(color: number, stripe: number): Piece[] {
  const all: Piece[] = [];
  const [rx, ry, rz] = [1.28, 1.22, 1.52];
  const rings = 9;
  for (let ring = 0; ring < rings; ring++) {
    const up = ((ring + 0.5) / rings) * (Math.PI / 2);
    const around = Math.max(5, Math.round(30 * Math.cos(up)));
    for (let i = 0; i < around; i++) {
      const a = ((i + (ring % 2) / 2) / around) * Math.PI * 2;
      const [x, y, z] = [Math.cos(up) * Math.sin(a) * rx, Math.sin(up) * ry, Math.cos(up) * Math.cos(a) * rz];
      const wide = ((Math.PI * 2 * Math.cos(up) * (rx + rz)) / 2 / around) * 1.08;
      all.push(box(x, y + 0.12, z, wide, (Math.PI / 2 / rings) * 1.36 * 1.1, 0.1, color, both(aroundY(Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz)), aroundX(-up))));
    }
  }
  // The brim is longest over the eyes.
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const peak = Math.max(0, Math.cos(a)) ** 2;
    const out = 0.16 + peak * 0.42;
    all.push(box(Math.sin(a) * (rx + out / 2), 0.1 - peak * 0.05, Math.cos(a) * (rz + out / 2), 0.23, 0.08, out + 0.16, color, both(aroundY(a), aroundX(peak * 0.16))));
  }
  // The band around it, and the ridges over the top.
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    all.push(box(Math.sin(a) * (rx + 0.035), 0.27, Math.cos(a) * (rz + 0.035), 0.32, 0.14, 0.06, stripe, aroundY(Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz))));
  }
  for (const x of [-0.34, 0, 0.34]) {
    for (let i = 0; i < 13; i++) {
      const a = -1.12 + (i / 12) * 2.24;
      const near = Math.sqrt(1 - (x / rx) ** 2);
      all.push(box(x, Math.cos(a) * ry * near + 0.2, Math.sin(a) * rz * near, 0.17, 0.2, 0.31, stripe, aroundX(a)));
    }
  }
  return all;
}

/** Three hats, a hammer and a level: the people who build. */
function crew(): Piece[] {
  const hammer: Piece[] = [
    ...cut(-1.5, 1.05, 0.32).map(([a, b]) => block(a, b, 0.06, 0.24, -0.09, 0.09, WOOD)),
    block(1, 1.34, 0.02, 0.32, -0.42, 0.44, DARK),
    block(1.02, 1.32, 0, 0.34, 0.44, 0.66, DARK),
    box(1.14, 0.16, -0.62, 0.2, 0.12, 0.46, DARK, aroundY(0.3)),
  ];
  const level: Piece[] = [
    ...cut(-1.7, 1.7, 0.42).map(([a, b]) => block(a, b, 0, 0.42, -0.1, 0.1, LEAF)),
    ...[-1.2, 0, 1.2].flatMap((x) => [block(x - 0.2, x + 0.2, 0.12, 0.32, 0.1, 0.13, GLASS), block(x - 0.05, x + 0.05, 0.13, 0.31, 0.12, 0.145, DARK)]),
  ];
  return [
    ...put(hat(WALL, ROOF), 0.1, 0.5, { turn: 0.35, size: 1.32 }),
    ...put(hat(LEAF, WALL), -3.1, -1.5, { turn: 0.75, size: 1.08 }),
    ...put(hat(DARK, WALL), 3.2, -1.5, { turn: -0.2, size: 1.08 }),
    ...put(hammer, -2.7, 2.6, { turn: 0.5, size: 1.05 }),
    ...put(level, 2.9, 2.5, { turn: -0.32, size: 1.05 }),
  ];
}

/** A camera, and three pictures of the house. */
function camera(): Piece[] {
  const all: Piece[] = [];
  const s = 0.34;
  const [nx, ny, nz] = [15, 9, 5];
  for (let x = 0; x < nx; x++) {
    for (let y = 0; y < ny; y++) {
      for (let z = 0; z < nz; z++) {
        const edges = [x === 0 || x === nx - 1, y === 0 || y === ny - 1, z === 0 || z === nz - 1].filter(Boolean).length;
        const isCorner = (x === 0 || x === nx - 1) && (z === 0 || z === nz - 1);
        if (!edges || isCorner) continue;
        all.push(box((x - (nx - 1) / 2) * s, 0.2 + (y + 0.5) * s, (z - (nz - 1) / 2) * s, s * 0.97, s * 0.97, s * 0.97, y >= ny - 2 || y === 0 ? DARK : WALL));
      }
    }
  }
  const [cy, z0] = [1.72, (nz * s) / 2];
  const ring = (radius: number, from: number, to: number, count: number, color: number, thick = 0.2) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      all.push(box(Math.cos(a) * radius, cy + Math.sin(a) * radius, z0 + (from + to) / 2, thick, ((Math.PI * 2 * radius) / count) * 1.12, to - from, color, aroundZ(a)));
    }
  };
  ring(1.22, 0, 0.28, 30, DARK);
  ring(1.06, 0.2, 0.75, 28, WALL);
  ring(1.0, 0.7, 1.12, 28, DARK);
  ring(0.86, 1.02, 1.18, 24, ROOF, 0.1);
  ring(0.68, 0.72, 0.86, 18, GLASS, 0.3);
  ring(0.36, 0.76, 0.92, 10, GLASS, 0.34);
  all.push(box(0, cy, z0 + 0.86, 0.42, 0.42, 0.16, DARK), box(0.32, cy + 0.36, z0 + 1, 0.16, 0.16, 0.06, WALL, aroundZ(0.8)));
  const top = 0.2 + ny * s;
  // The shutter, the dial, the finder and the flash.
  all.push(box(-1.85, top + 0.06, 0, 0.62, 0.12, 0.62, WALL), box(-1.85, top + 0.17, 0, 0.44, 0.14, 0.44, ROOF), box(1.9, top + 0.1, 0, 0.7, 0.2, 0.7, WALL), box(1.9, top + 0.22, 0, 0.5, 0.05, 0.5, DARK));
  for (const [i, w] of [1.9, 1.7, 1.5, 1.25].entries()) all.push(box(0, top + 0.09 + i * 0.17, 0, w, 0.165, 1.35 - i * 0.12, i === 3 ? DARK : WALL));
  all.push(box(0, top + 0.32, 0.7, 0.86, 0.34, 0.06, GLASS), box(2.05, top - 0.34, z0 + 0.03, 0.44, 0.26, 0.08, GLASS), box(-2.05, 2.3, z0 + 0.03, 0.16, 0.16, 0.08, ROOF));

  const picture = (stage: number): Piece[] => {
    const parts = [block(-0.95, 0.95, 0, 0.05, -1.08, 1.08, WALL), block(-0.8, 0.8, 0.05, 0.075, -0.94, 0.56, stage === 1 ? LEAF : GROUND), block(-0.8, 0.8, 0.075, 0.09, 0.24, 0.56, DARK)];
    const roof = [0, 1, 2, 3, 4].map((i) => block(-0.55 + i * 0.11, 0.55 - i * 0.11, 0.075, 0.1, -0.24 - i * 0.1, -0.14 - i * 0.1, stage > 1 ? ROOF : WOOD));
    const wall = stage ? [block(-0.42, 0.42, 0.075, 0.1, -0.14, 0.24, stage > 1 ? WALL : WOOD), block(-0.1, 0.1, 0.1, 0.11, 0.0, 0.24, DARK)] : [];
    return [...parts, ...wall, ...(stage ? roof : [block(-0.5, 0.5, 0.075, 0.1, 0.16, 0.26, WALL)])];
  };
  return [...all, ...put(picture(0), -3.2, 2.5, { turn: 0.38 }), ...put(picture(1), -0.4, 3.4, { turn: -0.12 }), ...put(picture(2), 2.5, 2.9, { turn: -0.42 })];
}

/** Two bubbles of a conversation. */
function talk(): Piece[] {
  const s = 0.32;
  /** A picture of characters becomes blocks: each character is a color. */
  const bubble = (nx: number, ny: number, tail: 1 | -1, color: number): Piece[] => {
    const all: Piece[] = [];
    for (let x = 0; x < nx; x++) {
      for (let y = 0; y < ny; y++) {
        const [ex, ey] = [Math.min(x, nx - 1 - x), Math.min(y, ny - 1 - y)];
        if (ex + ey < 2) continue;
        for (const z of [0, 1]) all.push(box((x - (nx - 1) / 2) * s, (y + 0.5) * s, (z - 0.5) * s, s * 0.965, s * 0.965, s * 0.965, color));
      }
    }
    for (const [row, wide] of [3, 2, 1].entries()) {
      for (let i = 0; i < wide; i++) for (const z of [0, 1]) all.push(box(tail * ((nx - 1) / 2 - 2 - i) * s, -(row + 0.5) * s, (z - 0.5) * s, s * 0.965, s * 0.965, s * 0.965, color));
    }
    return all;
  };
  const line = (x0: number, x1: number, y: number, color: number): Piece[] => cut(x0, x1, 0.4).map(([a, b]) => block(a, b, y - 0.1, y + 0.1, s - 0.02, s + 0.1, color));
  const first = [...bubble(17, 10, -1, WALL), ...line(-2, 1.9, 2.45, DARK), ...line(-2, 1.2, 1.85, DARK), ...line(-2, 1.6, 1.25, DARK), ...line(-2, -0.6, 0.65, ROOF)];
  const mark = [
    ...[0, 1, 2].map((i) => box(-0.62 + i * 0.2, 1.22 - i * 0.2, s + 0.08, 0.32, 0.32, 0.18, WALL, aroundZ(Math.PI / 4))),
    ...[0, 1, 2, 3, 4].map((i) => box(-0.02 + i * 0.2, 1.02 + i * 0.2, s + 0.08, 0.32, 0.32, 0.18, WALL, aroundZ(Math.PI / 4))),
  ];
  const second = [...bubble(11, 8, 1, LEAF), ...mark];
  return [
    ...put(first, -0.8, -0.7, { turn: 0.2, y: 2.35 }),
    ...put(second, 2.1, 1.7, { turn: -0.22, y: 0.98 }),
    // The house they talk about.
    ...put(
      [
        block(-1.1, 1.1, 0, 0.12, -0.9, 0.9, GROUND),
        block(-0.75, 0.75, 0.12, 0.95, -0.55, 0.55, WALL),
        ...slope({ x0: -0.85, x1: 0.85, z: 0, run: 0.72, eave: 0.88, rise: 0.6 }, 1, 6, 4),
        ...slope({ x0: -0.85, x1: 0.85, z: 0, run: 0.72, eave: 0.88, rise: 0.6 }, -1, 6, 4),
        ...gable(0.72, 1, 0.94, { x0: 0, x1: 0, z: 0, run: 0.66, eave: 0.86, rise: 0.6 }),
        ...gable(-0.72, -1, 0.94, { x0: 0, x1: 0, z: 0, run: 0.66, eave: 0.86, rise: 0.6 }),
        block(-0.12, 0.16, 0.12, 0.62, 0.55, 0.6, WOOD),
        block(-0.6, -0.28, 0.4, 0.7, 0.55, 0.59, GLASS),
        block(0.32, 0.62, 0.4, 0.7, 0.55, 0.59, GLASS),
      ],
      -2.6,
      2.3,
      { turn: 0.45, size: 1.15 },
    ),
  ];
}

/** Before the start: everything that was delivered lies on the lot. */
function delivery(): Piece[] {
  const roll = dice(12);
  const all = lot();
  const piles = [[-3.9, 1.2, 0.3], [-1.3, -1.6, 1.4], [1.2, 1.4, -0.2], [3.6, -1.2, 1.2], [-3.4, -2.4, 0.1], [4.4, 2.6, 0.5], [-0.8, 3.3, 0.05]] as const;
  for (const [n, [x, z, turn]] of piles.entries()) {
    const color = [WOOD, WALL, ROOF, WOOD, LEAF, WALL, WOOD][n]!;
    const part: Piece[] = [];
    for (let row = 0; row < 7; row++) for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) part.push(box((k - 1) * 0.78, 0.07 + row * 0.13, (i - 2) * 0.25 + (roll() - 0.5) * 0.02, 0.74, 0.11, 0.22, color));
    all.push(...put(part, x, z, { turn }));
  }
  return all;
}

export type Shape = 'delivery' | 'home' | 'plan' | 'crew' | 'frame' | 'camera' | 'talk' | 'rising';
export const SHAPES: Record<Shape, () => Piece[]> = { delivery, home, plan, crew, frame, camera, talk, rising };

/** From where a shape is looked at: how far away, from which side and how high, and the point in the middle. */
export type View = { far: number; turn: number; tilt: number; x: number; y: number };
export const VIEWS: Record<Shape, View> = {
  delivery: { far: 27, turn: -0.5, tilt: 0.42, x: 0.4, y: 1.2 },
  home: { far: 26, turn: -0.55, tilt: 0.27, x: 0.4, y: 1.9 },
  plan: { far: 25, turn: 0.32, tilt: 0.86, x: 0, y: 0 },
  crew: { far: 21, turn: 0.18, tilt: 0.34, x: 0, y: 0.9 },
  frame: { far: 26, turn: 0.55, tilt: 0.24, x: 0.4, y: 1.9 },
  camera: { far: 20.5, turn: -0.42, tilt: 0.36, x: 0, y: 1.3 },
  talk: { far: 20, turn: 0.22, tilt: 0.14, x: 0, y: 2.6 },
  rising: { far: 26, turn: -0.5, tilt: 0.24, x: 0.4, y: 1.9 },
};

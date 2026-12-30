import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import type { Floor, Plan, Room, Side } from '../data/plans.ts';

type Edge = { across: boolean; at: number; a: number; b: number; into: 1 | -1 };

const round = (n: number) => Math.round(n * 100) / 100;
const isOutside = (room: Room) => room[5] === 'porch';
const line = ({ across, at }: Edge, a: number, b: number) => (across ? `M${round(a)} ${at}H${round(b)}` : `M${at} ${round(a)}V${round(b)}`);
const rect = (x: number, y: number, w: number, h: number, corner = 0.3) => `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${corner}"/>`;

/** The parts of one side of a room that no other room touches. */
function free(room: Room, side: Side, rooms: Room[]): Edge[] {
  const [, x, y, w, h] = room;
  const across = side === 'N' || side === 'S';
  const at = { N: y, S: y + h, W: x, E: x + w }[side];
  let parts: [number, number][] = [across ? [x, x + w] : [y, y + h]];
  for (const other of rooms) {
    if (other === room || isOutside(other)) continue;
    const [, ox, oy, ow, oh] = other;
    if ({ N: oy + oh, S: oy, W: ox + ow, E: ox }[side] !== at) continue;
    const [a, b] = across ? [ox, ox + ow] : [oy, oy + oh];
    parts = parts.flatMap(([p, q]) => ([[p, Math.min(q, a)], [Math.max(p, b), q]] as [number, number][]).filter(([m, n]) => n - m > 0.01));
  }
  return parts.map(([a, b]) => ({ across, at, a, b, into: side === 'S' || side === 'E' ? -1 : 1 }));
}

/** The wall between two rooms. */
function shared([, ax, ay, aw, ah]: Room, [, bx, by, bw, bh]: Room): Edge | null {
  for (const [at, near, into] of [[ax + aw, bx, 1], [ax, bx + bw, -1]] as const) {
    const [a, b] = [Math.max(ay, by), Math.min(ay + ah, by + bh)];
    if (at === near && b > a) return { across: false, at, a, b, into };
  }
  for (const [at, near, into] of [[ay + ah, by, 1], [ay, by + bh, -1]] as const) {
    const [a, b] = [Math.max(ax, bx), Math.min(ax + aw, bx + bw)];
    if (at === near && b > a) return { across: true, at, a, b, into };
  }
  return null;
}

/** An open door and its swing. */
function leaf({ across, at, into }: Edge, a: number, w: number): string {
  return across
    ? `M${a} ${at}v${into * w}A${w} ${w} 0 0 ${into > 0 ? 0 : 1} ${round(a + w)} ${at}`
    : `M${at} ${a}h${into * w}A${w} ${w} 0 0 ${into > 0 ? 1 : 0} ${at} ${round(a + w)}`;
}

function furniture([, x, y, w, h, kind]: Room): string {
  switch (kind) {
    case 'bed': {
      const [bw, bh] = [Math.min(5.5, w - 4), Math.min(6.6, h - 3)];
      const [bx, by] = [x + (w - bw) / 2, y + 0.7];
      return rect(bx, by, bw, bh) + rect(bx + 0.4, by + 0.4, bw / 2 - 0.6, 1.4) + rect(bx + bw / 2 + 0.2, by + 0.4, bw / 2 - 0.6, 1.4);
    }
    case 'living':
      return rect(x + 1, y + h / 2 - 3.5, 3, 7, 0.5) + rect(x + 1, y + h / 2 - 3.5, 1, 7, 0.4) + rect(x + 5.3, y + h / 2 - 1.8, 2.2, 3.6, 0.2);
    case 'dining':
      return rect(x + w / 2 - 2.6, y + 1.6, 5.2, 3) + [0, 1, 2].map((i) => rect(x + w / 2 - 2.3 + i * 1.7, y + 0.6, 1.2, 0.7) + rect(x + w / 2 - 2.3 + i * 1.7, y + 4.9, 1.2, 0.7)).join('');
    case 'kitchen':
      return `<path d="M${x + 0.5} ${y + h - 3}V${y + 0.5}H${x + w - 1}V${y + 2.5}H${x + 2.5}V${y + h - 3}Z"/>${rect(x + 5, y + 4.4, Math.min(7, w - 7), 2.2, 0.2)}`;
    case 'bath':
      return `${rect(x + 0.6, y + 0.6, w > h ? 5 : 2.5, w > h ? 2.5 : 5, 0.8)}<circle cx="${x + w - 1.4}" cy="${y + 1.6}" r=".8"/>`;
    case 'garage':
      return (w > 21 ? [2.5, 12.5] : [w / 2 - 3.2]).map((left) => rect(x + left, y + h / 2 - 5, 6.4, 14, 1.8)).join('');
    default:
      return '';
  }
}

const NAME_AT: Partial<Record<Room[5], number>> = { bed: 0.8, living: 0.5, dining: 0.72, kitchen: 0.76, bath: 0.78, garage: 0.14 };
function name([text, x, y, w, h, kind]: Room, stairs: Floor['stairs']): string {
  const isTight = w < 9 || h < 6 || (kind === 'hall' && w < 11);
  const words = isTight && text.length * 0.56 > w - 0.6 ? text.split(' ') : [text];
  const cy = Math.min(y + h * (isTight ? (kind === 'bath' ? 0.74 : 0.52) : (NAME_AT[kind] ?? 0.5)), y + h - (isTight ? 0.7 : 2.5));
  let cx = x + w / 2 + (kind === 'living' && w > 12 ? 3 : 0);
  // The name stands beside the stairs, on the wider side.
  if (stairs && stairs[0] >= x && stairs[0] < x + w && stairs[1] >= y && stairs[1] < y + h) {
    const [left, right] = [stairs[0] - x, x + w - stairs[0] - stairs[2]];
    cx = left > right ? x + left / 2 : x + w - right / 2;
  }
  const lines = words.map((word, i) => `<tspan x="${round(cx)}" dy="${i ? 1.2 : 0}">${word}</tspan>`).join('');
  return `<text x="${round(cx)}" y="${round(cy)}" font-size="${isTight ? 1.05 : 1.4}">${lines}${isTight ? '' : `<tspan class="size" x="${round(cx)}" dy="1.7" font-size="1.15">${w}′ × ${h}′</tspan>`}</text>`;
}

/** Draws one floor from the sizes of its rooms: walls, doors, windows, furniture, names and the size of the whole. */
export function drawFloor(plan: Plan, index: number): string {
  const { rooms, doors, way, stairs, name: floorName } = plan.floors[index]!;
  const solid = rooms.filter((room) => !isOutside(room));
  const xs = rooms.flatMap((room) => [room[1], room[1] + room[3]]);
  const ys = rooms.flatMap((room) => [room[2], room[2] + room[4]]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let [shell, gaps, wide, swing, glass, steps] = ['', '', '', '', '', ''];
  const walls = solid.map(([, x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('');

  for (const [first, second, open] of doors) {
    const edge = shared(rooms[first]!, rooms[second]!);
    if (!edge) continue;
    const long = edge.b - edge.a;
    if (open) {
      const w = Math.min(long - 1.6, long * 0.72);
      gaps += line(edge, edge.a + (long - w) / 2, edge.a + (long + w) / 2);
    } else {
      const w = Math.min(2.8, long - 0.4);
      const a = round(edge.a + (long < 4 ? 0.2 : 0.8));
      gaps += line(edge, a, a + w);
      swing += leaf(edge, a, w);
    }
  }
  let front: { at: number; a: number; side: Side } | null = null;
  if (way) {
    const [room, side, along] = way;
    const edge = free(rooms[room]!, side, rooms)[0]!;
    const a = round(edge.a + (edge.b - edge.a) * along - 1.7);
    front = { at: edge.at, a, side };
    wide += line(edge, a, a + 3.4);
    swing += leaf(edge, a, 3.4);
  }
  for (const room of solid) {
    for (const side of ['N', 'S', 'W', 'E'] as const) {
      for (const edge of free(room, side, solid)) {
        shell += line(edge, edge.a, edge.b);
        const long = edge.b - edge.a;
        let part = '';
        if (room[5] === 'garage') {
          const w = Math.min(long - 4, 17);
          if (side === 'S') part = line(edge, edge.a + (long - w) / 2, edge.a + (long + w) / 2);
        } else if (long >= 4.5) {
          let { a, b } = edge;
          if (front && edge.at === front.at && side === front.side && front.a >= a && front.a < b) {
            if (front.a - a > b - front.a - 3.4) b = front.a - 0.5;
            else a = front.a + 4;
          }
          const w = Math.min(room[5] === 'bath' ? 3 : 8, (b - a) * 0.6);
          if (w >= 2) part = line(edge, (a + b) / 2 - w / 2, (a + b) / 2 + w / 2);
        }
        wide += part;
        glass += part;
      }
    }
  }
  if (stairs) {
    const [x, y, w, h, across] = stairs;
    const count = Math.round((across ? w : h) / 0.9);
    steps = `M${x} ${y}h${w}v${h}h${-w}z`;
    for (let i = 1; i < count; i++) steps += across ? `M${round(x + (w * i) / count)} ${y}v${h}` : `M${x} ${round(y + (h * i) / count)}h${w}`;
  }
  const [top, left] = [y0 - 2.6, x0 - 2.6];
  const ticks = `M${x0} ${top}H${x1}M${x0} ${top - 0.8}v1.6M${x1} ${top - 0.8}v1.6M${left} ${y0}V${y1}M${left - 0.8} ${y0}h1.6M${left - 0.8} ${y1}h1.6`;
  const label = `${plan.name}, ${floorName.toLowerCase()}: ${solid.map((room) => `${room[0].toLowerCase()} ${room[3]} by ${room[4]} feet`).join(', ')}`;
  return `<svg class="fp" viewBox="${x0 - 5} ${y0 - 5} ${x1 - x0 + 6.6} ${y1 - y0 + 6.6}" role="img" aria-label="${label}">
<g class="fp-floor">${rooms.map(([, x, y, w, h, kind]) => `<rect class="k-${kind}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g>
<g class="fp-items">${solid.map(furniture).join('')}<path d="${steps}"/></g>
<path class="fp-wall" pathLength="1" d="${walls}"/><path class="fp-shell" pathLength="1" d="${shell}"/>
<path class="fp-gap" d="${gaps}"/><path class="fp-gap wide" d="${wide}"/><path class="fp-glass" d="${glass}"/><path class="fp-swing" d="${swing}"/>
${rooms.filter(isOutside).map(([, x, y, w, h]) => `<rect class="fp-porch" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
<g class="fp-names">${rooms.map((room) => name(room, stairs)).join('')}</g>
<g class="fp-dims"><path d="${ticks}"/><text x="${(x0 + x1) / 2}" y="${top - 0.7}" font-size="1.4">${x1 - x0}′</text><text transform="translate(${left - 0.7} ${(y0 + y1) / 2}) rotate(-90)" font-size="1.4">${y1 - y0}′</text></g></svg>`;
}

/** The drawing of one floor. It is made of our own numbers and names, so it is safe to put into the page. */
@Component({ selector: 'app-floor-plan', host: { '[innerHTML]': 'drawing()' }, template: '' })
export class FloorPlan {
  readonly plan = input.required<Plan>();
  readonly floor = input(0);
  private readonly safe = inject(DomSanitizer);
  protected readonly drawing = computed(() => this.safe.bypassSecurityTrustHtml(drawFloor(this.plan(), this.floor())));
}

/**
 * The house plans. All of them are samples. Sizes are in feet: x runs right, y runs down, and the street is at the bottom.
 * Areas, bedrooms and bathrooms are counted from the rooms, so a card can never disagree with its drawing.
 */

export type Kind =
  'bed' | 'bath' | 'kitchen' | 'dining' | 'living' | 'hall' | 'util' | 'garage' | 'porch';
export type Room = [name: string, x: number, y: number, width: number, depth: number, kind: Kind];
/** Two rooms that are joined, by their place in the list. 'o' is an open passage instead of a door. */
export type Door = [first: number, second: number, open?: 'o'];
export type Side = 'N' | 'S' | 'W' | 'E';
export type Floor = {
  name: string;
  rooms: Room[];
  doors: Door[];
  /** The way in: the room, its side, and how far along that side (0 to 1). */
  way?: [room: number, side: Side, at: number];
  stairs?: [x: number, y: number, width: number, depth: number, across?: 'h'];
};
type Drawn = {
  id: string;
  name: string;
  style: 'Modern' | 'Traditional';
  look: string;
  /** How many cars fit into the garage. */
  garage: number;
  note: string;
  floors: Floor[];
};
export type Plan = Drawn & { area: number; beds: number; baths: number };

const DRAWN: Drawn[] = [
  {
    id: 'alder',
    name: 'Alder House',
    style: 'Modern',
    look: 'Modern farmhouse',
    garage: 2,
    note: 'A family house with the everyday rooms open to each other, a guest bedroom downstairs and a loft at the top of the stairs.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Kitchen', 0, 0, 15, 13, 'kitchen'],
          ['Dining', 15, 0, 12, 13, 'dining'],
          ['Living room', 0, 13, 17, 15, 'living'],
          ['Entry hall', 17, 13, 10, 15, 'hall'],
          ['Guest bedroom', 27, 0, 13, 12, 'bed'],
          ['Bathroom', 27, 12, 7, 7, 'bath'],
          ['Laundry', 34, 12, 6, 7, 'util'],
          ['Mudroom', 27, 19, 13, 9, 'util'],
          ['Garage', 40, 4, 22, 24, 'garage'],
        ],
        doors: [
          [0, 1, 'o'],
          [0, 2, 'o'],
          [1, 3, 'o'],
          [2, 3, 'o'],
          [1, 4],
          [3, 5],
          [6, 7],
          [3, 7],
          [7, 8],
        ],
        way: [3, 'S', 0.5],
        stairs: [18, 15, 3.4, 9],
      },
      {
        name: 'Second floor',
        rooms: [
          ['Primary bedroom', 0, 0, 15, 15, 'bed'],
          ['Primary bath', 15, 0, 13, 8, 'bath'],
          ['Landing', 15, 8, 13, 7, 'hall'],
          ['Bedroom 2', 28, 0, 12, 10, 'bed'],
          ['Bathroom', 28, 10, 12, 5, 'bath'],
          ['Bedroom 3', 0, 15, 14, 13, 'bed'],
          ['Loft', 14, 15, 14, 13, 'living'],
          ['Bedroom 4', 28, 15, 12, 13, 'bed'],
        ],
        doors: [
          [0, 1],
          [0, 2],
          [2, 4],
          [2, 6, 'o'],
          [5, 6],
          [6, 7],
          [2, 3],
        ],
        stairs: [18, 9, 3.4, 5.6],
      },
    ],
  },
  {
    id: 'linea',
    name: 'Linea',
    style: 'Modern',
    look: 'Midcentury modern',
    garage: 1,
    note: 'One level, one long roof. The bedrooms sit behind brick and the living space opens to the terrace.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Primary bedroom', 0, 0, 14, 13, 'bed'],
          ['Primary bath', 14, 0, 6, 13, 'bath'],
          ['Bathroom', 0, 13, 6, 8, 'bath'],
          ['Hall', 6, 13, 14, 8, 'hall'],
          ['Bedroom 2', 0, 21, 10, 11, 'bed'],
          ['Bedroom 3', 10, 21, 10, 11, 'bed'],
          ['Kitchen and dining', 20, 0, 20, 13, 'kitchen'],
          ['Living room', 20, 13, 20, 16, 'living'],
          ['Garage', 40, 0, 18, 32, 'garage'],
        ],
        doors: [
          [0, 1],
          [0, 3],
          [2, 3],
          [3, 4],
          [3, 5],
          [3, 7],
          [6, 7, 'o'],
          [6, 8],
        ],
        way: [7, 'S', 0.14],
      },
    ],
  },
  {
    id: 'birch',
    name: 'Birch Cottage',
    style: 'Traditional',
    look: 'Cottage',
    garage: 0,
    note: 'A compact cottage with a full-width porch. Every room gets daylight, most of them from two sides.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Kitchen and dining', 0, 0, 15, 14, 'kitchen'],
          ['Bathroom', 15, 0, 8, 9, 'bath'],
          ['Hall', 15, 9, 8, 5, 'hall'],
          ['Bedroom 1', 23, 0, 11, 14, 'bed'],
          ['Living room', 0, 14, 20, 16, 'living'],
          ['Bedroom 2', 20, 14, 14, 16, 'bed'],
          ['Porch', 0, 30, 34, 7, 'porch'],
        ],
        doors: [
          [0, 4, 'o'],
          [1, 2],
          [2, 3],
          [2, 4],
          [2, 5],
        ],
        way: [4, 'S', 0.86],
      },
    ],
  },
  {
    id: 'harrow',
    name: 'Harrow House',
    style: 'Traditional',
    look: 'Colonial',
    garage: 2,
    note: 'A symmetrical brick front with rooms off a central hall, the way these houses have worked for two centuries.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Family room', 0, 0, 18, 14, 'living'],
          ['Kitchen', 18, 0, 16, 14, 'kitchen'],
          ['Laundry', 34, 0, 12, 7, 'util'],
          ['Bathroom', 34, 7, 12, 7, 'bath'],
          ['Living room', 0, 14, 18, 16, 'living'],
          ['Entry hall', 18, 14, 10, 16, 'hall'],
          ['Dining room', 28, 14, 18, 16, 'dining'],
          ['Garage', 46, 4, 22, 24, 'garage'],
          ['Portico', 17, 30, 12, 6, 'porch'],
        ],
        doors: [
          [0, 1, 'o'],
          [1, 5],
          [1, 2],
          [3, 6],
          [4, 5],
          [5, 6],
          [0, 4],
          [6, 7],
        ],
        way: [5, 'S', 0.5],
        stairs: [18.6, 16, 3.4, 9],
      },
      {
        name: 'Second floor',
        rooms: [
          ['Primary bath', 0, 0, 13, 12, 'bath'],
          ['Bathroom', 13, 0, 13, 12, 'bath'],
          ['Bedroom 2', 26, 0, 20, 12, 'bed'],
          ['Primary bedroom', 0, 12, 18, 18, 'bed'],
          ['Landing', 18, 12, 12, 18, 'hall'],
          ['Bedroom 3', 30, 12, 16, 9, 'bed'],
          ['Bedroom 4', 30, 21, 16, 9, 'bed'],
        ],
        doors: [
          [0, 3],
          [1, 4],
          [2, 4],
          [3, 4],
          [4, 5],
          [4, 6],
        ],
        stairs: [18.6, 16, 3.4, 9],
      },
    ],
  },
  {
    id: 'stack',
    name: 'Stack House',
    style: 'Modern',
    look: 'Contemporary',
    garage: 1,
    note: 'A cedar-clad second floor slides forward to shelter the front door. There is a roof terrace over the garage.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Kitchen and dining', 4, 0, 20, 12, 'kitchen'],
          ['Bathroom', 24, 0, 10, 6, 'bath'],
          ['Laundry', 24, 6, 10, 6, 'util'],
          ['Living room', 4, 12, 17, 16, 'living'],
          ['Entry hall', 21, 12, 13, 16, 'hall'],
          ['Garage', 34, 0, 20, 28, 'garage'],
        ],
        doors: [
          [0, 3, 'o'],
          [0, 1],
          [2, 4],
          [3, 4],
          [4, 5],
        ],
        way: [4, 'S', 0.25],
        stairs: [30, 14, 3.4, 10],
      },
      {
        name: 'Second floor',
        rooms: [
          ['Bedroom 2', 0, 4, 11, 14, 'bed'],
          ['Bathroom', 11, 4, 10, 9, 'bath'],
          ['Study', 21, 4, 13, 9, 'util'],
          ['Landing', 11, 13, 23, 5, 'hall'],
          ['Family room', 34, 2, 14, 16, 'living'],
          ['Primary bedroom', 0, 18, 15, 15, 'bed'],
          ['Primary bath', 15, 18, 7, 9, 'bath'],
          ['Closet', 15, 27, 7, 6, 'util'],
          ['Bedroom 3', 22, 18, 12, 15, 'bed'],
        ],
        doors: [
          [0, 3],
          [1, 3],
          [2, 3],
          [3, 4],
          [3, 5],
          [5, 6],
          [5, 7],
          [3, 8],
        ],
        stairs: [27.5, 14, 6, 3.2, 'h'],
      },
    ],
  },
  {
    id: 'meadow',
    name: 'Meadow Ranch',
    style: 'Traditional',
    look: 'Ranch',
    garage: 2,
    note: 'A long, low ranch with the primary bedroom at one end and the children’s rooms at the other.',
    floors: [
      {
        name: 'First floor',
        rooms: [
          ['Bedroom 3', 0, 0, 14, 12, 'bed'],
          ['Kitchen', 14, 0, 16, 12, 'kitchen'],
          ['Dining', 30, 0, 12, 12, 'dining'],
          ['Mudroom', 42, 0, 14, 9, 'util'],
          ['Bathroom', 0, 12, 9, 10, 'bath'],
          ['Hall', 9, 12, 9, 10, 'hall'],
          ['Living room', 18, 12, 20, 18, 'living'],
          ['Hall', 38, 12, 4, 5, 'hall'],
          ['Closet', 42, 9, 5, 8, 'util'],
          ['Primary bath', 47, 9, 9, 8, 'bath'],
          ['Primary bedroom', 38, 17, 18, 13, 'bed'],
          ['Bedroom 2', 0, 22, 18, 14, 'bed'],
          ['Garage', 56, 6, 22, 28, 'garage'],
          ['Porch', 18, 30, 26, 6, 'porch'],
        ],
        doors: [
          [0, 5],
          [1, 2, 'o'],
          [1, 6, 'o'],
          [2, 3],
          [3, 12],
          [4, 5],
          [5, 6, 'o'],
          [6, 7, 'o'],
          [7, 10],
          [8, 10],
          [9, 10],
          [5, 11],
        ],
        way: [6, 'S', 0.45],
      },
    ],
  },
];

export const PLANS: Plan[] = DRAWN.map((plan) => {
  const rooms = plan.floors.flatMap((floor) => floor.rooms);
  const inside = rooms.filter(([, , , , , kind]) => kind !== 'garage' && kind !== 'porch');
  const count = (kind: Kind) => rooms.filter((room) => room[5] === kind).length;
  return {
    ...plan,
    area: inside.reduce((sum, [, , , width, depth]) => sum + width * depth, 0),
    beds: count('bed'),
    baths: count('bath'),
  };
});

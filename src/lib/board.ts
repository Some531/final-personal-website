import type { SkillGroup } from "@/content/skills";
import type { Point } from "./arc";

type Chip = {
  title: string;
  skills: string[];
  x: number;
  y: number;
  height: number;
};
type Rect = { x: number; y: number; width: number; height: number };
type Part = Point & { kind: "resistor" | "capacitor"; upright?: boolean };
/** A trace from one skill's pin. `to` is set if it ends at another skill. */
type Net = { from: string; to?: string; points: Point[] };

export type Board = {
  height: number;
  outline: string;
  chips: Chip[];
  pins: Rect[];
  nets: Net[];
  /** Short traces that end in a via, and are only there for looks. */
  stubs: Point[][];
  parts: Part[];
  fingers: Rect[];
  connector: Rect;
};

export const CHIP_WIDTH = 196;
export const ROW_HEIGHT = 28;
export const FINGER_HEIGHT = 30;
const PIN = 8;
const LANE = 12;
// There is only space beside a chip for this many traces.
const MAX_LANES = 4;

export function rowY(chip: Chip, row: number) {
  return chip.y + 52 + row * ROW_HEIGHT;
}

function createChip(group: SkillGroup, x: number, y: number): Chip {
  return { ...group, x, y, height: 48 + group.skills.length * ROW_HEIGHT };
}

function leftPin(chip: Chip, row: number): Point {
  return { x: chip.x - PIN, y: rowY(chip, row) };
}

function rightPin(chip: Chip, row: number): Point {
  return { x: chip.x + CHIP_WIDTH + PIN, y: rowY(chip, row) };
}

/** Pins on all four sides. Every skill has one at each end of its row. */
function pinsFor(chip: Chip): Rect[] {
  const pins: Rect[] = [];
  for (let y = rowY(chip, 0) - 14; y < chip.y + chip.height - 8; y += 14) {
    for (const x of [chip.x - PIN, chip.x + CHIP_WIDTH]) {
      pins.push({ x, y: y - 3.5, width: PIN, height: 7 });
    }
  }
  for (let x = chip.x + 14; x < chip.x + CHIP_WIDTH - 8; x += 14) {
    for (const y of [chip.y - PIN, chip.y + chip.height]) {
      pins.push({ x: x - 3.5, y, width: 7, height: PIN });
    }
  }
  return pins;
}

/** A few traces that leave the top and bottom of a chip for a nearby via. */
function stubsFor(chip: Chip): Point[][] {
  const top = chip.y - PIN;
  const bottom = chip.y + chip.height + PIN;
  return [
    [1, top, -12],
    [2, top, -20],
    [6, top, -12],
    [11, top, -18],
    [3, bottom, 12],
    [4, bottom, 20],
    [9, bottom, 12],
    [12, bottom, 18],
  ].map(([pin, y, length]) => {
    const x = chip.x + 14 + pin * 14;
    return [
      { x, y },
      { x, y: y + length },
    ];
  });
}

function rows(chip: Chip) {
  return chip.skills.slice(0, MAX_LANES).map((skill, row) => ({ skill, row }));
}

/** Traces from one side of a chip down to the contacts, without crossing. */
function dropToFingers(
  chip: Chip,
  side: "left" | "right",
  nearestLane: number,
  bottom: number,
): Net[] {
  const count = rows(chip).length;
  return rows(chip).map(({ skill, row }) => {
    const pin = side === "left" ? leftPin(chip, row) : rightPin(chip, row);
    const away = (count - 1 - row) * LANE * (side === "left" ? -1 : 1);
    const x = nearestLane + away;
    return { from: skill, points: [pin, { x, y: pin.y }, { x, y: bottom }] };
  });
}

function joinConnector(chip: Chip, connectorX: number): Net[] {
  return rows(chip).map(({ skill, row }) => {
    const pin = rightPin(chip, row);
    return { from: skill, points: [pin, { x: connectorX, y: pin.y }] };
  });
}

/** Every other trace to the connector passes through a resistor. */
function inlineParts(nets: Net[]): Part[] {
  return nets
    .filter((_, index) => index % 2 === 0)
    .map(({ points: [start, end] }) => ({
      x: (start.x + end.x) / 2,
      y: start.y,
      kind: "capacitor",
    }));
}

function createFingers(from: number, to: number, y: number): Rect[] {
  const fingers: Rect[] = [];
  for (let x = from; x <= to; x += LANE) {
    fingers.push({ x: x - 3.5, y, width: 7, height: FINGER_HEIGHT });
  }
  return fingers;
}

/** Notches in the left side and a narrower strip for the contacts. */
function createOutline(right: number, height: number, stripEnd: number) {
  return [
    `M10 4H${right - 6}L${right} 10V${height - 44}L${right - 6} ${height - 38}`,
    `H${stripEnd}V${height - 4}H12V${height - 62}L4 ${height - 70}`,
    `V${height / 2 + 14}L10 ${height / 2 + 8}V${height / 2 - 8}`,
    `L4 ${height / 2 - 14}V10Z`,
  ].join("");
}

/** The board for wide screens: chips in two columns and two rows. */
export function createWideBoard(groups: SkillGroup[]): Board {
  const [a, b, c, d] = groups;
  const lower =
    64 + 48 + Math.max(a.skills.length, b.skills.length) * ROW_HEIGHT + 92;
  const topLeft = createChip(a, 96, 52);
  const topRight = createChip(b, 412, 66);
  const bottomLeft = createChip(c, 96, lower);
  const bottomRight = createChip(d, 412, lower);
  const chips = [topLeft, topRight, bottomLeft, bottomRight];
  const bottom =
    lower + 48 + Math.max(c.skills.length, d.skills.length) * ROW_HEIGHT + 62;
  const height = bottom + FINGER_HEIGHT + 8;
  const connectorX = 692;

  const across: Net[] = rows(topLeft)
    .filter(({ row }) => row < topRight.skills.length)
    .map(({ skill, row }) => {
      const start = rightPin(topLeft, row);
      const end = leftPin(topRight, row);
      const middle = (start.x + end.x) / 2;
      return {
        from: skill,
        to: topRight.skills[row],
        points: [
          start,
          { x: middle, y: start.y },
          { x: middle, y: end.y },
          end,
        ],
      };
    });
  // The top chip's rows go outside in, so they don't cross each other.
  const downLeft: Net[] = rows(topLeft).map(({ skill, row }) => {
    const pin = leftPin(topLeft, row);
    const x = 36 + row * LANE;
    return { from: skill, points: [pin, { x, y: pin.y }, { x, y: bottom }] };
  });
  const toConnector = [
    ...joinConnector(topRight, connectorX),
    ...joinConnector(bottomRight, connectorX),
  ];
  const between = topLeft.y + topLeft.height + 48;
  const below = bottom - 26;

  return {
    height,
    outline: createOutline(704, height, 646),
    chips,
    pins: chips.flatMap(pinsFor),
    nets: [
      ...across,
      ...downLeft,
      ...toConnector,
      ...dropToFingers(bottomLeft, "right", 312, bottom),
      ...dropToFingers(bottomRight, "left", 396, bottom),
    ],
    stubs: chips.flatMap(stubsFor),
    parts: [
      ...inlineParts(toConnector),
      { x: 210, y: between, kind: "capacitor" },
      { x: 330, y: between - 6, kind: "capacitor" },
      { x: 374, y: between + 8, kind: "resistor", upright: true },
      { x: 510, y: between + 6, kind: "resistor" },
      { x: 656, y: between + 6, kind: "capacitor", upright: true },
      { x: 340, y: 30, kind: "resistor" },
      { x: 384, y: 38, kind: "capacitor" },
      { x: 660, y: 34, kind: "resistor" },
      { x: 205, y: below, kind: "resistor" },
      { x: 505, y: below, kind: "capacitor" },
      { x: 656, y: below - 12, kind: "capacitor", upright: true },
    ],
    fingers: createFingers(24, 636, bottom),
    connector: {
      x: connectorX,
      y: rowY(topRight, 0) - 26,
      width: 22,
      height: bottomRight.y + bottomRight.height - rowY(topRight, 0) + 26,
    },
  };
}

/** The board for narrow screens: chips in a single column. */
export function createNarrowBoard(groups: SkillGroup[]): Board {
  const connectorX = 334;
  const chips: Chip[] = [];
  let y = 48;
  for (const group of groups) {
    const chip = createChip(group, 78, y);
    chips.push(chip);
    y += chip.height + 72;
  }
  const last = chips[chips.length - 1];
  const bottom = last.y + last.height + 48;
  const height = bottom + FINGER_HEIGHT + 8;
  const toConnector = chips.flatMap((chip) => joinConnector(chip, connectorX));

  return {
    height,
    outline: createOutline(346, height, 298),
    chips,
    pins: chips.flatMap(pinsFor),
    nets: [...toConnector, ...dropToFingers(last, "left", 60, bottom)],
    stubs: [
      ...chips.flatMap(stubsFor),
      ...chips.slice(0, -1).flatMap((chip) =>
        rows(chip).map(({ row }) => {
          const pin = leftPin(chip, row);
          return [pin, { x: row % 2 === 0 ? 50 : 34, y: pin.y }];
        }),
      ),
    ],
    parts: [
      ...inlineParts(toConnector),
      ...chips.slice(0, -1).flatMap((chip): Part[] => {
        const gap = chip.y + chip.height + 36;
        return [
          { x: 38, y: gap, kind: "capacitor" },
          { x: 178, y: gap, kind: "resistor" },
          { x: 308, y: gap, kind: "capacitor", upright: true },
        ];
      }),
    ],
    fingers: createFingers(24, 288, bottom),
    connector: {
      x: connectorX,
      y: rowY(chips[0], 0) - 26,
      width: 22,
      height: last.y + last.height - rowY(chips[0], 0) + 26,
    },
  };
}

const BEND = 7;

/** Cuts each right-angled corner to 45 degrees, as on a real circuit board. */
export function cutCorners(points: Point[]): Point[] {
  return points.flatMap((point, index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after) return [point];
    return [before, after].map((other) => {
      const length = Math.hypot(other.x - point.x, other.y - point.y) || 1;
      const cut = Math.min(BEND, length / 2) / length;
      return {
        x: point.x + (other.x - point.x) * cut,
        y: point.y + (other.y - point.y) * cut,
      };
    });
  });
}

export function toPath(points: Point[]) {
  return `M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`;
}

export function pathLength(points: Point[]) {
  return points
    .slice(1)
    .reduce(
      (sum, point, index) =>
        sum + Math.hypot(point.x - points[index].x, point.y - points[index].y),
      0,
    );
}

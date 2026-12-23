import type { SkillGroup } from "@/content/skills";
import type { Point } from "./arc";

type Chip = {
  title: string;
  skills: string[];
  x: number;
  y: number;
  height: number;
};
/** The microcontroller at the top, with the section's title printed on it. */
type Controller = Rect & { title: string };
type Rect = { x: number; y: number; width: number; height: number };
type Part = Point & { kind: "resistor" | "capacitor"; upright?: boolean };
/** A trace from one skill's pin. `to` is set if it ends at another skill. */
type Net = { from: string; to?: string; points: Point[] };

export type Board = {
  height: number;
  outline: string;
  controller: Controller;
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

const CONTROLLER_HEIGHT = 76;

/** Pins on all four sides, evenly spaced from the middle of each. */
function controllerPins({ x, y, width, height }: Controller): Rect[] {
  const pins: Rect[] = [];
  for (let at = 10; at < height; at += 14) {
    for (const side of [x - PIN, x + width]) {
      pins.push({ x: side, y: y + at - 3.5, width: PIN, height: 7 });
    }
  }
  const margin = (width - 14 * Math.floor((width - 20) / 14)) / 2;
  for (let at = margin; at <= width - margin; at += 14) {
    for (const side of [y - PIN, y + height]) {
      pins.push({ x: x + at - 3.5, y: side, width: 7, height: PIN });
    }
  }
  return pins;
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

// The pins with a trace to a via, counted along the 13 on each edge. They are
// the same on every chip, and even on both sides of its middle.
const TOP_STUBS = [
  { pin: 2, length: 12 },
  { pin: 6, length: 18 },
  { pin: 10, length: 12 },
];
const BOTTOM_STUBS = [
  { pin: 3, length: 42 },
  { pin: 9, length: 42 },
];

function pinX(chip: Chip, pin: number) {
  return chip.x + 14 + pin * 14;
}

/** `taken` lists the pins on top that already have another trace. */
function stubsFor(chip: Chip, taken: number[] = []): Point[][] {
  const top = chip.y - PIN;
  const bottom = chip.y + chip.height + PIN;
  return [
    ...TOP_STUBS.filter(({ pin }) => !taken.includes(pin)).map(({ pin, length }) => ({ pin, y: top, end: top - length })),
    ...BOTTOM_STUBS.map(({ pin, length }) => ({
      pin,
      y: bottom,
      end: bottom + length,
    })),
  ].map(({ pin, y, end }) => {
    const x = pinX(chip, pin);
    return [
      { x, y },
      { x, y: end },
    ];
  });
}

/** One capacitor and one resistor, each on a trace below the chip. */
function partsFor(chip: Chip): Part[] {
  return BOTTOM_STUBS.map(({ pin }, index) => ({
    x: pinX(chip, pin),
    y: chip.y + chip.height + PIN + 19,
    kind: index === 0 ? "capacitor" : "resistor",
    upright: true,
  }));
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

/** Every trace to the connector passes through a capacitor. */
function inlineParts(nets: Net[]): Part[] {
  return nets.map(({ points: [start, end] }) => ({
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
export function createWideBoard(title: string, groups: SkillGroup[]): Board {
  const [a, b, c, d] = groups;
  const controller: Controller = {
    title,
    x: 249,
    y: 30,
    width: 220,
    height: CONTROLLER_HEIGHT,
  };
  const upper = controller.y + controller.height + 58;
  const lower =
    upper + 60 + Math.max(a.skills.length, b.skills.length) * ROW_HEIGHT + 92;
  const topLeft = createChip(a, 96, upper);
  const topRight = createChip(b, 412, upper + 14);
  const bottomLeft = createChip(c, 96, lower);
  const bottomRight = createChip(d, 412, lower);
  const chips = [topLeft, topRight, bottomLeft, bottomRight];
  const bottom = lower + Math.max(bottomLeft.height, bottomRight.height) + 62;
  const height = bottom + FINGER_HEIGHT + 8;
  const connectorX = 692;

  // From each side of the controller, over and down to the chip below. The
  // higher trace goes further out, so they don't cross.
  const fromController: Net[] = [
    { chip: topLeft, pin: 2, row: 24 },
    { chip: topLeft, pin: 6, row: 52 },
    { chip: topRight, pin: 10, row: 24 },
    { chip: topRight, pin: 6, row: 52 },
  ].map(({ chip, pin, row }) => {
    const x = pinX(chip, pin);
    const y = controller.y + row;
    const start =
      chip === topLeft
        ? controller.x - PIN
        : controller.x + controller.width + PIN;
    return {
      from: title,
      points: [
        { x: start, y },
        { x, y },
        { x, y: chip.y - PIN },
      ],
    };
  });
  const across: Net[] = rows(topLeft)
    .filter(({ row }) => row < topRight.skills.length)
    .map(({ skill, row }) => {
      const start = rightPin(topLeft, row);
      const end = leftPin(topRight, row);
      const bend = (start.x + end.x) / 2;
      return {
        from: skill,
        to: topRight.skills[row],
        points: [
          start,
          { x: bend, y: start.y },
          { x: bend, y: end.y },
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

  return {
    height,
    outline: createOutline(704, height, 646),
    controller,
    chips,
    pins: [...controllerPins(controller), ...chips.flatMap(pinsFor)],
    nets: [
      ...fromController,
      ...across,
      ...downLeft,
      ...toConnector,
      ...dropToFingers(bottomLeft, "right", 312, bottom),
      ...dropToFingers(bottomRight, "left", 396, bottom),
    ],
    stubs: [
      ...stubsFor(topLeft, [2, 6]),
      ...stubsFor(topRight, [6, 10]),
      ...stubsFor(bottomLeft),
      ...stubsFor(bottomRight),
    ],
    parts: [...inlineParts(toConnector), ...chips.flatMap(partsFor)],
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
export function createNarrowBoard(title: string, groups: SkillGroup[]): Board {
  const connectorX = 334;
  const chips: Chip[] = [];
  const controller: Controller = {
    title,
    x: 82,
    y: 30,
    width: CHIP_WIDTH,
    height: CONTROLLER_HEIGHT,
  };
  let y = controller.y + controller.height + 50;
  for (const group of groups) {
    const chip = createChip(group, 82, y);
    chips.push(chip);
    y += chip.height + 90;
  }
  const last = chips[chips.length - 1];
  const bottom = last.y + last.height + 64;
  const height = bottom + FINGER_HEIGHT + 8;
  const joinedPins = TOP_STUBS.map(({ pin }) => pin);
  const fromController: Net[] = joinedPins.map((pin) => {
    const x = pinX(chips[0], pin);
    return {
      from: title,
      points: [
        { x, y: controller.y + controller.height + PIN },
        { x, y: chips[0].y - PIN },
      ],
    };
  });
  const toConnector = chips.flatMap((chip) => joinConnector(chip, connectorX));

  return {
    height,
    outline: createOutline(346, height, 298),
    controller,
    chips,
    pins: [...controllerPins(controller), ...chips.flatMap(pinsFor)],
    nets: [
      ...fromController,
      ...toConnector,
      ...dropToFingers(last, "left", 60, bottom),
    ],
    stubs: [
      ...chips.flatMap((chip, index) =>
        stubsFor(chip, index === 0 ? joinedPins : []),
      ),
      ...chips.slice(0, -1).flatMap((chip) =>
        rows(chip).map(({ row }) => {
          const pin = leftPin(chip, row);
          return [pin, { x: row % 2 === 0 ? 50 : 34, y: pin.y }];
        }),
      ),
    ],
    parts: [...inlineParts(toConnector), ...chips.flatMap(partsFor)],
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

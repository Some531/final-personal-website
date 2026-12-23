export type Point = { x: number; y: number };

/**
 * Midpoint displacement: split a line in half, nudge the middle sideways,
 * then repeat on each half with a smaller nudge. This gives the jagged,
 * self-similar shape of a real spark.
 */
export function createArc(start: Point, end: Point, spread: number): Point[] {
  if (spread < 1.5) return [start, end];

  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1;
  const offset = (Math.random() - 0.5) * spread;
  const middle = {
    x: (start.x + end.x) / 2 - ((end.y - start.y) / length) * offset,
    y: (start.y + end.y) / 2 + ((end.x - start.x) / length) * offset,
  };

  return [
    ...createArc(start, middle, spread / 2),
    ...createArc(middle, end, spread / 2).slice(1),
  ];
}

/** A main arc plus a few short branches that split away from it. */
export function createDischarge(start: Point, end: Point): Point[][] {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const main = createArc(start, end, Math.hypot(dx, dy) * 0.35);

  const branches = [0.25, 0.45, 0.65].map((position) => {
    const origin = main[Math.floor(main.length * position)];
    const side = (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.12);
    const forward = 0.08 + Math.random() * 0.1;
    const tip = {
      x: origin.x + dx * forward - dy * side,
      y: origin.y + dy * forward + dx * side,
    };
    return createArc(origin, tip, Math.hypot(dx, dy) * 0.08);
  });

  return [main, ...branches];
}

export function tracePath(context: CanvasRenderingContext2D, path: Point[]) {
  context.beginPath();
  path.forEach((point) => context.lineTo(point.x, point.y));
  context.stroke();
}

/** Matches a canvas's pixels to its size on screen, so lines stay sharp. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  return { width, height };
}

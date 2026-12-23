import type { Point } from "./arc";

export type Face = "top" | "right" | "left";
export type Rhombus = { face: Face; corners: Point[]; centre: Point };

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Splits a hexagon into three equal rhombi, which also look like the faces
 * of a cube. Each has two corners of 60 degrees and two of 120.
 */
export function splitHexagon(centre: Point, radius: number): Rhombus[] {
  // Clockwise from the top.
  const corner = (index: number): Point => {
    const angle = ((index * 60 - 90) * Math.PI) / 180;
    return {
      x: round(centre.x + radius * Math.cos(angle)),
      y: round(centre.y + radius * Math.sin(angle)),
    };
  };
  const faces: [Face, number, number, number][] = [
    ["top", 5, 0, 1],
    ["right", 1, 2, 3],
    ["left", 3, 4, 5],
  ];
  return faces.map(([face, a, b, c]) => ({
    face,
    corners: [centre, corner(a), corner(b), corner(c)],
    centre: {
      x: round((centre.x + corner(b).x) / 2),
      y: round((centre.y + corner(b).y) / 2),
    },
  }));
}

/** Fills an area centred on 0, 0 with split hexagons: a rhombille tiling. */
export function createRhombille(
  width: number,
  height: number,
  radius: number,
): Rhombus[] {
  const columnGap = Math.sqrt(3) * radius;
  const rowGap = 1.5 * radius;
  const rows = Math.ceil(height / 2 / rowGap);
  const columns = Math.ceil(width / 2 / columnGap) + 1;
  const tiles: Rhombus[] = [];
  for (let row = -rows; row <= rows; row++) {
    for (let column = -columns; column <= columns; column++) {
      const shift = row % 2 === 0 ? 0 : 0.5;
      const centre = {
        x: round((column + shift) * columnGap),
        y: round(row * rowGap),
      };
      tiles.push(...splitHexagon(centre, radius));
    }
  }
  return tiles;
}

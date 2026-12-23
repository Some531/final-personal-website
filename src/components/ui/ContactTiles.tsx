import type { Point } from "@/lib/arc";
import { createRhombille, splitHexagon, type Face } from "@/lib/rhombille";

type ContactLink = { label: string; text: string; href: string };

const WIDTH = 976;
const HEIGHT = 480;
const RADIUS = 176;
const ICON_SIZE = 66;

// Drawn on a 24 by 24 grid. The keys match the labels in content/profile.ts.
const icons: Record<string, string> = {
  Email:
    "M2 4h20a1 1 0 0 1 1 1v.6L12 13 1 5.6V5a1 1 0 0 1 1-1zM1 8v11a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V8l-11 7.4z",
  GitHub:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  LinkedIn:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

// Both drawings share this, so they line up.
const view = {
  viewBox: `${-WIDTH / 2} ${-HEIGHT / 2} ${WIDTH} ${HEIGHT}`,
  preserveAspectRatio: "xMidYMid slice",
};

const tiles = createRhombille(WIDTH, HEIGHT, RADIUS / 4);
const faces = splitHexagon({ x: 0, y: 0 }, RADIUS);

// Lit from above, so the three rhombi read as a cube.
const shade: Record<Face, string> = {
  top: "tile-top",
  right: "tile-right",
  left: "tile-left",
};

// Lays flat artwork onto a face. The first pair is where "right" points along
// the face, and the second is where "down" points.
const onFace: Record<Face, string> = {
  top: "0.866 -0.5 0.866 0.5",
  right: "0.866 -0.5 0 1",
  left: "0.866 0.5 0 1",
};

function toPoints(corners: Point[]) {
  return corners.map(({ x, y }) => `${x},${y}`).join(" ");
}

/**
 * The contact links as the three rhombi of a hexagon, in a field of smaller
 * ones. Expects three links. The colours and hover are in globals.css.
 */
export function ContactTiles({ links }: { links: ContactLink[] }) {
  return (
    <div className="relative h-[24rem] sm:h-[30rem]">
      {/* Its own drawing, so it can fade out at the edges of the section. */}
      <svg
        {...view}
        aria-hidden="true"
        className="tile-field absolute inset-0 size-full"
      >
        {tiles.map(({ face, corners, centre }) => (
          <polygon
            key={`${centre.x} ${centre.y}`}
            points={toPoints(corners)}
            className={`tile ${shade[face]}`}
          />
        ))}
      </svg>
      <svg
        {...view}
        role="group"
        aria-label="Contact links"
        className="pointer-events-none absolute inset-0 size-full"
      >
        {faces.slice(0, links.length).map(({ face, corners, centre }, index) => {
          const link = links[index];
          return (
            <a
              key={link.label}
              href={link.href}
              aria-label={`${link.label}: ${link.text}`}
              className="tile-link pointer-events-auto"
              style={
                {
                  // Which way the face moves out from the middle.
                  "--out-x": `${centre.x * 0.1}px`,
                  "--out-y": `${centre.y * 0.1}px`,
                } as React.CSSProperties
              }
            >
              <polygon points={toPoints(corners)} className="tile-backing" />
              <polygon
                points={toPoints(corners)}
                className={`tile ${shade[face]}`}
              />
              <g transform={`matrix(${onFace[face]} ${centre.x} ${centre.y})`}>
                <path
                  d={icons[link.label]}
                  transform={`translate(${-ICON_SIZE / 2} -52) scale(${ICON_SIZE / 24})`}
                  className="fill-foreground"
                />
                <text
                  y="48"
                  textAnchor="middle"
                  className="fill-foreground text-[24px] font-semibold"
                >
                  {link.label}
                </text>
              </g>
            </a>
          );
        })}
      </svg>
    </div>
  );
}

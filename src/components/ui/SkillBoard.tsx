import type { CSSProperties } from "react";
import {
  CHIP_WIDTH,
  ROW_HEIGHT,
  createNarrowBoard,
  createWideBoard,
  cutCorners,
  pathLength,
  rowY,
  toPath,
  type Board,
} from "@/lib/board";
import type { SkillGroup } from "@/content/skills";

// Pixels per second.
const PULSE_SPEED = 200;

function Part({ part }: { part: Board["parts"][number] }) {
  return (
    <g
      transform={`translate(${part.x} ${part.y})${part.upright ? " rotate(90)" : ""}`}
    >
      <rect x="-12" y="-6" width="24" height="12" rx="1.5" className="fill-foreground/85" />
      <rect
        x="-7"
        y="-6"
        width="14"
        height="12"
        className={part.kind === "resistor" ? "fill-[#5d6f88]" : "fill-copper"}
      />
    </g>
  );
}

/** The lit traces for one skill. They are hidden until it is hovered. */
function Pulses({ board, skill }: { board: Board; skill: string }) {
  return board.nets
    .filter((net) => net.from === skill || net.to === skill)
    .map((net) => {
      const points = cutCorners(net.points);
      // Pulses always leave the skill being pointed at.
      if (net.from !== skill) points.reverse();
      const path = toPath(points);
      const length = pathLength(points);
      const style = {
        "--length": length,
        "--duration": `${Math.max(length / PULSE_SPEED, 0.6)}s`,
      } as CSSProperties;
      return (
        <g key={path} style={style}>
          <path d={path} className="board-lit" />
          <path d={path} className="board-pulse stroke-accent/40 stroke-[8]" />
          <path d={path} className="board-pulse stroke-foreground stroke-[2.5]" />
        </g>
      );
    });
}

function BoardDrawing({ board, className }: { board: Board; className: string }) {
  const { connector } = board;
  // Trims the space at the sides, so the board lines up with the page.
  const right = connector.x + connector.width;
  return (
    <svg
      viewBox={`3.5 0 ${right - 3} ${board.height}`}
      aria-hidden="true"
      className={className}
    >
      <path d={board.outline} className="fill-surface stroke-border" />

      <g className="fill-none stroke-trace stroke-2">
        {board.nets.map((net) => {
          const path = toPath(cutCorners(net.points));
          return <path key={path} d={path} />;
        })}
        {board.stubs.map((stub) => (
          <path key={toPath(stub)} d={toPath(stub)} />
        ))}
      </g>
      {board.stubs.map((stub) => {
        const { x, y } = stub[stub.length - 1];
        return (
          <circle
            key={`${x} ${y}`}
            cx={x}
            cy={y}
            r="3"
            className="fill-background stroke-trace stroke-2"
          />
        );
      })}

      <g className="fill-copper">
        {[...board.pins, ...board.fingers].map((rect) => (
          <rect key={`${rect.x} ${rect.y}`} {...rect} rx="1" />
        ))}
      </g>
      <rect {...connector} rx="4" className="fill-[#5d6f88] stroke-background" />
      <rect
        x={connector.x + 8}
        y={connector.y + 10}
        width="6"
        height={connector.height - 20}
        rx="3"
        className="fill-background/50"
      />

      {board.chips.map((chip) => (
        <g key={chip.title}>
          <rect
            x={chip.x}
            y={chip.y}
            width={CHIP_WIDTH}
            height={chip.height}
            rx="4"
            className="fill-background stroke-border"
          />
          <circle cx={chip.x + 13} cy={chip.y + 13} r="3.5" className="fill-border" />
          <text
            x={chip.x + CHIP_WIDTH / 2}
            y={chip.y + 27}
            textAnchor="middle"
            className="fill-foreground text-[15px] font-semibold"
          >
            {chip.title}
          </text>
          {chip.skills.map((skill, row) => (
            <g key={skill} className="board-skill">
              <Pulses board={board} skill={skill} />
              <rect
                x={chip.x + 4}
                y={rowY(chip, row) - ROW_HEIGHT / 2}
                width={CHIP_WIDTH - 8}
                height={ROW_HEIGHT}
                rx="3"
                className="board-row"
              />
              <text
                x={chip.x + CHIP_WIDTH / 2}
                y={rowY(chip, row) + 5}
                textAnchor="middle"
                className="board-label text-[14px]"
              >
                {skill}
              </text>
            </g>
          ))}
        </g>
      ))}
      {board.parts.map((part) => (
        <Part key={`${part.x} ${part.y}`} part={part} />
      ))}
    </svg>
  );
}

/**
 * The skills as a circuit board: a chip for each group, with a pin and traces
 * for each skill. Pointing at a skill sends pulses along its traces, which is
 * done in globals.css. Expects four groups; the layout is in lib/board.ts.
 */
export function SkillBoard({ groups }: { groups: SkillGroup[] }) {
  return (
    <div className="@container relative">
      {/* The drawings are hidden from screen readers, which get this list. */}
      <dl className="sr-only">
        {groups.map((group) => (
          <div key={group.title}>
            <dt>{group.title}</dt>
            <dd>{group.skills.join(", ")}</dd>
          </div>
        ))}
      </dl>
      <BoardDrawing
        board={createWideBoard(groups)}
        className="hidden w-full @min-[40rem]:block"
      />
      <BoardDrawing
        board={createNarrowBoard(groups)}
        className="w-full max-w-md @min-[40rem]:hidden"
      />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { fitCanvas } from "@/lib/arc";

type Trace = {
  path: Path2D;
  length: number;
  color: string;
  /** Pixels per second, and how far along the first pulse starts. */
  speed: number;
  start: number;
};

const TRACES_URL = "/pcb-traces.svg";
// The size of one tile of traces. Matches .pcb-traces in globals.css.
const TILE = 640;
const PULSE_LENGTH = 46;
// Each trace carries one pulse for every three tiles.
const TILES_PER_PULSE = 3;

/** Reads the routes from the same file as the traces, so they line up. */
async function loadTraces(
  colors: string[],
  signal: AbortSignal,
): Promise<Trace[]> {
  const response = await fetch(TRACES_URL, { signal });
  if (!response.ok) return [];
  const file = new DOMParser().parseFromString(
    await response.text(),
    "image/svg+xml",
  );
  const data = file.querySelector("#routes")?.getAttribute("d") ?? "";
  return data.split(/(?=M)/).map((d, index) => {
    const shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
    shape.setAttribute("d", d);
    const length = shape.getTotalLength();
    return {
      path: new Path2D(d),
      length,
      color: colors[index % colors.length],
      speed: 110 + Math.random() * 90,
      start: Math.random() * length * TILES_PER_PULSE,
    };
  });
}

/**
 * Pulses of current running along the traces beside the page. The canvas
 * only covers the tiles on screen, and moves a whole number of tiles at a
 * time as the page scrolls.
 */
export function BoardCurrent() {
  const rightRef = useRef<HTMLCanvasElement>(null);
  const leftRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const right = rightRef.current;
    const left = leftRef.current;
    const area = right?.parentElement;
    const context = right?.getContext("2d");
    const leftContext = left?.getContext("2d");
    if (!right || !left || !area || !context || !leftContext) return;

    const styles = getComputedStyle(right);
    const pulseColors = ["--color-accent", "--color-cyan", "--color-violet"].map(
      (name) => styles.getPropertyValue(name),
    );
    const coreColor = styles.getPropertyValue("--color-foreground");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const abort = new AbortController();
    let traces: Trace[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;

    /** Every stroke is the route itself, so pulses can't leave the line. */
    function drawTile(tile: number, seconds: number) {
      if (!context) return;
      // Also right for the tile above the first one, which is -1.
      const turn = (tile + TILES_PER_PULSE) % TILES_PER_PULSE;
      for (const trace of traces) {
        const loop = trace.length * TILES_PER_PULSE;
        const head = (trace.start + seconds * trace.speed) % loop;
        context.setLineDash([PULSE_LENGTH, loop - PULSE_LENGTH]);
        context.lineDashOffset = turn * trace.length - head;
        context.strokeStyle = trace.color;
        context.globalAlpha = 0.25;
        context.lineWidth = 10;
        context.stroke(trace.path);
        context.globalAlpha = 0.9;
        context.lineWidth = 4;
        context.stroke(trace.path);
        context.globalAlpha = 1;
        context.strokeStyle = coreColor;
        context.lineWidth = 1.5;
        context.stroke(trace.path);
      }
    }

    function animate(now: number) {
      if (!context || !leftContext || !right || !left || !area) return;
      const scrolled = Math.max(-area.getBoundingClientRect().top, 0);
      const lastTile = Math.max((area.clientHeight - height) / TILE, 0);
      const firstTile = Math.min(
        Math.floor(scrolled / TILE),
        Math.ceil(lastTile),
      );
      const shift = `translateY(${firstTile * TILE}px)`;
      right.style.transform = left.style.transform = shift;

      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      // Starts one tile early, for routes that run on into the next tile.
      for (let index = -1; index * TILE < height; index++) {
        context.save();
        context.translate(0, index * TILE);
        drawTile(firstTile + index, now / 1000);
        context.restore();
      }
      // The left side is a mirror image, so it only needs copying.
      leftContext.clearRect(0, 0, width, height);
      leftContext.drawImage(right, 0, 0, width, height);
      frame = requestAnimationFrame(animate);
    }

    /** Runs only while the traces are on screen and motion is welcome. */
    function update() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible && width > 0 && traces.length > 0 && !motion.matches) {
        frame = requestAnimationFrame(animate);
      } else {
        context?.clearRect(0, 0, width, height);
        leftContext?.clearRect(0, 0, width, height);
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      const tiles = Math.ceil(window.innerHeight / TILE) + 1;
      right.style.height = left.style.height = `${tiles * TILE}px`;
      ({ width, height } = fitCanvas(right, context));
      fitCanvas(left, leftContext);
      update();
    });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });

    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(area);
    visibilityObserver.observe(area);
    motion.addEventListener("change", update);
    loadTraces(pulseColors, abort.signal)
      .then((loaded) => {
        if (abort.signal.aborted) return;
        traces = loaded;
        update();
      })
      // The traces still show without current if the file fails to load.
      .catch(() => {});

    return () => {
      abort.abort();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motion.removeEventListener("change", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <canvas
        ref={rightRef}
        className="absolute top-0 left-[calc(50%+32rem)] w-[30rem] max-w-none"
      />
      <canvas
        ref={leftRef}
        className="absolute top-0 right-[calc(50%+32rem)] w-[30rem] max-w-none -scale-x-100"
      />
    </>
  );
}

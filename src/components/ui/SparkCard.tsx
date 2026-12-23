"use client";

import { useRef } from "react";
import { createArc, fitCanvas, tracePath, type Point } from "@/lib/arc";

const DURATION_MS = 750;
// Room around the card for sparks to jump outside its edge.
const MARGIN = 12;

/** The point a given distance clockwise around the card's edge. */
function pointOnEdge(distance: number, width: number, height: number): Point {
  const perimeter = 2 * (width + height);
  let rest = ((distance % perimeter) + perimeter) % perimeter;
  if (rest < width) return { x: MARGIN + rest, y: MARGIN };
  rest -= width;
  if (rest < height) return { x: MARGIN + width, y: MARGIN + rest };
  rest -= height;
  if (rest < width) return { x: MARGIN + width - rest, y: MARGIN + height };
  rest -= width;
  return { x: MARGIN, y: MARGIN + height - rest };
}

/** How far around the edge the closest point to (x, y) is. */
function nearestDistance(x: number, y: number, width: number, height: number) {
  const edges = [
    { gap: y, distance: x },
    { gap: width - x, distance: width + y },
    { gap: height - y, distance: width + height + (width - x) },
    { gap: x, distance: 2 * width + height + (height - y) },
  ];
  return edges.reduce((a, b) => (b.gap < a.gap ? b : a)).distance;
}

/** A card that sends two sparks around its edge from where the mouse enters. */
export function SparkCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const running = useRef(false);

  function spark(event: React.PointerEvent<HTMLElement>) {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || running.current) return;
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    running.current = true;
    const size = fitCanvas(canvas, context);
    const width = size.width - MARGIN * 2;
    const height = size.height - MARGIN * 2;
    const box = canvas.getBoundingClientRect();
    const origin = nearestDistance(
      event.clientX - box.left - MARGIN,
      event.clientY - box.top - MARGIN,
      width,
      height,
    );
    const halfway = width + height;
    const startedAt = performance.now();
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 1.5;

    function drawFrame(now: number) {
      // The canvas is gone if the visitor has moved to another page.
      if (!context || !canvas?.isConnected) return;
      const progress = Math.min(Math.max((now - startedAt) / DURATION_MS, 0), 1);
      context.clearRect(0, 0, size.width, size.height);
      if (progress === 1) {
        running.current = false;
        return;
      }

      const head = halfway * progress;
      const tail = Math.max(0, head - 160);
      context.globalAlpha = 1 - progress * 0.6;
      for (const direction of [1, -1]) {
        for (let at = tail; at < head; at += 20) {
          const next = Math.min(at + 20, head);
          const from = pointOnEdge(origin + direction * at, width, height);
          const to = pointOnEdge(origin + direction * next, width, height);
          tracePath(context, createArc(from, to, 12));
        }
      }
      requestAnimationFrame(drawFrame);
    }
    requestAnimationFrame(drawFrame);
  }

  return (
    <article
      onPointerEnter={spark}
      className="pcb-card relative h-full rounded-lg border border-border bg-surface p-6 transition-colors hover:border-accent sm:p-8"
    >
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{
          inset: -MARGIN,
          width: `calc(100% + ${MARGIN * 2}px)`,
          height: `calc(100% + ${MARGIN * 2}px)`,
        }}
        className="pointer-events-none absolute max-w-none"
      />
      {children}
    </article>
  );
}

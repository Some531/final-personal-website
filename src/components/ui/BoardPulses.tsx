"use client";

import { useEffect, useRef } from "react";

export type Route = { path: string; length: number };

// How many pulses are on the board at once.
const PULSES = 5;
// Pixels per second.
const SPEED = 100;
// Starts and ends a pulse just out of sight. Goes with .board-pulse.
const HIDDEN_BEFORE = 30;
const HIDDEN_AFTER = 8;

/**
 * Pulses that travel the board's traces. When one arrives, it sets off again
 * along another trace that isn't in use. They only run while on screen.
 */
export function BoardPulses({ routes }: { routes: Route[] }) {
  const ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const group = ref.current;
    const board = group?.ownerSVGElement;
    if (!group || !board) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pulses = Array.from(group.children);
    const inUse = new Map<Element, Route>();
    let running: Animation[] = [];
    let visible = false;

    function send(pulse: Element, progress = 0) {
      const used = new Set(inUse.values());
      const free = routes.filter((route) => !used.has(route));
      const route = free[Math.floor(Math.random() * free.length)];
      if (!route) return;
      inUse.set(pulse, route);

      const animations = Array.from(pulse.children, (line) => {
        line.setAttribute("d", route.path);
        return line.animate(
          [
            { strokeDashoffset: `${HIDDEN_BEFORE}px` },
            { strokeDashoffset: `${-route.length - HIDDEN_AFTER}px` },
          ],
          { duration: (route.length / SPEED) * 1000 },
        );
      });
      const duration = (route.length / SPEED) * 1000;
      for (const animation of animations) {
        animation.currentTime = duration * progress;
      }
      running = running
        .filter((animation) => animation.playState === "running")
        .concat(animations);
      // Not called when an animation is cancelled, so stopping is final.
      animations[0].onfinish = () => send(pulse);
    }

    function update() {
      running.forEach((animation) => animation.cancel());
      running = [];
      inUse.clear();
      if (!visible || motion.matches) return;
      // Starts them part of the way along, so they are out of step.
      pulses.forEach((pulse) => send(pulse, Math.random() * 0.8));
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(board);
    motion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      running.forEach((animation) => animation.cancel());
    };
  }, [routes]);

  return (
    <g ref={ref}>
      {Array.from({ length: PULSES }, (_, index) => (
        <g key={index}>
          <path className="board-pulse stroke-accent/40 stroke-[8]" />
          <path className="board-pulse stroke-foreground stroke-[2.5]" />
        </g>
      ))}
    </g>
  );
}

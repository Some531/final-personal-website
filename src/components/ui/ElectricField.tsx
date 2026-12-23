"use client";

import { useEffect, useRef } from "react";
import {
  createDischarge,
  fitCanvas,
  tracePath,
  type Point,
} from "@/lib/arc";

type Charge = Point & { strength: number };

const GRID = 36;
const FADE_MS = 900;
const RESTING_OPACITY = 0.22;
// Keeps flashes well under three per second, the accessibility limit.
const MIN_STRIKE_GAP_MS = 500;

/**
 * Field direction and size at a point: every charge pushes (or pulls) with
 * a force that falls off with the square of the distance (Coulomb's law).
 */
function fieldAt(point: Point, charges: Charge[]): Point {
  const field = { x: 0, y: 0 };
  for (const charge of charges) {
    const dx = point.x - charge.x;
    const dy = point.y - charge.y;
    const distance = Math.max(Math.hypot(dx, dy), 12);
    const force = charge.strength / distance ** 3;
    field.x += dx * force;
    field.y += dy * force;
  }
  return field;
}

/**
 * Hero background: the electric field between a positive and a negative
 * terminal. The pointer acts as a third charge, and clicking sends a
 * discharge to it. Fills its nearest positioned parent.
 */
export function ElectricField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    const area = canvas?.parentElement;
    if (!canvas || !context || !area) return;

    const styles = getComputedStyle(canvas);
    const arcColor = styles.getPropertyValue("--color-foreground");
    const fieldColor = styles.getPropertyValue("--color-accent");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let positive: Point = { x: 0, y: 0 };
    let negative: Point = { x: 0, y: 0 };
    let discharge: Point[][] = [];
    let struckAt = 0;
    let frame = 0;
    let timer = 0;
    let pointer: Point | null = null;
    // The strength eases towards 1 or 0 so the field bends smoothly.
    const cursor: Charge = { x: 0, y: 0, strength: 0 };

    /** Terminals sit to the right of the text, or below it on phones. */
    function placeTerminals() {
      if (width >= 768) {
        const right = (width + Math.min(width, 1024)) / 2 - 24;
        positive = { x: right - 190, y: height / 2 - 205 };
        negative = { x: right - 90, y: height / 2 + 205 };
      } else {
        positive = { x: width * 0.3, y: height - 230 };
        negative = { x: width * 0.7, y: height - 60 };
      }
    }

    function drawField() {
      if (!context) return;
      const charges = [
        { ...positive, strength: 1 },
        { ...negative, strength: -1 },
        cursor,
      ];
      context.strokeStyle = fieldColor;
      context.lineWidth = 1;

      for (let x = GRID / 2; x < width; x += GRID) {
        for (let y = GRID / 2; y < height; y += GRID) {
          const field = fieldAt({ x, y }, charges);
          const size = Math.hypot(field.x, field.y) || 1;
          // Real strengths vary enormously, so compress them to 0-1.
          const level = Math.min(Math.sqrt(size) * 110, 1);
          const half = 3 + level * 5;
          const dx = (field.x / size) * half;
          const dy = (field.y / size) * half;
          context.globalAlpha = 0.1 + level * 0.4;
          context.beginPath();
          context.moveTo(x - dx, y - dy);
          context.lineTo(x + dx, y + dy);
          context.stroke();
        }
      }
    }

    function draw(arcOpacity: number) {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      drawField();

      context.strokeStyle = arcColor;
      context.fillStyle = arcColor;
      context.lineJoin = "round";
      context.globalAlpha = arcOpacity;
      discharge.forEach((path, index) => {
        context.lineWidth = index === 0 ? 1.75 : 1;
        tracePath(context, path);
      });

      context.globalAlpha = 1;
      for (const terminal of [positive, negative]) {
        context.beginPath();
        context.arc(terminal.x, terminal.y, 4, 0, Math.PI * 2);
        context.fill();
      }
    }

    /** Draws frames only while something is changing, then stops. */
    function animate(now: number) {
      const progress = Math.min(Math.max((now - struckAt) / FADE_MS, 0), 1);
      const target = pointer ? 1 : 0;
      cursor.strength += (target - cursor.strength) * 0.12;
      if (pointer) {
        cursor.x += (pointer.x - cursor.x) * 0.2;
        cursor.y += (pointer.y - cursor.y) * 0.2;
      }
      draw(1 - progress * (1 - RESTING_OPACITY));

      const settled =
        Math.abs(target - cursor.strength) < 0.01 &&
        (!pointer ||
          Math.hypot(pointer.x - cursor.x, pointer.y - cursor.y) < 0.5);
      frame = progress < 1 || !settled ? requestAnimationFrame(animate) : 0;
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(animate);
    }

    function strike(target?: Point) {
      window.clearTimeout(timer);
      if (motion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        pointer = null;
        cursor.strength = 0;
        discharge = createDischarge(positive, negative);
        draw(0.6);
        return;
      }

      discharge = createDischarge(positive, target ?? negative);
      if (target) discharge.push(...createDischarge(target, negative));
      struckAt = performance.now();
      wake();
      timer = window.setTimeout(() => strike(), 3500 + Math.random() * 3500);
    }

    function toLocal(event: MouseEvent): Point {
      const box = canvas!.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    function onPointerMove(event: PointerEvent) {
      if (motion.matches || event.pointerType === "touch") return;
      const next = toLocal(event);
      // Start from the entry point instead of sliding in from a corner.
      if (!pointer && cursor.strength < 0.05) Object.assign(cursor, next);
      pointer = next;
      wake();
    }

    function onPointerLeave() {
      pointer = null;
      wake();
    }

    function onClick(event: MouseEvent) {
      // detail is 0 for keyboard "clicks", which have no position.
      if (motion.matches || event.detail === 0) return;
      if (performance.now() - struckAt < MIN_STRIKE_GAP_MS) return;
      strike(toLocal(event));
    }

    function onMotionChange() {
      strike();
    }

    // Runs once straight away, then whenever the hero changes size.
    const resizeObserver = new ResizeObserver(() => {
      ({ width, height } = fitCanvas(canvas, context));
      placeTerminals();
      strike();
    });

    resizeObserver.observe(canvas);
    area.addEventListener("pointermove", onPointerMove);
    area.addEventListener("pointerleave", onPointerLeave);
    area.addEventListener("click", onClick);
    motion.addEventListener("change", onMotionChange);

    return () => {
      resizeObserver.disconnect();
      area.removeEventListener("pointermove", onPointerMove);
      area.removeEventListener("pointerleave", onPointerLeave);
      area.removeEventListener("click", onClick);
      motion.removeEventListener("change", onMotionChange);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="electric-field pointer-events-none absolute inset-0 size-full"
    />
  );
}

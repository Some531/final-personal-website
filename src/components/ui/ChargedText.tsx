"use client";

import { useEffect, useRef } from "react";

/**
 * Text that lights up around the mouse. It listens to the whole section, so
 * the glow arrives before the pointer does. The styles are in globals.css.
 */
export function ChargedText({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const area = element?.closest("section");
    if (!element || !area) return;

    function onPointerMove(event: PointerEvent) {
      if (!element || event.pointerType === "touch") return;
      const box = element.getBoundingClientRect();
      element.style.setProperty("--charge-x", `${event.clientX - box.left}px`);
      element.style.setProperty("--charge-y", `${event.clientY - box.top}px`);
    }

    function onPointerLeave() {
      element?.style.removeProperty("--charge-x");
      element?.style.removeProperty("--charge-y");
    }

    area.addEventListener("pointermove", onPointerMove);
    area.addEventListener("pointerleave", onPointerLeave);
    return () => {
      area.removeEventListener("pointermove", onPointerMove);
      area.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <span ref={ref} className="charged-text block">
      {children}
    </span>
  );
}

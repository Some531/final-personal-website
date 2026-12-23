"use client";

import { useEffect, useRef } from "react";

type RevealProps = {
  children: React.ReactNode;
  from?: "left" | "right";
};

/**
 * Slides its children in from the side the first time they are scrolled to.
 * Content is only hidden once JavaScript is running, so it is never lost
 * if the script fails to load. The styles are in globals.css.
 */
export function Reveal({ children, from = "left" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Leave anything already on screen alone, so it doesn't flicker.
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <div ref={ref} data-from={from} className="h-full">
      {children}
    </div>
  );
}

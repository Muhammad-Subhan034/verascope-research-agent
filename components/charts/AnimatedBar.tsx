"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** The eval breakdown bars grow into place instead of appearing pre-filled —
 *  a small nod to the fact that these numbers are measured, not decorative. */
export default function AnimatedBar({ pct, colorClass }: { pct: number; colorClass: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!track || !fill) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return; // CSS default (rendered at pct%) is already the end state

    gsap.set(fill, { width: "0%" });

    let fired = false;
    const grow = () => {
      if (fired) return;
      fired = true;
      gsap.to(fill, { width: `${pct}%`, duration: 1.1, ease: "power3.out" });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) grow();
      },
      { threshold: 0.2 }
    );
    observer.observe(track);

    const failsafe = window.setTimeout(grow, 4000);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [pct]);

  return (
    <div ref={trackRef} className="h-3 flex-1 rounded-full bg-paper/10">
      <div ref={fillRef} className={`h-3 rounded-full ${colorClass}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

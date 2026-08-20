"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";

/** Shared hover polish for interactive cards across the site: a light 3D
 *  tilt toward the pointer, a sheen sweep, and a border/shadow glow tinted
 *  with the card's own accent color (defaults to the "verified" teal — the
 *  same color that marks a confirmed claim everywhere else on the site). */
export default function HoverGlowCard({
  children,
  className = "",
  glow = "var(--verified)",
  tilt = true,
}: {
  children: ReactNode;
  className?: string;
  glow?: string;
  tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || !tilt || window.matchMedia("(pointer: coarse)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateX: py * -5,
      rotateY: px * 5,
      duration: 0.4,
      ease: "power2.out",
      transformPerspective: 800,
    });
  }

  function onMouseLeave() {
    const el = ref.current;
    if (!el) return;
    gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" });
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ ["--glow" as string]: glow }}
      className={`group relative overflow-hidden [transform-style:preserve-3d] transition-[border-color,box-shadow] duration-300 hover:border-[var(--glow)]/50 hover:shadow-[0_0_36px_-16px_var(--glow)] ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-paper/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
    </div>
  );
}

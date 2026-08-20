"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import HoverGlowCard from "@/components/HoverGlowCard";

export default function StatTile({
  label,
  value,
  tone = "neutral",
  hint,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "critical";
  hint?: string;
}) {
  const toneClass =
    tone === "good" ? "text-verified" : tone === "critical" ? "text-contradicted" : "text-paper";
  const glow = tone === "good" ? "var(--verified)" : tone === "critical" ? "var(--contradicted)" : "var(--dim)";
  const valueRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = valueRef.current;
    if (!el) return;

    const match = value.match(/^(\d+)(%?)$/);
    if (!match) return; // "—" and other non-numeric values just render as-is

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return; // CSS default (rendered as `value`) is already the end state

    const target = parseInt(match[1], 10);
    const suffix = match[2];
    const counter = { n: 0 };
    el.textContent = `0${suffix}`;

    const tween = gsap.to(counter, {
      n: target,
      duration: 1.2,
      delay: 0.2,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(counter.n)}${suffix}`;
      },
    });

    return () => {
      tween.kill();
    };
  }, [value]);

  return (
    <HoverGlowCard glow={glow} className="rounded-sm border border-paper/12 bg-void-raised p-5">
      <p className="font-mono text-[11px] uppercase tracking-wide text-dim">{label}</p>
      <p ref={valueRef} className={`mt-2 font-body text-3xl font-semibold ${toneClass}`}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-dim">{hint}</p>}
    </HoverGlowCard>
  );
}

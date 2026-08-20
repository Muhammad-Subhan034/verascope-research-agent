"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const STEPS = [
  { label: "Plan", detail: "3 sub-queries generated" },
  { label: "Search", detail: "Wikipedia · 3 sources retrieved" },
  { label: "Verify", detail: "NLI entailment vs. sources" },
  { label: "Write", detail: "Cited report drafted" },
];

export default function AgentTrace() {
  const lineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const claimRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const [activeStep, setActiveStep] = useState(-1);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setActiveStep(STEPS.length);
      gsap.set(lineRefs.current, { scaleY: 1 });
      gsap.set(claimRef.current, { opacity: 1, y: 0 });
      gsap.set(badgeRef.current, { opacity: 1, scale: 1 });
      return;
    }

    gsap.set(lineRefs.current, { scaleY: 0 });
    gsap.set(claimRef.current, { opacity: 0, y: 6 });
    gsap.set(badgeRef.current, { opacity: 0, scale: 0.5 });

    const tl = gsap.timeline({ delay: 0.5 });
    STEPS.forEach((_, i) => {
      tl.call(() => setActiveStep(i));
      if (i < STEPS.length - 1) {
        tl.to(lineRefs.current[i], { scaleY: 1, duration: 0.45, ease: "power2.out" });
      }
      tl.to({}, { duration: 0.28 });
    });
    tl.call(() => setActiveStep(STEPS.length));
    tl.to(claimRef.current, { opacity: 1, y: 0, duration: 0.4 }, "-=0.1");
    tl.to(badgeRef.current, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.5)" }, "-=0.1");

    const failsafe = window.setTimeout(() => {
      if (tl.progress() < 1) tl.progress(1);
      setActiveStep(STEPS.length);
    }, 4500);

    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
    };
  }, []);

  return (
    <div className="agent-card-glow w-full max-w-sm rounded-sm border border-paper/12 bg-void-raised p-6">
      <p className="font-mono text-[11px] uppercase tracking-widest text-dim">
        Query — &ldquo;When was the Eiffel Tower built?&rdquo;
      </p>
      <div className="mt-5">
        {STEPS.map((step, i) => {
          const state = i < activeStep ? "done" : i === activeStep ? "active" : "pending";
          return (
            <div key={step.label} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`h-3 w-3 rounded-full border-2 transition-colors duration-300 ${
                    state === "pending"
                      ? "border-dim/40 bg-transparent"
                      : state === "active"
                        ? "border-unverified bg-unverified animate-pulse"
                        : "border-verified bg-verified"
                  }`}
                />
                {i < STEPS.length - 1 && (
                  <div
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                    className="w-px flex-1 origin-top bg-verified/40"
                    style={{ minHeight: "28px" }}
                  />
                )}
              </div>
              <div className="pb-6">
                <p
                  className={`font-mono text-sm uppercase tracking-wide ${
                    state === "pending" ? "text-dim/50" : "text-paper"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-dim">{step.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div ref={claimRef} className="rounded-sm border border-verified/25 bg-verified-soft/40 p-3 text-sm">
        The Eiffel Tower was completed in 1889.{" "}
        <span
          ref={badgeRef}
          className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-verified text-[10px] font-bold text-void"
        >
          ✓
        </span>
      </div>
    </div>
  );
}

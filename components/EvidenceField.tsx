"use client";

import { useEffect, useRef } from "react";

type SourceNode = { x: number; y: number; vx: number; vy: number; r: number };
type Pulse = { from: number; start: number; duration: number; color: string };

const PULSE_COLORS = [
  "52, 201, 192", // verified — teal, most claims land here
  "52, 201, 192",
  "52, 201, 192",
  "224, 163, 54", // unverified — amber, sometimes inconclusive
  "224, 99, 122", // contradicted — rare, but it happens
];

/** The hero's background — not a decorative blob, but a small literal model
 *  of what the agent is doing underneath: scattered source nodes constantly
 *  sending evidence inward toward one hub, each pulse landing as either
 *  verified, unverified, or contradicted. Ambient, not interactive — the
 *  actual verification trace lives in AgentTrace next to it. */
export default function EvidenceField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let nodes: SourceNode[] = [];
    let hub = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pulses: Pulse[] = [];
    let hubFlash = 0;
    let nextPulseAt = 0;

    function resize() {
      const parent = canvas!.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      hub = { x: width * 0.72, y: height * 0.48 };

      const count = Math.round((width * height) / 24000);
      nodes = Array.from({ length: Math.max(10, Math.min(count, 22)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: Math.random() * 1.3 + 1.3,
      }));
    }

    resize();
    window.addEventListener("resize", resize);

    function spawnPulse(now: number) {
      if (nodes.length === 0) return;
      const from = Math.floor(Math.random() * nodes.length);
      const color = PULSE_COLORS[Math.floor(Math.random() * PULSE_COLORS.length)];
      pulses.push({ from, start: now, duration: 900 + Math.random() * 500, color });
      nextPulseAt = now + 700 + Math.random() * 900;
    }

    function drawStatic() {
      ctx!.clearRect(0, 0, width, height);
      for (const n of nodes) {
        const dist = Math.hypot(n.x - hub.x, n.y - hub.y);
        ctx!.strokeStyle = `rgba(124, 138, 163, ${Math.max(0, 0.16 - dist / 4000)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(n.x, n.y);
        ctx!.lineTo(hub.x, hub.y);
        ctx!.stroke();

        ctx!.beginPath();
        ctx!.fillStyle = "rgba(124, 138, 163, 0.55)";
        ctx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.beginPath();
      ctx!.fillStyle = "rgba(52, 201, 192, 0.55)";
      ctx!.arc(hub.x, hub.y, 4, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (reduceMotion) {
      drawStatic();
      return () => window.removeEventListener("resize", resize);
    }

    let raf = 0;
    function frame(now: number) {
      if (!nextPulseAt) nextPulseAt = now + 400;
      if (now >= nextPulseAt) spawnPulse(now);

      ctx!.clearRect(0, 0, width, height);

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      // Faint static links, every node quietly wired to the hub.
      for (const n of nodes) {
        const dist = Math.hypot(n.x - hub.x, n.y - hub.y);
        ctx!.strokeStyle = `rgba(124, 138, 163, ${Math.max(0, 0.14 - dist / 4500)})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(n.x, n.y);
        ctx!.lineTo(hub.x, hub.y);
        ctx!.stroke();
      }

      // Traveling evidence pulses, each en route from a source to the hub.
      pulses = pulses.filter((p) => now - p.start < p.duration);
      for (const p of pulses) {
        const n = nodes[p.from];
        if (!n) continue;
        const t = Math.min(1, (now - p.start) / p.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const px = n.x + (hub.x - n.x) * eased;
        const py = n.y + (hub.y - n.y) * eased;
        const fade = t > 0.85 ? (1 - t) / 0.15 : 1;

        ctx!.strokeStyle = `rgba(${p.color}, ${0.35 * fade})`;
        ctx!.lineWidth = 1.2;
        ctx!.beginPath();
        ctx!.moveTo(n.x, n.y);
        ctx!.lineTo(px, py);
        ctx!.stroke();

        ctx!.beginPath();
        ctx!.fillStyle = `rgba(${p.color}, ${0.9 * fade})`;
        ctx!.shadowColor = `rgba(${p.color}, 0.8)`;
        ctx!.shadowBlur = 6;
        ctx!.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.shadowBlur = 0;

        if (t >= 0.97) hubFlash = 1;
      }

      for (const n of nodes) {
        ctx!.beginPath();
        ctx!.fillStyle = "rgba(124, 138, 163, 0.55)";
        ctx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Hub — pulses brighter each time evidence arrives, decays back to a
      // slow ambient breathing glow.
      hubFlash = Math.max(0.18, hubFlash * 0.94);
      const hubR = 3.5 + hubFlash * 3;
      ctx!.beginPath();
      ctx!.fillStyle = `rgba(52, 201, 192, ${0.4 + hubFlash * 0.5})`;
      ctx!.shadowColor = "rgba(52, 201, 192, 0.9)";
      ctx!.shadowBlur = 8 + hubFlash * 14;
      ctx!.arc(hub.x, hub.y, hubR, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.shadowBlur = 0;

      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    />
  );
}

import Link from "next/link";
import Reveal from "./Reveal";
import HoverGlowCard from "./HoverGlowCard";

const FEATURES = [
  {
    href: "/research",
    title: "Ask a question",
    body: "Real Wikipedia retrieval, a real cited report, and a live per-claim faithfulness check — regenerate if it's not confident.",
  },
  {
    href: "/methodology",
    title: "How it verifies",
    body: "The exact NLI model and prompt behind every entailment score — nothing about the check is a black box.",
  },
  {
    href: "/evals",
    title: "Faithfulness evals",
    body: "Aggregate accuracy across every real run this agent has made — a live metric, not a one-time benchmark.",
  },
  {
    href: "/runs",
    title: "Run history",
    body: "Every question asked, every source retrieved, every claim's score — a full record of what the agent actually did.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <Reveal as="p" variant="clip-wipe" className="font-mono text-[11px] uppercase tracking-widest text-verified">
        What's actually running
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {FEATURES.map((feature, i) => (
          <Reveal key={feature.href} delay={i * 0.05} variant={i % 2 === 0 ? "fade-up" : "scale-in"}>
            <Link href={feature.href} data-cursor-hover className="group block h-full">
              <HoverGlowCard className="h-full rounded-sm border border-paper/12 bg-void-raised p-7">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold text-paper">{feature.title}</h3>
                  <span className="font-mono text-dim transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-dim">{feature.body}</p>
              </HoverGlowCard>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

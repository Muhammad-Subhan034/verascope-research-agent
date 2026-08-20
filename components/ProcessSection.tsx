import Reveal from "./Reveal";
import HoverGlowCard from "./HoverGlowCard";

const STEPS = [
  {
    n: "01",
    title: "Plan",
    body: "The question is broken into a few concrete sub-queries — the actual search terms, not a restatement.",
  },
  {
    n: "02",
    title: "Search",
    body: "Each sub-query hits Wikipedia's live API — real sources, no paid search key required.",
  },
  {
    n: "03",
    title: "Verify",
    body: "Every claim drafted is checked against its cited source by an independent NLI model — not the same model grading its own work.",
  },
  {
    n: "04",
    title: "Write",
    body: "The report ships with a per-claim confidence score and an overall faithfulness rating, visible either way.",
  },
];

export default function ProcessSection() {
  return (
    <section className="border-t border-paper/10 bg-void-raised/40">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <Reveal as="p" variant="clip-wipe" className="font-mono text-[11px] uppercase tracking-widest text-verified">
          How it researches
        </Reveal>
        <div className="mt-10 grid gap-px overflow-hidden rounded-sm border border-paper/10 bg-paper/10 md:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.08} variant="scale-in">
              <HoverGlowCard tilt={false} className="h-full bg-void p-6">
                <span className="font-display text-3xl font-semibold text-paper/20">{step.n}</span>
                <h3 className="mt-4 font-display text-xl font-semibold text-paper">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-dim">{step.body}</p>
              </HoverGlowCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

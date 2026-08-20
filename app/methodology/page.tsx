import Reveal from "@/components/Reveal";
import HoverGlowCard from "@/components/HoverGlowCard";

const STEPS = [
  {
    title: "1. Plan",
    body: "An LLM (Llama-3.1-8B-Instruct) breaks the question into 2-3 concrete search queries — not a rewording of the question, the actual terms a researcher would type into a search box.",
  },
  {
    title: "2. Search",
    body: "Each query hits Wikipedia's public search + summary API directly — no paid search provider, no API key. Real articles, real text, fetched live for every run.",
  },
  {
    title: "3. Write",
    body: "The LLM drafts 3-5 short factual claims, instructed to use only the retrieved source text and to tag which numbered source each claim came from.",
  },
  {
    title: "4. Verify",
    body: "This is the part that actually matters: each claim is checked against its cited source by facebook/bart-large-mnli — a model trained specifically for natural language inference (entailment/contradiction), independent of the model that wrote the claim. It never grades its own homework.",
  },
];

export default function MethodologyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Reveal as="p" variant="clip-wipe" className="font-mono text-[11px] uppercase tracking-widest text-verified">
        Methodology
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
        How the check actually works.
      </Reveal>
      <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-dim">
        Nothing about the faithfulness score is a black box — here&rsquo;s the
        exact pipeline behind every run.
      </Reveal>

      <div className="mt-10 space-y-6">
        {STEPS.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.07} variant="scale-in">
            <HoverGlowCard tilt={false} className="rounded-sm border border-paper/12 bg-void-raised p-6">
              <h2 className="font-display text-xl font-semibold text-paper">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-dim">{step.body}</p>
            </HoverGlowCard>
          </Reveal>
        ))}
      </div>

      <Reveal variant="clip-wipe" delay={0.1}>
        <div className="mt-10 rounded-sm border border-verified/25 bg-verified-soft/30 p-6">
          <h2 className="font-display text-xl font-semibold text-paper">
            The exact NLI call
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-sm bg-void p-4 font-mono text-[12px] leading-relaxed text-dim">
{`POST https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli
{
  "inputs": "<source extract, the premise>",
  "parameters": {
    "candidate_labels": ["<claim text, the hypothesis>"],
    "multi_label": true,
    "hypothesis_template": "{}"
  }
}
→ an independent entailment probability, 0 to 1`}
          </pre>
          <p className="mt-3 text-xs text-dim">
            Verified against known true/false claim pairs before this pipeline
            was built around it — a true claim against its real source scores
            ~99.9%, a contradicting claim scores ~0.003%.
          </p>
        </div>
      </Reveal>
    </main>
  );
}

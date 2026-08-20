import ResearchForm from "@/components/ResearchForm";
import Reveal from "@/components/Reveal";

export default function ResearchPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Reveal as="p" variant="clip-wipe" className="font-mono text-[11px] uppercase tracking-widest text-verified">
        Research
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
        Ask a factual question.
      </Reveal>
      <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-dim">
        Real Wikipedia retrieval, a real report, and every claim checked
        against its source by an independent model before you see it.
      </Reveal>
      <Reveal delay={0.15} variant="scale-in" className="mt-10">
        <ResearchForm />
      </Reveal>
    </main>
  );
}

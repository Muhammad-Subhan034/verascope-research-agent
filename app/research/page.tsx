import ResearchForm from "@/components/ResearchForm";

export default function ResearchPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="font-mono text-[11px] uppercase tracking-widest text-verified">Research</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
        Ask a factual question.
      </h1>
      <p className="mt-4 max-w-2xl text-dim">
        Real Wikipedia retrieval, a real report, and every claim checked
        against its source by an independent model before you see it.
      </p>
      <div className="mt-10">
        <ResearchForm />
      </div>
    </main>
  );
}

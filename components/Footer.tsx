export default function Footer() {
  return (
    <footer className="mt-auto border-t border-paper/10 bg-[#0a0f18] text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-lg font-semibold">Verascope</p>
        <p className="max-w-md text-sm text-dim">
          A demo-grade research agent built to show the real pattern: plan,
          search real sources, verify with an independent model, and publish
          the faithfulness score alongside the answer — not instead of it.
        </p>
        <a
          href="https://github.com/Muhammad-Subhan034/verascope-research-agent"
          className="font-mono text-[12px] uppercase tracking-wide text-dim underline decoration-dim/40 underline-offset-4 hover:text-paper"
        >
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}

"use client";

import { useState } from "react";

type Claim = { text: string; sourceIndex: number; entailmentScore: number | null };
type Source = { title: string; url: string; extract: string };
type Run = {
  question: string;
  subQueries: string[];
  sources: Source[];
  claims: Claim[];
  faithfulnessScore: number;
};

const SAMPLE_QUESTIONS = [
  "When was the Eiffel Tower built and by whom?",
  "What causes the aurora borealis?",
  "How does photosynthesis work?",
];

function scoreTone(score: number | null) {
  if (score === null) return "text-dim";
  if (score >= 0.7) return "text-verified";
  if (score >= 0.4) return "text-unverified";
  return "text-contradicted";
}

export default function ResearchForm() {
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  async function ask(q: string) {
    setBusy(true);
    setError(null);
    setRun(null);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Research failed");
      setRun(data.run);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="rounded-sm border border-paper/12 bg-void-raised p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (question.trim()) ask(question.trim());
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a factual question…"
            className="flex-1 rounded-sm border border-paper/20 bg-void px-3 py-2.5 text-sm text-paper outline-none focus:border-verified"
          />
          <button
            type="submit"
            disabled={busy || !question.trim()}
            className="rounded-sm bg-verified px-5 py-2.5 font-mono text-[13px] uppercase tracking-wide text-void disabled:opacity-40"
          >
            {busy ? "Researching…" : "Ask"}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => {
                setQuestion(q);
                ask(q);
              }}
              className="rounded-full border border-dashed border-paper/20 px-3 py-1 text-xs text-dim hover:border-paper/40"
            >
              {q}
            </button>
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-contradicted">{error}</p>}
      </div>

      {run && (
        <div className="mt-8 space-y-6">
          <div className="rounded-sm border border-paper/12 bg-void-raised p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-wide text-dim">
                Faithfulness score
              </p>
              <button
                onClick={() => ask(run.question)}
                className="rounded-sm border border-paper/20 px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-paper hover:bg-void"
              >
                Regenerate
              </button>
            </div>
            <p className={`mt-2 font-display text-4xl font-semibold ${scoreTone(run.faithfulnessScore)}`}>
              {Math.round(run.faithfulnessScore * 100)}%
            </p>
            {run.faithfulnessScore < 0.5 && (
              <p className="mt-2 text-sm text-unverified">
                Low confidence — several claims weren&rsquo;t clearly supported by their
                cited source. Consider regenerating or rephrasing the question.
              </p>
            )}
          </div>

          <div className="rounded-sm border border-paper/12 bg-void-raised p-6">
            <h2 className="font-display text-xl font-semibold text-paper">Report</h2>
            <ul className="mt-4 space-y-3">
              {run.claims.map((claim, i) => (
                <li key={i} className="border-b border-paper/8 pb-3 last:border-none">
                  <p className="text-sm text-paper">
                    {claim.text}{" "}
                    <a
                      href={run.sources[claim.sourceIndex]?.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`ml-1 font-mono text-xs ${scoreTone(claim.entailmentScore)}`}
                    >
                      [{claim.sourceIndex + 1}]
                    </a>
                  </p>
                  <p className={`mt-1 text-xs ${scoreTone(claim.entailmentScore)}`}>
                    {claim.entailmentScore === null
                      ? "verification failed"
                      : `${Math.round(claim.entailmentScore * 100)}% entailment vs. source`}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-paper/12 bg-void-raised p-6">
            <h2 className="font-display text-xl font-semibold text-paper">Sources</h2>
            <ul className="mt-4 space-y-3">
              {run.sources.map((s, i) => (
                <li key={i} className="text-sm">
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-mono text-verified">
                    [{i + 1}] {s.title}
                  </a>
                  <p className="mt-1 text-xs text-dim">{s.extract.slice(0, 180)}…</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

import { listRuns, usingLiveDb } from "@/lib/db";

export const dynamic = "force-dynamic";

function scoreTone(score: number) {
  if (score >= 0.7) return "text-verified";
  if (score >= 0.4) return "text-unverified";
  return "text-contradicted";
}

export default async function RunsPage() {
  const runs = await listRuns();

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="font-mono text-[11px] uppercase tracking-widest text-verified">Runs</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
        Every question, on the record.
      </h1>
      <p className="mt-4 max-w-2xl text-dim">
        {usingLiveDb
          ? "Reading from the live Postgres run log."
          : "No DATABASE_URL configured — reading from this server's in-memory log, which resets on redeploy."}
      </p>

      <div className="mt-10 space-y-4">
        {runs.length === 0 && (
          <p className="rounded-sm border border-paper/12 bg-void-raised p-6 text-center text-sm text-dim">
            No runs yet — ask a question on /research.
          </p>
        )}
        {runs.map((r) => (
          <div key={r.id} className="rounded-sm border border-paper/12 bg-void-raised p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg font-semibold text-paper">{r.question}</p>
              <span className={`font-mono text-sm ${scoreTone(r.faithfulnessScore)}`}>
                {Math.round(r.faithfulnessScore * 100)}% faithful
              </span>
            </div>
            <p className="mt-1 text-xs text-dim">
              {r.claims.length} claims · {r.sources.length} sources ·{" "}
              {new Date(r.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}

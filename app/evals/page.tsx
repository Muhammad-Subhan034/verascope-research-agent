import { listRuns } from "@/lib/db";
import StatTile from "@/components/charts/StatTile";
import AnimatedBar from "@/components/charts/AnimatedBar";
import Reveal from "@/components/Reveal";
import HoverGlowCard from "@/components/HoverGlowCard";

export const dynamic = "force-dynamic";

export default async function EvalsPage() {
  const runs = await listRuns();
  const allClaims = runs.flatMap((r) => r.claims);
  const scored = allClaims.filter((c) => c.entailmentScore !== null);

  const avgFaithfulness = runs.length
    ? runs.reduce((s, r) => s + r.faithfulnessScore, 0) / runs.length
    : 0;

  const buckets = {
    verified: scored.filter((c) => (c.entailmentScore ?? 0) >= 0.7).length,
    uncertain: scored.filter((c) => (c.entailmentScore ?? 0) >= 0.4 && (c.entailmentScore ?? 0) < 0.7).length,
    contradicted: scored.filter((c) => (c.entailmentScore ?? 0) < 0.4).length,
  };

  const lowFaithRuns = runs.filter((r) => r.faithfulnessScore < 0.5).length;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Reveal as="p" variant="clip-wipe" className="font-mono text-[11px] uppercase tracking-widest text-verified">
        Evals
      </Reveal>
      <Reveal as="h1" className="mt-3 font-display text-4xl font-semibold text-paper md:text-5xl">
        Live, not one-time.
      </Reveal>
      <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-dim">
        This isn&rsquo;t a benchmark run once and framed — it&rsquo;s computed
        from every real question this agent has actually answered. Ask
        something on{" "}
        <a href="/research" className="underline">
          /research
        </a>{" "}
        and these numbers move.
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <Reveal variant="scale-in">
          <StatTile label="Research runs" value={String(runs.length)} />
        </Reveal>
        <Reveal variant="scale-in" delay={0.06}>
          <StatTile
            label="Avg. faithfulness"
            value={runs.length ? `${Math.round(avgFaithfulness * 100)}%` : "—"}
            tone={avgFaithfulness >= 0.7 ? "good" : avgFaithfulness > 0 ? "critical" : "neutral"}
          />
        </Reveal>
        <Reveal variant="scale-in" delay={0.12}>
          <StatTile
            label="Low-faithfulness runs"
            value={String(lowFaithRuns)}
            tone={lowFaithRuns > 0 ? "critical" : "good"}
            hint="scored below 50%"
          />
        </Reveal>
      </div>

      <Reveal delay={0.1} className="mt-10">
        <HoverGlowCard tilt={false} className="rounded-sm border border-paper/12 bg-void-raised p-6">
          <h2 className="font-display text-xl font-semibold text-paper">
            Claim-level entailment ({scored.length} scored)
          </h2>
          <div className="mt-5 space-y-3">
            {(
              [
                ["Verified (≥70%)", buckets.verified, "bg-verified"],
                ["Uncertain (40-70%)", buckets.uncertain, "bg-unverified"],
                ["Contradicted (<40%)", buckets.contradicted, "bg-contradicted"],
              ] as const
            ).map(([label, count, color]) => {
              const pct = scored.length ? (count / scored.length) * 100 : 0;
              return (
                <div key={label} className="flex items-center gap-3">
                  <span className="w-40 shrink-0 font-mono text-[11px] uppercase text-dim">{label}</span>
                  <AnimatedBar pct={pct} colorClass={color} />
                  <span className="w-10 shrink-0 text-right font-mono text-[11px] text-dim">{count}</span>
                </div>
              );
            })}
          </div>
          {scored.length === 0 && (
            <p className="mt-4 text-sm text-dim">No claims scored yet — ask a question to populate this.</p>
          )}
        </HoverGlowCard>
      </Reveal>
    </main>
  );
}

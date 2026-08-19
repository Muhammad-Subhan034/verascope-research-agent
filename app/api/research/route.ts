import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { hfChat, nliEntailment } from "@/lib/hf";
import { searchMultiple } from "@/lib/wikipedia";
import { insertRun, insertAuditEvent, type Claim } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 90;

async function planSubQueries(question: string): Promise<string[]> {
  const raw = await hfChat(
    [
      {
        role: "system",
        content:
          'Break the user\'s question into 2-3 short Wikipedia article title searches — the name of the actual person, place, or thing (e.g. "Eiffel Tower", "Gustave Eiffel"), never a descriptive phrase like "Eiffel Tower construction timeline". Shorter and more literal beats descriptive — Wikipedia\'s search matches article titles, not phrases. Respond as a JSON array of strings only. No markdown, no commentary.',
      },
      { role: "user", content: question },
    ],
    { maxTokens: 150, temperature: 0.2 }
  );
  if (!raw) return [question];
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 3).map(String);
  } catch {
    // fall through to the raw-question fallback below
  }
  return [question];
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const question = body?.question as string | undefined;
  if (!question || !question.trim()) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const subQueries = await planSubQueries(question);
  const sources = await searchMultiple(subQueries);

  if (sources.length === 0) {
    return NextResponse.json(
      { error: "No Wikipedia sources found for this question — try rephrasing it." },
      { status: 422 }
    );
  }

  const sourceList = sources
    .map((s, i) => `[${i}] ${s.title}: ${s.extract}`)
    .join("\n\n");

  const raw = await hfChat(
    [
      {
        role: "system",
        content: `You are a careful research assistant. Using ONLY the numbered sources below, write 3-5 short factual claims that answer the question. Every claim must be directly supported by one specific source. Respond as JSON: {"claims": [{"text": string, "sourceIndex": number}]}. No markdown, no commentary, no claims the sources don't support.\n\nSources:\n${sourceList}`,
      },
      { role: "user", content: question },
    ],
    { maxTokens: 500, temperature: 0.2 }
  );

  if (!raw) {
    return NextResponse.json({ error: "The writing model call failed — try again." }, { status: 502 });
  }

  let draftClaims: { text: string; sourceIndex: number }[] = [];
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    draftClaims = JSON.parse(cleaned).claims ?? [];
  } catch {
    return NextResponse.json({ error: "Could not parse the drafted report — try again." }, { status: 502 });
  }

  const claims: Claim[] = await Promise.all(
    draftClaims.map(async (c): Promise<Claim> => {
      const source = sources[c.sourceIndex];
      const score = source ? await nliEntailment(source.extract, c.text) : null;
      return { text: c.text, sourceIndex: c.sourceIndex, entailmentScore: score };
    })
  );

  const scored = claims.filter((c) => c.entailmentScore !== null);
  const faithfulnessScore = scored.length
    ? scored.reduce((sum, c) => sum + (c.entailmentScore ?? 0), 0) / scored.length
    : 0;

  const now = new Date().toISOString();
  const run = {
    id: randomUUID(),
    question,
    subQueries,
    sources,
    claims,
    faithfulnessScore,
    createdAt: now,
  };

  await insertRun(run);
  await insertAuditEvent({
    id: randomUUID(),
    actor: "system",
    action: "researched",
    detail: `"${question}" — ${claims.length} claims, faithfulness ${(faithfulnessScore * 100).toFixed(0)}%`,
    timestamp: now,
  });

  return NextResponse.json({ run });
}

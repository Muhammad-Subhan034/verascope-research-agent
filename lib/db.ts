import { neon } from "@neondatabase/serverless";
import type { Source } from "./wikipedia";

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

let schemaReady: Promise<void> | null = null;

function ensureSchema(): Promise<void> {
  if (!sql) return Promise.resolve();
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS research_runs (
          id TEXT PRIMARY KEY,
          question TEXT NOT NULL,
          sub_queries JSONB NOT NULL,
          sources JSONB NOT NULL,
          claims JSONB NOT NULL,
          faithfulness_score NUMERIC NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS audit_events (
          id TEXT PRIMARY KEY,
          actor TEXT NOT NULL,
          action TEXT NOT NULL,
          detail TEXT NOT NULL,
          timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })();
  }
  return schemaReady;
}

export type Claim = { text: string; sourceIndex: number; entailmentScore: number | null };

export type ResearchRun = {
  id: string;
  question: string;
  subQueries: string[];
  sources: Source[];
  claims: Claim[];
  faithfulnessScore: number;
  createdAt: string;
};

export type AuditEvent = {
  id: string;
  actor: "system" | "human";
  action: string;
  detail: string;
  timestamp: string;
};

const memRuns: ResearchRun[] = [];
const memAudit: AuditEvent[] = [];

export async function insertRun(r: ResearchRun): Promise<void> {
  await ensureSchema();
  if (!sql) return void memRuns.unshift(r);
  await sql`
    INSERT INTO research_runs (id, question, sub_queries, sources, claims, faithfulness_score, created_at)
    VALUES (${r.id}, ${r.question}, ${JSON.stringify(r.subQueries)}, ${JSON.stringify(r.sources)}, ${JSON.stringify(r.claims)}, ${r.faithfulnessScore}, ${r.createdAt})
  `;
}

export async function listRuns(): Promise<ResearchRun[]> {
  await ensureSchema();
  if (!sql) return memRuns;
  const rows = await sql`SELECT * FROM research_runs ORDER BY created_at DESC LIMIT 100`;
  return rows.map((r) => ({
    id: r.id as string,
    question: r.question as string,
    subQueries: r.sub_queries as string[],
    sources: r.sources as Source[],
    claims: r.claims as Claim[],
    faithfulnessScore: Number(r.faithfulness_score),
    createdAt: new Date(r.created_at as string).toISOString(),
  }));
}

export async function insertAuditEvent(e: AuditEvent): Promise<void> {
  await ensureSchema();
  if (!sql) return void memAudit.unshift(e);
  await sql`
    INSERT INTO audit_events (id, actor, action, detail, timestamp)
    VALUES (${e.id}, ${e.actor}, ${e.action}, ${e.detail}, ${e.timestamp})
  `;
}

export async function listAuditEvents(): Promise<AuditEvent[]> {
  await ensureSchema();
  if (!sql) return memAudit;
  const rows = await sql`SELECT * FROM audit_events ORDER BY timestamp DESC LIMIT 200`;
  return rows.map((r) => ({
    id: r.id as string,
    actor: r.actor as AuditEvent["actor"],
    action: r.action as string,
    detail: r.detail as string,
    timestamp: new Date(r.timestamp as string).toISOString(),
  }));
}

export const usingLiveDb = Boolean(sql);

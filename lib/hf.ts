import { hfFetch } from "@/lib/hfPool";

const HF_ROUTER_URL = "https://router.huggingface.co/v1/chat/completions";
const DEFAULT_MODEL = process.env.HF_CHAT_MODEL || "meta-llama/Llama-3.1-8B-Instruct:novita";
const NLI_MODEL = process.env.HF_NLI_MODEL || "facebook/bart-large-mnli";

/** Set whenever an HF call fails after exhausting every token in the pool —
 *  lets a caller distinguish "every account's shared credit is empty" from
 *  a genuine content/parsing problem. */
export type HfFailureReason = "credits" | "error" | null;
let lastFailureReason: HfFailureReason = null;
export function getLastHfFailureReason(): HfFailureReason {
  return lastFailureReason;
}

export async function hfChat(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  opts: { maxTokens?: number; temperature?: number; model?: string } = {}
): Promise<string | null> {
  try {
    const res = await hfFetch(HF_ROUTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model || DEFAULT_MODEL,
        messages,
        max_tokens: opts.maxTokens ?? 500,
        temperature: opts.temperature ?? 0.3,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      console.error("HF router error", res.status, await res.text());
      lastFailureReason = res.status === 402 ? "credits" : "error";
      return null;
    }
    const data = await res.json();
    lastFailureReason = null;
    return data?.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (err) {
    console.error("HF router call failed", err);
    lastFailureReason = "error";
    return null;
  }
}

/**
 * Real NLI entailment scoring via facebook/bart-large-mnli, reformulated through
 * HF's zero-shot-classification pipeline: `inputs` is the premise (source text),
 * the single candidate label (with an empty hypothesis_template, so the label is
 * used verbatim rather than templated) is the hypothesis (the claim). multi_label
 * makes the score an independent entailment probability rather than a distribution
 * over competing labels. Verified against known true/false claim pairs before
 * building the pipeline around it — see project memory.
 */
export async function nliEntailment(premise: string, hypothesis: string): Promise<number | null> {
  try {
    const res = await hfFetch(`https://router.huggingface.co/hf-inference/models/${NLI_MODEL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inputs: premise,
        parameters: {
          candidate_labels: [hypothesis],
          multi_label: true,
          hypothesis_template: "{}",
        },
      }),
      // The NLI model can take 20-30s to cold-start on HF's shared inference
      // infra if it hasn't been called recently — a short timeout here was
      // failing every claim on the first request of a session.
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) {
      console.error("NLI call error", res.status, await res.text());
      return null;
    }
    const data = await res.json();
    return data?.[0]?.score ?? null;
  } catch (err) {
    console.error("NLI call failed", err);
    return null;
  }
}

export type Source = {
  title: string;
  url: string;
  extract: string;
};

const STOPWORDS = new Set(["the", "a", "an", "of", "and", "in", "on", "at", "for", "to", "is", "was", "who", "what", "when", "where"]);

function significantWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

/** Wikipedia's full-text search occasionally returns a loosely-related, low-relevance
 *  result for phrase-like queries (e.g. "Eiffel Tower construction timeline" matching
 *  an unrelated Olympics article). Require at least one real word in common with the
 *  query before trusting the match as a source. */
function isRelevantMatch(query: string, title: string): boolean {
  const queryWords = significantWords(query);
  const titleWords = new Set(significantWords(title));
  return queryWords.some((w) => titleWords.has(w));
}

/** Real, keyless retrieval against Wikipedia's public API — no search-provider key needed. */
export async function searchWikipedia(query: string): Promise<Source | null> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&format=json&origin=*&srlimit=1`;
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(10_000) });
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    const title = searchData?.query?.search?.[0]?.title;
    if (!title) return null;
    if (!isRelevantMatch(query, title)) {
      console.warn(`Discarding low-relevance Wikipedia match: "${query}" -> "${title}"`);
      return null;
    }

    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      { signal: AbortSignal.timeout(10_000) }
    );
    if (!summaryRes.ok) return null;
    const summaryData = await summaryRes.json();
    if (!summaryData.extract) return null;

    return {
      title: summaryData.title ?? title,
      url: summaryData.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      extract: summaryData.extract,
    };
  } catch (err) {
    console.error("Wikipedia lookup failed", err);
    return null;
  }
}

export async function searchMultiple(queries: string[]): Promise<Source[]> {
  const results = await Promise.all(queries.map(searchWikipedia));
  const seen = new Set<string>();
  return results.filter((s): s is Source => {
    if (!s || seen.has(s.title)) return false;
    seen.add(s.title);
    return true;
  });
}

/**
 * Talking to the embedding worker.
 *
 * The worker runs on the same machine (see `embeddings/`), so a visitor's
 * question never leaves Konfirs and there is no bill per query. It is a
 * service all the same, which means it can be absent: on a laptop, on a
 * first deploy, while it restarts. Everything here answers `null` in that
 * case and the search falls back to the lexical half, exactly as it falls
 * back to the database when Meilisearch is away.
 */

/** The dense vector's size. The migration writes the same number. */
export const DIMENSIONS = 1024;

/** The most texts in one request: the worker refuses more. */
export const BATCH = 32;

function env(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function embeddingsConfigured(): boolean {
  return Boolean(env('EMBEDDING_URL') && env('EMBEDDING_API_KEY'));
}

interface Answer {
  vectors: number[][];
  dimensions: number;
  millis?: number;
  peakMemoryMb?: number;
}

/**
 * Vectors for a batch of texts, or null when the worker is not there.
 *
 * `kind` is carried for the worker's own benefit and for the log: bge-m3
 * needs no instruction prefix, unlike the e5 family, so a query and a
 * passage are embedded by the same code.
 */
export async function embedTexts(
  texts: string[],
  kind: 'passage' | 'query' = 'passage',
): Promise<number[][] | null> {
  if (texts.length === 0) return [];
  const url = env('EMBEDDING_URL');
  const key = env('EMBEDDING_API_KEY');
  if (!url || !key) return null;

  const out: number[][] = [];
  for (let start = 0; start < texts.length; start += BATCH) {
    const slice = texts.slice(start, start + BATCH);
    try {
      const response = await fetch(`${url.replace(/\/$/, '')}/v1/embed`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({ texts: slice, kind }),
        signal: AbortSignal.timeout(Number(env('EMBEDDING_TIMEOUT_MS') ?? 20_000)),
      });
      if (!response.ok) {
        console.warn(`Embeddings: the worker answered ${String(response.status)}.`);
        return null;
      }
      const answer = (await response.json()) as Answer;
      if (!Array.isArray(answer.vectors) || answer.vectors.length !== slice.length) {
        console.warn('Embeddings: the worker returned the wrong number of vectors.');
        return null;
      }
      if (answer.dimensions !== DIMENSIONS) {
        console.warn(
          `Embeddings: the worker returns ${String(answer.dimensions)} dimensions, ` +
            `the database stores ${String(DIMENSIONS)}.`,
        );
        return null;
      }
      out.push(...answer.vectors);
    } catch (error) {
      console.warn(
        `Embeddings: the worker did not answer. ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return null;
    }
  }
  return out;
}

/**
 * The vectors of questions already asked.
 *
 * The same question comes back often: a filter pill, a second page, the
 * same words from the next reader. Its vector never changes, and working
 * it out is the slowest step of a search. The oldest one goes when full.
 */
const asked = new Map<string, number[]>();
const REMEMBER = 2000;

function remember(text: string, vector: number[]): void {
  if (asked.size >= REMEMBER) {
    const oldest = asked.keys().next().value;
    if (oldest !== undefined) asked.delete(oldest);
  }
  asked.set(text, vector);
}

/** One vector, for a visitor's question. */
export async function embedQuery(text: string): Promise<number[] | null> {
  const known = asked.get(text);
  if (known) return known;
  const vectors = await embedTexts([text], 'query');
  const vector = vectors?.[0] ?? null;
  if (vector) remember(text, vector);
  return vector;
}

/** Many questions at once, so an evaluation does not ask them one by one. */
export async function warmQueries(texts: string[]): Promise<boolean> {
  const fresh = [...new Set(texts)].filter((text) => !asked.has(text)).slice(0, REMEMBER);
  const vectors = await embedTexts(fresh, 'query');
  if (!vectors) return false;
  fresh.forEach((text, index) => remember(text, vectors[index]!));
  return true;
}

/** pgvector reads a vector as a string: `[0.1,0.2,...]`. */
export function toVectorLiteral(vector: number[]): string {
  return `[${vector.map((value) => value.toFixed(6)).join(',')}]`;
}

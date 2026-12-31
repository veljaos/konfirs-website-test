import type { Source } from './acts';

export interface KnowledgeDraft {
  slug: string;
  title: string;
  /** Public. */
  summary: string;
  topics: string[];
  keywords: string[];
  questions: string[];
  sources: readonly Source[];
  /** As `readLegal` reads it, with `## ` for a heading. No tables. */
  body: string;
  /** What no official source was found for. Only the admin shows it. */
  missing?: string;
  /** Where the act itself is not clear. Only the admin shows it. */
  check?: string;
}

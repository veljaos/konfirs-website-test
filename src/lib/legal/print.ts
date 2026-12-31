import type { DocumentBlock } from '@/lib/documents/envelope';
import { readLegal, withoutLinks } from './text';

export interface PrintedText {
  title: string;
  lead?: string;
  articles: { heading: string; text: string }[];
  /** One party a line; each gets a place to sign. */
  signatures?: string[];
}

/** A legal text as the blocks Liro Folio draws a contract from. */
export function printedBlocks(source: PrintedText): DocumentBlock[] {
  const out: DocumentBlock[] = [{ kind: 'title', text: source.title }];
  const write = (text: string) => {
    for (const block of readLegal(text)) {
      if (block.kind === 'text') out.push({ kind: 'text', text: withoutLinks(block.text) });
      else if (block.kind === 'list') {
        for (const item of block.items) out.push({ kind: 'dash', text: withoutLinks(item) });
      } else {
        out.push({
          kind: 'table',
          text: [block.head, ...block.rows]
            .map((row) => row.map(withoutLinks).join(' | '))
            .join('\n'),
        });
      }
    }
  };
  if (source.lead) write(source.lead);
  for (const article of source.articles) {
    // "Član 1." under it is put by the same step that numbers a contract.
    out.push({ kind: 'article', text: article.heading });
    write(article.text);
  }
  if (source.signatures?.length) {
    out.push({ kind: 'signature-row', text: source.signatures.join('\n') });
  }
  return out;
}

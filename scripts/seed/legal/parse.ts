export interface LegalDraft {
  title: string;
  lead: string;
  articles: { heading: string; text: string; source: string }[];
  /** Who signs, one line each. Only the documents of the firm have it. */
  signatures: string;
}

/**
 * A legal text as it is written in this folder.
 *
 * `# ` is the title, `> ` the sentence under it, `## ` an article, `@@ ` the
 * source of what stands above it, which only the admin shows, and `~ ` a
 * signature. Everything else is the text, as `readLegal` reads it.
 */
export function readDraft(source: string): LegalDraft {
  const out: LegalDraft = { title: '', lead: '', articles: [], signatures: '' };
  const add = (was: string, line: string, between = '\n') => (was ? was + between + line : line);
  for (const line of source.trim().split('\n')) {
    const article = out.articles.at(-1);
    if (line.startsWith('# ')) out.title = line.slice(2).trim();
    else if (line.startsWith('> ')) out.lead = add(out.lead, line.slice(2).trim(), ' ');
    else if (line.startsWith('## '))
      out.articles.push({ heading: line.slice(3).trim(), text: '', source: '' });
    else if (line.startsWith('~ ')) out.signatures = add(out.signatures, line.slice(2).trim());
    else if (line.startsWith('@@ ') && article)
      article.source = add(article.source, line.slice(3).trim());
    else if (article) article.text += `${line}\n`;
    else if (line.trim()) throw new Error(`Before the first article: ${line}`);
  }
  for (const one of out.articles) one.text = one.text.trim();
  return out;
}

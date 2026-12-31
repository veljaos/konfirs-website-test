import type { Payload } from 'payload';
import { richTextFromDraft } from '../../../src/lib/payload/rich-text';
import { DRAFT_NOTE } from '../drafts';
import { upsert } from '../helpers';
import { cited, sourceList } from './acts';
import { SALES } from './sales';
import { TAX } from './tax';
import type { KnowledgeDraft } from './types';
import { WORK } from './work';

/**
 * The texts of round thirteen, each written from the law and from nothing
 * else, on 31.12.2026. All of them are drafts: nobody on the site sees one
 * until Veljko has read it, taken the note off and published it.
 */
export const KNOWLEDGE_DRAFTS: readonly KnowledgeDraft[] = [...WORK, ...TAX, ...SALES];

export const draftBody = (draft: KnowledgeDraft): string =>
  `${draft.body.trim()}\n\n## Izvori\n\n${sourceList(draft.sources)}\n`;

export const noteOf = ({ missing, check }: KnowledgeDraft): string =>
  [
    DRAFT_NOTE,
    ...(missing ? [`Bez zvaničnog izvora: ${missing}`] : []),
    ...(check ? [`Pazite: ${check}`] : []),
  ].join('. ');

export async function seedKnowledgeDrafts(payload: Payload): Promise<void> {
  for (const draft of KNOWLEDGE_DRAFTS) {
    await upsert(
      payload,
      'knowledgeBase',
      { and: [{ site: { equals: 'www' } }, { slug: { equals: draft.slug } }] },
      {
        site: 'www',
        title: draft.title,
        slug: draft.slug,
        source: cited(draft.sources),
        date: '2026-12-31T12:00:00.000Z',
        summary: draft.summary,
        body: richTextFromDraft(draftBody(draft)),
        access: 'subscription',
        topics: draft.topics.map((topic) => ({ topic })),
        keywords: draft.keywords.map((text) => ({ text })),
        questions: draft.questions.map((text) => ({ text })),
        placeholderNote: noteOf(draft),
        _status: 'draft',
      },
    );
  }
}

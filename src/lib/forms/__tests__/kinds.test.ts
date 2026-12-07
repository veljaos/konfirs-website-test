import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ASKS_BY_KIND, UPLOAD_ASKS, UPLOAD_ASK_LABELS, asksFor, isUploadAsk } from '../asks';
import { LEAD_KINDS, LEAD_KIND_META } from '../kinds';
import { SITE_KEYS } from '@/lib/site';

const messages = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'messages', 'sr.json'), 'utf8'),
) as { intake: { asks: Record<string, { label?: string; why?: string }> } };

describe('the kinds of form', () => {
  it('gives every kind a label and a host', () => {
    for (const kind of LEAD_KINDS) {
      const meta = LEAD_KIND_META[kind];
      expect(meta.kind, kind).toBe(kind);
      expect(meta.label.length, kind).toBeGreaterThan(0);
      expect(SITE_KEYS, kind).toContain(meta.site);
    }
  });

  it('has no telephone field anywhere in its shapes', () => {
    // The shapes are 'questionnaire' and 'short', and neither has one. This
    // test is here so that adding a third shape has to face the question.
    for (const kind of LEAD_KINDS) {
      expect(['questionnaire', 'short'], kind).toContain(LEAD_KIND_META[kind].shape);
    }
  });
});

describe('what each form asks for', () => {
  it('asks for documents exactly when the kind says it takes them', () => {
    for (const kind of LEAD_KINDS) {
      const takes = LEAD_KIND_META[kind].takesFiles;
      expect(asksFor(kind).length > 0, kind).toBe(takes);
    }
  });

  it('only asks for things the collection can store', () => {
    for (const kind of LEAD_KINDS) {
      for (const ask of asksFor(kind)) {
        expect(isUploadAsk(ask), `${kind}: ${ask}`).toBe(true);
      }
    }
  });

  it('has a label and a reason, in the catalogue, for every ask it makes', () => {
    const asked = new Set(Object.values(ASKS_BY_KIND).flatMap((list) => [...list]));
    for (const ask of asked) {
      expect(messages.intake.asks[ask]?.label, ask).toBeTruthy();
      expect(messages.intake.asks[ask]?.why, ask).toBeTruthy();
    }
  });

  it('names every ask for the admin list', () => {
    for (const ask of UPLOAD_ASKS) {
      expect(UPLOAD_ASK_LABELS[ask], ask).toBeTruthy();
    }
  });

  it('refuses anything that is not on the list', () => {
    expect(isUploadAsk('ostalo')).toBe(false);
    expect(isUploadAsk('../../etc/passwd')).toBe(false);
    expect(isUploadAsk(null)).toBe(false);
  });
});

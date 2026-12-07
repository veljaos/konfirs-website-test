import { beforeEach, describe, expect, it, vi } from 'vitest';

const deliver = vi.fn();

vi.mock('@/lib/email/transport', () => ({
  deliver,
  officeAddress: () => 'office@konfirs.com',
  defaultFrom: () => 'Konfirs <office@konfirs.com>',
  replyToAddress: () => 'office@konfirs.com',
}));

vi.mock('@payloadcms/richtext-lexical/html', () => ({
  convertLexicalToHTML: async () => '<p>Telo poruke.</p>',
}));

vi.mock('@payloadcms/richtext-lexical/plaintext', () => ({
  convertLexicalToPlaintext: () => 'Telo poruke.',
}));

const { sendNewsletter } = await import('../send');

/**
 * A payload stand-in holding one newsletter and a list of readers. These
 * tests are about who gets written to, in what order, and what the job
 * remembers when it stops; the database is not the subject.
 */
function fakePayload(
  people: { id: number; email: string; newsletterToken?: string }[],
  newsletter: Record<string, unknown> = {},
) {
  const row: Record<string, unknown> = {
    id: 1,
    site: 'www',
    subject: 'Šta se menja',
    body: {},
    status: 'draft',
    cursor: 0,
    sentCount: 0,
    ...newsletter,
  };

  return {
    row,
    findByID: vi.fn(async () => row),
    find: vi.fn(async ({ where, limit }: { where: Record<string, unknown>; limit: number }) => {
      const and = (where.and ?? []) as Record<string, Record<string, number>>[];
      const after = and.find((each) => each.id)?.id?.greater_than ?? 0;
      return { docs: people.filter((person) => person.id > after).slice(0, limit) };
    }),
    update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
      Object.assign(row, data);
      return row;
    }),
  };
}

const READERS = [
  { id: 2, email: 'a@primer.rs', newsletterToken: 'token-a' },
  { id: 5, email: 'b@primer.rs', newsletterToken: 'token-b' },
  { id: 9, email: 'c@primer.rs', newsletterToken: 'token-c' },
];

beforeEach(() => {
  deliver.mockReset();
  deliver.mockResolvedValue({ delivered: true, id: 'x' });
});

const quiet = { pauseMs: 0, log: () => undefined };

describe('who gets it', () => {
  it('writes to each reader once, one message at a time', async () => {
    const payload = fakePayload(READERS);
    const report = await sendNewsletter(payload as never, 1, quiet);

    expect(report).toMatchObject({ recipients: 3, delivered: 3, failed: 0, finished: true });
    expect(deliver).toHaveBeenCalledTimes(3);
    for (const call of deliver.mock.calls) {
      expect(typeof (call[0] as { to: string }).to).toBe('string');
    }
  });

  it('carries a way out that needs no login', async () => {
    const payload = fakePayload(READERS);
    await sendNewsletter(payload as never, 1, quiet);

    const first = deliver.mock.calls[0]?.[0] as {
      text: string;
      headers?: Record<string, string>;
    };
    expect(first.text).toContain('/api/newsletter/unsubscribe?email=a%40primer.rs&token=token-a');
    expect(first.headers?.['List-Unsubscribe']).toContain('/api/newsletter/unsubscribe');
    expect(first.headers?.['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
  });

  it('marks the newsletter sent, once, with what went out', async () => {
    const payload = fakePayload(READERS);
    await sendNewsletter(payload as never, 1, quiet);

    expect(payload.row.status).toBe('sent');
    expect(payload.row.sentCount).toBe(3);
    expect(payload.row.cursor).toBe(9);
    expect(payload.row.sentAt).toBeTruthy();
  });

  it('does nothing at all to one already sent', async () => {
    const payload = fakePayload(READERS, { status: 'sent' });
    const report = await sendNewsletter(payload as never, 1, quiet);

    expect(report.recipients).toBe(0);
    expect(deliver).not.toHaveBeenCalled();
  });
});

describe('stopping and starting again', () => {
  it('starts where the cursor left off', async () => {
    const payload = fakePayload(READERS, { cursor: 5, sentCount: 2 });
    const report = await sendNewsletter(payload as never, 1, quiet);

    expect(report.recipients).toBe(1);
    expect((deliver.mock.calls[0]?.[0] as { to: string }).to).toBe('c@primer.rs');
    expect(payload.row.sentCount).toBe(3);
  });

  it('stops at the limit and says it has not finished', async () => {
    const payload = fakePayload(READERS);
    const report = await sendNewsletter(payload as never, 1, { ...quiet, limit: 2 });

    expect(report).toMatchObject({ recipients: 2, delivered: 2, finished: false, cursor: 5 });
    expect(payload.row.status).toBe('sending');
  });

  it('sends nothing and moves nothing when there is no key', async () => {
    deliver.mockResolvedValue({ delivered: false, error: 'no-api-key' });
    const payload = fakePayload(READERS);
    const report = await sendNewsletter(payload as never, 1, quiet);

    expect(report).toMatchObject({ recipients: 0, delivered: 0, finished: false, cursor: 0 });
    expect(deliver).toHaveBeenCalledTimes(1);
    expect(payload.row.cursor).toBe(0);
    expect(payload.row.status).toBe('sending');
  });

  it('counts a refused address, carries on, and does not stop the mailing', async () => {
    deliver
      .mockResolvedValueOnce({ delivered: false, error: '422 bad address' })
      .mockResolvedValue({ delivered: true, id: 'x' });
    const payload = fakePayload(READERS);
    const report = await sendNewsletter(payload as never, 1, quiet);

    expect(report).toMatchObject({ recipients: 3, delivered: 2, failed: 1, finished: true });
    expect(payload.row.status).toBe('sent');
    expect(payload.row.sentCount).toBe(2);
  });
});

describe('a dry run', () => {
  it('writes to nobody and changes nothing', async () => {
    const payload = fakePayload(READERS);
    const report = await sendNewsletter(payload as never, 1, { ...quiet, dryRun: true });

    expect(report).toMatchObject({ recipients: 3, delivered: 3, finished: true });
    expect(deliver).not.toHaveBeenCalled();
    expect(payload.update).not.toHaveBeenCalled();
    expect(payload.row.status).toBe('draft');
  });
});

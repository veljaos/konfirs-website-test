import type { Payload } from 'payload';
import { describe, expect, it } from 'vitest';
import { deleteOldInquiries, monthsBefore } from '../retention';

describe('how long an inquiry is kept', () => {
  it('counts months the way a person does', () => {
    const before = (day: string, months: number) =>
      monthsBefore(new Date(`${day}T10:00:00Z`), months)
        .toISOString()
        .slice(0, 10);
    expect(before('2027-04-15', 3)).toBe('2027-01-15');
    expect(before('2027-05-31', 3)).toBe('2027-02-28');
    expect(before('2027-01-10', 3)).toBe('2026-10-10');
  });

  it('deletes the files first, keeps a receipt, and says a number and no name', async () => {
    const calls: string[] = [];
    const where: unknown[] = [];
    const payload = {
      findGlobal: () => Promise.resolve({ inquiryMonths: 3 }),
      find: (query: { collection: string; where: unknown }) => {
        where.push(query.where);
        return Promise.resolve({
          docs: query.collection === 'leads' ? [{ id: 7, files: [70] }] : [{ id: 90 }, { id: 91 }],
        });
      },
      // 91 is the fiscal receipt of an order.
      count: (query: { collection: string; where: Record<string, { equals?: number }> }) =>
        Promise.resolve({
          totalDocs:
            query.collection === 'orders' && query.where.fiscalReceiptFile?.equals === 91 ? 1 : 0,
        }),
      delete: (query: { collection: string; id?: number }) => {
        calls.push(`${query.collection} ${String(query.id ?? 'where')}`);
        return Promise.resolve({ docs: [{}], errors: [] });
      },
    } as unknown as Payload;

    const result = await deleteOldInquiries(payload, new Date('2027-04-15T10:00:00Z'));
    expect(calls).toEqual(['privateUploads where', 'leads 7', 'privateUploads 90']);
    expect(result).toEqual({ deleted: 1, files: 2, failed: 0 });
    // Work is not touched, and neither is a subscription to the newsletter.
    expect(JSON.stringify(where[0])).toContain('{"status":{"not_equals":"won"}}');
    expect(JSON.stringify(where[0])).toContain('newsletter');
    expect(JSON.stringify(where[0])).toContain('2027-01-15');
  });
});

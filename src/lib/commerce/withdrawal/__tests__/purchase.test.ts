import { describe, expect, it, vi } from 'vitest';
import { orderSchema } from '@/lib/commerce/schemas';
import { consentFor, gateOfOrder, rightFor, rightOf, type BoughtPart } from '../purchase';
import type { WithdrawalSettings } from '../settings';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

const settings = {
  days: 14,
  months: 12,
  returnDays: 14,
  consentContent: 'sadržaj',
  consentService: 'usluga',
  consentSubscription: 'pretplata',
} as WithdrawalSettings;

const part = (over: Partial<BoughtPart> = {}): BoughtPart => ({
  title: 'Obuka',
  weight: 100,
  treatment: 'service',
  course: 1,
  ...over,
});

const now = new Date('2027-03-01T10:00:00Z');
const order = (right: Record<string, unknown>) => ({ createdAt: now.toISOString(), right });

describe('the right on a new order', () => {
  it('is not there for a company', () => {
    const right = rightFor({
      privatePerson: false,
      parts: [part()],
      consent: true,
      settings,
      notice: 'obaveštenje',
      now,
    });
    expect(right).toEqual({ applies: false });
    expect(gateOfOrder(order(right), '2027-03-01').state).toBe('open');
  });

  it('keeps the ticked sentence word for word, with the time', () => {
    const right = rightFor({
      privatePerson: true,
      parts: [part(), part({ treatment: 'content', course: 2 })],
      consent: true,
      settings,
      notice: 'obaveštenje',
      now,
    });
    expect(right.consentText).toBe('usluga\nsadržaj');
    expect(right.consentAt).toBe(now.toISOString());
    expect(right.opensOn).toBeNull();
    // It opens only after the contract has gone.
    expect(gateOfOrder(order(right), '2027-03-02').state).toBe('contract');
    expect(
      gateOfOrder(order({ ...right, contractSentAt: now.toISOString() }), '2027-03-02').state,
    ).toBe('open');
  });

  it('opens after the term when nobody asked for sooner', () => {
    const right = {
      ...rightFor({
        privatePerson: true,
        parts: [part()],
        consent: false,
        settings,
        notice: 'obaveštenje',
        now,
      }),
      contractSentAt: now.toISOString(),
    };
    expect(rightOf(order(right)).lastDay).toBe('2027-03-15');
    expect(gateOfOrder(order(right), '2027-03-15').state).toBe('term');
    expect(gateOfOrder(order(right), '2027-03-16').state).toBe('open');
  });

  it('is longer when there was no notice to give', () => {
    const right = rightFor({
      privatePerson: true,
      parts: [part()],
      consent: true,
      settings,
      notice: '',
      now,
    });
    expect(right.toldAt).toBeNull();
    expect(rightOf(order(right)).lastDay).toBe('2028-03-15');
  });

  it('says one sentence for a subscription', () => {
    expect(consentFor([part({ course: null })], settings)).toBe('pretplata');
  });
});

describe('who is buying', () => {
  const base = {
    plan: 'znanje',
    buyerName: 'Konfirs',
    buyerAddress: 'Ulica 1',
    buyerCity: 'Beograd',
  };

  it('asks a company for its PIB and a person for none', () => {
    const company = orderSchema.safeParse({ ...base, buyerKind: 'company' });
    expect(company.success).toBe(false);
    expect(company.error?.issues[0]?.message).toBe('pibForCompany');
    expect(orderSchema.safeParse({ ...base, buyerKind: 'person' }).success).toBe(true);
  });
});

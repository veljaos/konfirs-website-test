import type { Payload } from 'payload';
import { describe, expect, it, vi } from 'vitest';
import { onePerPlace } from '@/lib/academy/data';
import { freeSets } from '@/lib/academy/seats';
import { lastDay } from '@/payload/hooks/subscription-paid';
import { boughtOf, coursesOfOrder } from '../bought';

vi.mock('@payload-config', () => ({ default: {} }));

const payload = {
  findByID: ({ collection }: { collection: string }) =>
    Promise.resolve(
      collection === 'courses' ? { id: 4, title: 'Današnji naziv' } : { id: 9, name: 'Do 3 osobe' },
    ),
} as unknown as Payload;

describe('what an order says it bought', () => {
  it('is what stood there on the day, whatever the training is called now', async () => {
    const order = {
      kind: 'course',
      course: 4,
      seats: 3,
      line: { title: 'Naziv sa porudžbine', unitNet: 16_200, period: 'once' },
    };
    expect(await boughtOf(payload, order)).toMatchObject({
      title: 'Naziv sa porudžbine',
      quantity: 3,
      period: 'once',
    });
  });

  it('counts a price for the whole group as one, for however many people', async () => {
    const order = { kind: 'course', course: 4, seats: 7, line: { title: 'Bilans, u firmi' } };
    expect((await boughtOf(payload, order)).quantity).toBe(1);
  });

  it('reads an order from before the line existed out of the catalogue', async () => {
    expect(await boughtOf(payload, { kind: 'course', course: 4, seats: 2 })).toMatchObject({
      title: 'Današnji naziv',
      quantity: 2,
    });
    expect(await boughtOf(payload, { kind: 'subscription', plan: 9 })).toMatchObject({
      title: 'Do 3 osobe',
      quantity: 1,
      period: 'year',
    });
  });

  it('gives places in every training of a bundle', () => {
    expect(coursesOfOrder({ kind: 'bundle', courses: [4, { id: 5 }] })).toEqual([4, 5]);
    expect(coursesOfOrder({ kind: 'course', course: { id: 4 } })).toEqual([4]);
    expect(coursesOfOrder({ kind: 'subscription', plan: 1 })).toEqual([]);
  });
});

describe('places in trainings bought together', () => {
  const rows = [
    { id: 1, course: 4, status: 'free' },
    { id: 2, course: 5, status: 'free' },
    { id: 3, course: 4, status: 'free' },
    { id: 4, course: 5, status: 'assigned' },
  ];

  it('are shown once each', () => {
    expect(onePerPlace(rows).map((row) => row.id)).toEqual([1, 3]);
  });

  it('are given out as a set, and only while the set is whole', () => {
    expect(freeSets(rows, [4, 5]).map((set) => set.map((row) => row.id))).toEqual([[1, 2]]);
  });
});

describe('how long a paid period lasts', () => {
  it('ends the day before the same date', () => {
    expect(lastDay('2027-02-01', 'year')).toBe('2028-01-31');
    expect(lastDay('2027-02-01', 'month')).toBe('2027-02-28');
  });
  it('has no end where nothing repeats', () => {
    expect(lastDay('2027-02-01', 'once')).toBeNull();
  });
});

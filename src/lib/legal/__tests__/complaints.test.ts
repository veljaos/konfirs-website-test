import { describe, expect, it } from 'vitest';
import { complaintTerms } from '../complaints/terms';

const on = (day: string, hour = '10:00') => `${day}T${hour}:00.000Z`;

describe('the terms of a complaint', () => {
  it('counts eight and fifteen days from the day it arrived', () => {
    expect(complaintTerms({ receivedAt: on('2027-02-01') })).toEqual({
      answerBy: '2027-02-09',
      solveBy: '2027-02-16',
      replyBy: null,
    });
  });

  it('takes the day it arrived in Serbia, not on the server', () => {
    // Half past eleven at night in London is the next day in Belgrade.
    expect(complaintTerms({ receivedAt: on('2027-02-01', '23:30') }).answerBy).toBe('2027-02-10');
  });

  it('stops while the buyer thinks, and for three days at the most', () => {
    const asked = { receivedAt: on('2027-02-01'), answeredAt: on('2027-02-05') };
    expect(complaintTerms(asked)).toMatchObject({ replyBy: '2027-02-08', solveBy: '2027-02-19' });
    expect(complaintTerms({ ...asked, repliedAt: on('2027-02-06') }).solveBy).toBe('2027-02-17');
    expect(complaintTerms({ ...asked, repliedAt: on('2027-02-20') }).solveBy).toBe('2027-02-19');
  });

  it('follows the term the buyer agreed to', () => {
    expect(
      complaintTerms({ receivedAt: on('2027-02-01'), extendedTo: '2027-03-01T00:00:00.000Z' })
        .solveBy,
    ).toBe('2027-03-01');
  });
});

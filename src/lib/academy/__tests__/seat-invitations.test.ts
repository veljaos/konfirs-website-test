import { describe, expect, it } from 'vitest';
import { parseInvitations } from '../seats';

/**
 * Turning a paste into invitations.
 *
 * The thing that matters is that nothing disappears quietly. An address
 * that is sent, one that was written twice, one that is not an address and
 * one that is past the last seat are four different answers, and a person
 * handing out seats has to be told which is which.
 */
describe('a pasted list of addresses', () => {
  it('takes commas, spaces and new lines alike', () => {
    const parsed = parseInvitations('ana@primer.rs, marko@primer.rs\njelena@primer.rs', {
      freeSeats: 5,
    });
    expect(parsed.invite).toEqual(['ana@primer.rs', 'marko@primer.rs', 'jelena@primer.rs']);
  });

  it('takes the shape a mail program pastes', () => {
    const parsed = parseInvitations('<ana@primer.rs>; "marko@primer.rs",', { freeSeats: 5 });
    expect(parsed.invite).toEqual(['ana@primer.rs', 'marko@primer.rs']);
  });

  it('says which were written twice rather than inviting twice', () => {
    const parsed = parseInvitations('ana@primer.rs ANA@primer.rs marko@primer.rs', {
      freeSeats: 5,
    });
    expect(parsed.invite).toEqual(['ana@primer.rs', 'marko@primer.rs']);
    expect(parsed.duplicates).toEqual(['ANA@primer.rs']);
  });

  it('counts somebody who already has a seat as a duplicate', () => {
    const parsed = parseInvitations('ana@primer.rs marko@primer.rs', {
      freeSeats: 5,
      taken: ['Ana@Primer.rs'],
    });
    expect(parsed.invite).toEqual(['marko@primer.rs']);
    expect(parsed.duplicates).toEqual(['ana@primer.rs']);
  });

  it('separates what is not an address at all', () => {
    const parsed = parseInvitations('ana@primer.rs nijeadresa ana@ @primer.rs', { freeSeats: 5 });
    expect(parsed.invite).toEqual(['ana@primer.rs']);
    expect(parsed.invalid).toEqual(['nijeadresa', 'ana@', '@primer.rs']);
  });

  it('stops at the last free seat and says who did not fit', () => {
    const parsed = parseInvitations('a@primer.rs b@primer.rs c@primer.rs', { freeSeats: 2 });
    expect(parsed.invite).toEqual(['a@primer.rs', 'b@primer.rs']);
    expect(parsed.overflow).toEqual(['c@primer.rs']);
  });

  it('invites nobody when there is no seat', () => {
    const parsed = parseInvitations('a@primer.rs', { freeSeats: 0 });
    expect(parsed.invite).toEqual([]);
    expect(parsed.overflow).toEqual(['a@primer.rs']);
  });

  it('answers an empty paste with nothing at all', () => {
    const parsed = parseInvitations('   \n  ', { freeSeats: 3 });
    expect(parsed).toEqual({ invite: [], duplicates: [], invalid: [], overflow: [] });
  });
});

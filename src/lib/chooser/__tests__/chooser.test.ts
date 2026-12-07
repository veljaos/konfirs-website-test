import { describe, expect, it } from 'vitest';
import {
  CHOOSER_OPTIONS,
  CHOOSER_PARAMS,
  CHOOSER_STEPS,
  answeredCount,
  isComplete,
  judgementReasons,
  nextStep,
  readAnswers,
  recommend,
  withAnswer,
  type ChooserAnswers,
  type CompleteAnswers,
} from '..';

const answers = (over: Partial<CompleteAnswers> = {}): CompleteAnswers => ({
  revenue: 'under',
  clients: 'domestic',
  costs: 'low',
  employees: 'no',
  partners: 'no',
  ...over,
});

describe('working through the questions', () => {
  it('asks the first unanswered question and counts the rest', () => {
    expect(nextStep({})).toBe('revenue');
    expect(answeredCount({})).toBe(0);
    const part: ChooserAnswers = { revenue: 'under', clients: 'foreign' };
    expect(nextStep(part)).toBe('costs');
    expect(answeredCount(part)).toBe(2);
    expect(isComplete(part)).toBe(false);
  });

  it('has nothing left to ask once all five are answered', () => {
    expect(nextStep(answers())).toBeNull();
    expect(isComplete(answers())).toBe(true);
    expect(answeredCount(answers())).toBe(CHOOSER_STEPS.length);
  });

  it('gives no recommendation before the last answer', () => {
    expect(recommend({ revenue: 'under' })).toBeNull();
  });
});

describe('the recommendation', () => {
  it('sends a one-person business with small costs and no staff to paušal', () => {
    const result = recommend(answers());
    expect(result?.form).toBe('pausal');
    expect(result?.settledByRule).toBe(false);
    expect(result?.why).toContain('revenueUnderLimit');
    expect(result?.why).toContain('costsLow');
  });

  it('shows what argued the other way, every time', () => {
    const result = recommend(answers());
    // Limited liability always argues for a company, whatever is recommended.
    expect(result?.against).toContain('liabilityOwnProperty');
  });

  it('takes partners out of paušal altogether, as a matter of law', () => {
    const result = recommend(answers({ partners: 'yes' }));
    expect(result?.form).toBe('doo');
    expect(result?.settledByRule).toBe(true);
    expect(result?.why).toContain('partnersTwoOwners');
  });

  it('leaves paušal behind once the revenue is over the limit', () => {
    const result = recommend(answers({ revenue: 'over' }));
    expect(result?.form).not.toBe('pausal');
    expect(result?.why).toContain('revenueOverLimit');
  });

  it('prefers books over paušal when the costs are provable', () => {
    const result = recommend(answers({ revenue: 'over', costs: 'high' }));
    expect(['knjige', 'doo']).toContain(result?.form);
    expect(result?.why).toContain('costsHigh');
  });

  it('breaks a tie towards the simpler form', () => {
    // Nothing here favours one form over another except the standing reasons,
    // so the answer must not drift towards the most complicated option.
    const result = recommend(answers({ revenue: 'unsure', clients: 'consumers' }));
    expect(result?.form).toBe('pausal');
  });

  it('never returns a reason in both lists at once', () => {
    for (const revenue of CHOOSER_OPTIONS.revenue) {
      for (const clients of CHOOSER_OPTIONS.clients) {
        for (const costs of CHOOSER_OPTIONS.costs) {
          for (const employees of CHOOSER_OPTIONS.employees) {
            for (const partners of CHOOSER_OPTIONS.partners) {
              const result = recommend({ revenue, clients, costs, employees, partners });
              expect(result).not.toBeNull();
              const both = result?.why.filter((reason) => result.against.includes(reason));
              expect(both).toEqual([]);
            }
          }
        }
      }
    }
  });

  it('marks the opinions as opinions', () => {
    const judgements = judgementReasons();
    expect(judgements).toContain('costsHigh');
    // Law is not an opinion.
    expect(judgements).not.toContain('partnersTwoOwners');
    expect(judgements).not.toContain('liabilityOwnProperty');
  });
});

describe('answers in the address', () => {
  it('reads only values that are on the list', () => {
    expect(readAnswers({ promet: 'under', klijenti: 'nonsense' })).toEqual({ revenue: 'under' });
  });

  it('takes the first value when a parameter is repeated', () => {
    expect(readAnswers({ promet: ['over', 'under'] })).toEqual({ revenue: 'over' });
  });

  it('writes an address that keeps the other answers', () => {
    const href = withAnswer({ revenue: 'under', costs: 'high' }, 'clients', 'foreign');
    const query = new URLSearchParams(href.slice(1));
    expect(query.get(CHOOSER_PARAMS.revenue)).toBe('under');
    expect(query.get(CHOOSER_PARAMS.clients)).toBe('foreign');
    expect(query.get(CHOOSER_PARAMS.costs)).toBe('high');
  });

  it('clears one answer without losing the others', () => {
    const href = withAnswer({ revenue: 'under', costs: 'high' }, 'revenue', null);
    expect(href).toBe(`?${CHOOSER_PARAMS.costs}=high`);
  });

  it('comes back empty when nothing is answered', () => {
    expect(withAnswer({}, 'revenue', null)).toBe('');
  });
});

describe('what the law rules out is never recommended', () => {
  it('never recommends paušal above the flat-rate limit', () => {
    for (const clients of CHOOSER_OPTIONS.clients) {
      for (const costs of CHOOSER_OPTIONS.costs) {
        for (const employees of CHOOSER_OPTIONS.employees) {
          for (const partners of CHOOSER_OPTIONS.partners) {
            const result = recommend({ revenue: 'over', clients, costs, employees, partners });
            expect(result?.form).not.toBe('pausal');
          }
        }
      }
    }
  });

  it('never recommends a sole trader to partners', () => {
    for (const revenue of CHOOSER_OPTIONS.revenue) {
      for (const clients of CHOOSER_OPTIONS.clients) {
        for (const costs of CHOOSER_OPTIONS.costs) {
          for (const employees of CHOOSER_OPTIONS.employees) {
            const result = recommend({ revenue, clients, costs, employees, partners: 'yes' });
            expect(result?.form).toBe('doo');
            expect(result?.settledByRule).toBe(true);
          }
        }
      }
    }
  });
});

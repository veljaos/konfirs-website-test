export interface ComplaintState {
  status: 'idle' | 'success' | 'error';
  number?: string;
  message?: string;
  errors?: Record<string, string>;
}
export const emptyComplaintState: ComplaintState = { status: 'idle' };

/** What a buyer may ask for, in the words of the form and of the record. */
export const DEMANDS = {
  fix: 'Otklanjanje nedostatka',
  again: 'Ponovno pružanje usluge',
  less: 'Umanjenje cene',
  money: 'Raskid ugovora i povraćaj novca',
  other: 'Nešto drugo',
} as const;
export type Demand = keyof typeof DEMANDS;

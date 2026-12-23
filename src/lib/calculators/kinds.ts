/**
 * The calculators. A kind is a pure function plus a component; adding one is
 * one file in lib/calculators, one component, one entry here and one row in
 * the admin. Nothing else moves.
 */

export const CALCULATOR_KINDS = [
  'neto-bruto',
  'pausalni-porez',
  'troskovi-prve-godine',
  'pdv-prag',
  'isplati-li-se',
  'kursna-lista',
  'test-samostalnosti',
  'zatezna-kamata',
  'otpremnina',
] as const;

export type CalculatorKind = (typeof CALCULATOR_KINDS)[number];

/** What each calculator is called where a person reads it. */
export const CALCULATOR_KIND_LABELS: Record<CalculatorKind, string> = {
  'neto-bruto': 'Neto i bruto zarada',
  'pausalni-porez': 'Paušalni porez',
  'troskovi-prve-godine': 'Troškovi prve godine',
  'pdv-prag': 'Prag za PDV',
  'isplati-li-se': 'Isplati li se',
  'kursna-lista': 'Kursna lista',
  'test-samostalnosti': 'Test samostalnosti',
  'zatezna-kamata': 'Zatezna kamata',
  otpremnina: 'Otpremnina',
};

export function isCalculatorKind(value: string | undefined | null): value is CalculatorKind {
  return !!value && (CALCULATOR_KINDS as readonly string[]).includes(value);
}

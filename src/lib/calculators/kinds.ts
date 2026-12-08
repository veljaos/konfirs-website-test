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
] as const;

export type CalculatorKind = (typeof CALCULATOR_KINDS)[number];

export function isCalculatorKind(value: string | undefined | null): value is CalculatorKind {
  return !!value && (CALCULATOR_KINDS as readonly string[]).includes(value);
}

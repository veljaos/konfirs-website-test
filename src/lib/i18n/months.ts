/**
 * Month names come from the catalogue as one comma-separated string rather
 * than twelve keys, because they are always wanted as a list and because the
 * transliterator then converts them in one go.
 */
export function monthNames(value: string): string[] {
  return value.split(',').map((name) => name.trim());
}

export function monthName(value: string, month: number): string {
  return monthNames(value)[month - 1] ?? String(month);
}

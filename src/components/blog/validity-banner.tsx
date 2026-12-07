import { CalendarClock } from 'lucide-react';

/**
 * When a text applies. Rule 5 of the acceptance list: anything that quotes a
 * rate or an amount says which year it is this year's, before the reader has
 * to wonder. The note an editor typed wins; otherwise the dates say it.
 */
export function ValidityBanner({
  note,
  validFrom,
  validUntil,
  labels,
}: {
  note?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
  labels: { validFor: (year: string) => string; validUntil: (date: string) => string };
}) {
  const text = note?.trim() || derive(validFrom, validUntil, labels);
  if (!text) return null;

  return (
    <p className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-warning bg-warning-soft px-3 py-2 text-sm">
      <CalendarClock className="size-4 shrink-0" aria-hidden />
      <span>{text}</span>
    </p>
  );
}

function derive(
  validFrom: string | null | undefined,
  validUntil: string | null | undefined,
  labels: { validFor: (year: string) => string; validUntil: (date: string) => string },
): string | null {
  if (validUntil) {
    const until = new Date(validUntil);
    if (!Number.isNaN(until.getTime())) {
      return labels.validUntil(
        `${until.getDate()}. ${until.getMonth() + 1}. ${until.getFullYear()}.`,
      );
    }
  }
  if (validFrom) {
    const from = new Date(validFrom);
    if (!Number.isNaN(from.getTime())) return labels.validFor(String(from.getFullYear()));
  }
  return null;
}

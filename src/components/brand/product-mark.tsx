/* eslint-disable @next/next/no-img-element -- a 7 kB icon drawn at a fixed 44 px:
   next/image would route it through the optimizer for nothing, and the file is
   the one its own repository ships. */
import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * The mark of a product that has one, beside its name.
 *
 * Only one product on the platform has a mark of its own: Liro Bridge, whose
 * icon comes from its own repository and is its own turquoise, #038387. It
 * is never recoloured to the Liro accent, because it is not the Liro accent.
 *
 * Liro Folio has no logo. Its name is written as text, and nothing is drawn
 * in its place: a stand-in icon invented here would become the logo by
 * accident.
 *
 * The mark is decorative. The name is written next to it in words, so a
 * screen reader that also read the picture would say the name twice.
 */
const MARKS: Record<string, { file: string; size: number }> = {
  'Liro Bridge': { file: '/brand/liro-bridge/liro-bridge-ikonica-256.png', size: 44 },
};

export function hasProductMark(name: string | null | undefined): boolean {
  return !!name && name in MARKS;
}

export function ProductMark({ name, className }: { name: string; className?: string }) {
  const mark = MARKS[name];
  if (!mark) return null;
  return (
    <img
      src={mark.file}
      alt=""
      aria-hidden
      width={mark.size}
      height={mark.size}
      className={cn('block shrink-0 rounded-[10px]', className)}
      style={{ width: mark.size, height: mark.size }}
    />
  );
}

/**
 * A section's eyebrow. Where the eyebrow is the name of a product that has
 * a mark, the mark stands in front of it; everywhere else this is the plain
 * label it has always been.
 */
export function SectionLabel({ label, className }: { label: string; className?: string }) {
  if (!hasProductMark(label)) return <span className={cn('label', className)}>{label}</span>;
  return (
    <span className={cn('label flex items-center gap-3', className)}>
      <ProductMark name={label} />
      {label}
    </span>
  );
}

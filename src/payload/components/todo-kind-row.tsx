'use client';

import { useRowLabel } from '@payloadcms/ui';
import { KIND_META, type TodoKind } from '@/lib/todo/kinds';

/** `Upit bez odgovora · 1 radnih dana od kada je upit stigao`. */
export function TodoKindRow() {
  const { data } = useRowLabel<{ kind?: TodoKind; days?: number; show?: boolean }>();
  const meta = data?.kind ? KIND_META[data.kind] : null;
  if (!meta) return <span>Izaberite vrstu</span>;
  const term = meta.days
    ? `Broj ${meta.days.means}: ${String(data?.days ?? meta.days.value)}`
    : meta.fixed;
  return (
    <span>
      {meta.label}
      {data?.show === false ? ' · isključeno' : ''}
      <span style={{ opacity: 0.7 }}> · {term}</span>
    </span>
  );
}

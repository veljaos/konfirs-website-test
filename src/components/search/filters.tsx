import { TabsNav } from '@/components/ui/tabs-nav';

/**
 * The type filter, as counted pills.
 *
 * The same row as the blog, the catalogue and the libraries, because a
 * reader should not have to learn a new filter on every page. Each pill
 * carries its count, so it is clear before clicking whether there is
 * anything behind it, and a kind with nothing in it is not shown at all.
 */
export function SearchFilters({
  counts,
  current,
  href,
  labels,
  allLabel,
  total,
}: {
  counts: Record<string, number>;
  current?: string;
  /** The address for one filter value, or for none. */
  href: (kind?: string) => string;
  labels: (kind: string) => string;
  allLabel: string;
  total: number;
}) {
  const kinds = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((one, two) => two[1] - one[1]);
  if (kinds.length < 2) return null;

  return (
    <TabsNav
      className="mt-6"
      label={allLabel}
      items={[
        { key: 'all', label: allLabel, href: href(), current: !current, count: total },
        ...kinds.map(([kind, count]) => ({
          key: kind,
          label: labels(kind),
          href: href(kind),
          current: current === kind,
          count,
        })),
      ]}
    />
  );
}

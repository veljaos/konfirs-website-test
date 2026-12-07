/**
 * The title of one card in a list.
 *
 * A list that carries its own section heading sits one level below it; a
 * list that is the whole page sits directly under the page's heading. Making
 * the level follow that is the difference between a document a screen reader
 * can skim and one where the levels jump from one to three for no reason
 * anybody can hear.
 */
export function CardTitle({
  level,
  className,
  children,
}: {
  level: 2 | 3;
  className?: string;
  children: React.ReactNode;
}) {
  const Tag = level === 2 ? 'h2' : 'h3';
  return <Tag className={className}>{children}</Tag>;
}

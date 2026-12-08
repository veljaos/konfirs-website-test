/**
 * The announcement bar. Whether it has expired is decided where the settings
 * are read, in lib/payload/queries, so this component only renders.
 *
 * It is an `aside` rather than a `div` so that it is a landmark: a screen
 * reader moving between landmarks would otherwise step straight past the one
 * piece of text on the page that is there because it is urgent.
 */
export function AnnouncementBar({
  text,
  href,
  label,
}: {
  text?: string | null;
  href?: string | null;
  label: string;
}) {
  if (!text) return null;

  const body = <span className="text-sm">{text}</span>;

  return (
    <aside aria-label={label} className="no-print border-b border-border bg-surface-sunken">
      <div className="container-site flex min-h-10 items-center justify-center py-2 text-center">
        {href ? (
          <a href={href} className="underline decoration-1 underline-offset-4 hover:no-underline">
            {body}
          </a>
        ) : (
          body
        )}
      </div>
    </aside>
  );
}

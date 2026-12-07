/**
 * The announcement bar. Whether it has expired is decided where the settings
 * are read, in lib/payload/queries, so this component only renders.
 */
export function AnnouncementBar({ text, href }: { text?: string | null; href?: string | null }) {
  if (!text) return null;

  const body = <span className="text-sm">{text}</span>;

  return (
    <div className="no-print border-b border-border bg-bg-sunken">
      <div className="container-site flex min-h-10 items-center justify-center py-2 text-center">
        {href ? (
          <a href={href} className="underline decoration-1 underline-offset-4 hover:no-underline">
            {body}
          </a>
        ) : (
          body
        )}
      </div>
    </div>
  );
}

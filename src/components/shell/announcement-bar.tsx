export function AnnouncementBar({
  text,
  href,
  until,
}: {
  text?: string | null;
  href?: string | null;
  until?: string | null;
}) {
  if (!text) return null;
  if (until && new Date(until).getTime() < Date.now()) return null;

  const body = <span className="text-sm">{text}</span>;

  return (
    <div className="border-b border-border bg-bg-sunken">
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

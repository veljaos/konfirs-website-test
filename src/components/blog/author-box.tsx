import Image from 'next/image';
import type { MediaLike } from '@/components/sections/types';

export interface AuthorLike {
  name: string;
  title?: string | null;
  bio?: string | null;
  photo?: MediaLike | null;
  licenses?: { label: string; number?: string | null }[];
}

/**
 * Who stands behind the text, and with what licence. Rule 5 again: a name
 * alone is an assertion, a name with a licence number is a fact a reader can
 * check. There is no telephone number here, and no "book a call".
 */
export function AuthorBox({
  author,
  label,
  className,
}: {
  author: AuthorLike;
  label: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-body">{label}</p>
      <div className="flex gap-4">
        {author.photo?.url ? (
          <Image
            src={author.photo.url}
            alt={author.photo.alt ?? author.name}
            width={72}
            height={72}
            className="size-16 shrink-0 rounded-full border border-border object-cover"
          />
        ) : null}
        <div className="min-w-0">
          <p className="font-heading text-base">{author.name}</p>
          {author.title ? <p className="text-sm text-ink-body">{author.title}</p> : null}
          {author.bio ? <p className="mt-2 text-sm">{author.bio}</p> : null}
          {author.licenses?.length ? (
            <ul className="mt-2 space-y-0.5 text-xs text-ink-body">
              {author.licenses.map((licence) => (
                <li key={`${licence.label}-${licence.number ?? ''}`}>
                  {licence.number ? `${licence.label}: ${licence.number}` : licence.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

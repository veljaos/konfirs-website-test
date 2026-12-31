import Image from 'next/image';
import { draftMode } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { publicText } from '@/lib/blocks/placeholders';
import type { MediaLike } from '@/components/sections/types';

export interface AuthorLike {
  name: string;
  /** The person's page on konfirs.com. */
  href?: string | null;
  title?: string | null;
  bio?: string | null;
  photo?: MediaLike | null;
  licenses?: { label: string; number?: string | null }[];
}

/**
 * Who stands behind the text, and with what licence. Rule 5 again: a name
 * alone is an assertion, a name with a licence number is a fact a reader can
 * check. There is no telephone number here, and no "book a call".
 *
 * A biography nobody has written yet is a gap, not a sentence: until it is
 * written the box shows the name, the title and the membership number, and
 * the note to write it is visible only in the preview.
 */
export async function AuthorBox({
  author,
  label,
  className,
}: {
  author: AuthorLike;
  label: string;
  className?: string;
}) {
  const { isEnabled: preview } = await draftMode();
  const t = await getTranslations('blog');
  const title = publicText(author.title, preview);
  const bio = publicText(author.bio, preview);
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
          <p className="font-heading text-base">
            {author.href ? (
              <a href={author.href} className="text-ink hover:text-accent-text no-underline">
                {author.name}
              </a>
            ) : (
              author.name
            )}
          </p>
          {title ? <p className="text-sm text-ink-body">{title}</p> : null}
          {bio ? <p className="mt-2 text-sm">{bio}</p> : null}
          {author.licenses?.length ? (
            <ul className="mt-2 space-y-0.5 text-xs text-ink-body">
              {author.licenses.map((licence) => (
                <li key={`${licence.label}-${licence.number ?? ''}`}>
                  {licence.number
                    ? `${licence.label}, ${t('membership', { number: licence.number })}`
                    : licence.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

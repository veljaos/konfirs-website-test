import { Download, FileText, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from './section';
import { cn } from '@/lib/cn';
import type { AccessLevel } from '@/lib/access';
import { formatDate } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

export interface DocumentRow {
  id: string | number;
  title: string;
  slug: string;
  description: string;
  category?: string | null;
  access: AccessLevel;
  validFrom?: string | null;
  downloadCount?: number | null;
}

export interface DocumentListProps {
  variant?: 'list' | 'cards' | null;
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  documents: DocumentRow[];
  locale: Locale;
  labels: { download: string; needsAccount: string; needsSubscription: string; validFrom: string };
  anchor?: string | null;
}

/**
 * The list is the same for everyone: a locked document is shown with its
 * description and a word saying what it takes to open it.
 *
 * The title goes to the document's own page, which explains what the thing is
 * and, when it is locked, what it would take to open it. The arrow on the
 * right is the file itself, through /api/download, which asks lib/access.
 */
export function DocumentList({
  variant = 'list',
  eyebrow,
  heading,
  intro,
  documents,
  locale,
  labels,
  anchor,
}: DocumentListProps) {
  return (
    <Section anchor={anchor}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
      <ul
        className={cn(
          variant === 'cards' ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col',
        )}
      >
        {documents.map((document) => (
          <li
            key={document.id}
            className={cn(
              variant === 'cards'
                ? 'rounded-[var(--radius)] border border-border bg-surface p-5'
                : 'border-b border-border py-5 last:border-0',
            )}
          >
            <div className="flex items-start gap-4">
              <span className="mt-1 text-ink-body">
                {document.access === 'public' ? (
                  <FileText className="size-5" aria-hidden />
                ) : (
                  <Lock className="size-5" aria-hidden />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg">
                  <a
                    href={localePath(`/dokumenti/${document.slug}`, locale)}
                    className="underline decoration-1 underline-offset-4 hover:text-accent-text hover:no-underline"
                  >
                    {document.title}
                  </a>
                </h3>
                <p className="mt-1 text-sm text-ink-body">{document.description}</p>
                <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-body">
                  {document.category ? <Badge>{document.category}</Badge> : null}
                  {document.access === 'email' ? (
                    <Badge tone="warning">{labels.needsAccount}</Badge>
                  ) : null}
                  {document.access === 'subscription' ? (
                    <Badge tone="accent">{labels.needsSubscription}</Badge>
                  ) : null}
                  {document.validFrom ? (
                    <span>
                      {labels.validFrom} {formatDate(document.validFrom, locale)}
                    </span>
                  ) : null}
                </p>
              </div>
              <a
                href={`/api/download/${document.id}`}
                className="tap flex items-center justify-center rounded-[var(--radius-sm)] text-ink-body hover:text-accent-text"
              >
                <Download className="size-5" aria-hidden />
                <span className="sr-only">
                  {labels.download}: {document.title}
                </span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

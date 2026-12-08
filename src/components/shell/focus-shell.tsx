import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Analytics } from './analytics';
import { Wordmark } from './wordmark';
import { localePath } from '@/lib/i18n/paths';
import { requestContext } from '@/lib/request-context';
import { cn } from '@/lib/cn';

/**
 * The shell for a page with one job: the questionnaire and the sign-in.
 *
 * It carries the wordmark, which is also the way back out, and nothing
 * else. No navigation, no footer, no announcement: a visitor who is five
 * fields into a form is not looking for the blog, and every link on the
 * page is one more way to lose the answers already typed.
 *
 * The wordmark still links home, so leaving is one click. It is a choice,
 * not a trap.
 */
export async function FocusShell({
  children,
  note,
  className,
}: {
  children: React.ReactNode;
  /** One line opposite the wordmark, such as "answers are kept as you go". */
  note?: string;
  className?: string;
}) {
  const { site, locale, path } = await requestContext();
  const t = await getTranslations('common');

  return (
    <>
      <a href="#content" className="skip-link no-print">
        {t('skipToContent')}
      </a>

      <div className={cn('flex min-h-dvh flex-col', className)}>
        <header className="container-site flex flex-wrap items-center justify-between gap-3 py-5">
          <Link href={localePath('/', locale)} className="inline-flex" aria-label="Konfirs">
            <Wordmark site={site} height={22} />
          </Link>
          {note ? <p className="text-small text-ink-muted m-0">{note}</p> : null}
        </header>

        <main id="content" className="flex-1">
          {children}
        </main>
      </div>

      <Analytics path={path} />
    </>
  );
}

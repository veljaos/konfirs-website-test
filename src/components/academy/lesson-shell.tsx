import { ToastHost } from '@/components/ui/toast';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { LanguageMenu } from '@/components/shell/language-menu';
import { languageOptions } from '@/lib/i18n/available';
import { localePath } from '@/lib/i18n/paths';
import { requestContext } from '@/lib/request-context';

/**
 * The shell a lesson and an exam are read in.
 *
 * Somebody working through a lesson is not browsing. The marketing header
 * offered them the blog and a filled green button for the catalogue, the
 * footer offered five columns of links, and on a phone the account's own
 * tab bar sat on top of the lesson's. All of it is a way out of the thing
 * they came to do.
 *
 * What is left is the way back to the training, the way back to their list
 * of trainings, and the language. Nothing else, on purpose.
 */
export async function LessonShell({
  backHref,
  backLabel,
  children,
}: {
  backHref: string;
  /** The training's own name: "← Čitanje bilansa za vlasnike". */
  backLabel: string;
  children: React.ReactNode;
}) {
  const { site, locale, script, path } = await requestContext();
  const t = await getTranslations('common');
  const locales = await getTranslations('locale');
  const academy = await getTranslations('academy');
  const languages = await languageOptions(site, locale, script, path);

  return (
    <>
      <a href="#content" className="skip-link no-print">
        {t('skipToContent')}
      </a>

      <div className="flex min-h-dvh flex-col">
        <header className="border-border bg-surface sticky top-0 z-30 border-b">
          <div className="container-site flex h-14 items-center justify-between gap-3">
            <Link
              href={backHref}
              className="text-ink hover:text-accent-text inline-flex min-w-0 items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />
              <span className="truncate">{backLabel}</span>
            </Link>
            <div className="flex shrink-0 items-center gap-1">
              <Link
                href={localePath('/nalog/obuke', locale)}
                className="text-ink-body hover:text-accent-text hidden px-2 text-sm sm:inline-flex"
              >
                {academy('myTrainings')}
              </Link>
              <LanguageMenu options={languages} label={locales('label')} />
            </div>
          </div>
        </header>

        <main id="content" className="flex-1">
          {children}
        </main>
      </div>

      {/* The lesson marks itself read here, so the line that says it did
          not save has to have somewhere to appear. */}
      <ToastHost dismissLabel={t('dismiss')} />
    </>
  );
}

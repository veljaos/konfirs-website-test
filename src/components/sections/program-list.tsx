import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from './section';
import { isPreparing, listPrograms } from '@/lib/programs-data';
import { forReader } from '@/lib/request-context';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';

/**
 * Every published program, as cards.
 *
 * A card says the one thing somebody chooses on: what the program does, and
 * whether it is free, open source or asked for. The download itself is on
 * the program's own page, where the build for their machine can be offered.
 */
export async function ProgramList({
  eyebrow,
  heading,
  intro,
  anchor,
  spacing,
  locale,
  centred = false,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  anchor?: string | null;
  centred?: boolean;
  spacing?: 'normal' | 'tight' | 'loose' | null;
  locale: Locale;
}) {
  const t = await getTranslations('programs');
  const programs = await forReader(await listPrograms(locale), locale);

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        align={centred ? 'center' : 'start'}
      />

      {programs.length ? (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {programs.map((program) => {
            const slug = String(program.slug ?? '');
            const licence = String(program.licenceKind ?? 'free');
            return (
              <li key={slug}>
                <Link
                  href={localePath(`/programi/${slug}`, locale)}
                  className="group border-border bg-surface hover:border-accent flex h-full flex-col depth-rest depth-hover rounded-[var(--radius-lg)] border p-6 transition-colors"
                >
                  <p className="flex flex-wrap items-center gap-2">
                    {isPreparing(program) ? <Badge tone="accent">{t('preparing')}</Badge> : null}
                    <Badge>
                      {licence === 'open-source'
                        ? t('licenceOpenSource')
                        : licence === 'commercial'
                          ? t('licenceCommercial')
                          : t('licenceFree')}
                    </Badge>
                  </p>
                  {/* Liro Folio has no mark, and its name is set as text.
                      Nothing here draws a stand-in for a logo. */}
                  <h3 className="font-heading text-ink mt-3 text-lg font-semibold">
                    {String(program.name ?? '')}
                  </h3>
                  <p className="text-ink-body mt-2 text-sm">{String(program.summary ?? '')}</p>
                  <span className="text-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium">
                    {t('open')}
                    <ArrowRight
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Alert tone="info" className="mt-8">
          <p>{t('empty')}</p>
        </Alert>
      )}
    </Section>
  );
}

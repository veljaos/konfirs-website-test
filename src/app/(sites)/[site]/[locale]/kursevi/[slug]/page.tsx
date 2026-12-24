import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { whatsApp } from '@/lib/payload/queries';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Prose } from '@/components/content/prose';
import { PageHeading } from '@/components/content/page-heading';
import { JsonLdScript } from '@/components/seo/json-ld';
import { EnrolForm } from '@/components/academy/enrol-form';
import { PriceBlock } from '@/components/academy/price-block';
import { ProgrammeList } from '@/components/academy/programme-list';
import { StickyBuy } from '@/components/academy/sticky-buy';
import { currentViewer } from '@/lib/auth/viewer';
import { billingDetails } from '@/lib/commerce/billing';
import {
  doneLessonIds,
  enrolmentFor,
  liveSessionsOf,
  programme,
  trainingBySlug,
} from '@/lib/academy/data';
import { coursePrice, orderable } from '@/lib/academy/pricing';
import { publicText } from '@/lib/blocks/placeholders';
import { isLocale } from '@/lib/i18n/locales';
import { formatDate, formatMoneyWhole } from '@/lib/i18n/format';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { courseJsonLd } from '@/lib/seo/json-ld';
import { languageTag, pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey } from '@/lib/site';
import { calendarDay, dayStart } from '@/lib/time/day';
import { documentKindOf } from '@/lib/academy/model';
import { LeadForm } from '@/components/forms/lead-form';

export const dynamic = 'force-dynamic';

/**
 * One training: what it is, what it covers, what it costs, and one action.
 *
 * It is rendered per request rather than cached, because the action changes
 * with who is reading: "Prijavite se" for a visitor, "Nastavite" for somebody
 * already enrolled, "Kupite" for a paid training. Caching it would mean
 * showing one reader another reader's button.
 */
export default async function TrainingPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  const found = await trainingBySlug(slug, locale, site);
  if (!found) return movedOrNotFound(site, locale, `/kursevi/${slug}`);

  const { script } = await requestContext();
  const course = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('academy');
  const viewer = await currentViewer();

  const plan = applyScript(await programme(found.id, locale), locale, script);
  const sessions = applyScript(await liveSessionsOf(found.id), locale, script);
  const enrolment = viewer ? await enrolmentFor(viewer.id, found.id) : null;
  const doneIds = enrolment ? await doneLessonIds(enrolment.id) : new Set<string>();

  const title = String(course.title ?? '');
  const { isEnabled: preview } = await draftMode();

  // The predavač, with the biography held back while it is a placeholder:
  // a visitor never reads a placeholder, the admin preview does.
  const instructorRow =
    course.instructor && typeof course.instructor === 'object' && !Array.isArray(course.instructor)
      ? (course.instructor as Record<string, unknown>)
      : null;
  const instructor = instructorRow
    ? {
        name: String(instructorRow.name ?? ''),
        title: typeof instructorRow.title === 'string' ? instructorRow.title : '',
        bio: publicText(typeof instructorRow.bio === 'string' ? instructorRow.bio : null, preview),
      }
    : null;
  const kindLabel =
    course.kind === 'obuka'
      ? t('kindObuka')
      : course.kind === 'seminar'
        ? t('kindSeminar')
        : t('kindKurs');
  const audienceLabel =
    course.audience === 'accountants'
      ? t('audienceAccountants')
      : course.audience === 'everyone'
        ? t('audienceEveryone')
        : t('audienceOwners');
  const documentLabel =
    documentKindOf(course.documentKind) === 'sertifikat'
      ? t('documentSertifikat')
      : t('documentNone');

  const billing = await billingDetails();
  const price = coursePrice({
    priceNet: course.priceNet as number,
    seats: 1,
    vatRegistered: billing.vatRegistered ?? false,
  });
  const canOrder = orderable(course as never);

  const startsOn = typeof course.startsOn === 'string' ? calendarDay(course.startsOn) : null;
  const endsOn = typeof course.endsOn === 'string' ? calendarDay(course.endsOn) : null;
  const outcomes = Array.isArray(course.outcomes)
    ? (course.outcomes as { text?: string }[]).map((row) => row.text).filter(Boolean)
    : [];
  const topics = Array.isArray(course.topics)
    ? (course.topics as { text?: string }[]).map((row) => row.text).filter(Boolean)
    : [];

  const firstLesson = plan.lessons[0];
  const openHref = firstLesson
    ? localePath(`/kursevi/${slug}/${firstLesson.slug}`, locale)
    : localePath(`/kursevi/${slug}`, locale);
  // The visitor goes to checkout either way; it is the checkout that asks
  // them to sign in, keeps what they typed and brings them back. Sending
  // them to a sign-in page first loses the training they were looking at.
  const buyHref = localePath(`/kupovina/${slug}`, locale);
  const signInHref = `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/kupovina/${slug}`)}`;

  const startLabel =
    course.format === 'cohort' && startsOn
      ? formatDate(dayStart(startsOn).toISOString(), locale)
      : t('selfPaced');

  const priceBlock = (
    <PriceBlock
      free={course.pricing === 'free'}
      onRequest={!canOrder && course.pricing !== 'free'}
      net={formatMoneyWhole(price.net, locale)}
      gross={
        price.vat ? t('priceWithVat', { amount: formatMoneyWhole(price.total, locale) }) : null
      }
      labels={{ free: t('priceFree'), onRequest: t('priceOpen') }}
    />
  );

  const action =
    course.comingSoon === true ? (
      // Published and not started: the page says so and takes an address,
      // rather than offering a button that opens nothing.
      <div className="flex flex-col gap-3">
        <Alert tone="info">
          <p>{t('comingSoon')}</p>
        </Alert>
        <LeadForm
          kind="academy-interest"
          site="akademija"
          fields={['message']}
          messageLabel={t('waitlistMessage')}
          submitLabel={t('waitlistSubmit')}
          whatHappensNext={t('waitlistNext')}
          sourceUrl={`/kursevi/${slug}`}
          privacyHref={privacyUrl('akademija')}
          whatsapp={await whatsApp()}
        />
      </div>
    ) : enrolment ? (
      <Button asChild size="hero" block>
        <Link href={openHref}>{t('enrolAgain')}</Link>
      </Button>
    ) : course.pricing === 'free' ? (
      <EnrolForm
        slug={slug}
        signedIn={Boolean(viewer)}
        signInHref={signInHref}
        openHref={openHref}
      />
    ) : canOrder ? (
      <Button asChild size="hero" block>
        <Link href={buyHref}>{t('buy')}</Link>
      </Button>
    ) : (
      <Alert tone="info">
        <p>{t('notOrderable')}</p>
      </Alert>
    );

  return (
    <>
      <JsonLdScript
        data={courseJsonLd({
          name: title,
          description: String(course.summary ?? ''),
          url: pageUrl(`/kursevi/${slug}`, site, locale, script),
          inLanguage: languageTag(locale, script),
          price: course.pricing === 'free' ? 0 : canOrder ? price.total : null,
          startsOn,
          endsOn,
          hours: typeof course.hours === 'number' ? course.hours : null,
        })}
      />
      <Trail site={site} locale={locale} path={`/kursevi/${slug}`} title={title} />
      <div className="section">
        <div className="container-site">
          {/* The head is inside the grid, so the column on the right starts
            level with the badges and the title and its button is above the
            fold at 1440 by 900. It used to start below the summary. */}
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0">
              <div className="measure">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{kindLabel}</Badge>
                  <Badge tone="neutral">{audienceLabel}</Badge>
                  {course.sample === true ? <Badge tone="warning">{t('sample')}</Badge> : null}
                </div>
                <PageHeading className="mt-4">{title}</PageHeading>
                {/* Who is teaching it, right under the title: a learner
                  decides on the person as much as on the syllabus. The
                  biography is shown only once it is written; while it is a
                  placeholder, the name and the title stand alone. */}
                {instructor ? (
                  <div className="mt-3">
                    <p className="text-ink font-medium">
                      {t('instructor')}: {instructor.name}
                      {instructor.title ? `, ${instructor.title}` : ''}
                    </p>
                    {instructor.bio ? (
                      <p className="text-ink-body mt-1 text-sm">{instructor.bio}</p>
                    ) : null}
                  </div>
                ) : null}
                <p className="text-ink-body mt-4 text-lg">{String(course.summary ?? '')}</p>
              </div>

              {/* On a phone the column on the right is at the bottom of a long
                page, so the few facts somebody decides on come here, right
                under the intro, with the action beside them. */}
              <div
                id="kljucno"
                className="border-border bg-surface mt-8 rounded-[var(--radius-lg)] border p-5 lg:hidden"
              >
                <dl className="flex flex-col gap-2 text-base">
                  <Pair label={t('filterStart')}>{startLabel}</Pair>
                  {typeof course.hours === 'number' && course.hours > 0 ? (
                    <Pair label={t('labelHours')}>{t('hours', { count: course.hours })}</Pair>
                  ) : null}
                  <Pair label={t('document')}>{documentLabel}</Pair>
                </dl>
                <div className="border-border mt-4 border-t pt-4">
                  {priceBlock}
                  <div className="mt-4">{action}</div>
                </div>
              </div>

              {course.forWhom ? (
                <section className="measure mt-10">
                  <h2 className="text-2xl">{t('forWhom')}</h2>
                  <p className="text-ink-body mt-3">{String(course.forWhom)}</p>
                </section>
              ) : null}

              {outcomes.length ? (
                <section className="measure mt-10">
                  <h2 className="text-2xl">{t('outcomes')}</h2>
                  <ul className="mt-3 flex list-disc flex-col gap-2 ps-5">
                    {outcomes.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {course.body ? (
                <div className="mt-10">
                  <Prose content={course.body as never} />
                </div>
              ) : null}

              <section className="mt-10">
                <h2 className="text-2xl">{t('programme')}</h2>
                <ProgrammeList
                  programme={plan}
                  courseSlug={slug}
                  locale={locale}
                  enrolled={Boolean(enrolment)}
                  doneIds={doneIds}
                  labels={{
                    preview: t('previewLesson'),
                    enrolledOnly: t('enrolledOnly'),
                    minutes: (count) => t('testStatMinutes', { minutes: count }),
                    done: t('markedDone'),
                  }}
                />
              </section>

              {sessions.length ? (
                <section className="measure mt-10">
                  <h2 className="text-2xl">{t('upcomingSessions')}</h2>
                  <ul className="mt-3 flex flex-col gap-2">
                    {sessions.map((session) => (
                      <li key={String(session.id)} className="border-border rounded-sm border p-4">
                        <p className="font-medium">{String(session.title ?? '')}</p>
                        <p className="text-small text-ink-body mt-1">
                          {formatDate(String(session.startsAt ?? ''), locale)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {topics.length ? (
                <section className="measure mt-10">
                  <h2 className="text-2xl">{t('topics')}</h2>
                  {/* Neutral pills, not a run-on sentence of commas: they are
                    a list of things, and a list reads as a list. */}
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {topics.map((text) => (
                      <li
                        key={text}
                        className="border-border-control bg-surface-sunken text-ink-body rounded-full border px-3 py-1 text-sm"
                      >
                        {text}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border-border bg-surface rounded-lg border p-6">
                <h2 className="text-lg">{t('whatYouGet')}</h2>
                <dl className="mt-4 flex flex-col gap-3 text-base">
                  <Pair label={t('filterStart')}>
                    {course.format === 'cohort' && startsOn
                      ? t('startsOn', {
                          date: formatDate(dayStart(startsOn).toISOString(), locale),
                        })
                      : t('selfPaced')}
                  </Pair>
                  {endsOn ? (
                    <Pair label={t('labelEnd')}>
                      {formatDate(dayStart(endsOn).toISOString(), locale)}
                    </Pair>
                  ) : null}
                  {typeof course.hours === 'number' && course.hours > 0 ? (
                    <Pair label={t('labelHours')}>{t('hours', { count: course.hours })}</Pair>
                  ) : null}
                  <Pair label={t('labelLessons')}>{plan.lessons.length}</Pair>
                  <Pair label={t('document')}>{documentLabel}</Pair>
                </dl>

                <div className="border-border mt-5 border-t pt-5">{priceBlock}</div>

                <div className="mt-6">{action}</div>

                {course.documentKind !== 'none' ? (
                  <p className="text-small text-ink-body mt-4">{t('documentNote')}</p>
                ) : null}
              </div>
            </aside>
          </div>
        </div>

        {/* Once the block under the intro has scrolled away, the price and
          the button follow the reader down. Phone only: on a desktop the
          column on the right never leaves. */}
        {course.comingSoon === true ? null : (
          <StickyBuy watch="kljucno" price={priceBlock}>
            {action}
          </StickyBuy>
        )}
      </div>
    </>
  );
}

function Pair({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <dt className="text-ink-muted text-small">{label}</dt>
      <dd className="text-end font-medium">{children}</dd>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}): Promise<Metadata> {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale) || !serves(site, 'kursevi')) return {};

  const found = await trainingBySlug(slug, locale, site);
  if (!found) return {};
  const course = found as Record<string, unknown>;

  return pageMetadata({
    site,
    locale,
    path: `/kursevi/${slug}`,
    title: String(course.title ?? ''),
    description: String(course.summary ?? ''),
    seo: course.seo as never,
  });
}

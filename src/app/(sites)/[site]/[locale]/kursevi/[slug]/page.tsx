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
import { CoursePriceLines } from '@/components/academy/course-prices';
import { BuyerSwitch } from '@/components/prices/buyer-switch';
import { Price, priceLabels } from '@/components/prices/price';
import { bundleCard, priceListLabels } from '@/components/prices/product-prices';
import { Bundles } from '@/components/sections/price-list';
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
import { coursePrices } from '@/lib/academy/course-price';
import { editionDay, forLearner, type Learner } from '@/lib/academy/edition';
import { attemptsWithin, testOf } from '@/lib/academy/exam/attempt';
import { groupIsFull } from '@/lib/academy/enrol';
import { hasDiagnostic, objectivesOfCourse } from '@/lib/academy/flow';
import { trainingOpenFor } from '@/lib/academy/open';
import { academySettings } from '@/lib/academy/settings';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { vatOn } from '@/lib/prices/model';
import { bundlesWith } from '@/lib/prices/store';
import { pricePrinter } from '@/lib/prices/words';
import { publicText } from '@/lib/blocks/placeholders';
import { isLocale } from '@/lib/i18n/locales';
import { formatDate, formatDay } from '@/lib/i18n/format';
import { localePath, privacyUrl } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { requestContext } from '@/lib/request-context';
import { requireRoute, serves } from '@/lib/routes';
import { courseJsonLd } from '@/lib/seo/json-ld';
import { languageTag, pageMetadata, pageUrl } from '@/lib/seo/metadata';
import { Trail } from '@/components/content/trail';
import { movedOrNotFound } from '@/lib/redirects';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { calendarDay, dayStart, today } from '@/lib/time/day';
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

  const sessions = applyScript(await liveSessionsOf(found.id), locale, script);
  const enrolment = viewer ? await enrolmentFor(viewer.id, found.id) : null;
  const learner = enrolment as Learner | null;
  const full = !enrolment && (await groupIsFull(await payloadClient(), course));
  const plan = applyScript(forLearner(await programme(found.id, locale), learner), locale, script);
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
  const paid = course.pricing === 'paid';
  const prices = await coursePrices(Number(found.id));
  const words = await getTranslations();
  const print = pricePrinter(words as never, locale, billing.vatRegistered === true);
  // A yearly package this person is in may open it without another order.
  const opened = paid && trainingOpenFor(viewer, Number(found.id));
  const bundles = paid ? await bundlesWith(Number(found.id), locale) : [];
  const writeTo = `${siteOrigin('www')}${localePath('/kontakt', locale)}?poruka=${encodeURIComponent(t('onsiteMessage', { title }))}`;

  const startsOn = typeof course.startsOn === 'string' ? calendarDay(course.startsOn) : null;
  const endsOn = typeof course.endsOn === 'string' ? calendarDay(course.endsOn) : null;
  const payload = await payloadClient();
  const goals = applyScript(
    await objectivesOfCourse(payload, Number(found.id), locale),
    locale,
    script,
  ).map((one) => one.statement);
  const outcomes = goals.length
    ? goals
    : Array.isArray(course.outcomes)
      ? (course.outcomes as { text?: string }[]).flatMap((row) => (row.text ? [row.text] : []))
      : [];
  const checkedOn = calendarDay(String(course.verifiedOn ?? ''));

  // What a watched exam asks for is said here, before anything is paid.
  const examId = relationId(course.finalTest);
  const exam = examId ? await testOf({ testId: examId, locale }) : null;
  const watched = Number(exam?.proctoring ?? 0) > 0;
  const settings = watched ? await academySettings(locale) : null;
  const arrangement = settings?.proctoringArrangement
    ? applyScript(settings.proctoringArrangement, locale, script)
    : t('otherArrangement');

  const diagnostic =
    enrolment !== null &&
    doneIds.size === 0 &&
    (await hasDiagnostic(payload, Number(found.id))) &&
    (await attemptsWithin({ enrolmentId: enrolment.id, use: 'diagnostic' })).length === 0;
  const edition = learner ? editionDay(plan, learner, dayStart(today()).toISOString()) : null;
  const topics = Array.isArray(course.topics)
    ? (course.topics as { text?: string }[]).map((row) => row.text).filter(Boolean)
    : [];

  const firstLesson = plan.lessons.find((one) => !doneIds.has(one.id)) ?? plan.lessons[0];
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
      : course.format === 'cohort'
        ? t('noDateYet')
        : t('selfPaced');

  const free = <p className="font-heading text-2xl font-semibold">{t('priceFree')}</p>;
  const shortPrice = paid ? (
    prices.price.regular.amount === null ? (
      <p className="text-ink-body text-lg">{t('priceOpen')}</p>
    ) : (
      <Price price={print.view(prices.price)} labels={priceLabels(words as never)} size="sm" />
    )
  ) : (
    free
  );
  const priceBlock = paid ? (
    <div className="flex flex-col gap-4">
      {prices.price.regular.amount !== null && billing.vatRegistered ? (
        <BuyerSwitch labels={priceListLabels(words).buyer} />
      ) : null}
      {prices.price.regular.amount === null && !prices.onsite && !prices.group ? (
        shortPrice
      ) : (
        <CoursePriceLines prices={prices} print={print} enquiryHref={writeTo} />
      )}
    </div>
  ) : (
    free
  );

  const action =
    course.comingSoon === true || full ? (
      // Published and not started, or with every place taken: the page says
      // so and takes an address, rather than offering a button that opens
      // nothing.
      <div className="flex flex-col gap-3">
        <Alert tone="info">
          <p>{full ? t('groupFull') : t('comingSoon')}</p>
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
    ) : course.pricing === 'free' || opened ? (
      <EnrolForm
        slug={slug}
        signedIn={Boolean(viewer)}
        signInHref={signInHref}
        openHref={openHref}
      />
    ) : prices.buyable ? (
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
          // A trial price is for our eyes, so a search engine is not told it.
          price: !paid
            ? 0
            : prices.buyable && !prices.price.trial && prices.price.regular.amount !== null
              ? prices.price.regular.amount +
                vatOn(prices.price.regular.amount, billing.vatRegistered === true)
              : null,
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
                {edition ? (
                  <p className="text-small text-ink-body mt-3">
                    {t('editionLine', { date: formatDay(edition, locale) })}
                  </p>
                ) : checkedOn ? (
                  <p className="text-small text-ink-body mt-3">
                    {t('checkedOn', { date: formatDay(checkedOn, locale) })}
                  </p>
                ) : null}
              </div>

              {diagnostic ? (
                <div className="border-accent bg-accent-soft measure mt-6 rounded-[var(--radius-lg)] border p-5">
                  <h2 className="font-heading text-lg">{t('diagnosticTitle')}</h2>
                  <p className="text-ink-body mt-2">{t('diagnosticLead')}</p>
                  <Button asChild size="sm" className="mt-4">
                    <Link href={localePath(`/ispit/${slug}/pocetak`, locale)}>
                      {t('checkBegin')}
                    </Link>
                  </Button>
                </div>
              ) : null}

              {/* On a phone the column on the right is at the bottom of a long
                page, so the few facts somebody decides on come here, right
                under the intro, with the action beside them. */}
              <div
                id="kljucno"
                className="border-border bg-surface mt-8 rounded-[var(--radius-lg)] border p-5 lg:hidden"
              >
                <dl className="flex flex-col gap-2 text-base">
                  <Pair label={t('filterStart')}>{startLabel}</Pair>
                  {endsOn ? (
                    <Pair label={t('labelEnd')}>
                      {formatDate(dayStart(endsOn).toISOString(), locale)}
                    </Pair>
                  ) : null}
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
                  {course.outcome ? (
                    <p className="text-ink-body mt-3">{String(course.outcome)}</p>
                  ) : null}
                  <ul className="mt-3 flex list-disc flex-col gap-2 ps-5">
                    {outcomes.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <Text title={t('notForWhom')} value={course.notForWhom} />
              <Text title={t('needsBefore')} value={course.needs} />

              <Text title={t('takeaway')} value={course.takeaway} />

              {watched ? (
                <section className="measure mt-10">
                  <h2 className="text-2xl">{t('examWatched')}</h2>
                  <p className="text-ink-body mt-3">
                    {t('examWatchedLead', { days: settings?.retentionDays ?? 45 })}
                  </p>
                  <p className="text-ink-body mt-3">{arrangement}</p>
                </section>
              ) : null}

              <Text title={t('accessTitle')} value={course.accessNote} />
              <Text title={t('correctionsTitle')} value={course.correctionsNote} />

              {course.body ? (
                <div className="mt-10">
                  <Prose content={course.body as never} />
                </div>
              ) : null}

              {plan.lessons.length ? (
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
              ) : null}

              {bundles.length ? (
                <section className="mt-10">
                  <h2 className="mb-4 text-2xl">{words('prices.bundles')}</h2>
                  <Bundles
                    under="h2"
                    bundles={bundles.map((one) => bundleCard(one, print, words, locale))}
                    labels={priceListLabels(words)}
                  />
                </section>
              ) : null}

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

            {/* On a phone all of this already stands under the intro. */}
            <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
              <div className="border-border bg-surface rounded-lg border p-6">
                <h2 className="text-lg">{t('whatYouGet')}</h2>
                <dl className="mt-4 flex flex-col gap-3 text-base">
                  <Pair label={t('filterStart')}>{startLabel}</Pair>
                  {endsOn ? (
                    <Pair label={t('labelEnd')}>
                      {formatDate(dayStart(endsOn).toISOString(), locale)}
                    </Pair>
                  ) : null}
                  {typeof course.hours === 'number' && course.hours > 0 ? (
                    <Pair label={t('labelHours')}>{t('hours', { count: course.hours })}</Pair>
                  ) : null}
                  {plan.lessons.length ? (
                    <Pair label={t('labelLessons')}>{plan.lessons.length}</Pair>
                  ) : null}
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
          <StickyBuy watch="kljucno" price={shortPrice}>
            {action}
          </StickyBuy>
        )}
      </div>
    </>
  );
}

function Text({ title, value }: { title: string; value: unknown }) {
  if (typeof value !== 'string' || !value.trim()) return null;
  return (
    <section className="measure mt-10">
      <h2 className="text-2xl">{title}</h2>
      <p className="text-ink-body mt-3 whitespace-pre-line">{value}</p>
    </section>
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

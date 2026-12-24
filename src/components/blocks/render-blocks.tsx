import { siteOrigin } from '@/lib/site';
import { preparingPrograms } from '@/lib/programs-data';
import { draftMode } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { AcademyHero } from '@/components/academy/academy-hero';
import { CertificateShowcase } from '@/components/academy/certificate-showcase';
import { BalanceHero } from '@/components/media/balance-hero';
import { Asset, pictureOf, type Picture } from '@/components/media/asset';
import { asset } from '@/lib/assets/manifest';
import { demoCopy, enquiryPath, resolveDemoCta } from '@/lib/liro';
import { isUnread, publicBlock, publicText } from '@/lib/blocks/placeholders';
import { byName } from '@/lib/people';
import { memberships } from '@/lib/memberships';
import { withLiveLinks } from '@/lib/links/exists';
import { AssetSection } from '@/components/sections/asset-section';
import { CalculatorEmbed } from '@/components/sections/calculator-embed';
import { CaseStudyList } from '@/components/sections/case-study-list';
import { CompareTwo } from '@/components/sections/compare-two';
import { ComparisonTable } from '@/components/sections/comparison-table';
import { CtaPanel } from '@/components/sections/cta-panel';
import { QuietBanner } from '@/components/sections/quiet-banner';
import { TouchDemo } from '@/components/sections/touch-demo';
import { DocumentList } from '@/components/sections/document-list';
import { FactorList } from '@/components/sections/factor-list';
import { Faq } from '@/components/sections/faq';
import { FormSection } from '@/components/sections/form-section';
import { GlossaryList } from '@/components/sections/glossary-list';
import { HeroBand } from '@/components/sections/hero-band';
import { KbList } from '@/components/sections/kb-list';
import { Library } from '@/components/sections/library';
import { ProgramList } from '@/components/sections/program-list';
import { Section, SectionHeading } from '@/components/sections/section';
import { MoreTrainings, TrainingGrid } from '@/components/academy/training-grid';
import { LogoStrip } from '@/components/sections/logo-strip';
import { ModuleSection } from '@/components/sections/module-section';
import { PeopleSection } from '@/components/sections/people-section';
import { TeamSection } from '@/components/sections/team-section';
import { HistoryLine } from '@/components/sections/history-line';
import { CompanyFacts } from '@/components/sections/company-facts';
import { ServicePrices } from '@/components/sections/service-prices';
import { billingDetails } from '@/lib/commerce/billing';
import { CONTACT_EMAIL } from '@/lib/people';
import { PostList } from '@/components/sections/post-list';
import { PriceList, type PlanState, type PriceExtra } from '@/components/sections/price-list';
import { ProcessLine } from '@/components/sections/process-line';
import { ProductBand } from '@/components/sections/product-band';
import { Proof } from '@/components/sections/proof';
import { ReportExample } from '@/components/sections/report-example';
import { RichTextSection } from '@/components/sections/rich-text';
import { StatsRow } from '@/components/sections/stats-row';
import { StepLine } from '@/components/sections/step-line';
import { TimelineCards } from '@/components/sections/timeline-cards';
import { ValueCards } from '@/components/sections/value-cards';
import { resolveParameters } from '@/lib/calculators/resolve';
import type { LeadKind } from '@/lib/forms/kinds';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import * as reads from '@/lib/payload/queries';
import { forReader } from '@/lib/request-context';
import { readingMinutes } from '@/lib/reading-time';
import { validityOf } from '@/lib/blog/validity';
import type { SiteKey } from '@/lib/site';

/* The two reads of the sections, in the reader's script. One place, so a
 * card added next year cannot forget it. */
const listByCollection: typeof reads.listByCollection = async (collection, options) =>
  forReader(await reads.listByCollection(collection, options), options.locale);
const listPosts: typeof reads.listPosts = async (options) =>
  forReader(await reads.listPosts(options), options.locale);

/**
 * Block type to component. This map and the block configs in payload/blocks
 * are the two halves of the same list; a section type that is in one and not
 * the other is a bug, and `/_blocks` is where that shows up.
 */

export interface BlockContext {
  site: SiteKey;
  locale: Locale;
  /**
   * The address's query. A library's category is a query parameter rather
   * than client state, so that a category can be linked to, and the block
   * needs to be able to read it.
   */
  query?: Record<string, string | string[] | undefined>;
  /** A short page: its heads stand in the middle. See `src/lib/centred.ts`. */
  centred?: boolean;
}

type Block = Record<string, unknown> & { blockType: string; id?: string };

export async function RenderBlocks({
  blocks,
  context,
}: {
  blocks: Block[] | null | undefined;
  context: BlockContext;
}) {
  if (!blocks?.length) return null;
  return (
    <>
      {blocks.map((block, index) => (
        <RenderBlock
          key={String(block.id ?? `${block.blockType}-${index}`)}
          block={block}
          context={context}
          index={index}
        />
      ))}
    </>
  );
}

/** A section that is a list of texts which exist only in Serbian. */
function listsSerbian(block: Block): boolean {
  return (
    ['postList', 'documentList', 'kbList'].includes(block.blockType) ||
    (block.blockType === 'library' && block.of === 'documents')
  );
}

async function RenderBlock({
  block: stored,
  context,
  index,
}: {
  block: Block;
  context: BlockContext;
  index: number;
}) {
  // Copy the seed wrote to fill a page is marked, and the mark is a rule:
  // a visitor never reads it, the preview always does. See lib/blocks.
  const { isEnabled: preview } = await draftMode();
  /*
   * A person is not a row that disappears.
   *
   * The general rule drops any row of an array that still holds a marked
   * field, which is right for a price or a feature: a row with an unwritten
   * price says nothing. It is wrong for a person. Round 7c put three names
   * and three titles on O nama, with the two sentences about each of them
   * still Veljko's to write, and the general rule took all three off the
   * page: the names were written, and nobody could read them. So the team
   * block is cleaned field by field instead, and a card with no biography
   * is a card with a name, a title and what the title means.
   */
  const cleaned =
    stored.blockType === 'teamSection' && !preview
      ? teamWithoutUnwrittenLines(stored)
      : publicBlock(stored, preview);
  // Copy that needs the demo is kept out of a visitor's way the same, and
  // for the same reason, as copy that is still a placeholder. The preview
  // shows both marks, because that screen is where the gaps belong.
  const shown = cleaned && !preview ? demoCopy(cleaned) : cleaned;
  if (!shown) return null;
  if (context.locale !== DEFAULT_LOCALE && listsSerbian(shown)) return null;

  const t = await getTranslations();
  const { site, locale } = context;

  /*
   * And a link is drawn only when there is a page at the other end.
   *
   * Every link in a block is a field called `href`, so one walk over the
   * block catches a hero's two actions, a card's link and the line under
   * an answer, and catches whatever is added next year without anybody
   * remembering to. A dead one is removed, and the components already know
   * what to do with a link that has no address: they do not draw it.
   */
  const block = await withLiveLinks(shown, site, locale);
  const anchor = typeof block.anchor === 'string' ? block.anchor : null;
  const variant = block.variant as never;
  // Every call to action passes through here, which is the one place that
  // knows whether the Liro demo exists yet.
  const labels = {
    demo: t('liro.demoCta'),
    enquiry: t('liro.enquiryCta'),
    enquiryHref: enquiryPath(locale),
  };
  const link = (value: unknown) => resolveDemoCta(asLink(value), labels);
  /** One value of the address's query, for a section filtered by one. */
  const query = (name: string): string | null => {
    const value = context.query?.[name];
    const one = Array.isArray(value) ? value[0] : value;
    return typeof one === 'string' && one.trim() ? one : null;
  };
  const action = (value: unknown) => resolveDemoCta(asAction(value), labels);

  switch (block.blockType) {
    case 'heroBand': {
      // Most hero pictures stand beside the text and say nothing, so they are
      // marked decorative. One that the manifest marks `bleed` brings its own
      // background and carries its own alt text: it is the picture, not
      // decoration around it, so it keeps its text and is not hidden.
      const heroAsset = asText(block.asset);
      const heroMedia = pictureOf(block.assetMedia);
      // The composition is three layers and a drawn line, so it replaces the
      // single picture rather than sitting beside it. Its two layers default
      // to the delivered files, and its alt text is the picture's point, so
      // it is never hidden from a screen reader.
      const balance = block.composition === 'balance';
      const lesson = block.composition === 'lesson';
      const balanceAlt = asText(block.compositionAlt) ?? t('balanceAlt');
      const speaks = balance
        ? true
        : heroMedia
          ? true
          : heroAsset
            ? asset(heroAsset).bleed === true
            : false;
      return (
        <HeroBand
          label={asText(block.label)}
          heading={asText(block.heading) ?? ''}
          lead={asText(block.lead)}
          primary={action(block.primaryCta)}
          secondary={action(block.secondaryCta)}
          reassurance={asText(block.reassurance)}
          media={
            lesson ? (
              <AcademyHero
                labels={{
                  lesson: t('academyHero.lesson'),
                  lessonTitle: t('academyHero.lessonTitle'),
                  question: t('academyHero.question'),
                  answer: t('academyHero.answer'),
                  correct: t('academyHero.correct'),
                  certificate: t('academyHero.certificate'),
                  holder: t('academyHero.holder'),
                  course: t('academyHero.course'),
                }}
              />
            ) : balance ? (
              <BalanceHero
                sheet={pictureOf(block.compositionSheet)?.url ?? undefined}
                card={pictureOf(block.compositionCard)?.url ?? undefined}
                alt={balanceAlt}
              />
            ) : heroAsset || heroMedia ? (
              <Asset
                code={heroAsset ?? ''}
                media={heroMedia}
                priority
                {...(speaks ? {} : { alt: '' })}
              />
            ) : null
          }
          mediaDecorative={!speaks}
          centred={context.centred}
        />
      );
    }

    case 'valueCards':
      return (
        <ValueCards
          spacing={spacingOf(block)}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          columns={asColumns(block.columns)}
          items={asArray(block.items).map((entry, position) => ({
            id: idOf(entry.id, position),
            asset: asText(entry.asset),
            picture: pictureOf(entry.assetMedia),
            title: text(entry.title),
            text: asText(entry.text),
            link: link(entry.link),
          }))}
          note={asText(block.note)}
          cta={link(block.cta)}
          anchor={anchor}
        />
      );

    case 'productBand':
      return (
        <ProductBand
          wordmark={block.wordmark !== false}
          heading={asText(block.heading) ?? ''}
          lead={asText(block.lead)}
          cta={link(block.cta)}
          assetCode={asText(block.asset)}
          assetMedia={pictureOf(block.assetMedia)}
          anchor={anchor}
        />
      );

    case 'timelineCards':
      return (
        <TimelineCards
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray(block.items).map((entry, position) => ({
            id: idOf(entry.id, position),
            asset: asText(entry.asset),
            picture: pictureOf(entry.assetMedia),
            when: asText(entry.when),
            who: asText(entry.who),
            tone: entry.tone === 'you' ? ('you' as const) : ('us' as const),
            title: text(entry.title),
            text: asText(entry.text),
          }))}
          note={asText(block.note)}
          anchor={anchor}
        />
      );

    case 'factorList':
      return (
        <FactorList
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          cta={link(block.cta)}
          listHeading={asText(block.listHeading)}
          items={asArray(block.items).map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            text: asText(entry.text),
          }))}
          anchor={anchor}
        />
      );

    case 'stepLine':
      return (
        <StepLine
          spacing={spacingOf(block)}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray(block.items).map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            text: asText(entry.text),
          }))}
          anchor={anchor}
        />
      );

    case 'processLine':
      return (
        <ProcessLine
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          steps={asArray(block.steps).map((entry, position) => ({
            id: idOf(entry.id, position),
            when: text(entry.when),
            title: text(entry.title),
            youGive: asText(entry.youGive),
            weDo: text(entry.weDo),
          }))}
          cost={asText(block.cost)}
          costLabel={t('process.cost')}
          youLabel={t('process.youGive')}
          usLabel={t('process.weDo')}
          note={asText(block.note)}
          anchor={anchor}
        />
      );

    case 'moduleSection': {
      // A module that is a program of its own says when it is not finished,
      // by the program's own field, so nobody has to remember this page.
      const waiting = (await preparingPrograms(locale)).get(asText(block.label) ?? '');
      return (
        <ModuleSection
          label={asText(block.label)}
          heading={asText(block.heading) ?? ''}
          lead={asText(block.lead)}
          badge={waiting ? t('programs.preparing') : asText(block.badge)}
          bullets={asTexts(block.bullets)}
          waitHref={waiting ? `${siteOrigin('www')}${localePath(waiting, locale)}#javite-mi` : null}
          waitLabel={t('programs.waitTitle')}
          assets={[block.asset, block.secondAsset, block.thirdAsset]
            .map((entry) => asText(entry))
            .filter((entry): entry is string => Boolean(entry))}
          pictures={[block.assetMedia, block.secondAssetMedia, block.thirdAssetMedia]
            .map((entry) => pictureOf(entry))
            .filter((entry): entry is Picture => entry !== null)}
          side={block.side === 'left' ? 'left' : 'right'}
          anchor={anchor}
        />
      );
    }

    case 'priceList':
      return (
        <PriceList
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          plans={asArray(block.plans).map((entry, position) => ({
            key: text(entry.key) || String(idOf(entry.id, position)),
            name: text(entry.name),
            price: asText(entry.price),
            per: asText(entry.per),
            note: asText(entry.note),
            features: asTexts(entry.features),
            cta: link(entry.cta),
            highlight: entry.highlight === true,
            description: asText(entry.description),
            badge: asText(entry.badge),
          }))}
          extras={asExtras(block.extras)}
          note={asText(block.note)}
          anchor={anchor}
          spacing={spacingOf(block)}
          labels={{
            onRequest: t('prices.onRequest'),
            addOn: t('prices.addOn'),
            price: t('prices.price'),
            included: t('prices.included'),
            available: t('prices.available'),
            no: t('prices.no'),
            addOnsOnRequest: t('prices.addOnsOnRequest'),
          }}
          configurator={
            block.configurator === true
              ? {
                  enquiryHref: enquiryPath(locale),
                  labels: {
                    heading: t('prices.configureHeading'),
                    plan: t('prices.configurePlan'),
                    modules: t('prices.configureModules'),
                    users: t('prices.configureUsers'),
                    usersHint: t('prices.configureUsersHint'),
                    summary: t('prices.configureSummary'),
                    included: t('prices.included'),
                    added: t('prices.configureAdded'),
                    unavailable: t('prices.no'),
                    priceInWriting: t('prices.configureInWriting'),
                    enquire: t('prices.configureEnquire'),
                    reset: t('prices.configureReset'),
                  },
                }
              : null
          }
        />
      );

    case 'reportExample':
      return (
        <ReportExample
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          assetCode={asText(block.asset)}
          assetMedia={pictureOf(block.assetMedia)}
          cards={asArray(block.cards).map((entry, position) => ({
            key: text(entry.key) || String(idOf(entry.id, position)),
            asset: asText(entry.asset),
            picture: pictureOf(entry.assetMedia),
            title: text(entry.title),
            text: asText(entry.text),
            forWhom: asText(entry.forWhom),
            ctaLabel: asText(entry.ctaLabel),
            demoUrl: asText(entry.demoUrl),
          }))}
          level={index === 0 ? 1 : 2}
          anchor={anchor}
        />
      );

    case 'compareTwo': {
      const left = asDoc(block.left);
      const right = asDoc(block.right);
      if (!left || !right) return null;
      return (
        <CompareTwo
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          left={{
            title: text(left.title),
            rows: asArray(left.rows).map((entry, position) => ({
              key: text(entry.key) || String(idOf(entry.id, position)),
              label: text(entry.label),
              value: asText(entry.value),
            })),
          }}
          right={{
            title: text(right.title),
            lines: asArray(right.lines).map((entry, position) => ({
              key: text(entry.key) || String(idOf(entry.id, position)),
              text: text(entry.text),
            })),
          }}
          anchor={anchor}
        />
      );
    }

    case 'peopleSection':
      return (
        <PeopleSection
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          assetCode={asText(block.asset)}
          assetMedia={pictureOf(block.assetMedia)}
          people={asArray(block.people).map((entry, position) => ({
            key: text(entry.key) || String(idOf(entry.id, position)),
            name: text(entry.name),
            role: asText(entry.role),
            note: asText(entry.note),
          }))}
          anchor={anchor}
        />
      );

    case 'teamSection': {
      const numbers = await memberships();
      return (
        <TeamSection
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          people={asArray(block.people).map((entry, position) => ({
            id: idOf(entry.id, position),
            name: text(entry.name),
            role: asText(entry.role),
            licence: numbers.get(byName(text(entry.name))) ?? null,
            bio: asText(entry.bio),
            titleMeans: asText(entry.titleMeans),
            photo: asMedia(entry.photo),
          }))}
          labels={{ titleMeans: t('about.titleMeans'), licence: t('about.licence') }}
          anchor={anchor}
          spacing={spacingOf(block)}
        />
      );
    }

    case 'historyLine':
      return (
        <HistoryLine
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          entries={asArray(block.entries).map((entry, position) => ({
            id: idOf(entry.id, position),
            when: text(entry.when),
            title: text(entry.title),
            text: asText(entry.text),
            picture: asMedia(entry.picture),
            asset: asText(entry.asset),
          }))}
          anchor={anchor}
          spacing={spacingOf(block)}
        />
      );

    case 'companyFacts': {
      // Straight from Naplata i predračun, which is where the pro forma
      // reads them: the page and the document cannot say different things.
      const billing = await forReader(await billingDetails(locale), locale);
      const accounts = (billing.accounts ?? []).filter((one) => (one.number ?? '').trim() !== '');
      const facts = [
        { key: 'name', label: t('about.legalName'), value: billing.companyName ?? '' },
        {
          key: 'address',
          label: t('about.address'),
          value: [billing.address, billing.city].filter(Boolean).join(', '),
        },
        { key: 'mb', label: t('about.mb'), value: billing.mb ?? '', copyable: true },
        { key: 'pib', label: t('about.pib'), value: billing.pib ?? '', copyable: true },
        {
          key: 'activity',
          label: t('about.activityCode'),
          value: publicText(billing.activityCode ?? '', preview) ?? '',
        },
        ...(accounts.length
          ? accounts.map((one, position) => ({
              key: `account-${String(position)}`,
              label: one.bank
                ? t('about.bankAccountLabel', { bank: one.bank })
                : t('about.bankAccountPlain'),
              value: String(one.number ?? ''),
              copyable: true,
            }))
          : billing.bankAccount
            ? [
                {
                  key: 'account',
                  label: billing.bankName
                    ? t('about.bankAccountLabel', { bank: billing.bankName })
                    : t('about.bankAccountPlain'),
                  value: billing.bankAccount,
                  copyable: true,
                },
              ]
            : []),
        { key: 'email', label: t('about.email'), value: CONTACT_EMAIL },
      ].filter((fact) => fact.value.trim() !== '');

      return (
        <CompanyFacts
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          note={asText(block.note)}
          facts={facts}
          labels={{
            copy: (what: string) => t('about.copyValue', { what }),
            copied: t('about.copied'),
          }}
          anchor={anchor}
          spacing={spacingOf(block)}
        />
      );
    }

    case 'servicePrices': {
      // The rows live in their own collection, so the same block can stand
      // on three hosts and each shows its own. Sorted in the database by
      // the group's order and then the row's.
      const groups = (
        await listByCollection('servicePriceGroups', { site, locale, limit: 100, sort: 'order' })
      ).docs as Record<string, unknown>[];
      const rows = (
        await listByCollection('servicePrices', { site, locale, limit: 500, sort: 'order' })
      ).docs as Record<string, unknown>[];
      const mine = rows.filter(
        (row) =>
          row.active !== false && (block.onlyThisSite === false || text(row.site) === String(site)),
      );

      const byGroup = groups
        .map((group) => ({
          title: text(group.title),
          rows: mine
            .filter((row) => String(asDoc(row.group)?.id ?? row.group) === String(group.id))
            .map((row, position) => ({
              id: idOf(row.id, position),
              name: text(row.name),
              group: text(group.title),
              clientPrice: asText(row.clientPrice),
              regularPrice: asText(row.regularPrice),
              unit: asText(row.unit),
              online: row.online === true,
              explanation: asText(row.explanation),
            })),
        }))
        .filter((group) => group.rows.length > 0);

      return (
        <ServicePrices
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          notes={asArray(block.notes)
            .map((entry) => asText(entry.text) ?? '')
            .filter((one) => one !== '')}
          groups={byGroup}
          labels={{
            service: t('servicePrices.service'),
            clientPrice: t('servicePrices.clientPrice'),
            regularPrice: t('servicePrices.regularPrice'),
            unit: t('servicePrices.unit'),
            online: t('servicePrices.online'),
            onRequest: t('servicePrices.onRequest'),
            notOffered: t('servicePrices.notOffered'),
            more: t('servicePrices.more'),
            explanations: t('servicePrices.explanations'),
            search: t('servicePrices.search'),
            searchPlaceholder: t('servicePrices.searchPlaceholder'),
            all: t('servicePrices.all'),
            empty: t('servicePrices.empty'),
          }}
          anchor={anchor}
          spacing={spacingOf(block)}
        />
      );
    }

    case 'assetSection':
      return (
        <AssetSection
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          assetCode={asText(block.asset)}
          assetMedia={pictureOf(block.assetMedia)}
          cta={link(block.cta)}
          bullets={asTexts(block.bullets)}
          side={block.side === 'left' ? 'left' : 'right'}
          anchor={anchor}
        />
      );

    case 'touchDemo':
      return (
        <TouchDemo
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading) ?? ''}
          intro={asText(block.intro)}
          anchor={anchor}
          labels={{
            invoiceTitle: t('touchDemo.invoiceTitle'),
            invoiceFrom: t('touchDemo.invoiceFrom'),
            invoiceAmount: t('touchDemo.invoiceAmount'),
            invoiceWaiting: t('touchDemo.invoiceWaiting'),
            invoicePosted: t('touchDemo.invoicePosted'),
            approve: t('touchDemo.approve'),
            payrollTitle: t('touchDemo.payrollTitle'),
            payrollPeriod: t('touchDemo.payrollPeriod'),
            payrollWaiting: t('touchDemo.payrollWaiting'),
            payrollPosted: t('touchDemo.payrollPosted'),
            confirm: t('touchDemo.confirm'),
            ledger: t('touchDemo.ledger'),
            account: t('touchDemo.account'),
            debit: t('touchDemo.debit'),
            credit: t('touchDemo.credit'),
            empty: t('touchDemo.empty'),
            again: t('touchDemo.again'),
            note: t('touchDemo.note'),
            announceInvoice: t('touchDemo.announceInvoice'),
            announcePayroll: t('touchDemo.announcePayroll'),
            announceReset: t('touchDemo.announceReset'),
          }}
        />
      );

    case 'quietBanner':
      return <QuietBanner text={asText(block.text) ?? ''} cta={link(block.cta)} anchor={anchor} />;

    case 'ctaPanel':
      return (
        <CtaPanel
          heading={asText(block.heading) ?? ''}
          lead={asText(block.lead)}
          cta={link(block.cta)}
          anchor={anchor}
        />
      );

    case 'richText':
      return (
        <RichTextSection
          variant={variant}
          heading={asText(block.heading)}
          content={block.content as SerializedEditorState}
          anchor={anchor}
        />
      );

    case 'faq':
      return (
        <Faq
          spacing={spacingOf(block)}
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray(block.items)}
          anchor={anchor}
        />
      );

    case 'proof': {
      // Consent is a legal fact, not copy: a quote whose consent is not on
      // file is never shown, in the admin preview either. The block comes
      // back on its own the day a row is ticked.
      const quotes = asArray(block.testimonials).filter((entry) => entry.consentGiven === true);
      if (!quotes.length) return null;
      return (
        <Proof
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          testimonials={quotes.map((entry, position) => ({
            id: idOf(entry.id, position),
            company: text(entry.company),
            person: text(entry.person),
            role: asText(entry.role),
            industry: asText(entry.industry),
            quote: text(entry.quote),
            photo: asMedia(entry.photo),
            logo: asMedia(entry.logo),
          }))}
          anchor={anchor}
        />
      );
    }

    case 'calculator': {
      const calculator = asDoc(block.calculator);
      if (!calculator) return null;
      const parameters = await resolveParameters(locale);
      return (
        <CalculatorEmbed
          variant={variant}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          calculator={asCalculator(calculator)}
          parameters={parameters}
          locale={locale}
          anchor={anchor}
          questions={asArray(block.questions)}
        />
      );
    }

    case 'certificateShowcase':
      return (
        <CertificateShowcase
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          points={asArray(block.points).map((entry) => ({
            title: text(entry.title),
            text: asText(entry.text),
          }))}
          note={asText(block.note)}
          anchor={anchor}
          alt={t('academyHero.certificateAlt')}
        />
      );

    case 'trainingList': {
      const kind = typeof block.kind === 'string' && block.kind !== 'all' ? block.kind : null;
      const pricing =
        block.pricing === 'free' || block.pricing === 'paid'
          ? (block.pricing as 'free' | 'paid')
          : null;
      const more = asText(block.moreLabel);
      return (
        <Section anchor={anchor ?? undefined}>
          <SectionHeading
            eyebrow={asText(block.eyebrow)}
            heading={asText(block.heading)}
            intro={asText(block.intro)}
          />
          <div className="mt-8">
            <TrainingGrid
              site={site}
              locale={locale}
              count={Number(block.count ?? 6)}
              kind={kind}
              pricing={pricing}
              startingSoon={block.startingSoon === true}
            />
          </div>
          {more ? <MoreTrainings label={more} locale={locale} /> : null}
        </Section>
      );
    }

    case 'programList':
      return (
        <ProgramList
          centred={context.centred}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          anchor={anchor}
          spacing={spacingOf(block)}
          locale={locale}
        />
      );

    case 'library': {
      const of = block.of === 'documents' ? 'documents' : 'calculators';
      const rows = (await listByCollection(of, { site, locale, limit: 200, sort: 'name' }))
        .docs as Record<string, unknown>[];
      const chosen = query('kategorija');

      return (
        <Library
          centred={context.centred}
          of={of}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          locale={locale}
          prefix={of === 'documents' ? '/dokumenti' : '/kalkulatori'}
          category={chosen}
          popularHeading={asText(block.popularHeading) ?? t('library.popular')}
          anchor={anchor}
          items={rows.map((row, position) => ({
            id: idOf(row.id, position),
            title: text(row.title ?? row.name),
            slug: text(row.slug),
            answers: asText(row.answers),
            description: asText(row.description),
            category: asText(row.category),
            inputs: asTexts(row.inputs),
            sample: asText(row.sample),
            popular: row.popular === true,
            access: typeof row.access === 'string' ? row.access : 'public',
            made: typeof row.engineType === 'string' && row.engineType.trim() !== '',
          }))}
          labels={{
            searchLabel: t('library.searchLabel'),
            searchPlaceholder: asText(block.searchPlaceholder) ?? t('library.searchPlaceholder'),
            searchSubmit: t('library.searchSubmit'),
            all: t('library.all'),
            needs: t('library.needs'),
            lockedAccount: t('library.lockedAccount'),
            lockedSubscription: t('library.lockedSubscription'),
            made: t('library.made'),
            empty: t('library.empty'),
            open: t('library.open'),
            gives: t('library.gives'),
          }}
        />
      );
    }

    case 'documentList': {
      const limit = Number(block.limit ?? 12);
      // A category block with no category named lists everything, which is
      // what the /dokumenti page wants: one section, every document.
      const category = typeof block.category === 'string' ? block.category.trim() : '';
      const documents =
        block.chooseBy === 'category'
          ? (
              await listByCollection('documents', {
                site,
                locale,
                limit,
                where: category ? { category: { equals: category } } : undefined,
              })
            ).docs
          : asArray(block.documents);

      return (
        <DocumentList
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          documents={documents.map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            slug: text(entry.slug),
            description: text(entry.description),
            category: asText(entry.category),
            access: asAccessLevel(entry.access),
            validFrom: asText(entry.validFrom),
            downloadCount: asNumber(entry.downloadCount),
          }))}
          locale={locale}
          labels={{
            download: t('common.download'),
            needsAccount: t('account.title'),
            needsSubscription: t('account.subscription'),
            validFrom: t('blog.validUntil', { date: '' }).replace('{date}', '').trim(),
          }}
          anchor={anchor}
        />
      );
    }

    case 'form':
      return (
        <FormSection
          centred={context.centred}
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          formKind={block.formKind as LeadKind}
          whatHappensNext={asText(block.whatHappensNext)}
          locale={locale}
          site={site}
          anchor={anchor}
          spacing={spacingOf(block)}
          // The configurator on the pricing page writes the chosen package
          // into the address; the form starts with it in the message box.
          defaultMessage={query('poruka') ?? undefined}
        />
      );

    case 'postList': {
      const count = Number(block.count ?? 3);
      const chosen = asArray(block.posts);
      const posts =
        block.variant === 'featured' && chosen.length
          ? chosen
          : (
              await listPosts({
                site,
                locale,
                limit: count,
                categorySlug: asDoc(block.category)?.slug as string | undefined,
                seriesId: asDoc(block.series)?.id as string | undefined,
              })
            ).docs;

      // The bento's last tile offers the topics, so the categories are read
      // only for that layout: every other list has no use for them.
      const layout = block.layout === 'bento' ? ('bento' as const) : ('cards' as const);
      const topics =
        layout === 'bento'
          ? (
              await listByCollection('categories', { site, locale, limit: 12, sort: 'order' })
            ).docs.map((entry) => ({
              name: text(entry.name),
              href: localePath(`/blog?tema=${text(entry.slug)}`, locale),
            }))
          : [];

      return (
        <PostList
          variant={variant}
          layout={layout}
          topics={topics}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          posts={posts.slice(0, count).map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            slug: text(entry.slug),
            excerpt: asText(entry.excerpt),
            publishedAt: text(entry.publishedAt),
            readingMinutes: readingMinutes(entry.body),
            cover: asMedia(entry.cover),
            categoryName: asText(asDoc(entry.category)?.name),
            authorName: asText(asDoc(entry.author)?.name),
            validityNote: asText(entry.validityNote),
            validity: validityOf(asText(entry.validFrom), asText(entry.validUntil)),
          }))}
          locale={locale}
          labels={{
            readingTime: (minutes: number) => t('blog.readingTime', { minutes }),
            seeAll: t('common.seeAll'),
            validFor: (year: number) => t('blog.validFor', { year }),
            validPast: (year: number) => t('blog.validPast', { year }),
            allTopics: t('blog.allTopics'),
          }}
          seeAllHref={localePath('/blog', locale)}
          anchor={anchor}
        />
      );
    }

    case 'glossaryList': {
      const limit = Number(block.limit ?? 0);
      const entries = (
        await listByCollection('glossary', { site, locale, limit: limit || 500, sort: 'term' })
      ).docs;
      return (
        <GlossaryList
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          entries={entries.map((entry, position) => ({
            id: idOf(entry.id, position),
            term: text(entry.term),
            slug: text(entry.slug),
            oneLiner: text(entry.oneLiner),
          }))}
          locale={locale}
          openLabel={t('library.open')}
          anchor={anchor}
        />
      );
    }

    case 'comparisonTable':
      return (
        <ComparisonTable
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          columns={asArray(block.columns)}
          rows={asArray(block.rows)}
          note={asText(block.note)}
          anchor={anchor}
        />
      );

    case 'statsRow':
      return (
        <StatsRow
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          stats={asArray(block.stats)}
          anchor={anchor}
        />
      );

    case 'logoStrip':
      return (
        <LogoStrip
          variant={variant}
          heading={asText(block.heading)}
          logos={asArray(block.logos).map((entry) => ({
            name: text(entry.name),
            image: asMedia(entry.image),
          }))}
          anchor={anchor}
        />
      );

    case 'caseStudyList': {
      const chosen = asArray(block.caseStudies);
      const studies = chosen.length
        ? chosen
        : (
            await listByCollection('caseStudies', {
              site,
              locale,
              limit: Number(block.limit ?? 3),
            })
          ).docs;
      // A heading over nothing reads as a promise, so the whole block goes.
      if (!studies.length) return null;
      return (
        <CaseStudyList
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          caseStudies={studies.map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            slug: text(entry.slug),
            company: asText(entry.company),
            industry: asText(entry.industry),
            problem: text(entry.problem),
            numbers: asPairs(entry.metrics),
          }))}
          locale={locale}
          site={site}
          anchor={anchor}
        />
      );
    }

    case 'kbList': {
      const entries = (
        await listByCollection('knowledgeBase', {
          site,
          locale,
          limit: Number(block.limit ?? 6),
          sort: '-date',
          where:
            block.variant === 'topic' && typeof block.topic === 'string'
              ? { 'topics.topic': { equals: block.topic } }
              : undefined,
        })
      ).docs;
      return (
        <KbList
          centred={context.centred}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          entries={entries.map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            slug: text(entry.slug),
            source: publicText(text(entry.source), preview) ?? '',
            date: text(entry.date),
            summary: text(entry.summary),
            topics: asTopics(entry.topics),
          }))}
          locale={locale}
          labels={{ needsSubscription: t('subscription.gatedTitle') }}
          anchor={anchor}
        />
      );
    }

    default:
      // An unknown block type is a block an editor added with a newer version
      // of the code than the one running. Showing nothing is the right answer
      // on a reader's page; `index` keeps the key stable either way.
      return <span key={index} hidden />;
  }
}

/* --- Reading the loose shapes Payload hands back ------------------------- */

/** The vertical rhythm an editor chose in the sidebar, if any. */
function spacingOf(block: Record<string, unknown>): 'normal' | 'tight' | 'loose' | null {
  const value = block.spacing;
  return value === 'tight' || value === 'loose' || value === 'normal' ? value : null;
}

/**
 * The team block with the unwritten lines taken out, and nobody taken out.
 *
 * Only the fields are cleaned: a name, a title and a membership number
 * stay, a biography or an explanation that is still a placeholder goes.
 * A person with nothing written at all would be an empty card, so one is
 * dropped only when their own name is still a placeholder.
 */
function teamWithoutUnwrittenLines(block: Block): Block {
  const people = Array.isArray(block.people) ? (block.people as Row[]) : [];
  const kept = people
    .filter((one) => !isUnread(String(one.name ?? '')))
    .map((one) => {
      const out: Row = {};
      for (const [key, value] of Object.entries(one)) {
        if (typeof value === 'string' && isUnread(value)) continue;
        out[key] = value;
      }
      return out;
    });

  const out: Row = {};
  for (const [key, value] of Object.entries(block)) {
    if (key === 'people') continue;
    if (typeof value === 'string' && isUnread(value)) continue;
    out[key] = value;
  }
  out.people = kept;
  return out as Block;
}

function asText(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** A field that a component needs as a string, whatever the row holds. */
function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** A row's own id, or its position when a row has none yet. */
function idOf(value: unknown, position: number): string | number {
  return typeof value === 'string' || typeof value === 'number' ? value : position;
}

function asLink(value: unknown): { label?: string | null; href?: string | null } | null {
  if (!value || typeof value !== 'object') return null;
  const entry = value as { label?: unknown; href?: unknown };
  return { label: asText(entry.label), href: asText(entry.href) };
}

function asMedia(value: unknown): {
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
} | null {
  if (!value || typeof value !== 'object') return null;
  const entry = value as { url?: unknown; alt?: unknown; width?: unknown; height?: unknown };
  if (typeof entry.url !== 'string') return null;
  return {
    url: entry.url,
    alt: asText(entry.alt),
    width: typeof entry.width === 'number' ? entry.width : null,
    height: typeof entry.height === 'number' ? entry.height : null,
  };
}

function asDoc(value: unknown): Row | null {
  return value && typeof value === 'object' ? (value as Row) : null;
}

// Payload hands arrays back with their rows already resolved; the fields are
// known from the block config, so the cast is to the shape the component asks
// for rather than to `any`.
function asArray<T = Row>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/** What a Payload row looks like before it is coerced into a component's props. */
type Row = Record<string, unknown>;

/** A number a component needs, or null when the row has none. */
function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** An array of `{ label, value }` rows, as the cards want them. */
function asPairs(value: unknown): { label: string; value: string }[] {
  return asArray(value).map((entry) => ({ label: text(entry.label), value: text(entry.value) }));
}

/** A hero action, which needs both halves or it is not an action. */
function asAction(value: unknown): { label: string; href: string } | undefined {
  const link = asLink(value);
  if (!link?.label || !link.href) return undefined;
  return { label: link.label, href: link.href };
}

/** Rows of `{ text }`, as the ticked lines and the feature lists want them. */
function asTexts(value: unknown): string[] {
  return asArray(value)
    .map((entry) => text(entry.text))
    .filter(Boolean);
}

function asColumns(value: unknown): '2' | '3' | '4' {
  return value === '2' || value === '4' ? value : '3';
}

/** The extras group of a price list, or null when an editor left it empty. */
function asExtras(value: unknown): {
  heading?: string | null;
  items: PriceExtra[];
  note?: string | null;
} | null {
  const group = asDoc(value);
  if (!group) return null;
  const items = asArray(group.items).map((entry, position) => ({
    key: text(entry.key) || String(idOf(entry.id, position)),
    label: text(entry.label),
    description: asText(entry.description),
    price: asText(entry.price),
    availability: asArray(entry.availability).map((row) => ({
      plan: text(row.plan),
      state: asPlanState(row.state),
    })),
  }));
  if (!items.length) return null;
  return { heading: asText(group.heading), items, note: asText(group.note) };
}

/** What an add-on is in one package. Anything unknown reads as not offered. */
function asPlanState(value: unknown): PlanState {
  return value === 'included' || value === 'available' ? value : 'no';
}

function asTopics(value: unknown): { topic: string }[] {
  return asArray(value).map((entry) => ({ topic: text(entry.topic) }));
}

/** An access level from a row, defaulting to the open one. */
function asAccessLevel(value: unknown): 'public' | 'email' | 'subscription' {
  return value === 'email' || value === 'subscription' ? value : 'public';
}

function asCalculator(doc: Row): { kind: string; name: string; slug: string; description: string } {
  const entry = doc as unknown as {
    kind?: string;
    name?: string;
    slug?: string;
    description?: string;
  };
  return {
    kind: entry.kind ?? '',
    name: entry.name ?? '',
    slug: entry.slug ?? '',
    description: entry.description ?? '',
  };
}

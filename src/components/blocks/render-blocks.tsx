import { getTranslations } from 'next-intl/server';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import { CalculatorEmbed } from '@/components/sections/calculator-embed';
import { CaseStudyList } from '@/components/sections/case-study-list';
import { ComparisonTable } from '@/components/sections/comparison-table';
import { CtaBand } from '@/components/sections/cta-band';
import { DocumentList } from '@/components/sections/document-list';
import { Faq } from '@/components/sections/faq';
import { Features } from '@/components/sections/features';
import { FormSection } from '@/components/sections/form-section';
import { GlossaryList } from '@/components/sections/glossary-list';
import { Hero } from '@/components/sections/hero';
import { KbList } from '@/components/sections/kb-list';
import { LogoStrip } from '@/components/sections/logo-strip';
import { Pricing } from '@/components/sections/pricing';
import { PostList } from '@/components/sections/post-list';
import { Proof } from '@/components/sections/proof';
import { RichTextSection } from '@/components/sections/rich-text';
import { StatsRow } from '@/components/sections/stats-row';
import { Steps } from '@/components/sections/steps';
import { Team } from '@/components/sections/team';
import { resolveParameters } from '@/lib/calculators/resolve';
import type { LeadKind } from '@/lib/forms/kinds';
import type { Locale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { listByCollection, listPosts } from '@/lib/payload/queries';
import { readingMinutes } from '@/lib/reading-time';
import type { SiteKey } from '@/lib/site';

/**
 * Block type to component. This map and the block configs in payload/blocks
 * are the two halves of the same list; a section type that is in one and not
 * the other is a bug, and `/_blocks` is where that shows up.
 */

export interface BlockContext {
  site: SiteKey;
  locale: Locale;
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

async function RenderBlock({
  block,
  context,
  index,
}: {
  block: Block;
  context: BlockContext;
  index: number;
}) {
  const t = await getTranslations();
  const { site, locale } = context;
  const anchor = typeof block.anchor === 'string' ? block.anchor : null;
  const variant = block.variant as never;

  switch (block.blockType) {
    case 'hero': {
      const calculator = asDoc(block.calculator);
      const parameters = calculator ? await resolveParameters(locale) : null;
      return (
        <Hero
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading) ?? ''}
          lead={asText(block.lead)}
          primaryCta={asLink(block.primaryCta)}
          secondaryCta={asLink(block.secondaryCta)}
          proofLine={asText(block.proofLine)}
          image={asMedia(block.image)}
          aside={
            calculator && parameters ? (
              <CalculatorEmbed
                variant="embedded"
                calculator={asCalculator(calculator)}
                parameters={parameters}
                locale={locale}
              />
            ) : null
          }
        />
      );
    }

    case 'richText':
      return (
        <RichTextSection
          variant={variant}
          heading={asText(block.heading)}
          content={block.content as SerializedEditorState}
          anchor={anchor}
        />
      );

    case 'features':
      return (
        <Features
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray<{ title: string; text: string; icon?: string | null }>(block.items)}
          anchor={anchor}
        />
      );

    case 'steps':
      return (
        <Steps
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray<{ title: string; text: string; duration?: string | null }>(block.items)}
          cta={asLink(block.cta)}
          anchor={anchor}
        />
      );

    case 'pricing':
      return (
        <Pricing
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          plans={asArray(block.plans)}
          note={asText(block.note)}
          faq={asArray(block.faq)}
          labels={{
            includes: t('subscription.includes'),
            excludes: t('subscription.excludes'),
            mostChosen: t('subscription.mostChosen'),
          }}
          anchor={anchor}
        />
      );

    case 'faq':
      return (
        <Faq
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          items={asArray(block.items)}
          anchor={anchor}
        />
      );

    case 'proof':
      return (
        <Proof
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          testimonials={asArray(block.testimonials).map((entry, position) => ({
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

    case 'cta':
      return (
        <CtaBand
          variant={variant}
          heading={asText(block.heading) ?? ''}
          text={asText(block.text)}
          primaryCta={asLink(block.primaryCta)}
          secondaryCta={asLink(block.secondaryCta)}
          anchor={anchor}
        />
      );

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
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          formKind={block.formKind as LeadKind}
          whatHappensNext={asText(block.whatHappensNext)}
          locale={locale}
          site={site}
          anchor={anchor}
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

      return (
        <PostList
          variant={variant}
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
          }))}
          locale={locale}
          labels={{
            readingTime: (minutes: number) => t('blog.readingTime', { minutes }),
            seeAll: t('common.seeAll'),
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

    case 'team':
      return (
        <Team
          variant={variant}
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          people={asArray(block.people).map((entry, position) => ({
            id: idOf(entry.id, position),
            name: text(entry.name),
            title: asText(entry.title),
            bio: asText(entry.bio),
            photo: asMedia(entry.photo),
            licenses: asLicenses(entry.licenses),
            linkedin: asText(entry.linkedin),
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
          eyebrow={asText(block.eyebrow)}
          heading={asText(block.heading)}
          intro={asText(block.intro)}
          entries={entries.map((entry, position) => ({
            id: idOf(entry.id, position),
            title: text(entry.title),
            slug: text(entry.slug),
            source: text(entry.source),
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

function asLicenses(
  value: unknown,
): { name: string; number?: string | null; issuer?: string | null }[] {
  return asArray(value).map((entry) => ({
    name: text(entry.name),
    number: asText(entry.number),
    issuer: asText(entry.issuer),
  }));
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

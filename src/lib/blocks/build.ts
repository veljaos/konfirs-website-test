import { richText, richTextWithHeadings } from '@/lib/payload/rich-text';

/**
 * Builders for the section blocks, so a seeded page reads like the page it
 * makes. Field names here must match the block definitions in
 * src/payload/blocks; a typo surfaces as a Payload validation error when the
 * seed runs, not as a silently empty section.
 *
 * The redesign replaced six section types. `hero`, `features`, `steps`,
 * `pricing`, `cta` and `team` are gone, from the block definitions and from
 * here: every host now builds its pages out of `heroBand`, `valueCards`,
 * `stepLine`, `priceList`, `ctaPanel` and `peopleSection` instead.
 */

export type Block = Record<string, unknown>;

export interface Link {
  label: string;
  href: string;
}

export function heroBand(input: {
  label?: string;
  heading: string;
  lead?: string;
  primaryCta?: Link;
  secondaryCta?: Link;
  reassurance?: string;
  asset?: string;
  /** The composition drawn in code, in place of one picture. */
  composition?: 'none' | 'balance' | 'lesson';
  compositionAlt?: string;
  anchor?: string;
}): Block {
  return { blockType: 'heroBand', ...input };
}

export function valueCards(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  columns?: '2' | '3' | '4';
  items: { asset?: string; title: string; text?: string; link?: Link }[];
  note?: string;
  cta?: Link;
  anchor?: string;
  spacing?: 'normal' | 'tight' | 'loose';
}): Block {
  return { blockType: 'valueCards', ...input, columns: input.columns ?? '3' };
}

export function certificateShowcase(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  points: { title: string; text?: string }[];
  note?: string;
  anchor?: string;
}): Block {
  return { blockType: 'certificateShowcase', ...input };
}

export function library(input: {
  of: 'calculators' | 'documents';
  eyebrow?: string;
  heading: string;
  intro?: string;
  popularHeading?: string;
  searchPlaceholder?: string;
  anchor?: string;
}): Block {
  return { blockType: 'library', ...input };
}

export function trainingList(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  count?: number;
  kind?: 'all' | 'obuka' | 'seminar' | 'kurs';
  pricing?: 'all' | 'free' | 'paid';
  startingSoon?: boolean;
  moreLabel?: string;
  anchor?: string;
}): Block {
  return { blockType: 'trainingList', ...input };
}

export function programList(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  anchor?: string;
  spacing?: 'normal' | 'tight' | 'loose';
}): Block {
  return { blockType: 'programList', ...input };
}

export function processLine(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  steps: { when: string; title: string; youGive?: string; weDo: string }[];
  cost?: string;
  note?: string;
  anchor?: string;
}): Block {
  return { blockType: 'processLine', ...input };
}

export function productBand(input: {
  wordmark?: boolean;
  heading: string;
  lead?: string;
  cta?: Link;
  asset?: string;
  anchor?: string;
}): Block {
  return { blockType: 'productBand', ...input, wordmark: input.wordmark ?? true };
}

export function timelineCards(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  items: {
    asset?: string;
    when?: string;
    who?: string;
    tone?: 'us' | 'you';
    title: string;
    text?: string;
  }[];
  note?: string;
  anchor?: string;
}): Block {
  return { blockType: 'timelineCards', ...input };
}

export function factorList(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  cta?: Link;
  listHeading?: string;
  items: { title: string; text?: string }[];
  anchor?: string;
}): Block {
  return { blockType: 'factorList', ...input };
}

export function stepLine(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  items: { title: string; text?: string }[];
  anchor?: string;
  spacing?: 'normal' | 'tight' | 'loose';
}): Block {
  return { blockType: 'stepLine', ...input };
}

export function moduleSection(input: {
  label?: string;
  heading: string;
  lead?: string;
  badge?: string;
  bullets?: string[];
  asset?: string;
  secondAsset?: string;
  thirdAsset?: string;
  side?: 'left' | 'right';
  anchor?: string;
}): Block {
  return {
    blockType: 'moduleSection',
    ...input,
    bullets: (input.bullets ?? []).map((text) => ({ text })),
    side: input.side ?? 'right',
  };
}

export function priceList(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  spacing?: 'normal' | 'tight' | 'loose';
  plans: {
    key: string;
    name: string;
    price?: string;
    per?: string;
    note?: string;
    description?: string;
    features?: string[];
    cta?: Link;
    highlight?: boolean;
    badge?: string;
  }[];
  extras?: {
    heading?: string;
    items: {
      key: string;
      label: string;
      description?: string;
      price?: string;
      availability?: { plan: string; state: 'included' | 'available' | 'no' }[];
    }[];
    note?: string;
  };
  note?: string;
  /** Offer the little tool that assembles a package from the same data. */
  configurator?: boolean;
  anchor?: string;
}): Block {
  return {
    blockType: 'priceList',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    plans: input.plans.map((plan) => ({
      ...plan,
      features: (plan.features ?? []).map((text) => ({ text })),
      highlight: plan.highlight ?? false,
    })),
    extras: input.extras,
    note: input.note,
    configurator: input.configurator ?? false,
    anchor: input.anchor,
  };
}

export function reportExample(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  asset?: string;
  cards: {
    key: string;
    asset?: string;
    title: string;
    text?: string;
    forWhom?: string;
    ctaLabel?: string;
    demoUrl?: string;
  }[];
  anchor?: string;
}): Block {
  return { blockType: 'reportExample', ...input };
}

export function compareTwo(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  left: { title: string; rows: { key: string; label: string; value?: string }[] };
  right: { title: string; lines: { key: string; text: string }[] };
  anchor?: string;
}): Block {
  return { blockType: 'compareTwo', ...input };
}

export function peopleSection(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  asset?: string;
  people: { key: string; name: string; role?: string; note?: string }[];
  anchor?: string;
}): Block {
  return { blockType: 'peopleSection', ...input };
}

export function assetSection(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  asset?: string;
  cta?: Link;
  bullets?: string[];
  side?: 'left' | 'right';
  anchor?: string;
}): Block {
  return {
    blockType: 'assetSection',
    ...input,
    bullets: (input.bullets ?? []).map((text) => ({ text })),
    side: input.side ?? 'right',
  };
}

export function ctaPanel(input: {
  heading: string;
  lead?: string;
  cta: Link;
  anchor?: string;
}): Block {
  return { blockType: 'ctaPanel', ...input };
}

/** The two taps, as a thing a visitor can do rather than four screenshots. */
export function touchDemo(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  anchor?: string;
}): Block {
  return { blockType: 'touchDemo', ...input };
}

/** One sentence and one link, in a tinted strip. Neither section nor footnote. */
export function quietBanner(input: { text: string; cta?: Link; anchor?: string }): Block {
  return { blockType: 'quietBanner', ...input };
}

export function prose(input: {
  heading?: string;
  paragraphs: string[];
  variant?: 'default' | 'narrow' | 'callout';
}): Block {
  return {
    blockType: 'richText',
    variant: input.variant ?? 'default',
    heading: input.heading,
    content: richText(input.paragraphs),
  };
}

export function proseWithHeadings(input: {
  heading?: string;
  sections: { heading?: string; paragraphs: string[] }[];
  variant?: 'default' | 'narrow' | 'callout';
}): Block {
  return {
    blockType: 'richText',
    variant: input.variant ?? 'default',
    heading: input.heading,
    content: richTextWithHeadings(input.sections),
  };
}

export function faq(input: {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: 'accordion' | 'plain';
  items: { question: string; answer: string; link?: { label: string; href: string } }[];
  emitJsonLd?: boolean;
  spacing?: 'normal' | 'tight' | 'loose';
  anchor?: string;
}): Block {
  return {
    blockType: 'faq',
    variant: input.variant ?? 'accordion',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    items: input.items,
    emitJsonLd: input.emitJsonLd ?? true,
    spacing: input.spacing,
    anchor: input.anchor,
  };
}

export function proof(input: {
  heading: string;
  eyebrow?: string;
  variant?: 'single' | 'grid' | 'quoteWithLogo';
  testimonials: (string | number)[];
}): Block {
  return {
    blockType: 'proof',
    variant: input.variant ?? 'single',
    eyebrow: input.eyebrow,
    heading: input.heading,
    testimonials: input.testimonials,
  };
}

export function calculator(input: {
  heading: string;
  intro?: string;
  calculator: string | number;
  variant?: 'embedded' | 'feature' | 'linked';
  questions?: { question: string; answer: string; link?: Link }[];
}): Block {
  return {
    blockType: 'calculator',
    variant: input.variant ?? 'embedded',
    heading: input.heading,
    intro: input.intro,
    calculator: input.calculator,
    questions: input.questions,
  };
}

export function documentList(input: {
  heading: string;
  intro?: string;
  variant?: 'list' | 'cards';
  chooseBy?: 'manual' | 'category';
  documents?: (string | number)[];
  category?: string;
  limit?: number;
  anchor?: string;
}): Block {
  return {
    blockType: 'documentList',
    anchor: input.anchor,
    variant: input.variant ?? 'list',
    heading: input.heading,
    intro: input.intro,
    chooseBy: input.chooseBy ?? 'manual',
    documents: input.documents,
    category: input.category,
    limit: input.limit ?? 12,
  };
}

export function form(input: {
  heading: string;
  intro?: string;
  formKind: string;
  whatHappensNext: string;
  variant?: 'inline' | 'boxed';
  anchor?: string;
  spacing?: 'normal' | 'tight' | 'loose';
}): Block {
  return {
    blockType: 'form',
    anchor: input.anchor,
    variant: input.variant ?? 'boxed',
    heading: input.heading,
    intro: input.intro,
    formKind: input.formKind,
    whatHappensNext: input.whatHappensNext,
  };
}

export function postList(input: {
  heading: string;
  intro?: string;
  layout?: 'cards' | 'bento';
  variant?: 'latest' | 'featured' | 'series';
  count?: number;
  category?: string | number;
  posts?: (string | number)[];
  series?: string | number;
}): Block {
  return {
    blockType: 'postList',
    layout: input.layout ?? 'cards',
    variant: input.variant ?? 'latest',
    heading: input.heading,
    intro: input.intro,
    count: input.count ?? 3,
    category: input.category,
    posts: input.posts,
    series: input.series,
  };
}

export function glossaryList(input: {
  heading: string;
  intro?: string;
  variant?: 'alphabet' | 'compact';
  limit?: number;
}): Block {
  return {
    blockType: 'glossaryList',
    variant: input.variant ?? 'alphabet',
    heading: input.heading,
    intro: input.intro,
    limit: input.limit ?? 0,
  };
}

export function comparison(input: {
  heading: string;
  intro?: string;
  variant?: 'twoColumn' | 'multiColumn';
  columns: { label: string; highlighted?: boolean }[];
  rows: { label: string; cells: { value: string; tone?: 'neutral' | 'good' | 'bad' }[] }[];
  note?: string;
}): Block {
  return {
    blockType: 'comparisonTable',
    variant: input.variant ?? 'twoColumn',
    heading: input.heading,
    intro: input.intro,
    columns: input.columns.map((column) => ({
      label: column.label,
      highlighted: column.highlighted ?? false,
    })),
    rows: input.rows.map((row) => ({
      label: row.label,
      cells: row.cells.map((cell) => ({ value: cell.value, tone: cell.tone ?? 'neutral' })),
    })),
    note: input.note,
  };
}

export function stats(input: {
  heading: string;
  variant?: 'three' | 'four' | 'inline';
  items: { value: string; label: string; note?: string }[];
}): Block {
  return {
    blockType: 'statsRow',
    variant: input.variant ?? 'three',
    heading: input.heading,
    stats: input.items,
  };
}

export function caseStudyList(input: {
  heading: string;
  intro?: string;
  variant?: 'cards' | 'list';
  caseStudies?: (string | number)[];
  limit?: number;
}): Block {
  return {
    blockType: 'caseStudyList',
    variant: input.variant ?? 'cards',
    heading: input.heading,
    intro: input.intro,
    caseStudies: input.caseStudies,
    limit: input.limit ?? 3,
  };
}

export function kbList(input: {
  heading: string;
  intro?: string;
  variant?: 'latest' | 'topic';
  topic?: string;
  limit?: number;
}): Block {
  return {
    blockType: 'kbList',
    variant: input.variant ?? 'latest',
    heading: input.heading,
    intro: input.intro,
    topic: input.topic,
    limit: input.limit ?? 6,
  };
}

export function teamSection(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  people: {
    name: string;
    role?: string;
    licence?: string;
    bio?: string;
    titleMeans?: string;
  }[];
  spacing?: 'normal' | 'tight' | 'loose';
  anchor?: string;
}): Block {
  return { blockType: 'teamSection', ...input };
}

export function historyLine(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  entries: { when: string; title: string; text?: string }[];
  spacing?: 'normal' | 'tight' | 'loose';
  anchor?: string;
}): Block {
  return { blockType: 'historyLine', ...input };
}

export function companyFacts(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  note?: string;
  spacing?: 'normal' | 'tight' | 'loose';
  anchor?: string;
}): Block {
  return { blockType: 'companyFacts', ...input };
}

export function servicePricesBlock(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  notes?: string[];
  onlyThisSite?: boolean;
  spacing?: 'normal' | 'tight' | 'loose';
  anchor?: string;
}): Block {
  return {
    blockType: 'servicePrices',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    notes: (input.notes ?? []).map((text) => ({ text })),
    onlyThisSite: input.onlyThisSite ?? true,
    spacing: input.spacing,
    anchor: input.anchor,
  };
}

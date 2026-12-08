import { richText, richTextWithHeadings } from '@/lib/payload/rich-text';

/**
 * Builders for the section blocks, so a seeded page reads like the page it
 * makes. Field names here must match the block definitions in
 * src/payload/blocks; a typo surfaces as a Payload validation error when the
 * seed runs, not as a silently empty section.
 *
 * The redesign replaced six section types. `hero`, `features`, `steps`,
 * `pricing`, `cta` and `team` are gone from src/payload/blocks, and the
 * builders for them at the bottom of this file are kept only until each
 * host's pages are rebuilt on the new sections; a page that still calls one
 * of them will not seed. The new sections are the ones directly below.
 */

export type Block = Record<string, unknown>;

export interface Link {
  label: string;
  href: string;
}

/* --- The sections the redesign brought ---------------------------------- */

export function heroBand(input: {
  label?: string;
  heading: string;
  lead?: string;
  primaryCta?: Link;
  secondaryCta?: Link;
  reassurance?: string;
  asset?: string;
  anchor?: string;
}): Block {
  return { blockType: 'heroBand', ...input };
}

export function valueCards(input: {
  eyebrow?: string;
  heading: string;
  intro?: string;
  columns?: '2' | '3' | '4';
  items: { asset?: string; title: string; text?: string }[];
  note?: string;
  anchor?: string;
}): Block {
  return { blockType: 'valueCards', ...input, columns: input.columns ?? '3' };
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
  plans: {
    key: string;
    name: string;
    price?: string;
    per?: string;
    note?: string;
    features?: string[];
    cta?: Link;
    highlight?: boolean;
  }[];
  extras?: {
    heading?: string;
    items: { key: string; label: string; price?: string }[];
    note?: string;
  };
  note?: string;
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
  people: { key: string; name: string; role?: string }[];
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

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function hero(input: {
  heading: string;
  lead?: string;
  eyebrow?: string;
  primaryCta: Link;
  secondaryCta?: Link;
  proofLine?: string;
  variant?: 'text' | 'image' | 'calculator';
  calculator?: string | number;
}): Block {
  return {
    blockType: 'hero',
    variant: input.variant ?? 'text',
    eyebrow: input.eyebrow,
    heading: input.heading,
    lead: input.lead,
    primaryCta: input.primaryCta,
    secondaryCta: input.secondaryCta,
    proofLine: input.proofLine,
    calculator: input.calculator,
  };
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

export type FeatureIcon =
  | 'none'
  | 'check'
  | 'file'
  | 'calendar'
  | 'calculator'
  | 'shield'
  | 'chart'
  | 'mail'
  | 'clock'
  | 'users';

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function features(input: {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: 'grid' | 'list' | 'twoColumn';
  items: { title: string; text: string; icon?: FeatureIcon }[];
}): Block {
  return {
    blockType: 'features',
    variant: input.variant ?? 'grid',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    items: input.items.map((item) => ({ ...item, icon: item.icon ?? 'none' })),
  };
}

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function steps(input: {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: 'timeline' | 'numbered' | 'horizontal';
  items: { title: string; text: string; duration?: string }[];
  cta?: Link;
}): Block {
  return {
    blockType: 'steps',
    variant: input.variant ?? 'timeline',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    items: input.items,
    cta: input.cta,
  };
}

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function pricing(input: {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: 'columns' | 'comparison';
  note?: string;
  plans: {
    name: string;
    price: string;
    period?: string;
    description?: string;
    includes?: string[];
    excludes?: string[];
    cta?: Link;
    highlighted?: boolean;
    mostChosen?: boolean;
  }[];
  faq?: { question: string; answer: string }[];
}): Block {
  return {
    blockType: 'pricing',
    variant: input.variant ?? 'columns',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    note: input.note,
    plans: input.plans.map((plan) => ({
      name: plan.name,
      price: plan.price,
      period: plan.period,
      description: plan.description,
      includes: (plan.includes ?? []).map((item) => ({ item })),
      excludes: (plan.excludes ?? []).map((item) => ({ item })),
      cta: plan.cta,
      highlighted: plan.highlighted ?? false,
      mostChosen: plan.mostChosen ?? false,
    })),
    faq: input.faq ?? [],
  };
}

export function faq(input: {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: 'accordion' | 'plain';
  items: { question: string; answer: string }[];
  emitJsonLd?: boolean;
}): Block {
  return {
    blockType: 'faq',
    variant: input.variant ?? 'accordion',
    eyebrow: input.eyebrow,
    heading: input.heading,
    intro: input.intro,
    items: input.items,
    emitJsonLd: input.emitJsonLd ?? true,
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

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function cta(input: {
  heading: string;
  text?: string;
  primaryCta: Link;
  secondaryCta?: Link;
  variant?: 'band' | 'boxed' | 'inline';
}): Block {
  return {
    blockType: 'cta',
    variant: input.variant ?? 'band',
    heading: input.heading,
    text: input.text,
    primaryCta: input.primaryCta,
    secondaryCta: input.secondaryCta,
  };
}

export function calculator(input: {
  heading: string;
  intro?: string;
  calculator: string | number;
  variant?: 'embedded' | 'linked';
}): Block {
  return {
    blockType: 'calculator',
    variant: input.variant ?? 'embedded',
    heading: input.heading,
    intro: input.intro,
    calculator: input.calculator,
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
  variant?: 'latest' | 'featured' | 'series';
  count?: number;
  category?: string | number;
  posts?: (string | number)[];
  series?: string | number;
}): Block {
  return {
    blockType: 'postList',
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

/** Retired by the redesign: no block definition, so a page that seeds it fails. */
export function team(input: {
  heading: string;
  intro?: string;
  variant?: 'cards' | 'list';
  people: (string | number)[];
}): Block {
  return {
    blockType: 'team',
    variant: input.variant ?? 'cards',
    heading: input.heading,
    intro: input.intro,
    people: input.people,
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

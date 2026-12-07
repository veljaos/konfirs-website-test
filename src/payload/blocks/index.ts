import type { Block } from 'payload';
import { CalculatorBlock } from './calculator';
import { CaseStudyList } from './case-study-list';
import { ComparisonTable } from './comparison-table';
import { CtaBlock } from './cta';
import { DocumentList } from './document-list';
import { Faq } from './faq';
import { Features } from './features';
import { FormBlock } from './form';
import { GlossaryList } from './glossary-list';
import { Hero } from './hero';
import { KbList } from './kb-list';
import { LogoStrip } from './logo-strip';
import { Pricing } from './pricing';
import { PostList } from './post-list';
import { Proof } from './proof';
import { RichTextBlock } from './rich-text';
import { StatsRow } from './stats-row';
import { Steps } from './steps';
import { Team } from './team';

/**
 * The section list. One section is one block here and one component in
 * components/sections, wired in components/blocks/render-blocks.tsx. Adding a
 * section type is those three places and nothing else.
 */
export const pageBlocks: Block[] = [
  Hero,
  RichTextBlock,
  Features,
  Steps,
  Pricing,
  Faq,
  Proof,
  CtaBlock,
  CalculatorBlock,
  DocumentList,
  FormBlock,
  PostList,
  GlossaryList,
  ComparisonTable,
  StatsRow,
  LogoStrip,
  Team,
  CaseStudyList,
  KbList,
];

export const BLOCK_SLUGS = pageBlocks.map((block) => block.slug);

export {
  CalculatorBlock,
  CaseStudyList,
  ComparisonTable,
  CtaBlock,
  DocumentList,
  Faq,
  Features,
  FormBlock,
  GlossaryList,
  Hero,
  KbList,
  LogoStrip,
  Pricing,
  PostList,
  Proof,
  RichTextBlock,
  StatsRow,
  Steps,
  Team,
};

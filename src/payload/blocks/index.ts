import type { Block } from 'payload';
import { AssetSectionBlock } from './asset-section';
import { CalculatorBlock } from './calculator';
import { CertificateShowcaseBlock } from './certificate-showcase';
import { CaseStudyList } from './case-study-list';
import { CompareTwoBlock } from './compare-two';
import { ComparisonTable } from './comparison-table';
import { CtaPanelBlock } from './cta-panel';
import { QuietBannerBlock } from './quiet-banner';
import { TouchDemoBlock } from './touch-demo';
import { DocumentList } from './document-list';
import { FactorListBlock } from './factor-list';
import { Faq } from './faq';
import { FormBlock } from './form';
import { GlossaryList } from './glossary-list';
import { HeroBandBlock } from './hero-band';
import { KbList } from './kb-list';
import { LibraryBlock } from './library';
import { LogoStrip } from './logo-strip';
import { ModuleSectionBlock } from './module-section';
import { PeopleSectionBlock } from './people-section';
import { TeamSectionBlock } from './team-section';
import { HistoryLineBlock } from './history-line';
import { CompanyFactsBlock } from './company-facts';
import { YearlyValuesBlock } from './yearly-values';
import { PostList } from './post-list';
import { ProgramList } from './program-list';
import { TrainingList } from './training-list';
import { PriceListBlock } from './price-list';
import { ServicePricesBlock } from './service-prices';
import { ProcessLineBlock } from './process-line';
import { ProductBandBlock } from './product-band';
import { Proof } from './proof';
import { ReportExampleBlock } from './report-example';
import { RichTextBlock } from './rich-text';
import { StatsRow } from './stats-row';
import { StepLineBlock } from './step-line';
import { TimelineCardsBlock } from './timeline-cards';
import { ValueCardsBlock } from './value-cards';

/**
 * The section list. One section is one block here and one component in
 * components/sections, wired in components/blocks/render-blocks.tsx. Adding a
 * section type is those three places and nothing else.
 *
 * Three blocks from the first build are gone: `hero` (the hero band replaced
 * it), `pricing` (Konfirs has no price list, and Liro has one of its own)
 * and `team` (no portraits of staff anywhere). `steps` and `features` went
 * with them: the step line and the value cards say the same thing in the
 * shapes the layouts use.
 */
export const pageBlocks: Block[] = [
  HeroBandBlock,
  ValueCardsBlock,
  ProductBandBlock,
  TimelineCardsBlock,
  TouchDemoBlock,
  FactorListBlock,
  StepLineBlock,
  ProcessLineBlock,
  ModuleSectionBlock,
  PriceListBlock,
  ServicePricesBlock,
  ReportExampleBlock,
  CompareTwoBlock,
  PeopleSectionBlock,
  TeamSectionBlock,
  HistoryLineBlock,
  CompanyFactsBlock,
  YearlyValuesBlock,
  AssetSectionBlock,
  CtaPanelBlock,
  QuietBannerBlock,
  RichTextBlock,
  Faq,
  Proof,
  CalculatorBlock,
  DocumentList,
  FormBlock,
  PostList,
  GlossaryList,
  ComparisonTable,
  StatsRow,
  LogoStrip,
  CaseStudyList,
  KbList,
  LibraryBlock,
  CertificateShowcaseBlock,
  TrainingList,
  ProgramList,
];

export const BLOCK_SLUGS = pageBlocks.map((block) => block.slug);

export {
  AssetSectionBlock,
  CalculatorBlock,
  CaseStudyList,
  CertificateShowcaseBlock,
  CompareTwoBlock,
  ComparisonTable,
  CtaPanelBlock,
  DocumentList,
  FactorListBlock,
  Faq,
  FormBlock,
  GlossaryList,
  HeroBandBlock,
  KbList,
  LibraryBlock,
  LogoStrip,
  ModuleSectionBlock,
  PeopleSectionBlock,
  TeamSectionBlock,
  HistoryLineBlock,
  CompanyFactsBlock,
  YearlyValuesBlock,
  PostList,
  PriceListBlock,
  ServicePricesBlock,
  ProcessLineBlock,
  ProgramList,
  ProductBandBlock,
  Proof,
  ReportExampleBlock,
  RichTextBlock,
  StatsRow,
  StepLineBlock,
  TimelineCardsBlock,
  TouchDemoBlock,
  TrainingList,
  ValueCardsBlock,
};

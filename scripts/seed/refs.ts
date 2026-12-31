import type { Payload } from 'payload';
import type { TaxonomyIds } from './taxonomy';

/**
 * The ids a seeded page needs in order to point at something: a calculator, a
 * document, a testimonial. Collected once, after the content is in, so the
 * page builders stay declarative.
 */
export interface SeedRefs extends TaxonomyIds {
  calculators: Record<string, string | number>;
  documents: Record<string, string | number>;
  testimonials: Record<string, string | number>;
  caseStudies: Record<string, string | number>;
  products: Record<string, string | number>;
  courses: Record<string, string | number>;
}

export async function collectRefs(payload: Payload, taxonomy: TaxonomyIds): Promise<SeedRefs> {
  return {
    ...taxonomy,
    calculators: await bySlug(payload, 'calculators'),
    documents: await bySlug(payload, 'documents'),
    caseStudies: await bySlug(payload, 'caseStudies'),
    products: await bySlug(payload, 'products'),
    courses: await bySlug(payload, 'courses'),
    testimonials: await byField(payload, 'testimonials', 'site'),
  };
}

async function bySlug(
  payload: Payload,
  collection: string,
): Promise<Record<string, string | number>> {
  return byField(payload, collection, 'slug');
}

async function byField(
  payload: Payload,
  collection: string,
  field: string,
): Promise<Record<string, string | number>> {
  const result = await payload.find({
    collection: collection as never,
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    draft: true,
  });

  const out: Record<string, string | number> = {};
  for (const document of result.docs as Record<string, unknown>[]) {
    const key = document[field];
    const id = document.id;
    if (typeof key === 'string' && (typeof id === 'string' || typeof id === 'number')) {
      out[key] ??= id;
    }
  }
  return out;
}

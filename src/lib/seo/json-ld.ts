import { siteConfig, siteOrigin, type SiteKey } from '@/lib/site';

/**
 * Structured data, built from the same fields the page renders. A claim that
 * is only in the JSON-LD is a claim nobody checks, so nothing is invented
 * here. The telephone property is deliberately absent on every type.
 *
 * Things are joined by `@id` rather than repeated. The firm is written out
 * in full on the home pages, on O nama and on Kontakt, and everywhere else
 * a page says "the firm with this id", with its name and address so that the
 * line makes sense read alone.
 */
export interface JsonLd {
  '@context': 'https://schema.org';
  [key: string]: unknown;
}

type Node = Record<string, unknown>;

export const node = (fields: Node): JsonLd => ({
  '@context': 'https://schema.org',
  ...bare(fields),
});

/** Without the fields that have nothing in them. */
function bare(fields: Node): Node {
  return Object.fromEntries(
    Object.entries(fields).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== '' &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );
}

export const FIRM_ID = `${siteOrigin('www')}/#firma`;
export const siteId = (site: SiteKey): string => `${siteOrigin(site)}/#sajt`;

/** `Veljko Stanojević` on O nama. */
export function personId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
  return `${siteOrigin('www')}/o-nama#${slug}`;
}

const firmRef: Node = {
  '@type': 'AccountingService',
  '@id': FIRM_ID,
  name: 'Konfirs',
  url: `${siteOrigin('www')}/`,
};

const SERBIA: Node = { '@type': 'Country', name: 'Srbija', alternateName: 'Serbia' };

const siteRef = (site: SiteKey): Node => ({ '@id': siteId(site) });

export interface Firm {
  legalName: string;
  description: string;
  email: string;
  street: string | null;
  city: string | null;
  postalCode: string | null;
  pib: string | null;
  mb: string | null;
  profiles: string[];
}

export function firmJsonLd(firm: Firm): JsonLd {
  const logo = {
    '@type': 'ImageObject',
    url: `${siteOrigin('www')}/icon-512.png`,
    width: 512,
    height: 512,
  };
  return node({
    ...firmRef,
    legalName: firm.legalName,
    description: firm.description,
    email: firm.email,
    logo,
    image: logo.url,
    address:
      firm.street && firm.city
        ? bare({
            '@type': 'PostalAddress',
            streetAddress: firm.street,
            postalCode: firm.postalCode,
            addressLocality: firm.city,
            addressCountry: 'RS',
          })
        : null,
    areaServed: SERBIA,
    taxID: firm.pib,
    identifier: firm.mb
      ? { '@type': 'PropertyValue', propertyID: 'Matični broj', value: firm.mb }
      : null,
    sameAs: firm.profiles,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: firm.email,
      availableLanguage: ['sr', 'en'],
    },
  });
}

/** What makes a search engine write "Konfirs" above the link, and not the address. */
export function websiteJsonLd(site: SiteKey, options: { description: string }): JsonLd {
  const config = siteConfig(site);
  return node({
    '@type': 'WebSite',
    '@id': siteId(site),
    name: config.name,
    alternateName: config.host,
    url: `${siteOrigin(site)}/`,
    description: options.description,
    inLanguage: ['sr-Latn-RS', 'sr-Cyrl-RS', 'en'],
    publisher: { '@id': FIRM_ID },
  });
}

export function softwareJsonLd(options: { description: string; url: string }): JsonLd {
  return node({
    '@type': 'SoftwareApplication',
    '@id': `${siteOrigin('liro')}/#aplikacija`,
    name: 'Liro Business Apps',
    description: options.description,
    url: options.url,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    provider: firmRef,
  });
}

export function serviceJsonLd(options: { name: string; description: string; url: string }): JsonLd {
  return node({
    '@type': 'Service',
    '@id': `${options.url}#usluga`,
    name: options.name,
    description: options.description,
    url: options.url,
    provider: firmRef,
    areaServed: SERBIA,
  });
}

export function calculatorJsonLd(options: {
  name: string;
  description: string;
  url: string;
  inLanguage: string;
}): JsonLd {
  return node({
    '@type': 'WebApplication',
    '@id': `${options.url}#kalkulator`,
    ...options,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    browserRequirements: 'JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'RSD' },
    provider: firmRef,
  });
}

export interface PersonLike {
  name: string;
  /** The person's page on konfirs.com, where there is one. */
  url?: string;
  /** The name as the page writes it, in its own script. */
  shown?: string;
  title: string | null;
  number: string | null;
}

export function personJsonLd(person: PersonLike): Node {
  return bare({
    '@type': 'Person',
    '@id': personId(person.name),
    name: person.shown ?? person.name,
    jobTitle: person.title,
    url: person.url ?? personId(person.name),
    identifier: person.number
      ? { '@type': 'PropertyValue', propertyID: 'Članski broj', value: person.number }
      : null,
    worksFor: { '@id': FIRM_ID },
  });
}

export function aboutJsonLd(options: {
  name: string;
  description: string;
  url: string;
  inLanguage: string;
  people: PersonLike[];
}): JsonLd {
  return node({
    '@type': 'AboutPage',
    '@id': `${options.url}#strana`,
    name: options.name,
    description: options.description,
    url: options.url,
    inLanguage: options.inLanguage,
    isPartOf: siteRef('www'),
    about: { '@id': FIRM_ID },
    mainEntity: options.people.map(personJsonLd),
  });
}

export function courseJsonLd(options: {
  name: string;
  description: string;
  url: string;
  inLanguage: string;
  /** Null when no price has been set, which is not the same as free. */
  price: number | null;
  startsOn: string | null;
  endsOn: string | null;
  hours: number | null;
}): JsonLd {
  return node({
    '@type': 'Course',
    '@id': `${options.url}#obuka`,
    name: options.name,
    description: options.description,
    url: options.url,
    inLanguage: options.inLanguage,
    provider: firmRef,
    offers:
      options.price === null
        ? null
        : {
            '@type': 'Offer',
            category: options.price === 0 ? 'Free' : 'Paid',
            price: options.price,
            priceCurrency: 'RSD',
          },
    hasCourseInstance: options.hours
      ? bare({
          '@type': 'CourseInstance',
          courseMode: 'Online',
          courseWorkload: `PT${String(options.hours)}H`,
          startDate: options.startsOn,
          endDate: options.endsOn,
        })
      : null,
  });
}

export function termJsonLd(options: {
  name: string;
  description: string;
  url: string;
  set: { name: string; url: string };
}): JsonLd {
  return node({
    '@type': 'DefinedTerm',
    '@id': `${options.url}#pojam`,
    name: options.name,
    description: options.description,
    url: options.url,
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      '@id': `${options.set.url}#recnik`,
      name: options.set.name,
      url: options.set.url,
    },
  });
}

export function faqJsonLd(items: { question: string; answer: string }[]): JsonLd | null {
  if (!items.length) return null;
  return node({
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  });
}

export function articleJsonLd(options: {
  site: SiteKey;
  title: string;
  description?: string | null;
  url: string;
  inLanguage: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: PersonLike | null;
  reviewer?: PersonLike | null;
  section?: string | null;
  image: string;
}): JsonLd {
  return node({
    '@type': 'Article',
    '@id': `${options.url}#tekst`,
    headline: options.title,
    description: options.description,
    url: options.url,
    mainEntityOfPage: options.url,
    inLanguage: options.inLanguage,
    datePublished: options.publishedAt,
    // Never before it came out: the first save is a moment older than the date.
    dateModified:
      options.updatedAt && (!options.publishedAt || options.updatedAt > options.publishedAt)
        ? options.updatedAt
        : options.publishedAt,
    image: options.image,
    articleSection: options.section,
    author: options.author ? personJsonLd(options.author) : firmRef,
    // schema.org has no "reviewed by" for an article; whoever checked the
    // text before it went out is what it calls the editor.
    editor: options.reviewer ? personJsonLd(options.reviewer) : null,
    publisher: firmRef,
    isPartOf: siteRef(options.site),
  });
}

export function breadcrumbJsonLd(trail: { label: string; url: string }[]): JsonLd | null {
  if (trail.length < 2) return null;
  return node({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: step.label,
      item: step.url,
    })),
  });
}

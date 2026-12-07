import { ALL_SITES, siteConfig, siteOrigin, type SiteKey } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';

/**
 * Structured data, built from the same fields the page renders. A claim that
 * is only in the JSON-LD is a claim nobody checks, so nothing is invented
 * here. The telephone property is deliberately absent on every type.
 */

export interface JsonLd {
  '@context': 'https://schema.org';
  [key: string]: unknown;
}

const LINKEDIN = 'https://www.linkedin.com/company/konfirs';

export function organisationJsonLd(site: SiteKey, contactEmail = 'office@konfirs.com'): JsonLd {
  const config = siteConfig(site);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.name,
    url: siteOrigin(site),
    description: config.blurb,
    email: contactEmail,
    sameAs: [
      ...ALL_SITES.filter((entry) => entry.key !== site).map((entry) => siteOrigin(entry.key)),
      LINKEDIN,
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: contactEmail,
        availableLanguage: ['sr', 'en'],
      },
    ],
  };
}

export function accountingServiceJsonLd(options: {
  contactEmail: string;
  address?: { street?: string | null; city?: string | null; postalCode?: string | null } | null;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'AccountingService'],
    name: 'Konfirs',
    url: siteOrigin('www'),
    email: options.contactEmail,
    areaServed: 'RS',
    priceRange: 'RSD',
    address: options.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: options.address.street ?? undefined,
          addressLocality: options.address.city ?? undefined,
          postalCode: options.address.postalCode ?? undefined,
          addressCountry: 'RS',
        }
      : undefined,
  };
}

export function softwareApplicationJsonLd(options: { name: string; description: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: options.name,
    description: options.description,
    url: siteOrigin('liro'),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
  };
}

export function serviceJsonLd(
  site: SiteKey,
  options: { name: string; description: string },
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: options.name,
    description: options.description,
    url: siteOrigin(site),
    provider: { '@type': 'Organization', name: 'Konfirs', url: siteOrigin('www') },
    areaServed: 'RS',
  };
}

export function courseJsonLd(options: { name: string; description: string; url: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: options.name,
    description: options.description,
    url: options.url,
    provider: { '@type': 'Organization', name: 'Konfirs Akademija', url: siteOrigin('akademija') },
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]): JsonLd | null {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function articleJsonLd(options: {
  title: string;
  description?: string | null;
  url: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string | null;
  reviewerName?: string | null;
  imageUrl?: string | null;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: options.title,
    description: options.description ?? undefined,
    mainEntityOfPage: options.url,
    datePublished: options.publishedAt ?? undefined,
    dateModified: options.updatedAt ?? options.publishedAt ?? undefined,
    image: options.imageUrl ?? undefined,
    author: options.authorName
      ? { '@type': 'Person', name: options.authorName }
      : { '@type': 'Organization', name: 'Konfirs' },
    reviewedBy: options.reviewerName
      ? { '@type': 'Person', name: options.reviewerName }
      : undefined,
    publisher: { '@type': 'Organization', name: 'Konfirs', url: siteOrigin('www') },
  };
}

export function breadcrumbJsonLd(
  trail: { label: string; path: string }[],
  site: SiteKey,
  locale: Locale,
): JsonLd | null {
  if (trail.length < 2) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: step.label,
      item: absoluteUrl(step.path, site, locale),
    })),
  };
}

/** The per-host type the brief asks for on each home page. */
export function hostJsonLd(
  site: SiteKey,
  options: { contactEmail: string; name: string; description: string },
): JsonLd[] {
  const base = [organisationJsonLd(site, options.contactEmail)];
  switch (site) {
    case 'www':
      return [
        ...base,
        accountingServiceJsonLd({ contactEmail: options.contactEmail, address: null }),
      ];
    case 'liro':
      return [...base, softwareApplicationJsonLd(options)];
    case 'akademija':
      return [...base, courseJsonLd({ ...options, url: siteOrigin('akademija') })];
    default:
      return [...base, serviceJsonLd(site, options)];
  }
}

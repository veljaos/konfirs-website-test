import { describe, expect, it, vi } from 'vitest';
import * as ld from '../json-ld';
import { cityOf } from '../firm';

// Nothing here reads the database; the module that could is only on the way.
vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

/** What each type has to have, by schema.org and by what Google asks of it. */
const REQUIRED: Record<string, string[]> = {
  AccountingService: ['name', 'url'],
  WebSite: ['name', 'url', 'publisher'],
  Service: ['name', 'provider', 'url'],
  SoftwareApplication: ['name', 'applicationCategory', 'operatingSystem'],
  WebApplication: ['name', 'applicationCategory', 'operatingSystem', 'offers'],
  AboutPage: ['name', 'url', 'mainEntity'],
  Person: ['name', 'url', 'worksFor'],
  Course: ['name', 'description', 'provider'],
  CourseInstance: ['courseMode', 'courseWorkload'],
  Article: ['headline', 'image', 'datePublished', 'dateModified', 'author', 'publisher'],
  DefinedTerm: ['name', 'inDefinedTermSet'],
  DefinedTermSet: ['name', 'url'],
  BreadcrumbList: ['itemListElement'],
  ListItem: ['position', 'name', 'item'],
  FAQPage: ['mainEntity'],
  Question: ['name', 'acceptedAnswer'],
  Answer: ['text'],
  Offer: ['price', 'priceCurrency'],
  PostalAddress: ['streetAddress', 'addressLocality', 'addressCountry'],
  ImageObject: ['url'],
  PropertyValue: ['propertyID', 'value'],
  ContactPoint: ['contactType', 'email'],
  Country: ['name'],
};

type Thing = Record<string, unknown>;

function things(value: unknown, out: Thing[] = []): Thing[] {
  if (Array.isArray(value)) for (const one of value) things(one, out);
  else if (value && typeof value === 'object') {
    out.push(value as Thing);
    for (const one of Object.values(value)) things(one, out);
  }
  return out;
}

const person = { name: 'Ljiljana Odžić', title: 'glavni računovođa', number: '006442' };
const page = {
  name: 'Naziv',
  description: 'Opis',
  url: 'https://konfirs.com/x',
  inLanguage: 'sr-Latn-RS',
};
const firm = ld.firmJsonLd({
  legalName: 'Konfirs d.o.o. Beograd',
  description: 'Opis',
  email: 'office@konfirs.com',
  street: 'Timočka 22',
  ...cityOf('11118 Beograd (Vračar)'),
  pib: '114457216',
  mb: '22026429',
  profiles: [],
});
const about = ld.aboutJsonLd({ ...page, people: [person] });
const website = ld.websiteJsonLd('www', { description: 'Opis' });
const ALL = [
  firm,
  about,
  website,
  ld.softwareJsonLd(page),
  ld.serviceJsonLd(page),
  ld.calculatorJsonLd(page),
  ld.courseJsonLd({ ...page, price: 0, startsOn: '2027-02-15', endsOn: null, hours: 8 }),
  ld.termJsonLd({ ...page, set: { name: 'Rečnik', url: 'https://insights.konfirs.com/recnik' } }),
  ld.faqJsonLd([{ question: 'Koliko?', answer: 'Toliko.' }])!,
  ld.articleJsonLd({
    site: 'www',
    title: 'Naslov',
    url: page.url,
    inLanguage: page.inLanguage,
    publishedAt: '2027-01-02T08:00:00.000Z',
    author: person,
    image: 'https://konfirs.com/slika.webp',
  }),
  ld.breadcrumbJsonLd([
    { label: 'Početna', url: 'https://konfirs.com/' },
    { label: 'Naziv', url: page.url },
  ])!,
];

describe('structured data', () => {
  it('has what every type needs', () => {
    for (const thing of ALL.flatMap((one) => things(one))) {
      const type = thing['@type'];
      // Only an address: the thing itself is written out somewhere else.
      if (type === undefined) {
        expect(Object.keys(thing)).toEqual(['@id']);
        continue;
      }
      const needed = REQUIRED[String(type)];
      expect(needed, String(type)).toBeDefined();
      for (const key of needed!) {
        // A price of nothing is still a price.
        expect(thing[key] === 0 || Boolean(thing[key]), `${String(type)}.${key}`).toBe(true);
      }
    }
  });

  it('points only at things that are written out', () => {
    const written = new Set(
      ALL.flatMap((one) => things(one))
        .filter((one) => one['@type'])
        .map((one) => one['@id']),
    );
    const pointed = ALL.flatMap((one) => things(one)).filter((one) => !one['@type']);
    expect(pointed.length).toBeGreaterThan(3);
    for (const one of pointed) expect(written).toContain(one['@id']);
  });

  it('gives a person one address everywhere', () => {
    expect(ld.personId('Ljiljana Odžić')).toMatch(/\/o-nama#ljiljana-odzic$/);
    expect((about.mainEntity as Thing[])[0]!['@id']).toBe(ld.personId(person.name));
  });

  it('says who the firm is and never how to call it or what it costs', () => {
    expect(firm).toMatchObject({
      taxID: '114457216',
      identifier: { value: '22026429' },
      address: { streetAddress: 'Timočka 22', postalCode: '11118', addressLocality: 'Beograd' },
    });
    expect(firm).not.toHaveProperty('sameAs');
    expect(JSON.stringify(ALL)).not.toMatch(/telephone|priceRange/);
  });
});

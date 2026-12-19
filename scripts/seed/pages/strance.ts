import { ctaPanel, faq, heroBand, prose, valueCards } from '../blocks';
import type { PageSeed } from './types';

/**
 * Doing business in Serbia as a foreigner: the hub and the six topics under
 * it, in Serbian and in English.
 *
 * The hub is a page of cards, each card a topic with a page of its own, so
 * a founder abroad finds the one question they came with rather than one
 * long page about everything. English is a full language here and not a
 * leftover: every page has both versions, with the same structure.
 *
 * Every legal sentence is a `[PLACEHOLDER]`, which the placeholder rule
 * keeps off the public page and shows in the admin. What is already true is
 * written plainly: that Konfirs answers in writing, in English, within one
 * working day.
 */

interface Topic {
  slug: string;
  title: string;
  /** Shorter than the title where the title is over seventy characters. */
  seoTitle?: string;
  lead: string;
  en: { slug: string; title: string; lead: string };
  /** What the page says before Veljko writes it. */
  open: string;
  openEn: string;
}

const TOPICS: Topic[] = [
  {
    slug: 'osnivanje-doo-za-strane-osnivace',
    title: 'Osnivanje d.o.o. za strane osnivače',
    lead: 'Šta je potrebno kada osnivač nije iz Srbije, od dokumenata do prvog računa u banci.',
    open: '[PLACEHOLDER] Veljko piše šta strani osnivač prilaže, šta se overava, koliko traje i šta ide u APR.',
    en: {
      slug: 'setting-up-a-company-as-a-foreign-founder',
      title: 'Setting up a company as a foreign founder',
      lead: 'What a founder from outside Serbia needs, from documents to the first bank account.',
    },
    openEn:
      '[PLACEHOLDER] Veljko writes what a foreign founder provides, what has to be notarised, how long it takes and what goes to the business registry.',
  },
  {
    slug: 'poreski-punomocnik',
    title: 'Poreski punomoćnik za strane kompanije',
    lead: 'Za stranu kompaniju koja u Srbiji nema ogranak, a ima obavezu da se prijavi za PDV.',
    open: '[PLACEHOLDER] Veljko piše ko mora da ima punomoćnika, šta punomoćnik radi i za šta odgovara.',
    en: {
      slug: 'tax-representative',
      title: 'Tax representative for foreign companies',
      lead: 'For a foreign company with no branch in Serbia that has to register for VAT.',
    },
    openEn:
      '[PLACEHOLDER] Veljko writes who needs a representative, what the representative does and what they are liable for.',
  },
  {
    slug: 'knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu',
    title: 'Knjigovodstvo i zarade za firme u stranom vlasništvu',
    lead: 'Knjige, prijave i zarade, sa mesečnim izveštajem na engleskom.',
    open: '[PLACEHOLDER] Veljko piše šta ulazi u mesečni izveštaj i kako teče saradnja sa finansijama u matičnoj firmi.',
    en: {
      slug: 'accounting-and-payroll-for-foreign-owned-companies',
      title: 'Accounting and payroll for foreign-owned companies',
      lead: 'Books, filings and payroll, with a monthly report in English.',
    },
    openEn:
      '[PLACEHOLDER] Veljko writes what the monthly report holds and how the work runs with a finance team abroad.',
  },
  {
    slug: 'transferne-cene',
    title: 'Transferne cene sa povezanim licima',
    lead: 'Kada firma posluje sa povezanim licem u inostranstvu, i šta se o tome podnosi.',
    open: '[PLACEHOLDER] Veljko piše ko ima obavezu, koji su rokovi i šta studija sadrži.',
    en: {
      slug: 'transfer-pricing',
      title: 'Transfer pricing with related parties abroad',
      lead: 'When a company trades with a related party abroad, and what has to be filed about it.',
    },
    openEn:
      '[PLACEHOLDER] Veljko writes who is obliged, what the deadlines are and what the study holds.',
  },
  {
    slug: 'dividende-i-porez-po-odbitku',
    title: 'Dividende, porez po odbitku i ugovori o izbegavanju dvostrukog oporezivanja',
    seoTitle: 'Dividende i porez po odbitku za vlasnike u inostranstvu',
    lead: 'Kada dobit ide vlasniku u inostranstvu, i koliko od nje ostaje.',
    open: '[PLACEHOLDER] Veljko piše kako se primenjuje ugovor o izbegavanju dvostrukog oporezivanja i šta treba od potvrda.',
    en: {
      slug: 'dividends-and-withholding-tax',
      title: 'Dividends, withholding tax and double tax treaties',
      lead: 'When profit goes to an owner abroad, and how much of it stays there.',
    },
    openEn:
      '[PLACEHOLDER] Veljko writes how a double tax treaty is applied and which certificates are needed.',
  },
];

/** The two cards that lead somewhere that already exists. */
const LINKED = [
  {
    title: 'Zatvaranje firme',
    text: 'Likvidacija privrednog društva, od odluke do brisanja iz registra.',
    href: '/likvidacija',
    en: {
      title: 'Closing a company',
      text: 'Liquidation of a company, from the decision to removal from the registry.',
      href: '/en/likvidacija',
    },
  },
];

export function strancePages(): PageSeed[] {
  const hub: PageSeed = {
    site: 'www',
    slug: 'poslovanje-u-srbiji-za-strance',
    title: 'Poslovanje u Srbiji za strance',
    seo: {
      title: 'Poslovanje u Srbiji za strane osnivače i kompanije',
      description:
        'Osnivanje firme, poreski punomoćnik, knjigovodstvo i zarade, transferne cene, dividende i zatvaranje firme. Pisano, na engleskom, u roku od 24 sata.',
    },
    blocks: [
      heroBand({
        label: 'Za strane osnivače i kompanije',
        heading: 'Poslovanje u Srbiji, objašnjeno i vođeno.',
        lead: 'Osnivanje, knjige, prijave i izveštaji za firme u stranom vlasništvu i za strane kompanije koje posluju sa Srbijom. Sve ide pisano i na engleskom, pa odgovor uvek imate zapisan.',
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Kako radimo', href: '#kako' },
        reassurance: 'Odgovaramo pisano, radnim danom u roku od 24 sata.',
      }),
      valueCards({
        eyebrow: 'Teme',
        heading: 'Šta Vas najčešće zanima.',
        columns: '3',
        items: [
          ...TOPICS.map((topic) => ({
            title: topic.title,
            text: topic.lead,
            link: { label: 'Pogledajte', href: `/${topic.slug}` },
          })),
          ...LINKED.map((card) => ({
            title: card.title,
            text: card.text,
            link: { label: 'Pogledajte', href: card.href },
          })),
        ],
      }),
      prose({
        heading: 'Kako radimo sa Vama',
        paragraphs: [
          'Pišemo na engleskom i odgovaramo radnim danom u roku od 24 sata. Jednom mesečno dobijate izveštaj na engleskom, sa brojevima i sa onim što iz njih sledi.',
          'Ništa se ne dogovara usmeno: svaka obaveza, svaki rok i svaka cena stoje zapisani, pa ih možete proslediti svojoj matičnoj firmi ili svom revizoru bez prepričavanja.',
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        spacing: 'tight',
        items: [
          {
            question: 'Da li osnivač mora da dođe u Srbiju?',
            answer: '[PLACEHOLDER] Veljko piše odgovor, zajedno sa tim šta može preko punomoćja.',
          },
          {
            question: 'Na kom jeziku dobijam izveštaje?',
            answer:
              'Na engleskom, ako tako tražite. Dokumenti koji se podnose državi su na srpskom, jer takvi moraju da budu, a uz njih dobijate objašnjenje na engleskom.',
          },
          {
            question: 'Možete li da sarađujete sa našim revizorom u inostranstvu?',
            answer: '[PLACEHOLDER] Veljko piše kako to izgleda u praksi.',
          },
        ],
      }),
      ctaPanel({
        heading: 'Recite nam čime se firma bavi i šta Vam treba.',
        lead: 'Odgovaramo pisano, na engleskom, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    en: {
      slug: 'doing-business-in-serbia',
      title: 'Doing business in Serbia',
      seo: {
        title: 'Doing business in Serbia: a guide for foreign founders and companies',
        description:
          'Company formation, tax representation, accounting and payroll, transfer pricing, dividends and closing a company. In writing, in English, within 24 hours.',
      },
      blocks: [
        heroBand({
          label: 'For foreign founders and companies',
          heading: 'Doing business in Serbia, explained and run for you.',
          lead: 'Company formation, books, filings and reports for foreign-owned companies and for foreign companies trading with Serbia. Everything is in writing and in English, so you always have the answer on record.',
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'How we work', href: '#kako' },
          reassurance: 'We answer in writing, within 24 hours on a working day.',
        }),
        valueCards({
          eyebrow: 'Topics',
          heading: 'What people ask about most.',
          columns: '3',
          items: [
            ...TOPICS.map((topic) => ({
              title: topic.en.title,
              text: topic.en.lead,
              link: { label: 'Read on', href: `/en/${topic.en.slug}` },
            })),
            ...LINKED.map((card) => ({
              title: card.en.title,
              text: card.en.text,
              link: { label: 'Read on', href: card.en.href },
            })),
          ],
        }),
        prose({
          heading: 'How we work with you',
          paragraphs: [
            'We write in English and answer within 24 hours on a working day. Once a month you get a report in English, with the figures and with what follows from them.',
            'Nothing is agreed by word of mouth: every obligation, every deadline and every price is written down, so you can forward it to your parent company or your auditor without retelling it.',
          ],
        }),
        faq({
          heading: 'Frequently asked questions',
          spacing: 'tight',
          items: [
            {
              question: 'Does the founder have to come to Serbia?',
              answer:
                '[PLACEHOLDER] Veljko writes the answer, and what a power of attorney covers.',
            },
            {
              question: 'What language are the reports in?',
              answer:
                'English, if you ask for it. Documents filed with the state are in Serbian, because they have to be, and you get an explanation in English alongside them.',
            },
            {
              question: 'Can you work with our auditor abroad?',
              answer: '[PLACEHOLDER] Veljko writes what that looks like in practice.',
            },
          ],
        }),
        ctaPanel({
          heading: 'Tell us what the company does and what you need.',
          lead: 'We answer in writing, in English, within 24 hours on a working day.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
    },
    reviewNote:
      'Kada vodič na /za-strance bude napisan i objavljen, ovde ide i veza ka njemu. Dok je vodič nacrt, veza bi vodila u prazno, pa je nema.',
  };

  const topics: PageSeed[] = TOPICS.map((topic) => ({
    site: 'www',
    slug: topic.slug,
    title: topic.title,
    seo: { title: topic.seoTitle ?? topic.title, description: topic.lead },
    blocks: [
      heroBand({
        label: 'Poslovanje u Srbiji za strance',
        heading: `${topic.title}.`,
        lead: topic.lead,
        primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
        secondaryCta: { label: 'Sve teme', href: '/poslovanje-u-srbiji-za-strance' },
        reassurance: 'Odgovaramo pisano, radnim danom u roku od 24 sata.',
      }),
      prose({ paragraphs: [topic.open] }),
      ctaPanel({
        heading: 'Recite nam o kakvoj je firmi reč.',
        lead: 'Odgovaramo pisano, na engleskom, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    en: {
      slug: topic.en.slug,
      title: topic.en.title,
      seo: { title: topic.en.title, description: topic.en.lead },
      blocks: [
        heroBand({
          label: 'Doing business in Serbia',
          heading: `${topic.en.title}.`,
          lead: topic.en.lead,
          primaryCta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
          secondaryCta: { label: 'All topics', href: '/en/doing-business-in-serbia' },
          reassurance: 'We answer in writing, within 24 hours on a working day.',
        }),
        prose({ paragraphs: [topic.openEn] }),
        ctaPanel({
          heading: 'Tell us about the company.',
          lead: 'We answer in writing, in English, within 24 hours on a working day.',
          cta: { label: 'Fill in the questionnaire', href: '/en/upitnik' },
        }),
      ],
    },
  }));

  return [hub, ...topics];
}

import { DRAFT_NOTE, HUB_ANSWERS, TOPIC_DRAFTS } from '../drafts';
import { ctaPanel, faq, heroBand, prose, valueCards } from '../blocks';
import { sourceNote } from '../knowledge/acts';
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
 * Every legal sentence is a draft Veljko has not read yet, so all of these
 * pages are held as drafts: `../drafts` has the sentences and the facts he
 * has to confirm in them. What is already true is written plainly: that
 * Konfirs answers in writing, in English, within one working day.
 */

interface Topic {
  slug: string;
  title: string;
  /** Shorter than the title where the title is over seventy characters. */
  seoTitle?: string;
  lead: string;
  /** What the page says: a draft until Veljko has read it. */
  open: string;
  openEn: string;
  /** The acts it was checked against on 31.12.2026, and what has no act. */
  sources: string;
}

const TOPICS: Topic[] = [
  {
    slug: 'osnivanje-doo-za-strane-osnivace',
    title: 'Osnivanje d.o.o. za strane osnivače',
    lead: 'Šta je potrebno kada osnivač nije iz Srbije, od dokumenata do prvog računa u banci.',
    open: TOPIC_DRAFTS['osnivanje-doo-za-strane-osnivace'].sr,
    openEn: TOPIC_DRAFTS['osnivanje-doo-za-strane-osnivace'].en,
    sources: `${sourceNote([['drustva', 'član 11']])}. Bez pročitanog zvaničnog izvora: papiri stranog osnivača, apostil i prevod, rok APR-a i pravila banaka`,
  },
  {
    slug: 'poreski-punomocnik',
    title: 'Poreski punomoćnik za strane kompanije',
    lead: 'Za stranu kompaniju koja u Srbiji nema ogranak, a ima obavezu da se prijavi za PDV.',
    open: TOPIC_DRAFTS['poreski-punomocnik'].sr,
    openEn: TOPIC_DRAFTS['poreski-punomocnik'].en,
    sources: sourceNote([['pdv', 'član 10a']]),
  },
  {
    slug: 'knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu',
    title: 'Knjigovodstvo i zarade za firme u stranom vlasništvu',
    lead: 'Knjige, prijave i zarade, sa mesečnim izveštajem na engleskom.',
    open: TOPIC_DRAFTS['knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu'].sr,
    openEn: TOPIC_DRAFTS['knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu'].en,
    sources: 'Opis naše usluge, bez tvrdnji iz propisa',
  },
  {
    slug: 'transferne-cene',
    title: 'Transferne cene sa povezanim licima',
    lead: 'Kada firma posluje sa povezanim licem u inostranstvu, i šta se o tome podnosi.',
    open: TOPIC_DRAFTS['transferne-cene'].sr,
    openEn: TOPIC_DRAFTS['transferne-cene'].en,
    sources: `${sourceNote([
      ['dobit', 'članovi 59, 60 i 63'],
      ['pdv', 'član 38'],
    ])}. Granica za skraćeni izveštaj je prag za PDV`,
  },
  {
    slug: 'dividende-i-porez-po-odbitku',
    title: 'Dividende, porez po odbitku i ugovori o izbegavanju dvostrukog oporezivanja',
    seoTitle: 'Dividende i porez po odbitku za vlasnike u inostranstvu',
    lead: 'Kada dobit ide vlasniku u inostranstvu, i koliko od nje ostaje.',
    open: TOPIC_DRAFTS['dividende-i-porez-po-odbitku'].sr,
    openEn: TOPIC_DRAFTS['dividende-i-porez-po-odbitku'].en,
    sources: sourceNote([
      ['dobit', 'članovi 40, 40a i 71'],
      ['dohodak', 'članovi 61 i 64'],
      ['postupak', 'član 41'],
    ]),
  },
];

/** The two cards that lead somewhere that already exists. */
const LINKED = [
  {
    title: 'Zatvaranje firme',
    text: 'Likvidacija privrednog društva, od odluke do brisanja iz registra.',
    href: '/likvidacija',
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
    hold: true,
    note: DRAFT_NOTE,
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
            answer: HUB_ANSWERS.founder.sr,
          },
          {
            question: 'Na kom jeziku dobijam izveštaje?',
            answer:
              'Na engleskom, ako tako tražite. Dokumenti koji se podnose državi su na srpskom, jer takvi moraju da budu, a uz njih dobijate objašnjenje na engleskom.',
          },
          {
            question: 'Možete li da sarađujete sa našim revizorom u inostranstvu?',
            answer: HUB_ANSWERS.auditor.sr,
          },
        ],
      }),
      ctaPanel({
        heading: 'Recite nam čime se firma bavi i šta Vam treba.',
        lead: 'Odgovaramo pisano, na engleskom, radnim danom u roku od 24 sata.',
        cta: { label: 'Popunite upitnik', href: '/upitnik' },
      }),
    ],
    reviewNote:
      'Kada vodič na /za-strance bude napisan i objavljen, ovde ide i veza ka njemu. Dok je vodič nacrt, veza bi vodila u prazno, pa je nema.',
  };

  const topics: PageSeed[] = TOPICS.map((topic) => ({
    site: 'www',
    slug: topic.slug,
    title: topic.title,
    seo: { title: topic.seoTitle ?? topic.title, description: topic.lead },
    hold: true,
    note: `${DRAFT_NOTE}. ${topic.sources}`,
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
  }));

  return [hub, ...topics];
}

import type { SiteKey } from '@/lib/site';

/**
 * What stands beside a page nobody files under anything: a service, a tool,
 * a page about the firm. Written by hand, by Serbian address, because these
 * are few and their order is a decision. An editor who picks pages under
 * "Pretraga i veze" is followed instead.
 *
 * `scripts/links-report.mjs` says which pages are still hardly mentioned.
 */
export const BESIDE: Partial<Record<SiteKey, Record<string, readonly string[]>>> = {
  www: {
    '/racunovodstvo': [
      '/knjigovodstvo-za',
      '/za-preduzetnike',
      '/racunovodstvo-za-it',
      '/prelazak',
    ],
    '/administracija': ['/osnivanje-firme', '/dokumenti', '/cenovnik'],
    '/konsalting': ['/konsalting/misljenja', '/petak-pitanja', '/o-nama'],
    '/konsalting/dijagnostika': [
      '/konsalting/jedno-pitanje',
      '/konsalting/misljenja',
      '/racunovodstvo',
    ],
    '/konsalting/jedno-pitanje': [
      '/konsalting/misljenja',
      '/konsalting/dijagnostika',
      '/petak-pitanja',
    ],
    '/konsalting/misljenja': ['/konsalting/jedno-pitanje', '/konsalting/dijagnostika', '/o-nama'],
    '/za-preduzetnike': ['/pausal-ili-doo', '/racunovodstvo-za-it', '/kalendar-rokova'],
    '/racunovodstvo-za-it': ['/za-preduzetnike', '/srednji-kurs', '/osnivanje-firme'],
    '/prelazak': ['/racunovodstvo', '/predaja-kancelarije', '/o-nama'],
    '/predaja-kancelarije': ['/prelazak', '/racunovodstvo', '/o-nama'],
    '/osnivanje-firme': ['/pausal-ili-doo', '/blog/serija/prva-godina-firme', '/administracija'],
    '/cenovnik': ['/racunovodstvo', '/administracija', '/konsalting'],
    '/o-nama': ['/petak-pitanja', '/open-source', '/prelazak'],
    '/open-source': ['/o-nama', '/programi', '/znanje'],
    '/petak-pitanja': ['/konsalting/jedno-pitanje', '/znanje', '/bilten'],
    '/kontakt': ['/racunovodstvo', '/prelazak', '/predaja-kancelarije'],
    '/znanje': ['/sifarnici', '/srednji-kurs', '/petak-pitanja', '/bilten'],
    '/dokumenti': ['/sifarnici', '/kalkulatori', '/znanje'],
    // The hub lists its own; it needs a door from the service it belongs to.
    '/knjigovodstvo-za': ['/racunovodstvo', '/prelazak', '/kalendar-rokova'],
    '/kalkulatori': ['/srednji-kurs', '/kalendar-rokova', '/znanje'],
    '/baza-znanja': ['/blog/serija/prva-godina-firme', '/kalendar-rokova', '/znanje'],
    '/programi': ['/open-source', '/sifarnici', '/znanje'],
    '/kalendar-rokova': ['/kalkulatori', '/srednji-kurs', '/znanje'],
    '/srednji-kurs': ['/kalkulatori/kursna-lista', '/sifarnici/sifre-valuta', '/znanje'],
    '/sifarnici': ['/srednji-kurs', '/programi', '/znanje'],
    '/pausal-ili-doo': ['/za-preduzetnike', '/osnivanje-firme', '/kalkulatori/pausalni-porez'],
  },
  liro: {
    '/moduli': ['/dokumentacija', '/uvoz-iz-excela', '/changelog'],
    '/dokumentacija': ['/moduli', '/uvoz-iz-excela', '/changelog'],
    '/changelog': ['/moduli', '/dokumentacija'],
    '/radi-sa-vasim-knjigovodjom': ['/nadji-knjigovodju', '/za-knjigovodje', '/moduli'],
    '/nadji-knjigovodju': ['/radi-sa-vasim-knjigovodjom', '/za-knjigovodje', '/upit'],
    '/uvoz-iz-excela': ['/poredjenje/excel', '/dokumentacija', '/moduli'],
    '/poredjenje/excel': ['/uvoz-iz-excela', '/moduli', '/cenovnik'],
    '/cenovnik': ['/moduli', '/poredjenje/excel', '/radi-sa-vasim-knjigovodjom'],
    '/za-knjigovodje': [
      '/za-knjigovodje/vas-klijent-je-vas',
      '/partner',
      '/radi-sa-vasim-knjigovodjom',
    ],
    '/za-knjigovodje/vas-klijent-je-vas': ['/za-knjigovodje', '/partner', '/nadji-knjigovodju'],
    '/partner': ['/za-knjigovodje', '/za-knjigovodje/vas-klijent-je-vas', '/nadji-knjigovodju'],
    '/upit': ['/cenovnik', '/radi-sa-vasim-knjigovodjom'],
  },
  intelligence: {
    '/metode': ['/kako-radimo', '/arhiva-pitanja', '/finansijski-direktor'],
    '/kako-radimo': ['/metode', '/cena', '/jedno-pitanje'],
    '/cena': ['/kako-radimo', '/jedno-pitanje'],
    '/arhiva-pitanja': ['/metode', '/jedno-pitanje'],
    '/jedno-pitanje': ['/kako-radimo', '/cena', '/arhiva-pitanja'],
    '/finansijski-direktor': ['/kako-radimo', '/cena'],
  },
  insights: {
    '/cenovnik': ['/probni-izvestaj', '/kako-citati-bilans'],
    '/probni-izvestaj': ['/kako-citati-bilans', '/cenovnik', '/recnik'],
    '/kako-citati-bilans': ['/recnik', '/blog/serija/citanje-bilansa', '/cenovnik'],
    '/recnik': ['/kako-citati-bilans', '/blog/serija/citanje-bilansa', '/probni-izvestaj'],
  },
  akademija: {
    '/provera': ['/kursevi', '/blog'],
    '/kursevi': ['/blog', '/provera'],
  },
};

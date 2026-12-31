import { richTextFromDraft } from '../../../src/lib/payload/rich-text';
import { DRAFT_NOTE } from '../drafts';
import { ctaPanel, heroBand, yearlyValues } from '../blocks';
import { sourceList } from '../knowledge/acts';
import { NON_TAXABLE_GROUP } from '../yearly';
import type { PageSeed } from './types';

const TEXT = `
## Šta treba da imate

- **Prevoz:** dokaz o trošku. Granica je cena mesečne karte u javnom prevozu, odnosno stvarni trošak, ali ne više od iznosa iz tabele.
- **Dnevnica:** dokaz da je put bio služben, na primer putni nalog sa razlogom, polaskom i povratkom. Za polovinu dnevnice važi polovina iznosa.
- **Smeštaj i javni prevoz na službenom putu:** račun. Za njih nema dinarske granice, priznaje se iznos sa računa.
- **Sopstveni automobil:** akt firme koji odobrava njegovo korišćenje, i podaci o pređenom putu i potrošenom gorivu.
- **Solidarna pomoć:** odluka firme i dokumentacija o bolesti, rehabilitaciji ili invalidnosti.

## Pomoć bez iznosa u tabeli

- **Lečenje zaposlenog:** u visini stvarnih troškova, po računima zdravstvene ustanove, sa dokumentovanim prevozom i smeštajem zbog lečenja.
- **Rođenje deteta:** do prosečne zarade u Republici, po poslednjem objavljenom podatku, za svako novorođeno dete.

## Kome važi

Zaposlenima. Prevoz, dnevnice, smeštaj i korišćenje automobila neoporezivi su i za osobu koja nije u radnom odnosu, kada se njena naknada oporezuje kao zarada.

To što zakon nešto ne oporezuje ne znači da ste dužni da isplatite. Šta zaposlenom pripada, piše u Zakonu o radu, Vašem pravilniku i ugovoru o radu.

## Izvori

${sourceList([
  ['dohodak', 'članovi 9, 18 i 21a'],
  ['doprinosi', 'član 13'],
  ['neoporezivo', 'Službeni glasnik RS, broj 6/2026'],
])}
`;

/**
 * Neoporezivi iznosi, one page. No amount is written here: every figure is
 * a row of the yearly table, so the new list of February is entered there
 * and this page follows on the day it starts to apply.
 */
export const NON_TAXABLE_PAGE: PageSeed = {
  site: 'www',
  slug: 'neoporezivi-iznosi',
  title: 'Neoporezivi iznosi',
  seo: {
    title: 'Neoporezivi iznosi: dnevnice, prevoz, pokloni i pomoć',
    description:
      'Koliko firma zaposlenom može da isplati bez poreza i doprinosa: dnevnica, prevoz, poklon deci, jubilarna nagrada i solidarna pomoć, sa danom od kada važi.',
  },
  hold: true,
  note: `${DRAFT_NOTE}. Iznosi su u Podešavanja, Vrednosti za kalkulatore, 2026. godina, grupa „neoporezivo”.`,
  blocks: [
    heroBand({
      label: 'Neoporezivi iznosi',
      heading: 'Koliko možete da isplatite bez poreza.',
      lead: 'Dnevnice, prevoz, poklon deci i solidarna pomoć imaju granicu do koje se porez na zaradu ne plaća. Ispod je važeći iznos, dan od kada važi i član zakona.',
      primaryCta: { label: 'Popunite upitnik', href: '/upitnik' },
      secondaryCta: { label: 'Pogledajte iznose', href: '#iznosi' },
    }),
    yearlyValues({
      heading: 'Iznosi koji važe danas',
      intro:
        'Usklađuju se jednom godišnje, u Službenom glasniku, i menjaju od 1. februara. Raniji iznosi ostaju ispod tabele.',
      valueGroup: NON_TAXABLE_GROUP,
      note: 'Iznos preko granice je zarada, pa se na njega plaćaju porez i doprinosi.',
      anchor: 'iznosi',
    }),
    { blockType: 'richText', variant: 'default', content: richTextFromDraft(TEXT) },
    ctaPanel({
      heading: 'Niste sigurni da li je isplata oporeziva?',
      lead: 'Opišite šta isplaćujete i kome. Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.',
      cta: { label: 'Pošaljite pitanje', href: '/kontakt' },
    }),
  ],
};

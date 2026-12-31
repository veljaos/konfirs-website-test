import type { Payload } from 'payload';
import { isUnread } from '../../src/lib/blocks/placeholders';
import { DRAFT_NOTE } from './drafts';

/**
 * The nine criteria of the test of independence, word for word: Zakon o
 * porezu na dohodak građana, član 85, stav 1, tačka 17, read on 31.12.2026.
 * Only the script and the first letter of each differ from the act.
 * The English, our translation, is in `english/table.json`.
 */
export const CRITERIA = [
  'Nalogodavac ili povezano lice s nalogodavcem određuje radno vreme preduzetniku ili preduzetniku paušalcu ili su odmor i odsustva preduzetnika ili preduzetnika paušalca zavisni od odluke nalogodavca ili povezanog lica s nalogodavcem i naknada preduzetniku ili preduzetniku paušalcu se ne umanjuje srazmerno vremenu provedenom na odmoru.',
  'Preduzetnik ili preduzetnik paušalac uobičajeno koristi prostorije koje obezbedi ili obavlja poslove u mestu koje odredi nalogodavac ili povezano lice s nalogodavcem za potrebe obavljanja poslova koji su mu povereni.',
  'Nalogodavac ili povezano lice s nalogodavcem vrši ili organizuje stručno osposobljavanje ili usavršavanje preduzetnika ili preduzetnika paušalca.',
  'Nalogodavac je angažovao preduzetnika ili preduzetnika paušalca nakon oglašavanja u sredstvima informisanja potrebe za angažovanjem fizičkih lica ili angažujući treće lice koje se uobičajeno bavi pronalaženjem lica podobnih za radno angažovanje, a čija je usluga rezultirala angažovanjem tog preduzetnika ili preduzetnika paušalca.',
  'Nalogodavac ili povezano lice s nalogodavcem obezbeđuje sopstveni osnovni alat, opremu ili druga osnovna materijalna ili nematerijalna sredstva potrebna za redovan rad preduzetnika ili preduzetnika paušalca ili finansira njihovu nabavku, osim specijalizovanih alata, opreme ili drugih specijalizovanih materijalnih ili nematerijalnih sredstava koji mogu biti neophodni u cilju izvršavanja specifičnog posla ili naloga, ili nalogodavac ili povezano lice s nalogodavcem uobičajeno rukovodi procesom rada preduzetnika ili preduzetnika paušalca, osim takvog rukovođenja koje podrazumeva davanje osnovnog naloga u vezi sa naručenim poslom i razumnu kontrolu rezultata rada ili nadzor nalogodavca, kao dobrog privrednika, nad obavljanjem posla koji je naručio.',
  'Najmanje 70% od ukupno ostvarenih prihoda preduzetnika ili preduzetnika paušalca u periodu od 12 meseci koji počinje ili se završava u odnosnoj poreskoj godini je ostvareno od jednog nalogodavca ili od povezanog lica s nalogodavcem.',
  'Preduzetnik ili preduzetnik paušalac obavlja poslove iz delatnosti nalogodavca ili povezanog lica s nalogodavcem, a za tako obavljene poslove njegov ugovor o angažovanju ne sadrži klauzulu po kojoj preduzetnik ili preduzetnik paušalac snosi uobičajeni poslovni rizik za posao isporučen klijentu nalogodavca ili povezanog lica s nalogodavcem, ukoliko takav klijent postoji.',
  'Ugovor o angažovanju preduzetnika ili preduzetnika paušalca sadrži delimičnu ili potpunu zabranu preduzetniku ili preduzetniku paušalcu da pruža usluge po osnovu ugovora sa drugim nalogodavcima, izuzev delimične zabrane koja obuhvata pružanje usluga ograničenom broju direktnih konkurenata nalogodavcu.',
  'Preduzetnik ili preduzetnik paušalac obavlja aktivnosti uz naknadu za istog nalogodavca ili za povezano lice s nalogodavcem, neprekidno ili sa prekidima 130 ili više radnih dana u periodu od 12 meseci koji počinje ili se završava u odnosnoj poreskoj godini, pri čemu se obavljanjem aktivnosti u jednom radnom danu smatra obavljanje aktivnosti u bilo kom periodu tokom tog radnog dana između 00 i 24 časa.',
] as const;

export const CRITERIA_NOTE = `${DRAFT_NOTE}. Kriterijumi su doslovno iz zakona. Dok ova napomena stoji, posetilac ih ne vidi.`;

/** Put in where nobody has written the criteria yet. */
export async function seedCriteria(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: 'calculators',
    where: { slug: { equals: 'test-samostalnosti' } },
    locale: 'sr',
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  const found = docs[0];
  if (!found) return;
  const rows = (found.criteria ?? []) as { text?: string | null }[];
  if (!rows.every((row) => !row.text || isUnread(row.text))) return;
  await payload.update({
    collection: 'calculators',
    id: found.id,
    locale: 'sr',
    data: {
      criteria: CRITERIA.map((text) => ({ text })),
      placeholderNote: CRITERIA_NOTE,
    } as never,
    overrideAccess: true,
    context: { skipRevalidate: true, seed: true },
  });
}

import type { Payload } from 'payload';
import { noTalkAboutPhones } from './no-talk-about-phones';
import { oneNumberPerProforma } from './one-number-per-proforma';
import { roundSevenChrome } from './round-seven-chrome';
import { independenceTest } from './independence-test';
import { instructorOnTrainings } from './instructor-on-trainings';
import { touchDemo } from './touch-demo';
import { roundSevenCopy } from './round-seven-copy';
import { roundSixCopy } from './round-six-copy';
import { remaskSignerNames } from './remask-signer-names';
import { officeNotPortfolio } from './office-not-portfolio';
import { roundSevenBCopy } from './round-seven-b-copy';
import { roundSevenCCopy } from './round-seven-c-copy';
import { roundTenDrafts } from './round-ten-drafts';
import { roundElevenCopy } from './round-eleven-copy';
import { roundTwelveCopy } from './round-twelve-copy';
import { roundThirteenCopy } from './round-thirteen-copy';

/**
 * One-time data migrations.
 *
 * The seed only ever creates, which is right: it must not rewrite what Veljko
 * has edited. But a decision that changes text or numbers already in the
 * database needs something that does rewrite, once, deliberately, and says
 * what it changed. That is this.
 *
 * Each migration is named, is safe to run twice, and prints what it did.
 * `pnpm migrate:data` runs them all; `pnpm migrate:data <name>` runs one.
 */
export interface DataMigration {
  name: string;
  what: string;
  run: (payload: Payload) => Promise<void>;
}

export const MIGRATIONS: DataMigration[] = [
  {
    name: 'office-not-portfolio',
    what: 'Predaja portfelja postaje Predaja knjigovodstvene kancelarije.',
    run: officeNotPortfolio,
  },
  {
    name: 'remask-signer-names',
    what: 'Brojevi sa sertifikata za potpis se maskiraju ponovo, širom maskom.',
    run: remaskSignerNames,
  },
  {
    name: 'one-number-per-proforma',
    what: 'Porudžbine sa starim PF brojem dobijaju broj svog predračuna.',
    run: oneNumberPerProforma,
  },
  {
    name: 'no-talk-about-phones',
    what: 'Rečenice o tome da nemamo telefon izlaze sa strana i iz futera.',
    run: noTalkAboutPhones,
  },
  {
    name: 'round-six-copy',
    what: 'Veljkove rečenice iz šeste runde, naslov Predaje portfelja, i [CENA] izlazi iz cenovnika.',
    run: roundSixCopy,
  },
  {
    name: 'round-seven-chrome',
    what: 'Akademijino zaglavlje i podnožje po odlukama sedme runde.',
    run: roundSevenChrome,
  },
  {
    name: 'round-seven-copy',
    what: 'Akademija više ne nudi „potvrdu ili sertifikat”, a katalog stoji na početnoj.',
    run: roundSevenCopy,
  },
  {
    name: 'independence-test',
    what: 'Test samostalnosti prestaje da bude tekst i postaje kalkulator.',
    run: independenceTest,
  },
  {
    name: 'instructor-on-trainings',
    what: 'Obuke koje već postoje dobijaju predavača.',
    run: instructorOnTrainings,
  },
  {
    name: 'touch-demo',
    what: '„Vi dodirnete dva puta” postaje demonstracija, a cenovnik dobija podešavanje paketa.',
    run: touchDemo,
  },
  // Last, because it fills in fields on rows the migrations above create:
  // the independence test is made by `independence-test`, and a migration
  // that ran before it had nothing to fill in.
  {
    name: 'round-seven-b-copy',
    what: 'Rečenice koje je sedma runda, drugi deo, zamenila.',
    run: roundSevenBCopy,
  },
  {
    name: 'round-seven-c-copy',
    what: 'POPDV izlazi iz teksta i sinonima, definicije pojmova dobijaju svoje polje, dve strane se drže kao nacrt.',
    run: roundSevenCCopy,
  },
  {
    name: 'round-ten-drafts',
    what: 'Nacrti za likvidaciju, teme za strance i kPDV, tamo gde i dalje stoji oznaka iz semena.',
    run: roundTenDrafts,
  },
  {
    name: 'round-eleven-copy',
    what: 'Ispravke tekstova od 22. i 23.12.2026, samo tamo gde stoji stari tekst.',
    run: roundElevenCopy,
  },
  {
    name: 'round-twelve-copy',
    what: 'Datumi DD.MM.YYYY., naslovi za pretraživače i engleski iz jedne tabele.',
    run: roundTwelveCopy,
  },
  {
    name: 'round-thirteen-copy',
    what: 'Izmene sadržaja iz trinaeste runde.',
    run: roundThirteenCopy,
  },
];

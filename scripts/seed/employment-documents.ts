import type { Source } from './knowledge/acts';
import type { DocumentBlock, DocumentCheck, FieldKind } from '../../src/lib/documents/compose';

/**
 * Four documents an employer signs, drawn by Liro Folio.
 *
 * The laws were read on 23 December 2026: Zakon o radu, članovi 30, 32, 33,
 * 37, 51, 68 to 76, 107, 108, 110, 114, 118, 177, 186, 193 and 195, and
 * Zakon o zapošljavanju i osiguranju za slučaj nezaposlenosti, članovi 66
 * and 67. They are named in the documents and never quoted at length.
 *
 * They are drafts until Veljko or Ljiljana has read them. The page speaks to
 * the visitor with Vi; the document speaks of Poslodavac and Zaposleni.
 */
export interface EngineTemplate {
  type: string;
  letterhead: boolean;
  company?: boolean;
  fields: {
    name: string;
    label: string;
    kind: FieldKind;
    required: boolean;
    hint?: string;
    group?: string;
    options?: string;
    when?: string;
  }[];
  body: DocumentBlock[];
  checks?: DocumentCheck[];
}

export interface EmploymentDocument {
  slug: string;
  title: string;
  answers: string;
  description: string;
  category: string;
  access: 'email';
  tags: string[];
  /** Not on the site until somebody who knows the law has read it. */
  draft: true;
  lines: string[];
  engine: EngineTemplate;
  /** Where it comes from. Printed in the note Veljko reads, never on the page. */
  sources?: readonly Source[];
  /** What to look at twice while reading it. */
  check?: string;
}

type Field = EngineTemplate['fields'][number];

export const field = (
  name: string,
  label: string,
  kind: FieldKind,
  more: Partial<Field> = {},
): Field => ({
  name,
  label,
  kind,
  required: true,
  ...more,
});

export const inGroup = (group: string, fields: Field[]): Field[] =>
  fields.map((one) => ({ ...one, group }));

export const block = (kind: DocumentBlock['kind'], text: string, when?: string): DocumentBlock => ({
  kind,
  text,
  ...(when ? { when } : {}),
});

export const PAGE = block('page', '');

/** Ko je poslodavac, i ko za njega potpisuje: isto u oba ugovora. */
export const EMPLOYER = inGroup('Ko potpisuje za firmu', [
  field('zastupnik', 'Ime i prezime zastupnika', 'text'),
  field('funkcija', 'Funkcija', 'text', { hint: 'Na primer: direktor.' }),
  field('mesto', 'Mesto potpisivanja', 'text', { hint: 'Na primer: Beograd.' }),
]);

export const EMPLOYER_PARTY = block(
  'text',
  '1. {{zaglavlje_naziv}}, {{zaglavlje_sediste}}[[, MB: {{zaglavlje_mb}}]][[, PIB: {{zaglavlje_pib}}]], koga zastupa {{zastupnik}}, {{funkcija}} (u daljem tekstu: Poslodavac);',
);
const EMPLOYEE_PARTY = block('text', '2. {{ime}}, {{adresa}} (u daljem tekstu: Zaposleni).');

const SIGNED = block(
  'signature-row',
  'POSLODAVAC | {{zaglavlje_naziv}} | {{funkcija}} | {{zastupnik}}\nZAPOSLENI | {{ime}}',
);

const HERE = 'U ovom ugovoru';
const ELSEWHERE = 'U aktu poslodavca';
const WHERE = `${HERE}\n${ELSEWHERE}`;

const FIXED = 'vrsta=Određeno vreme';

const contract: EmploymentDocument = {
  slug: 'ugovor-o-radu',
  title: 'Ugovor o radu',
  answers: 'Kada zapošljavate, na neodređeno ili na određeno vreme.',
  description:
    'Ugovor o radu sa svim što član 33. Zakona o radu traži: posao, mesto i vreme rada, zarada i rokovi isplate. Potpisuje se pre nego što zaposleni počne da radi.',
  category: 'Ugovori',
  access: 'email',
  tags: ['zaposleni', 'ugovor'],
  draft: true,
  lines: ['Ovaj dokument se pravi na strani, iz Vasih odgovora.'],
  engine: {
    type: 'contract.standard',
    letterhead: false,
    company: true,
    fields: [
      ...EMPLOYER,
      ...inGroup('Zaposleni', [
        field('ime', 'Ime i prezime', 'text'),
        field('adresa', 'Prebivalište ili boravište', 'text', { hint: 'Ulica i broj, pa mesto.' }),
        field('sprema', 'Stručna sprema koju posao traži', 'text', {
          hint: 'Vrsta i stepen, kao uslov za ovaj posao. Na primer: ekonomska struka, VII stepen.',
        }),
      ]),
      ...inGroup('Posao', [
        field('radno_mesto', 'Naziv radnog mesta', 'text'),
        field('opis', 'Opis poslova', 'textarea', { hint: 'Jedan posao u redu.' }),
        field('mesto_rada', 'Mesto rada', 'text', { hint: 'Adresa ili mesto gde se radi.' }),
      ]),
      ...inGroup('Trajanje', [
        field('pocetak', 'Dan početka rada', 'date'),
        field('vrsta', 'Na koje vreme', 'select', { options: 'Neodređeno vreme\nOdređeno vreme' }),
        field('kraj', 'Poslednji dan', 'date', {
          when: FIXED,
          required: false,
          hint: 'Ako dan ne može da se zna, ostavite prazno i opišite događaj.',
        }),
        field('kraj_dogadjaj', 'Događaj kojim se ugovor završava', 'text', {
          when: `${FIXED}&!kraj`,
          hint: 'Na primer: povratak odsutnog zaposlenog na rad.',
        }),
        field('osnov', 'Zašto na određeno vreme', 'textarea', {
          when: FIXED,
          hint: 'Rok, posao ili događaj zbog kog posao nije stalan. Na primer: zamena privremeno odsutnog zaposlenog.',
        }),
      ]),
      ...inGroup('Radno vreme', [
        field('radno_vreme', 'Radno vreme', 'select', {
          options: 'Puno\nNepuno\nSkraćeno',
          hint: 'Skraćeno je samo za poslove sa povećanim rizikom, na osnovu stručne analize.',
        }),
        field('sati_gde', 'Gde piše koliko traje radni dan i nedelja', 'select', {
          options: WHERE,
        }),
        field('sati_dnevno', 'Časova dnevno', 'number', { when: `sati_gde=${HERE}` }),
        field('sati_nedeljno', 'Časova nedeljno', 'number', { when: `sati_gde=${HERE}` }),
      ]),
      ...inGroup('Zarada', [
        field('zarada', 'Osnovna zarada mesečno, bruto', 'amount', {
          hint: 'U dinarima, na dan potpisivanja.',
        }),
        field('elementi_gde', 'Gde piše kako se zarada obračunava', 'select', { options: WHERE }),
        field('osnovna', 'Kako se određuje osnovna zarada', 'textarea', {
          when: `elementi_gde=${HERE}`,
        }),
        field('ucinak', 'Kako se meri radni učinak', 'textarea', {
          when: `elementi_gde=${HERE}`,
          hint: 'Na osnovu kvaliteta i obima posla i odnosa prema radu.',
        }),
        field('uvecana', 'Uvećana zarada', 'textarea', {
          when: `elementi_gde=${HERE}`,
          hint: 'Najmanje: 110 % za rad na praznik, 26 % noću, 26 % prekovremeno i 0,4 % za svaku punu godinu rada kod Vas.',
        }),
        field('primanja', 'Naknade i druga primanja', 'textarea', {
          when: `elementi_gde=${HERE}`,
          hint: 'Naknada zarade za odsustva, prevoz, ishrana u toku rada, regres. Ishrana se izražava u novcu.',
        }),
        field('rok_gde', 'Gde pišu rokovi za isplatu', 'select', { options: WHERE }),
        field('rok', 'Kada se isplaćuje', 'textarea', {
          when: `rok_gde=${HERE}`,
          hint: 'Najmanje jednom mesečno, najkasnije do kraja tekućeg meseca za prethodni.',
        }),
        field('akt', 'Naziv i datum tog akta', 'text', {
          when: `sati_gde=${ELSEWHERE}|elementi_gde=${ELSEWHERE}|rok_gde=${ELSEWHERE}`,
          hint: 'Akt koji važi na dan potpisivanja. Na primer: Pravilnik o radu od 15.3.2026.',
        }),
      ]),
    ],
    body: [
      block('plain', 'Ugovorne strane:'),
      EMPLOYER_PARTY,
      block('plain', 'i'),
      EMPLOYEE_PARTY,
      block(
        'text',
        'Na osnovu članova 30. do 33. Zakona o radu, ugovorne strane zaključuju dana {{dokument_datum}} godine sledeći',
      ),
      block('title', 'U G O V O R\nO RADU'),
      block('number', 'Broj\n{{dokument_broj}}', 'dokument_broj'),
      block('article', 'Predmet ugovora'),
      block(
        'text',
        'Ovim ugovorom Zaposleni zasniva radni odnos kod Poslodavca, na radnom mestu: {{radno_mesto}}.',
      ),
      block('article', 'Poslovi i stručna sprema'),
      block(
        'text',
        'Uslov za obavljanje ovih poslova je stručna sprema, odnosno obrazovanje: {{sprema}}.',
      ),
      block('text', 'Zaposleni obavlja sledeće poslove:'),
      block('numbered-sub', '{{opis}}'),
      block('article', 'Mesto rada'),
      block('text', 'Mesto rada Zaposlenog: {{mesto_rada}}.'),
      block('article', 'Trajanje radnog odnosa'),
      block('text', 'Radni odnos se zasniva na neodređeno vreme.', 'vrsta!=Određeno vreme'),
      block(
        'text',
        'Radni odnos se zasniva na određeno vreme, u skladu sa članom 37. Zakona o radu, i traje do {{kraj}} godine.',
        `${FIXED}&kraj`,
      ),
      block(
        'text',
        'Radni odnos se zasniva na određeno vreme, u skladu sa članom 37. Zakona o radu, i traje do sledećeg događaja: {{kraj_dogadjaj}}.',
        `${FIXED}&!kraj`,
      ),
      block('text', 'Osnov za zasnivanje radnog odnosa na određeno vreme: {{osnov}}.', FIXED),
      block('text', 'Zaposleni počinje da radi {{pocetak}} godine.'),
      block('article', 'Radno vreme'),
      block('text', 'Zaposleni radi sa punim radnim vremenom.', 'radno_vreme=Puno'),
      block('text', 'Zaposleni radi sa nepunim radnim vremenom.', 'radno_vreme=Nepuno'),
      block(
        'text',
        'Zaposleni radi sa skraćenim radnim vremenom, u skladu sa članom 52. Zakona o radu.',
        'radno_vreme=Skraćeno',
      ),
      block(
        'text',
        'Dnevno radno vreme, u časovima: {{sati_dnevno}}. Nedeljno radno vreme, u časovima: {{sati_nedeljno}}.',
        `sati_gde!=${ELSEWHERE}`,
      ),
      block(
        'text',
        'Trajanje dnevnog i nedeljnog radnog vremena utvrđeno je aktom Poslodavca: {{akt}}.',
        `sati_gde=${ELSEWHERE}`,
      ),
      block('article', 'Zarada'),
      block(
        'text',
        'Osnovna zarada Zaposlenog na dan zaključenja ovog ugovora iznosi {{zarada}} dinara bruto mesečno.',
      ),
      block('text', 'Osnovna zarada: {{osnovna}}.', `elementi_gde!=${ELSEWHERE}`),
      block('text', 'Radni učinak: {{ucinak}}.', `elementi_gde!=${ELSEWHERE}`),
      block('text', 'Uvećana zarada: {{uvecana}}.', `elementi_gde!=${ELSEWHERE}`),
      block('text', 'Naknada zarade i druga primanja: {{primanja}}.', `elementi_gde!=${ELSEWHERE}`),
      block(
        'text',
        'Elementi za utvrđivanje osnovne zarade, radnog učinka, naknade zarade, uvećane zarade i drugih primanja Zaposlenog utvrđeni su aktom Poslodavca: {{akt}}.',
        `elementi_gde=${ELSEWHERE}`,
      ),
      block('article', 'Rokovi za isplatu'),
      block(
        'text',
        'Rokovi za isplatu zarade i drugih primanja: {{rok}}.',
        `rok_gde!=${ELSEWHERE}`,
      ),
      block(
        'text',
        'Rokovi za isplatu zarade i drugih primanja utvrđeni su aktom Poslodavca: {{akt}}.',
        `rok_gde=${ELSEWHERE}`,
      ),
      block('article', 'Ostala prava i obaveze'),
      block(
        'text',
        'Na prava i obaveze koje nisu uređene ovim ugovorom primenjuju se zakon i opšti akt Poslodavca.',
      ),
      block('article', 'Primerci ugovora'),
      block(
        'text',
        'Ovaj ugovor je sačinjen u tri istovetna primerka, od kojih jedan dobija Zaposleni, a dva zadržava Poslodavac. Mesto zaključenja: {{mesto}}.',
      ),
      SIGNED,
    ],
    checks: [
      {
        field: 'pocetak',
        kind: 'before',
        against: 'dokument_datum',
        message:
          'Ugovor se potpisuje pre nego što zaposleni počne da radi, a dan početka je pre datuma ugovora.',
      },
      {
        field: 'kraj',
        kind: 'before',
        against: 'pocetak',
        when: FIXED,
        message: 'Poslednji dan je pre dana početka rada.',
      },
      {
        field: 'kraj',
        kind: 'after',
        against: 'pocetak+24m',
        when: FIXED,
        message:
          'Određeno vreme može da traje najviše 24 meseca, osim u slučajevima koje nabraja član 37. Zakona o radu.',
      },
      {
        field: 'sati_nedeljno',
        kind: 'more',
        against: '40',
        message: 'Puno radno vreme je najviše 40 časova nedeljno.',
      },
    ],
  },
};

const ASKED_FOR = 'Zaposleni je tražio odmor';
const DECIDED = 'Poslodavac je odredio vreme';

/** The days are counted from the calendar, with the holidays of the admin. */
export const LEAVE_FITS: DocumentCheck = {
  field: 'dana',
  kind: 'workdays',
  against: 'prvi_dan..poslednji_dan',
  message: 'Od prvog do poslednjeg dana ima {broj} radnih dana, bez vikenda i praznika.',
};

const leave: EmploymentDocument = {
  slug: 'resenje-o-godisnjem-odmoru',
  title: 'Rešenje o korišćenju godišnjeg odmora',
  answers: 'Kada zaposleni ide na godišnji odmor, ceo ili u delovima.',
  description:
    'Rešenje koje zaposleni dobija pre odmora: koliko dana, od kada do kada i kada se vraća. Uz njega ide i potvrda da ga je primio.',
  category: 'Odluke',
  access: 'email',
  tags: ['zaposleni', 'godišnji odmor'],
  draft: true,
  lines: ['Ovaj dokument se pravi na strani, iz Vasih odgovora.'],
  engine: {
    type: 'act.ruling',
    letterhead: true,
    fields: [
      ...inGroup('Zaposleni', [
        field('ime', 'Ime i prezime', 'text'),
        field('radno_mesto', 'Radno mesto', 'text'),
      ]),
      ...inGroup('Odmor', [
        field('godina', 'Za koju godinu', 'year', { hint: 'Na primer: 2027' }),
        field('ukupno', 'Koliko dana ima za celu godinu', 'number', {
          hint: 'Radnih dana. Zakon daje najmanje 20 godišnje.',
        }),
        field('deo', 'Koristi', 'select', { options: 'Ceo odmor\nPrvi deo\nDrugi deo' }),
        field('dana', 'Koliko radnih dana sada koristi', 'number', {
          hint: 'Prvi deo traje najmanje dve radne nedelje u komadu. Praznici se ne računaju u odmor.',
        }),
        field('prvi_dan', 'Prvi dan odmora', 'date'),
        field('poslednji_dan', 'Poslednji dan odmora', 'date', {
          hint: 'Ostatak odmora koristi se najkasnije do 30. juna naredne godine.',
        }),
        field('povratak', 'Dan povratka na rad', 'date'),
        field('ko_je_trazio', 'Ko je odredio vreme', 'select', {
          options: `${DECIDED}\n${ASKED_FOR}`,
          hint: 'Rešenje se uručuje najmanje 15 dana pre odmora. Kada zaposleni sam traži odmor, može i neposredno pre.',
        }),
      ]),
      ...inGroup('Ko potpisuje za firmu', [
        field('potpisnik', 'Ime i prezime', 'text'),
        field('funkcija', 'Funkcija', 'text', { hint: 'Na primer: direktor.' }),
      ]),
    ],
    body: [
      block(
        'preamble',
        'Na osnovu člana 75, a u vezi sa članovima 68. do 74. Zakona o radu, {{zaglavlje_naziv}} (u daljem tekstu: Poslodavac) donosi',
      ),
      block('title', 'R E Š E NJ E\nO KORIŠĆENJU GODIŠNJEG ODMORA'),
      block(
        'point',
        'Ovo rešenje se odnosi na zaposlenog: {{ime}}, radno mesto: {{radno_mesto}} (u daljem tekstu: Zaposleni).',
      ),
      block(
        'point',
        'Zaposleni za {{godina}}. godinu ima pravo na godišnji odmor. Ukupno radnih dana: {{ukupno}}.',
      ),
      block(
        'point',
        'Zaposleni koristi godišnji odmor u celini. Radnih dana: {{dana}}.',
        'deo=Ceo odmor',
      ),
      block(
        'point',
        'Zaposleni koristi prvi deo godišnjeg odmora. Radnih dana: {{dana}}. Ostatak koristi najkasnije do 30. juna naredne godine.',
        'deo=Prvi deo',
      ),
      block(
        'point',
        'Zaposleni koristi drugi deo godišnjeg odmora. Radnih dana: {{dana}}.',
        'deo=Drugi deo',
      ),
      block(
        'point',
        'Prvi dan odmora: {{prvi_dan}}. Poslednji dan odmora: {{poslednji_dan}}. Zaposleni se vraća na rad {{povratak}} godine.',
      ),
      block(
        'point',
        'Za vreme odmora Zaposleni ima pravo na naknadu zarade u visini prosečne zarade u prethodnih 12 meseci, u skladu sa članom 114. Zakona o radu.',
      ),
      block('subsection', 'O b r a z l o ž e nj e'),
      block(
        'text',
        'Poslodavac je vreme odmora odredio prema potrebama posla, uz prethodnu konsultaciju Zaposlenog, u skladu sa članom 75. Zakona o radu.',
        `ko_je_trazio!=${ASKED_FOR}`,
      ),
      block(
        'text',
        'Zaposleni je tražio odmor u ovom periodu. Poslodavac je utvrdio da to ne remeti proces rada i odlučio kao u ovom rešenju.',
        `ko_je_trazio=${ASKED_FOR}`,
      ),
      block('plain', 'Pouka o pravnom leku:'),
      block(
        'text',
        'Protiv ovog rešenja Zaposleni može da pokrene spor pred nadležnim sudom u roku od 60 dana od dana kada ga je primio.',
      ),
      { ...block('signature', '{{potpisnik}}'), role: '{{funkcija}}' },
      block(
        'plain',
        'Rešenje primio zaposleni {{ime}}\nPotpis: ______________________     Datum: ______________',
      ),
    ],
    checks: [
      {
        field: 'ukupno',
        kind: 'less',
        against: '20',
        message:
          'Zakon daje najmanje 20 radnih dana godišnje. Manje je samo srazmerni deo, u godini kada radni odnos počinje ili prestaje.',
      },
      {
        field: 'dana',
        kind: 'more',
        against: 'ukupno',
        message: 'To je više dana nego što zaposleni ima za celu godinu.',
      },
      {
        field: 'dana',
        kind: 'less',
        against: '10',
        when: 'deo=Prvi deo',
        message: 'Prvi deo traje najmanje dve radne nedelje u komadu, a to je 10 radnih dana.',
      },
      {
        field: 'dana',
        kind: 'less',
        against: 'ukupno',
        when: 'deo=Ceo odmor',
        message: 'Izabrali ste ceo odmor, a dana je manje nego što zaposleni ima za godinu.',
      },
      LEAVE_FITS,
      {
        field: 'prvi_dan',
        kind: 'before',
        against: 'dokument_datum+15',
        when: `ko_je_trazio=${DECIDED}`,
        message:
          'Rešenje se uručuje najmanje 15 dana pre odmora, osim kada zaposleni sam traži odmor.',
      },
      {
        field: 'poslednji_dan',
        kind: 'before',
        against: 'prvi_dan',
        message: 'Poslednji dan odmora je pre prvog.',
      },
      {
        field: 'povratak',
        kind: 'before',
        against: 'poslednji_dan+1',
        message: 'Povratak na rad je pre kraja odmora.',
      },
    ],
  },
};

const VEHICLE = 'prevoz=Službeno vozilo|prevoz=Vozilo zaposlenog';

const travel: EmploymentDocument = {
  slug: 'putni-nalog',
  title: 'Putni nalog',
  answers: 'Kada zaposlenog šaljete na službeni put.',
  description:
    'Nalog za službeni put, a na drugoj strani obračun koji se popunjava posle povratka: troškovi, dnevnice, akontacija, razlika i spisak računa.',
  category: 'Obrasci',
  access: 'email',
  tags: ['zaposleni', 'službeni put'],
  draft: true,
  lines: ['Ovaj dokument se pravi na strani, iz Vasih odgovora.'],
  engine: {
    type: 'statement.authorization',
    letterhead: true,
    fields: [
      ...inGroup('Zaposleni', [
        field('ime', 'Ime i prezime', 'text'),
        field('radno_mesto', 'Radno mesto', 'text'),
      ]),
      ...inGroup('Put', [
        field('odrediste', 'Odredište', 'text', { hint: 'Mesto, ili više mesta redom.' }),
        field('svrha', 'Svrha puta', 'textarea'),
        field('polazak', 'Dan polaska', 'date'),
        field('polazak_cas', 'Čas polaska', 'text', { required: false, hint: 'Na primer: 7.30' }),
        field('povratak', 'Dan povratka', 'date'),
        field('povratak_cas', 'Čas povratka', 'text', { required: false }),
      ]),
      ...inGroup('Prevoz', [
        field('prevoz', 'Prevozno sredstvo', 'select', {
          options: 'Službeno vozilo\nVozilo zaposlenog\nAutobus\nVoz\nAvion',
        }),
        field('vozilo', 'Marka i tip vozila', 'text', { when: VEHICLE }),
        field('registracija', 'Registarska oznaka', 'text', { when: VEHICLE }),
      ]),
      ...inGroup('Novac', [
        field('dnevnica', 'Dnevnica, u dinarima', 'amount', {
          required: false,
          hint: 'Iznos određuje Vaš opšti akt ili ugovor o radu. Ostavite prazno ako je nema.',
        }),
        field('akontacija', 'Akontacija, u dinarima', 'amount', {
          required: false,
          hint: 'Novac koji zaposleni dobija pre puta. Ostavite prazno ako je nema.',
        }),
      ]),
      ...inGroup('Ko odobrava put', [
        field('odobrio', 'Ime i prezime', 'text'),
        field('funkcija', 'Funkcija', 'text', { hint: 'Na primer: direktor.' }),
      ]),
    ],
    body: [
      block('title', 'PUTNI NALOG'),
      block('point', 'Na službeni put se upućuje: {{ime}}, radno mesto: {{radno_mesto}}.'),
      block('point', 'Odredište: {{odrediste}}.'),
      block('point', 'Svrha puta: {{svrha}}.'),
      block(
        'point',
        'Polazak: {{polazak}}[[, u {{polazak_cas}} časova]]. Povratak: {{povratak}}[[, u {{povratak_cas}} časova]].',
      ),
      block(
        'point',
        'Prevozno sredstvo: {{prevoz}}[[, {{vozilo}}]][[, registarska oznaka {{registracija}}]].',
      ),
      block('point', 'Dnevnica: {{dnevnica}} dinara.', 'dnevnica'),
      block('point', 'Odobrena akontacija: {{akontacija}} dinara.', 'akontacija'),
      block('point', 'Posle povratka zaposleni podnosi obračun puta i uz njega prilaže račune.'),
      { ...block('signature', '{{odobrio}}'), role: '{{funkcija}}' },
      PAGE,
      block('title', 'OBRAČUN PUTNOG NALOGA'),
      block(
        'plain',
        'Uz putni nalog[[ broj {{dokument_broj}}]] od {{dokument_datum}} Zaposleni: {{ime}}.',
      ),
      block('table', 'Stvarno vreme puta :74 | Dan :50 | Čas :50\nPolazak | |\nPovratak | |'),
      block(
        'table',
        'Trošak :60 | Opis :74 | Iznos, RSD :-40\nDnevnice | |\nPrevoz | |\nSmeštaj | |\nPutarina i parking | |\nOstalo | |\n= Ukupno | |\nPrimljena akontacija | | {{akontacija}}\n= Razlika, za isplatu ili povraćaj | |',
      ),
      block(
        'table',
        'Priloženi računi :60 | Izdavalac :44 | Datum :30 | Iznos, RSD :-40\n1. | | |\n2. | | |\n3. | | |\n4. | | |\n5. | | |\n6. | | |',
      ),
      block('signature-row', 'ZAPOSLENI | {{ime}}\nOBRAČUN ODOBRIO | {{odobrio}}'),
    ],
    checks: [
      {
        field: 'povratak',
        kind: 'before',
        against: 'polazak',
        message: 'Povratak je pre polaska.',
      },
      {
        field: 'polazak',
        kind: 'before',
        against: 'dokument_datum',
        message: 'Polazak je pre datuma naloga, a nalog se izdaje pre puta.',
      },
    ],
  },
};

const agreement: EmploymentDocument = {
  slug: 'sporazum-o-prestanku-radnog-odnosa',
  title: 'Sporazum o prestanku radnog odnosa',
  answers: 'Kada se Vi i zaposleni dogovorite da radni odnos prestane.',
  description:
    'Sporazum poslodavca i zaposlenog, i na posebnoj strani obaveštenje o pravima za slučaj nezaposlenosti, koje zaposleni mora da dobije pre potpisivanja.',
  category: 'Ugovori',
  access: 'email',
  tags: ['zaposleni', 'prestanak rada'],
  draft: true,
  lines: ['Ovaj dokument se pravi na strani, iz Vasih odgovora.'],
  engine: {
    type: 'contract.agreement',
    letterhead: false,
    company: true,
    fields: [
      ...EMPLOYER,
      ...inGroup('Zaposleni', [
        field('ime', 'Ime i prezime', 'text'),
        field('adresa', 'Prebivalište ili boravište', 'text', { hint: 'Ulica i broj, pa mesto.' }),
        field('radno_mesto', 'Radno mesto', 'text'),
      ]),
      ...inGroup('Ugovor koji prestaje', [
        field('ugovor_datum', 'Datum ugovora o radu', 'date'),
        field('ugovor_broj', 'Broj ugovora o radu', 'text', { required: false }),
        field('poslednji_dan', 'Poslednji dan radnog odnosa', 'date'),
      ]),
      ...inGroup('Šta je ostalo da se izmiri', [
        field('odmor_dana', 'Neiskorišćeni godišnji odmor, u radnim danima', 'number', {
          hint: 'Upišite 0 ako je odmor iskorišćen.',
        }),
        field('obaveze', 'Šta se zaposlenom isplaćuje', 'textarea', {
          hint: 'Na primer: zarada za decembar 2026. i naknada za prevoz.',
        }),
        field('isplata_do', 'Isplata najkasnije do', 'date', {
          hint: 'Zakon daje najviše 30 dana od prestanka radnog odnosa.',
        }),
      ]),
      ...inGroup('Obaveštenje pre potpisivanja', [
        field('obavestenje_datum', 'Dan kada je zaposleni dobio obaveštenje', 'date', {
          hint: 'Obaveštenje je na posebnoj strani. Uručite ga i potpišite pre sporazuma: tako traži član 177. Zakona o radu.',
        }),
      ]),
    ],
    body: [
      block('plain', 'Sporazumne strane:'),
      EMPLOYER_PARTY,
      block('plain', 'i'),
      EMPLOYEE_PARTY,
      block(
        'text',
        'Na osnovu člana 177. Zakona o radu, sporazumne strane zaključuju dana {{dokument_datum}} godine sledeći',
      ),
      block('title', 'S P O R A Z U M\nO PRESTANKU RADNOG ODNOSA'),
      block('number', 'Broj\n{{dokument_broj}}', 'dokument_broj'),
      block('article', 'Ugovor koji prestaje'),
      block(
        'text',
        'Zaposleni radi kod Poslodavca na osnovu ugovora o radu[[ broj {{ugovor_broj}}]] od {{ugovor_datum}} godine, na radnom mestu: {{radno_mesto}}.',
      ),
      block('article', 'Prestanak radnog odnosa'),
      block(
        'text',
        'Sporazumne strane su saglasne da radni odnos Zaposlenog kod Poslodavca prestaje. Poslednji dan radnog odnosa je {{poslednji_dan}} godine.',
      ),
      block('article', 'Godišnji odmor'),
      block('text', 'Zaposleni je iskoristio godišnji odmor na koji ima pravo.', 'odmor_dana=0'),
      block(
        'text',
        'Zaposleni ima neiskorišćen godišnji odmor. Radnih dana: {{odmor_dana}}. Poslodavac mu za te dane isplaćuje naknadu u skladu sa članom 76. Zakona o radu.',
        'odmor_dana!=0',
      ),
      block('article', 'Isplata'),
      block(
        'text',
        'Poslodavac isplaćuje Zaposlenom sve što je zaradio do prestanka radnog odnosa, i to: {{obaveze}}. Rok za isplatu je {{isplata_do}} godine.',
      ),
      block('article', 'Obaveštenje o posledicama'),
      block(
        'text',
        'Poslodavac je {{obavestenje_datum}} godine, pre potpisivanja ovog sporazuma, pisanim putem obavestio Zaposlenog o posledicama po prava za slučaj nezaposlenosti.',
      ),
      block('article', 'Primerci sporazuma'),
      block(
        'text',
        'Ovaj sporazum je sačinjen u dva istovetna primerka, po jedan za svaku stranu. Mesto zaključenja: {{mesto}}.',
      ),
      SIGNED,
      PAGE,
      block('title', 'O B A V E Š T E NJ E\nO PRAVIMA ZA SLUČAJ NEZAPOSLENOSTI'),
      block('plain', 'Poslodavac: {{zaglavlje_naziv}}, {{zaglavlje_sediste}}'),
      block('plain', 'Zaposleni: {{ime}}, {{adresa}}'),
      block('plain', 'Datum obaveštenja: {{obavestenje_datum}} godine'),
      block(
        'text',
        'Poslodavac i Zaposleni nameravaju da potpišu sporazum o prestanku radnog odnosa. Na osnovu člana 177. stav 2. Zakona o radu, Poslodavac pre potpisivanja obaveštava Zaposlenog o sledećem:',
      ),
      block(
        'numbered-sub',
        'kada radni odnos prestane sporazumom, on prestaje voljom Zaposlenog, pa Zaposleni nema pravo na novčanu naknadu za slučaj nezaposlenosti;\npravo na novčanu naknadu može da ostvari tek ako ponovo ispuni uslove iz člana 66. Zakona o zapošljavanju i osiguranju za slučaj nezaposlenosti;\ndok ne prima novčanu naknadu, po tom osnovu nema ni zdravstveno ni penzijsko i invalidsko osiguranje;\nmože da se prijavi Nacionalnoj službi za zapošljavanje i koristi njenu pomoć u traženju posla.',
      ),
      block(
        'text',
        'Zaposleni potpisom potvrđuje da je ovo obaveštenje primio i pročitao pre potpisivanja sporazuma.',
      ),
      block(
        'signature-row',
        'POSLODAVAC | {{zaglavlje_naziv}} | {{zastupnik}}\nZAPOSLENI | {{ime}} | Primljeno: {{obavestenje_datum}}',
      ),
    ],
    checks: [
      {
        field: 'obavestenje_datum',
        kind: 'after',
        against: 'dokument_datum',
        message:
          'Obaveštenje je posle datuma sporazuma, a zaposleni mora da ga dobije pre potpisivanja.',
      },
      {
        field: 'poslednji_dan',
        kind: 'before',
        against: 'dokument_datum',
        message: 'Poslednji dan radnog odnosa je pre datuma sporazuma.',
      },
      {
        field: 'isplata_do',
        kind: 'after',
        against: 'poslednji_dan+30',
        message: 'Zakon daje najviše 30 dana od prestanka radnog odnosa.',
      },
    ],
  },
};

export const EMPLOYMENT_DOCUMENTS = [contract, leave, travel, agreement];

import {
  block,
  EMPLOYER,
  field,
  inGroup,
  PAGE,
  type EmploymentDocument,
} from './employment-documents';

/**
 * Nine documents of round thirteen, drawn by Liro Folio: seven that people
 * looked for and did not find, and two for a firm that keeps books and has
 * to prevent money laundering.
 *
 * Each names the acts it was written from, read on 31 December 2026. They
 * are drafts until Veljko has read them. The page speaks to the visitor with
 * Vi; the document speaks of its parties in the third person.
 */

const LINES = ['Ovaj dokument se pravi na strani, iz Vasih odgovora.'];

const SIGNER = inGroup('Ko potpisuje za firmu', [
  field('potpisnik', 'Ime i prezime', 'text'),
  field('funkcija', 'Funkcija', 'text', { hint: 'Na primer: direktor.' }),
]);

const SIGNATURE = { ...block('signature', '{{potpisnik}}'), role: '{{funkcija}}' };

/** Another firm in the same document, under its own short name. */
const other = (group: string, key: string) =>
  inGroup(group, [
    field(`${key}_naziv`, 'Naziv firme', 'text'),
    field(`${key}_sediste`, 'Sedište', 'text', { hint: 'Ulica i broj, pa mesto.' }),
    field(`${key}_mb`, 'Matični broj', 'text', { required: false }),
    field(`${key}_pib`, 'PIB', 'text', { required: false }),
  ]);

const signs = (group: string, key: string) =>
  inGroup(group, [
    field(`${key}_zastupnik`, 'Ime i prezime zastupnika', 'text'),
    field(`${key}_funkcija`, 'Funkcija zastupnika', 'text', { hint: 'Na primer: direktor.' }),
  ]);

const HERE = (role: string) =>
  block(
    'text',
    `1. {{zaglavlje_naziv}}[[, {{zaglavlje_sediste}}]][[, MB: {{zaglavlje_mb}}]][[, PIB: {{zaglavlje_pib}}]], koga zastupa {{zastupnik}}, {{funkcija}} (u daljem tekstu: ${role});`,
  );

const THERE = (key: string, role: string) =>
  block(
    'text',
    `2. {{${key}_naziv}}, {{${key}_sediste}}[[, MB: {{${key}_mb}}]][[, PIB: {{${key}_pib}}]], koga zastupa {{${key}_zastupnik}}, {{${key}_funkcija}} (u daljem tekstu: ${role}).`,
  );

const COPIES = block(
  'text',
  'Ovaj ugovor je sačinjen u dva istovetna primerka, po jedan za svaku stranu. Mesto zaključenja: {{mesto}}.',
);

const reminder: EmploymentDocument = {
  slug: 'opomena-pred-utuzenje',
  title: 'Opomena pred utuženje',
  answers: 'Kada kupac ne plaća i želite da mu date poslednji rok.',
  description:
    'Pisani poziv dužniku da plati u roku koji odredite, sa spiskom računa i kamatom. Opomena ne prekida zastarelost: to čini tek tužba ili predlog za izvršenje.',
  category: 'Obrasci',
  access: 'email',
  tags: ['naplata', 'dug'],
  draft: true,
  lines: LINES,
  sources: [
    ['obligacije', 'članovi 277, 324 i 388'],
    ['rokovi', 'članovi 3 i 5'],
  ],
  engine: {
    type: 'letter.reminder',
    letterhead: true,
    fields: [
      ...inGroup('Ko Vam duguje', [
        field('duznik', 'Naziv ili ime dužnika', 'text'),
        field('duznik_adresa', 'Adresa', 'text', { hint: 'Ulica i broj, pa mesto.' }),
        field('duznik_pib', 'PIB', 'text', { required: false }),
      ]),
      ...inGroup('Dug', [
        field('racuni', 'Neplaćeni računi', 'textarea', {
          hint: 'Jedan račun u redu: broj, datum, iznos i dan do kog je trebalo da bude plaćen.',
        }),
        field('iznos', 'Ukupan dug, u dinarima', 'amount'),
        field('naknada', 'Naknada zbog kašnjenja, u dinarima', 'amount', {
          required: false,
          hint: 'Za dug između firmi zakon dopušta 20.000 dinara. Ostavite prazno ako je ne tražite.',
        }),
      ]),
      ...inGroup('Plaćanje', [
        field('rok', 'Poslednji dan za plaćanje', 'date', {
          hint: 'Zakon ne propisuje koliki rok ostavljate.',
        }),
        field('racun', 'Račun za uplatu', 'text'),
        field('poziv', 'Poziv na broj', 'text', { required: false }),
      ]),
      ...SIGNER,
    ],
    body: [
      block('plain', '{{duznik}}\n{{duznik_adresa}}'),
      block('plain', 'PIB: {{duznik_pib}}', 'duznik_pib'),
      block('title', 'Opomena pred utuženje'),
      block(
        'text',
        '{{zaglavlje_naziv}} (u daljem tekstu: Poverilac) ima prema primaocu ove opomene (u daljem tekstu: Dužnik) dospelo i neplaćeno potraživanje po sledećim računima:',
      ),
      block('plain', '{{racuni}}'),
      block('text', 'Ukupan dug iznosi {{iznos}} dinara.'),
      block(
        'text',
        'Poverilac poziva Dužnika da ceo dug plati najkasnije {{rok}} godine na račun {{racun}}[[, sa pozivom na broj {{poziv}}]].',
      ),
      block(
        'text',
        'Od dana docnje do dana isplate Dužnik duguje i zakonsku zateznu kamatu, u skladu sa članom 277. Zakona o obligacionim odnosima.',
      ),
      block(
        'text',
        'Poverilac traži i naknadu zbog kašnjenja u iznosu od {{naknada}} dinara, u skladu sa članom 5. Zakona o rokovima izmirenja novčanih obaveza u komercijalnim transakcijama.',
        'naknada',
      ),
      block(
        'text',
        'Ako Dužnik ne plati u tom roku, Poverilac će bez nove opomene pokrenuti postupak pred nadležnim organom i tražiti dug, kamatu i troškove postupka.',
      ),
      SIGNATURE,
    ],
    checks: [
      {
        field: 'rok',
        kind: 'before',
        against: 'dokument_datum+1',
        message: 'Rok za plaćanje nije posle datuma opomene.',
      },
      {
        field: 'naknada',
        kind: 'more',
        against: '20000',
        message: 'Član 5. zakona dopušta naknadu od 20.000 dinara.',
      },
    ],
  },
};

const FIXED = 'vrsta=Određeno vreme';

const employment: EmploymentDocument = {
  slug: 'potvrda-o-zaposlenju-i-zaradi',
  title: 'Potvrda o zaposlenju i zaradi',
  answers: 'Kada zaposleni traži potvrdu za banku, vizu ili ustanovu.',
  description:
    'Potvrda da osoba radi kod Vas, od kada i na kom poslu, a po potrebi i kolika joj je zarada. Banka i ambasada ponekad traže svoj obrazac: pitajte pre nego što je napravite.',
  category: 'Obrasci',
  access: 'email',
  tags: ['zaposleni', 'zarada'],
  draft: true,
  lines: LINES,
  sources: [['rad', 'član 189a']],
  check:
    'Zakon uređuje samo potvrdu posle prestanka radnog odnosa (član 189a). Za potvrdu zaposlenom koji radi nije nađen propis, pa ni propisan sadržaj.',
  engine: {
    type: 'statement.certificate',
    letterhead: true,
    fields: [
      ...inGroup('Zaposleni', [
        field('ime', 'Ime i prezime', 'text'),
        field('jmbg', 'JMBG', 'text', {
          required: false,
          hint: 'Samo ako ga traži onaj kome potvrda ide.',
        }),
        field('radno_mesto', 'Radno mesto', 'text'),
        field('pocetak', 'Radi od', 'date'),
        field('vrsta', 'Na koje vreme', 'select', { options: 'Neodređeno vreme\nOdređeno vreme' }),
        field('kraj', 'Ugovor traje do', 'date', { when: FIXED }),
      ]),
      ...inGroup('Zarada', [
        field('neto', 'Prosečna zarada, neto, u dinarima', 'amount', {
          required: false,
          hint: 'Ostavite prazno ako se zarada ne traži.',
        }),
        field('period', 'Za koje mesece', 'text', {
          when: 'neto',
          hint: 'Na primer: oktobar, novembar i decembar 2026.',
        }),
        field('obustave', 'Obustave na zaradi', 'select', {
          when: 'neto',
          options: 'Nema obustava\nIma obustava',
        }),
        field('obustave_iznos', 'Mesečni iznos obustava, u dinarima', 'amount', {
          when: 'neto&obustave=Ima obustava',
        }),
      ]),
      ...inGroup('Potvrda', [
        field('svrha', 'Za šta se izdaje', 'text', { hint: 'Na primer: podnošenje banci.' }),
      ]),
      ...SIGNER,
    ],
    body: [
      block('title', 'P O T V R D A\nO ZAPOSLENJU'),
      block(
        'text',
        '{{zaglavlje_naziv}} (u daljem tekstu: Poslodavac) potvrđuje da je {{ime}}[[, JMBG {{jmbg}}]], u radnom odnosu kod Poslodavca od {{pocetak}} godine, na radnom mestu: {{radno_mesto}}.',
      ),
      block('text', 'Radni odnos je zasnovan na neodređeno vreme.', 'vrsta=Neodređeno vreme'),
      block(
        'text',
        'Radni odnos je zasnovan na određeno vreme i traje do {{kraj}} godine.',
        `${FIXED}&kraj`,
      ),
      block(
        'text',
        'Prosečna mesečna zarada bez poreza i doprinosa iznosi {{neto}} dinara. Obračunati meseci: {{period}}.',
        'neto',
      ),
      block('text', 'Na zaradi nema obustava.', 'neto&obustave=Nema obustava'),
      block(
        'text',
        'Na zaradi postoje obustave u mesečnom iznosu od {{obustave_iznos}} dinara.',
        'neto&obustave=Ima obustava',
      ),
      block('text', 'Potvrda se izdaje na zahtev zaposlenog. Svrha: {{svrha}}.'),
      SIGNATURE,
    ],
    checks: [
      {
        field: 'pocetak',
        kind: 'after',
        against: 'dokument_datum',
        message: 'Dan početka rada je posle datuma potvrde.',
      },
    ],
  },
};

const setoff: EmploymentDocument = {
  slug: 'sporazum-o-kompenzaciji',
  title: 'Sporazum o kompenzaciji',
  answers: 'Kada Vi i druga firma dugujete jedna drugoj.',
  description:
    'Dve firme prebijaju međusobne dugove koji su dospeli, i zapisuju šta posle toga ostaje da se plati. Ako Poreska uprava od Vas prinudno naplaćuje porez, kompenzacija može da bude zabranjena.',
  category: 'Ugovori',
  access: 'email',
  tags: ['naplata', 'dug', 'kompenzacija'],
  draft: true,
  lines: LINES,
  sources: [
    ['obligacije', 'članovi 336 do 339'],
    ['postupak', 'član 95'],
  ],
  check:
    'Za firmu sa blokiranim računom nije nađen propis koji bi se ovde naveo. Na strani piše samo zabrana u prinudnoj naplati poreza.',
  engine: {
    type: 'contract.agreement',
    letterhead: false,
    company: true,
    fields: [
      ...EMPLOYER,
      ...other('Druga firma', 'druga'),
      ...signs('Ko potpisuje za drugu firmu', 'druga'),
      ...inGroup('Šta druga firma duguje Vama', [
        field('nase', 'Računi', 'textarea', { hint: 'Jedan u redu: broj, datum i dan dospeća.' }),
        field('nase_iznos', 'Ukupno, u dinarima', 'amount'),
      ]),
      ...inGroup('Šta Vi dugujete drugoj firmi', [
        field('njihovo', 'Računi', 'textarea', {
          hint: 'Jedan u redu: broj, datum i dan dospeća.',
        }),
        field('njihovo_iznos', 'Ukupno, u dinarima', 'amount'),
      ]),
      ...inGroup('Kompenzacija', [
        field('dan', 'Dan kompenzacije', 'date', {
          hint: 'Do tog dana oba duga moraju da budu dospela.',
        }),
        field('iznos', 'Iznos koji se prebija, u dinarima', 'amount', {
          hint: 'Najviše koliki je manji od dva duga.',
        }),
        field('ostatak', 'Šta ostaje da se plati', 'text', {
          required: false,
          hint: 'Ko, koliko i do kada. Ostavite prazno ako su dugovi jednaki.',
        }),
      ]),
    ],
    body: [
      block('plain', 'Strane:'),
      HERE('Prva strana'),
      block('plain', 'i'),
      THERE('druga', 'Druga strana'),
      block(
        'text',
        'Na osnovu člana 336. Zakona o obligacionim odnosima, strane zaključuju dana {{dokument_datum}} godine sledeći',
      ),
      block('title', 'S P O R A Z U M\nO PREBIJANJU MEĐUSOBNIH POTRAŽIVANJA'),
      block('number', 'Broj\n{{dokument_broj}}', 'dokument_broj'),
      block('article', 'Potraživanje Prve strane'),
      block('text', 'Druga strana duguje Prvoj strani {{nase_iznos}} dinara, po računima:'),
      block('plain', '{{nase}}'),
      block('article', 'Potraživanje Druge strane'),
      block('text', 'Prva strana duguje Drugoj strani {{njihovo_iznos}} dinara, po računima:'),
      block('plain', '{{njihovo}}'),
      block('article', 'Prebijanje'),
      block(
        'text',
        'Strane potvrđuju da su oba potraživanja novčana, međusobna i dospela. Sa danom {{dan}} godine prebijaju ih u iznosu od {{iznos}} dinara i u tom iznosu oba duga prestaju.',
      ),
      block('article', 'Ostatak'),
      block(
        'text',
        'Posle prebijanja nijedna strana drugoj ne duguje po ovim računima.',
        '!ostatak',
      ),
      block('text', 'Posle prebijanja ostaje da se plati: {{ostatak}}.', 'ostatak'),
      block('article', 'Primerci sporazuma'),
      block(
        'text',
        'Ovaj sporazum je sačinjen u dva istovetna primerka, po jedan za svaku stranu. Mesto zaključenja: {{mesto}}.',
      ),
      block(
        'signature-row',
        'PRVA STRANA | {{zaglavlje_naziv}} | {{funkcija}} | {{zastupnik}}\nDRUGA STRANA | {{druga_naziv}} | {{druga_funkcija}} | {{druga_zastupnik}}',
      ),
    ],
    checks: [
      {
        field: 'iznos',
        kind: 'more',
        against: 'nase_iznos',
        message: 'Iznos je veći od onoga što druga firma duguje Vama.',
      },
      {
        field: 'iznos',
        kind: 'more',
        against: 'njihovo_iznos',
        message: 'Iznos je veći od onoga što Vi dugujete drugoj firmi.',
      },
    ],
  },
};

const PAID = 'naknada_vrsta=Uz naknadu';
const INSTEAD = 'naknada_vrsta=Umesto plaćanja duga';

const assignment: EmploymentDocument = {
  slug: 'ugovor-o-cesiji',
  title: 'Ugovor o cesiji',
  answers: 'Kada svoje potraživanje od kupca prenosite na drugu firmu.',
  description:
    'Ustupate drugoj firmi ono što Vama duguje kupac. Kupac ne mora da se složi, ali mora da bude obavešten, pa je obaveštenje na posebnoj strani. Ako Poreska uprava od Vas prinudno naplaćuje porez, cesija može da bude zabranjena.',
  category: 'Ugovori',
  access: 'email',
  tags: ['naplata', 'dug', 'cesija'],
  draft: true,
  lines: LINES,
  sources: [
    ['obligacije', 'članovi 436 do 439 i 442'],
    ['postupak', 'član 95'],
  ],
  engine: {
    type: 'contract.assignment',
    letterhead: false,
    company: true,
    fields: [
      ...EMPLOYER,
      ...other('Kome ustupate potraživanje', 'prijemnik'),
      ...signs('Ko potpisuje za tu firmu', 'prijemnik'),
      ...other('Ko Vam duguje', 'duznik'),
      ...inGroup('Potraživanje', [
        field('osnov', 'Po čemu Vam duguje', 'textarea', {
          hint: 'Broj i datum računa ili ugovora.',
        }),
        field('iznos', 'Iznos koji ustupate, u dinarima', 'amount'),
        field('dospelost', 'Dan dospeća', 'date'),
      ]),
      ...inGroup('Šta dobijate zauzvrat', [
        field('naknada_vrsta', 'Ustupate ga', 'select', {
          options: 'Uz naknadu\nUmesto plaćanja duga\nBez naknade',
        }),
        field('naknada', 'Naknada, u dinarima', 'amount', { when: PAID }),
        field('naknada_rok', 'Naknada se plaća do', 'date', { when: PAID }),
        field('dug', 'Koji Vaš dug se time zatvara', 'text', {
          when: INSTEAD,
          hint: 'Broj i datum računa.',
        }),
      ]),
    ],
    body: [
      block('plain', 'Ugovorne strane:'),
      HERE('Ustupilac'),
      block('plain', 'i'),
      THERE('prijemnik', 'Prijemnik'),
      block(
        'text',
        'Na osnovu člana 436. Zakona o obligacionim odnosima, ugovorne strane zaključuju dana {{dokument_datum}} godine sledeći',
      ),
      block('title', 'U G O V O R\nO USTUPANJU POTRAŽIVANJA'),
      block('number', 'Broj\n{{dokument_broj}}', 'dokument_broj'),
      block('article', 'Potraživanje'),
      block(
        'text',
        'Ustupilac ima potraživanje prema dužniku: {{duznik_naziv}}, {{duznik_sediste}}[[, MB: {{duznik_mb}}]][[, PIB: {{duznik_pib}}]] (u daljem tekstu: Dužnik). Osnov: {{osnov}}. Dan dospeća: {{dospelost}}.',
      ),
      block('article', 'Ustupanje'),
      block(
        'text',
        'Ustupilac prenosi na Prijemnika to potraživanje u iznosu od {{iznos}} dinara, sa sporednim pravima i sa dospelom, a neisplaćenom kamatom.',
      ),
      block('article', 'Naknada'),
      block(
        'text',
        'Prijemnik za ustupljeno potraživanje plaća Ustupiocu {{naknada}} dinara, najkasnije {{naknada_rok}} godine.',
        PAID,
      ),
      block(
        'text',
        'Potraživanje se ustupa umesto ispunjenja duga koji Ustupilac ima prema Prijemniku: {{dug}}. Zaključenjem ovog ugovora taj dug prestaje do ustupljenog iznosa.',
        INSTEAD,
      ),
      block('text', 'Ustupanje je bez naknade.', 'naknada_vrsta=Bez naknade'),
      block('article', 'Odgovornost Ustupioca'),
      block(
        'text',
        'Ustupilac odgovara da potraživanje postoji u času zaključenja ovog ugovora. Za naplativost ne odgovara.',
      ),
      block('article', 'Obaveštenje Dužniku'),
      block(
        'text',
        'Ustupilac bez odlaganja obaveštava Dužnika o ustupanju. Obaveštenje je na posebnoj strani uz ovaj ugovor.',
      ),
      block('article', 'Primerci ugovora'),
      COPIES,
      block(
        'signature-row',
        'USTUPILAC | {{zaglavlje_naziv}} | {{funkcija}} | {{zastupnik}}\nPRIJEMNIK | {{prijemnik_naziv}} | {{prijemnik_funkcija}} | {{prijemnik_zastupnik}}',
      ),
      PAGE,
      block('title', 'O B A V E Š T E NJ E\nO USTUPANJU POTRAŽIVANJA'),
      block('plain', '{{duznik_naziv}}\n{{duznik_sediste}}'),
      block(
        'text',
        '{{zaglavlje_naziv}} na osnovu člana 438. Zakona o obligacionim odnosima obaveštava Dužnika da je potraživanje u iznosu od {{iznos}} dinara ({{osnov}}) ugovorom od {{dokument_datum}} godine preneto na firmu {{prijemnik_naziv}}, {{prijemnik_sediste}}.',
      ),
      block(
        'text',
        'Od prijema ovog obaveštenja Dužnik taj iznos plaća firmi {{prijemnik_naziv}}. Uplata prethodnom poveriocu posle prijema obaveštenja ne oslobađa Dužnika obaveze.',
      ),
      block('plain', 'Mesto: {{mesto}}\nDatum: ______________'),
      block(
        'signature-row',
        'USTUPILAC | {{zaglavlje_naziv}} | {{funkcija}} | {{zastupnik}}\nOBAVEŠTENJE PRIMIO | {{duznik_naziv}}',
      ),
    ],
  },
};

const ON_CALL = 'vracanje=Na zahtev osnivača';
const ON_DAY = 'vracanje=Do određenog dana';

const loan: EmploymentDocument = {
  slug: 'ugovor-o-zajmu-osnivaca',
  title: 'Ugovor o zajmu osnivača',
  answers: 'Kada osnivač pozajmljuje novac svojoj firmi.',
  description:
    'Osnivač firmi daje novac na zajam, sa kamatom ili bez nje, i firma ga vraća u dogovorenom roku. Ako isti čovek potpisuje za obe strane, pre potpisivanja pitajte da li treba odobrenje drugih članova.',
  category: 'Ugovori',
  access: 'email',
  tags: ['osnivač', 'zajam', 'pozajmica'],
  draft: true,
  lines: LINES,
  sources: [
    ['obligacije', 'članovi 557, 558 i 562'],
    ['drustva', 'članovi 65, 66 i 182'],
    ['dobit', 'članovi 60 do 62'],
    ['dohodak', 'članovi 61 i 64'],
  ],
  check:
    'Lični interes: odobrenje nije potrebno kada je osnivač jedini član, kada ga imaju svi članovi i kada je zajam ispod 10% imovine firme. Kamata je prihod od kapitala osnivača, a za firmu se poredi sa kamatom za povezana lica.',
  engine: {
    type: 'contract.standard',
    letterhead: false,
    company: true,
    fields: [
      ...EMPLOYER,
      ...inGroup('Osnivač', [
        field('ime', 'Ime i prezime', 'text'),
        field('adresa', 'Prebivalište', 'text', { hint: 'Ulica i broj, pa mesto.' }),
      ]),
      ...inGroup('Zajam', [
        field('iznos', 'Iznos, u dinarima', 'amount'),
        field('uplata_do', 'Osnivač ga uplaćuje do', 'date'),
        field('racun', 'Račun firme na koji se uplaćuje', 'text'),
        field('svrha', 'Za šta je novac', 'text', {
          required: false,
          hint: 'Na primer: nabavka robe.',
        }),
      ]),
      ...inGroup('Vraćanje', [
        field('vracanje', 'Kada se vraća', 'select', {
          options: 'Do određenog dana\nNa zahtev osnivača',
        }),
        field('rok', 'Poslednji dan za vraćanje', 'date', { when: ON_DAY }),
        field('rok_dana', 'Koliko dana posle zahteva', 'number', {
          when: ON_CALL,
          hint: 'Kada rok nije ugovoren, zakon firmi daje najmanje dva meseca.',
        }),
        field('kamata', 'Kamata', 'select', { options: 'Bez kamate\nSa kamatom' }),
        field('stopa', 'Godišnja kamatna stopa, u procentima', 'text', {
          when: 'kamata=Sa kamatom',
          hint: 'Na primer: 5. Na kamatu koju osnivač dobije plaća se porez.',
        }),
      ]),
    ],
    body: [
      block('plain', 'Ugovorne strane:'),
      block('text', '1. {{ime}}, {{adresa}} (u daljem tekstu: Zajmodavac);'),
      block('plain', 'i'),
      block(
        'text',
        '2. {{zaglavlje_naziv}}[[, {{zaglavlje_sediste}}]][[, MB: {{zaglavlje_mb}}]][[, PIB: {{zaglavlje_pib}}]], koga zastupa {{zastupnik}}, {{funkcija}} (u daljem tekstu: Zajmoprimac).',
      ),
      block(
        'text',
        'Zajmodavac je član društva Zajmoprimca. Ugovorne strane zaključuju dana {{dokument_datum}} godine sledeći',
      ),
      block('title', 'U G O V O R\nO ZAJMU'),
      block('number', 'Broj\n{{dokument_broj}}', 'dokument_broj'),
      block('article', 'Predmet ugovora'),
      block(
        'text',
        'Zajmodavac daje Zajmoprimcu zajam u iznosu od {{iznos}} dinara[[. Namena: {{svrha}}]].',
      ),
      block('article', 'Isplata zajma'),
      block(
        'text',
        'Zajmodavac uplaćuje ceo iznos na račun Zajmoprimca {{racun}}, najkasnije {{uplata_do}} godine.',
      ),
      block('article', 'Kamata'),
      block('text', 'Zajam je bez kamate.', 'kamata=Bez kamate'),
      block(
        'text',
        'Zajmoprimac plaća kamatu po godišnjoj stopi od {{stopa}}%, od dana uplate do dana vraćanja zajma.',
        'kamata=Sa kamatom',
      ),
      block('article', 'Vraćanje zajma'),
      block('text', 'Zajmoprimac vraća zajam najkasnije {{rok}} godine.', ON_DAY),
      block(
        'text',
        'Zajmoprimac vraća zajam na pisani zahtev Zajmodavca. Rok za vraćanje, u danima od prijema zahteva: {{rok_dana}}.',
        ON_CALL,
      ),
      block(
        'text',
        'Zajmoprimac može da vrati zajam i pre roka, u celini ili u delovima. Zajam se vraća na račun Zajmodavca, u skladu sa osnivačkim aktom i ograničenjima plaćanja iz Zakona o privrednim društvima.',
      ),
      block('article', 'Izmene ugovora'),
      block('text', 'Ovaj ugovor se menja samo u pisanom obliku, uz potpis obe strane.'),
      block('article', 'Primerci ugovora'),
      COPIES,
      block(
        'signature-row',
        'ZAJMODAVAC | {{ime}}\nZAJMOPRIMAC | {{zaglavlje_naziv}} | {{funkcija}} | {{zastupnik}}',
      ),
    ],
    checks: [
      {
        field: 'rok',
        kind: 'before',
        against: 'uplata_do+1',
        when: ON_DAY,
        message: 'Dan za vraćanje nije posle dana uplate.',
      },
    ],
  },
};

const ONE = 'clanovi=Jedan član';
const MORE = 'clanovi=Više članova';

const profit: EmploymentDocument = {
  slug: 'odluka-o-isplati-dobiti',
  title: 'Odluka o isplati dobiti',
  answers: 'Kada firma članovima isplaćuje dobit.',
  description:
    'Odluka skupštine, odnosno jedinog člana društva: kolika je dobit, šta od nje pokriva gubitak i rezerve, koliko se isplaćuje, kome i do kada. Donosi se posle usvajanja godišnjeg finansijskog izveštaja.',
  category: 'Odluke',
  access: 'email',
  tags: ['dobit', 'dividenda', 'osnivač'],
  draft: true,
  lines: LINES,
  sources: [
    ['drustva', 'članovi 182, 183, 198, 200, 270 i 271'],
    ['dohodak', 'članovi 61 i 64'],
  ],
  check:
    'Najduži rok od šest meseci i obaveštenje u roku od 15 dana zakon propisuje za akcionare, a na d.o.o. se primenjuju shodno (član 183). Proverite i ograničenja plaćanja i šta kaže osnivački akt.',
  engine: {
    type: 'act.decision',
    letterhead: true,
    fields: [
      ...inGroup('Ko odlučuje', [
        field('clanovi', 'Koliko članova ima društvo', 'select', {
          options: 'Jedan član\nViše članova',
        }),
        field('sednica', 'Dan sednice skupštine', 'date', { when: MORE }),
      ]),
      ...inGroup('Dobit', [
        field('godina', 'Za koju poslovnu godinu', 'year'),
        field('dobit', 'Dobit posle poreza, u dinarima', 'amount', {
          hint: 'Iz usvojenog godišnjeg finansijskog izveštaja.',
        }),
        field('gubitak', 'Za gubitak iz ranijih godina, u dinarima', 'amount', {
          required: false,
          hint: 'Gubitak se pokriva pre svake isplate. Ostavite prazno ako ga nema.',
        }),
        field('rezerve', 'Za rezerve, u dinarima', 'amount', {
          required: false,
          hint: 'Samo ako ih traži zakon ili Vaš osnivački akt.',
        }),
      ]),
      ...inGroup('Isplata', [
        field('isplata', 'Ukupno za isplatu, bruto, u dinarima', 'amount'),
        field('raspored', 'Kome i koliko', 'textarea', {
          hint: 'Jedan član u redu: ime, udeo i bruto iznos. Raspodela prati udele, osim ako osnivački akt kaže drugačije.',
        }),
        field('rok', 'Isplata najkasnije do', 'date', {
          hint: 'Najviše šest meseci od dana odluke.',
        }),
      ]),
      ...inGroup('Ko potpisuje', [
        field('potpisnik', 'Ime i prezime', 'text'),
        field('funkcija', 'Svojstvo', 'text', {
          hint: 'Na primer: jedini član društva, ili predsednik skupštine.',
        }),
      ]),
    ],
    body: [
      block(
        'preamble',
        'Na osnovu članova 183, 200. i 271. Zakona o privrednim društvima, jedini član društva {{zaglavlje_naziv}} (u daljem tekstu: Društvo), koji vrši ovlašćenja skupštine, donosi',
        ONE,
      ),
      block(
        'preamble',
        'Na osnovu članova 183, 200. i 271. Zakona o privrednim društvima, skupština društva {{zaglavlje_naziv}} (u daljem tekstu: Društvo) na sednici održanoj {{sednica}} godine donosi',
        MORE,
      ),
      block('title', 'O D L U K U\nO RASPODELI I ISPLATI DOBITI'),
      block(
        'point',
        'Po usvojenom godišnjem finansijskom izveštaju za {{godina}}. godinu, dobit Društva posle oporezivanja iznosi {{dobit}} dinara.',
      ),
      block(
        'point',
        'Za pokriće gubitka iz ranijih godina raspoređuje se {{gubitak}} dinara.',
        'gubitak',
      ),
      block('point', 'Za rezerve se raspoređuje {{rezerve}} dinara.', 'rezerve'),
      block(
        'point',
        'Članovima Društva se isplaćuje ukupno {{isplata}} dinara bruto, i to:\n{{raspored}}',
      ),
      block(
        'point',
        'Društvo pri isplati obračunava i plaća porez na prihode od kapitala, a članu isplaćuje iznos umanjen za porez.',
      ),
      block('point', 'Rok za isplatu je {{rok}} godine.'),
      block(
        'point',
        'Dobit koja ovom odlukom nije raspoređena ostaje neraspoređena dobit Društva.',
      ),
      block('point', 'Ova odluka stupa na snagu danom donošenja.'),
      SIGNATURE,
    ],
    checks: [
      {
        field: 'isplata',
        kind: 'more',
        against: 'dobit',
        message:
          'To je više od dobiti za tu godinu. Ako isplaćujete i neraspoređenu dobit ranijih godina, za nju je potrebna odluka koja to kaže.',
      },
      {
        field: 'rok',
        kind: 'after',
        against: 'dokument_datum+6m',
        message: 'Rok za isplatu ne može biti duži od šest meseci od dana odluke.',
      },
      {
        field: 'rok',
        kind: 'before',
        against: 'dokument_datum',
        message: 'Rok za isplatu je pre datuma odluke.',
      },
    ],
  },
};

const authority: EmploymentDocument = {
  slug: 'ovlascenje',
  title: 'Ovlašćenje',
  answers: 'Kada neko treba nešto da uradi ili preuzme u ime firme.',
  description:
    'Ovlašćenje osobi da u ime firme preda, preuzme ili potpiše ono što navedete. Za potpisivanje ugovora koji se overava kod javnog beležnika, i potpis na ovlašćenju mora da bude overen.',
  category: 'Obrasci',
  access: 'email',
  tags: ['ovlašćenje', 'punomoćje'],
  draft: true,
  lines: LINES,
  sources: [['obligacije', 'članovi 89 do 91']],
  check:
    'Banka, Poreska uprava i APR za neke radnje traže svoj obrazac ili ovlašćenje u svom sistemu. Na strani to ne piše, jer nije nađen propis koji bi važio za sve.',
  engine: {
    type: 'statement.authorization',
    letterhead: true,
    fields: [
      ...inGroup('Koga ovlašćujete', [
        field('ime', 'Ime i prezime', 'text'),
        field('dokument', 'Broj lične karte ili pasoša', 'text', {
          required: false,
          hint: 'Samo ako ga traži onaj kome ovlašćenje ide.',
        }),
      ]),
      ...inGroup('Za šta', [
        field('radnje', 'Šta sme da uradi', 'textarea', {
          hint: 'Jedna radnja u redu, što tačnije. Menica, jemstvo, poravnanje i odricanje od prava moraju posebno da se navedu.',
        }),
        field('kod', 'Kod koga', 'text', {
          required: false,
          hint: 'Na primer: naziv banke, pošte ili druge firme.',
        }),
      ]),
      ...inGroup('Do kada važi', [
        field('trajanje', 'Trajanje', 'select', {
          options: 'Samo za ovu priliku\nDo određenog dana\nDo opoziva',
        }),
        field('do', 'Poslednji dan', 'date', { when: 'trajanje=Do određenog dana' }),
      ]),
      ...SIGNER,
    ],
    body: [
      block('title', 'O V L A Š Ć E NJ E'),
      block(
        'text',
        '{{zaglavlje_naziv}} ovlašćuje: {{ime}}[[, broj lične isprave {{dokument}}]], da u njeno ime i za njen račun[[, kod: {{kod}},]] preduzme sledeće:',
      ),
      block('numbered-sub', '{{radnje}}'),
      block(
        'text',
        'Ovlašćenje važi samo za ovu priliku i prestaje kada navedene radnje budu obavljene.',
        'trajanje=Samo za ovu priliku',
      ),
      block('text', 'Ovlašćenje važi do {{do}} godine.', 'trajanje=Do određenog dana'),
      block('text', 'Ovlašćenje važi do pisanog opoziva.', 'trajanje=Do opoziva'),
      block('text', 'Ovlašćena osoba ne može ovo ovlašćenje da prenese na drugoga.'),
      SIGNATURE,
    ],
    checks: [
      {
        field: 'do',
        kind: 'before',
        against: 'dokument_datum',
        when: 'trajanje=Do određenog dana',
        message: 'Poslednji dan je pre datuma ovlašćenja.',
      },
    ],
  },
};

const AML = ['pranje novca', 'računovodstvo'];

const risk: EmploymentDocument = {
  slug: 'analiza-rizika-pranje-novca',
  title: 'Analiza rizika od pranja novca',
  answers: 'Kada vodite knjige drugima i morate da imate svoju analizu rizika.',
  description:
    'Pisana analiza koju svaki pružalac računovodstvenih usluga mora da ima i da redovno ažurira: za celo poslovanje i za svaku grupu klijenata. Ovo je kostur koji dopunjujete svojim podacima.',
  category: 'Obrasci',
  access: 'email',
  tags: AML,
  draft: true,
  lines: LINES,
  sources: [
    ['pranje', 'članovi 4, 6 do 8, 35, 47, 90 i 95'],
    ['pranje-pravilnik', 'članovi 2 i 4'],
  ],
  check:
    'Smernice nadzornog organa za računovođe (Uprava za sprečavanje pranja novca) nisu nađene u Pravno-informacionom sistemu. Uporedite ovaj kostur sa njima pre objave.',
  engine: {
    type: 'regulation.policy',
    letterhead: true,
    fields: [
      ...inGroup('Vaša firma', [
        field('ovlasceno', 'Ovlašćeno lice za sprečavanje pranja novca', 'text'),
        field('zamenik', 'Njegov zamenik', 'text', { required: false }),
        field('klijenata', 'Koliko klijenata imate', 'number'),
        field('usluge', 'Koje usluge pružate', 'textarea', {
          hint: 'Na primer: vođenje knjiga, obračun zarada, poreske prijave, osnivanje firmi.',
        }),
      ]),
      ...inGroup('Vaši klijenti', [
        field('delatnosti', 'Čime se klijenti najviše bave', 'textarea'),
        field('strani', 'Klijenti sa stranim vlasnikom ili poslom sa inostranstvom', 'textarea', {
          hint: 'Koliko ih je i iz kojih država. Upišite „nema” ako ih nema.',
        }),
        field('gotovina', 'Klijenti koji rade sa mnogo gotovine', 'textarea', {
          hint: 'Upišite „nema” ako ih nema.',
        }),
        field('pristup', 'Kako klijent postaje Vaš klijent', 'select', {
          options: 'Lično, u kancelariji\nNa daljinu\nI lično i na daljinu',
        }),
      ]),
      ...inGroup('Zaključak', [
        field('ocena', 'Rizik celog poslovanja', 'select', { options: 'Nizak\nSrednji\nVisok' }),
        field('razlog', 'Zašto', 'textarea'),
        field('azuriranje', 'Sledeće ažuriranje najkasnije', 'date', {
          hint: 'Zakon traži redovno ažuriranje, a rok određujete sami.',
        }),
      ]),
      ...SIGNER,
    ],
    body: [
      block('title', 'ANALIZA RIZIKA\nOD PRANJA NOVCA I FINANSIRANJA TERORIZMA'),
      block(
        'text',
        '{{zaglavlje_naziv}} (u daljem tekstu: Obveznik) izrađuje ovu analizu na osnovu člana 6. Zakona o sprečavanju pranja novca i finansiranja terorizma. Analiza obuhvata i rizik od finansiranja širenja oružja za masovno uništenje.',
      ),
      block('subsection', 'Obveznik'),
      block(
        'text',
        'Broj klijenata: {{klijenata}}. Ovlašćeno lice: {{ovlasceno}}[[. Zamenik: {{zamenik}}]].',
      ),
      block('text', 'Usluge koje Obveznik pruža:'),
      block('dash', '{{usluge}}'),
      block('subsection', 'Rizik celog poslovanja'),
      block(
        'table',
        'Vrsta rizika :44 | Šta Obveznik ima :130\nRizik stranke | {{delatnosti}}\nGeografski rizik | {{strani}}\nRizik transakcije | {{gotovina}}\nRizik usluge | Klijent se prihvata: {{pristup}}.',
      ),
      block('text', 'Rizik celog poslovanja je ocenjen kao: {{ocena}}. Obrazloženje: {{razlog}}'),
      block('subsection', 'Grupe klijenata i kategorije rizika'),
      block('text', 'Svaki klijent se svrstava u jednu kategoriju. Kada pripada u dve, važi viša.'),
      block(
        'table',
        'Kategorija :30 | Ko u nju spada :84 | Šta Obveznik radi :60\nNizak | Javni organ sa javno dostupnim podacima; društvo kotirano na berzi; drugi klijent iz člana 4. Pravilnika, ako nacionalna procena rizika ne kaže drugačije. | Pojednostavljene radnje i mere.\nSrednji | Svaki klijent koji nije u druge dve kategorije. | Opšte radnje i mere.\nVisok | Funkcioner i njegov uži krug; klijent iz člana 2. Pravilnika; klijent čije poslovanje ne odgovara onome što je prijavio. | Pojačane radnje i mere.',
      ),
      block(
        'text',
        'U visok rizik po članu 2. Pravilnika, između ostalih, spadaju: jednočlano društvo sa minimalnim kapitalom u trgovini na veliko, konsaltingu, marketingu, IT uslugama ili delatnostima povezanim sa građevinom; posao sa licem koje pozajmljuje novac; otkup sekundarnih sirovina; reeksport; promet zlata i umetničkih dela.',
      ),
      block('subsection', 'Klijenti po grupama'),
      block(
        'table',
        'Grupa klijenata :74 | Broj :20 | Kategorija :30 | Razlog :50\n1. | | |\n2. | | |\n3. | | |\n4. | | |\n5. | | |',
      ),
      block('subsection', 'Mere'),
      block(
        'dash',
        'Pre početka saradnje Obveznik utvrđuje i proverava identitet klijenta, njegovog zastupnika i stvarnog vlasnika.\nPribavlja podatke o svrsi saradnje, delatnosti klijenta i, kada je potrebno, poreklu imovine.\nPrati poslovanje klijenta i poredi ga sa onim što je klijent prijavio.\nAko ove radnje ne mogu da se obave, saradnja se ne uspostavlja, a postojeća se raskida, i o tome se sastavlja službena beleška.\nKada postoji sumnja, ovlašćeno lice obaveštava Upravu za sprečavanje pranja novca, a klijentu se o tome ništa ne govori.',
      ),
      block('subsection', 'Ažuriranje'),
      block(
        'text',
        'Obveznik ovu analizu ažurira najkasnije {{azuriranje}} godine, i ranije ako se promene usluge, klijenti ili propisi. Na zahtev nadležnog organa dostavlja je u roku od tri dana.',
      ),
      SIGNATURE,
    ],
    checks: [
      {
        field: 'azuriranje',
        kind: 'after',
        against: 'dokument_datum+12m',
        message: 'To je više od godinu dana. Zakon traži da se analiza ažurira redovno.',
      },
    ],
  },
};

const client: EmploymentDocument = {
  slug: 'upitnik-za-novog-klijenta-pranje-novca',
  title: 'Upitnik za novog klijenta, sprečavanje pranja novca',
  answers: 'Kada kao računovođa prihvatate novog klijenta.',
  description:
    'Prazan upitnik koji novi klijent popunjava pre početka saradnje: firma, zastupnik, stvarni vlasnik, funkcioner i poreklo novca. Lični podaci se upisuju rukom, a ne na ovoj strani.',
  category: 'Obrasci',
  access: 'email',
  tags: AML,
  draft: true,
  lines: LINES,
  sources: [['pranje', 'članovi 7, 8, 25, 38, 95 i 99']],
  check:
    'Član 95 kaže da se podaci čuvaju pet godina, a kaznena odredba u članu 117 i dalje pominje deset. U upitniku stoji pet.',
  engine: {
    type: 'statement.declaration',
    letterhead: true,
    fields: [
      ...inGroup('Novi klijent', [
        field('klijent', 'Naziv firme', 'text'),
        field('usluga', 'Koju uslugu traži', 'text', { hint: 'Na primer: vođenje knjiga.' }),
      ]),
      ...inGroup('Ko prima upitnik', [
        field('primio', 'Ime i prezime', 'text', {
          hint: 'Osoba iz Vaše firme koja proverava podatke.',
        }),
      ]),
    ],
    body: [
      block('title', 'UPITNIK ZA NOVOG KLIJENTA'),
      block(
        'text',
        'Upitnik se popunjava pre početka saradnje, na osnovu Zakona o sprečavanju pranja novca i finansiranja terorizma. Bez ovih podataka saradnja ne može da počne.',
      ),
      block('point', 'Firma.'),
      block(
        'table',
        'Podatak :64 | Odgovor :110\nPoslovno ime i pravna forma | {{klijent}}\nSedište i adresa | \nMatični broj i PIB | \nDelatnost i čime se firma stvarno bavi | \nUsluga koja se traži | {{usluga}}\nNajveći kupci i dobavljači, i države iz kojih su | \nPlaćanje gotovinom, približan deo prometa | ',
      ),
      block('point', 'Zastupnik.'),
      block(
        'table',
        'Podatak :64 | Odgovor :110\nIme i prezime | \nDatum i mesto rođenja | \nPrebivalište ili boravište | \nJMBG | \nVrsta i broj lične isprave, ko ju je izdao i kada | ',
      ),
      block('point', 'Stvarni vlasnici.'),
      block(
        'table',
        'Ime i prezime :54 | Datum i mesto rođenja :44 | Prebivalište :50 | Udeo :26\n1. | | |\n2. | | |\n3. | | |',
      ),
      block(
        'text',
        'Uz upitnik se prilaže izvod iz registra koji nije stariji od šest meseci i akt o osnivanju. Članovi najvišeg rukovodstva: ________________________________________________',
      ),
      block('point', 'Funkcioner.'),
      block(
        'plain',
        'Da li je zastupnik ili stvarni vlasnik funkcioner, član uže porodice funkcionera ili njegov bliži saradnik?\n[  ] Ne     [  ] Da: ______________________________________________',
      ),
      block('point', 'Novac.'),
      block(
        'table',
        'Pitanje :64 | Odgovor :110\nOdakle je početni kapital firme | \nOdakle su zajmovi vlasnika, ako ih ima | \nSvrha saradnje i koliko se očekuje da traje | ',
      ),
      block('point', 'Izjava.'),
      block(
        'text',
        'Klijent izjavljuje da su podaci tačni i da će svaku promenu javiti bez odlaganja. {{zaglavlje_naziv}} podatke koristi samo za obaveze iz zakona i čuva ih pet godina od prestanka saradnje.',
      ),
      block(
        'signature-row',
        'KLIJENT | {{klijent}}\nPODATKE PROVERIO | {{zaglavlje_naziv}} | {{primio}}',
      ),
      block(
        'plain',
        'Kategorija rizika: [  ] nizak     [  ] srednji     [  ] visok     Datum: ______________',
      ),
    ],
  },
};

export const BUSINESS_DOCUMENTS: readonly EmploymentDocument[] = [
  reminder,
  employment,
  setoff,
  assignment,
  loan,
  profit,
  authority,
  risk,
  client,
];

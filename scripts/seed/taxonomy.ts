import type { Payload } from 'payload';
import { PLACEHOLDER, placeholder, richText, richTextWithHeadings, upsert } from './helpers';
import { LJILJANA, VELJKO } from '@/lib/people';

export interface TaxonomyIds {
  categories: Record<string, string | number>;
  series: Record<string, string | number>;
  authors: Record<string, string | number>;
  /** The people who teach a training; today only Veljko. */
  instructors: Record<string, string | number>;
  industries: Record<string, string | number>;
  glossary: Record<string, string | number>;
}

const CATEGORIES: { site: string; slug: string; name: string; description: string }[] = [
  {
    site: 'www',
    slug: 'porezi',
    name: 'Porezi',
    description: 'Šta se plaća, kada i po kom osnovu.',
  },
  { site: 'www', slug: 'osnivanje', name: 'Osnivanje', description: 'Od odluke do prvog računa.' },
  {
    site: 'www',
    slug: 'pausal',
    name: 'Paušal',
    description: 'Paušalno oporezivanje, od rešenja do limita.',
  },
  { site: 'www', slug: 'pdv', name: 'PDV', description: 'Prag, prijave i najčešće greške.' },
  {
    site: 'www',
    slug: 'zaposleni',
    name: 'Zaposleni',
    description: 'Zarade, prijave i obaveze poslodavca.',
  },
  {
    site: 'liro',
    slug: 'proizvod',
    name: 'Proizvod',
    description: 'Šta je novo u Liro Business Apps.',
  },
  {
    site: 'liro',
    slug: 'za-knjigovodje',
    name: 'Za knjigovođe',
    description: 'Kako Liro Business Apps radi sa kancelarijom.',
  },
  {
    site: 'intelligence',
    slug: 'analitika',
    name: 'Analitika',
    description: 'Kako se brojevi prevode u odluku.',
  },
  {
    site: 'insights',
    slug: 'izvestaji',
    name: 'Izveštaji',
    description: 'Kako se čita ono što je u knjigama.',
  },
  {
    site: 'akademija',
    slug: 'ucenje',
    name: 'Učenje',
    description: 'Materijali i pripreme za kurseve.',
  },
];

const SERIES: { site: string; slug: string; name: string; description: string }[] = [
  {
    site: 'www',
    slug: 'prva-godina-firme',
    name: 'Prva godina firme',
    description: 'Serija tekstova koja prati prvih dvanaest meseci posle osnivanja.',
  },
  {
    site: 'www',
    slug: 'petak-pitanja',
    name: 'Petak pitanja',
    description: 'Jedno pitanje čitaoca nedeljno, sa odgovorom koji ima osnov.',
  },
  {
    site: 'insights',
    slug: 'citanje-bilansa',
    name: 'Čitanje bilansa',
    description: 'Red po red kroz bilans, bez žargona.',
  },
];

const INDUSTRIES: {
  slug: string;
  name: string;
  code: string;
  summary: string;
  vatNotes: string;
  fiscalization: boolean;
  specifics: string[];
  mistakes: string[];
}[] = [
  {
    slug: 'it-i-programiranje',
    name: 'IT i programiranje',
    code: '62.01',
    summary:
      'Najčešće paušal ili preduzetnik sa knjigama, uglavnom sa prihodom iz inostranstva i bez PDV-a u Srbiji.',
    vatNotes: 'Usluga stranom licu najčešće nije predmet PDV-a u Srbiji, ali ulazi u prag.',
    fiscalization: false,
    specifics: [
      'Prihod iz inostranstva ulazi u limit za paušal i u prag za PDV, iako se PDV ne obračunava.',
      'Kurs po kom se priznaje prihod je kurs na dan naplate, ne na dan fakture.',
    ],
    mistakes: [
      'Test samostalnosti se ne gleda unapred, pa se posle rešava kroz doplatu.',
      'Ugovor je na engleskom i bez datuma usluge, pa se ne zna kojoj godini prihod pripada.',
    ],
  },
  {
    slug: 'ugostiteljstvo',
    name: 'Ugostiteljstvo',
    code: '56.10',
    summary:
      'Fiskalni računi, dnevni izveštaji i zalihe. Mesto gde se najviše gubi na nerazvrstanim troškovima.',
    vatNotes: 'Hrana i bezalkoholna pića najčešće idu po posebnoj stopi, alkohol po opštoj.',
    fiscalization: true,
    specifics: [
      'Svaki dan ima svoj izveštaj, i svaki izveštaj ulazi u knjige.',
      'Normativi određuju koliko se zaliha troši, pa bez njih nema tačnog rezultata.',
    ],
    mistakes: [
      'Gotovina iz kase se uzima bez evidencije, pa kasa i knjige ne govore isto.',
      'Reprezentacija i trošak kuhinje se mešaju, pa se poreski bilans ispravlja posle.',
    ],
  },
  {
    slug: 'trgovina-na-internetu',
    name: 'Trgovina na internetu',
    code: '47.91',
    summary:
      'Zalihe, povraćaji i više kanala prodaje. Usaglašavanje platnog prometa je glavni posao.',
    vatNotes:
      'Prodaja fizičkim licima u inostranstvo ima svoj režim; prag se gleda na sve prihode.',
    fiscalization: true,
    specifics: [
      'Svaki kanal prodaje ima svoju proviziju i svoj izveštaj, i sve to ide u knjige.',
      'Povraćaji umanjuju prihod u mesecu u kom su priznati, ne u mesecu prodaje.',
    ],
    mistakes: [
      'Provizija platnog posrednika se ne knjiži, pa prihod izgleda manji nego što je.',
      'Zalihe se ne popisuju, pa se marža ne može izračunati.',
    ],
  },
  {
    slug: 'gradjevinarstvo',
    name: 'Građevinarstvo',
    code: '43.21',
    summary:
      'Privremene situacije, podizvođači i dug ciklus naplate. Prihod se priznaje po izvršenom, ne po naplaćenom.',
    vatNotes: 'Promet u građevinarstvu često ide uz obavezu primaoca da obračuna PDV.',
    fiscalization: false,
    specifics: [
      'Situacija je osnov za prihod, i mora biti potpisana sa obe strane.',
      'Podizvođači se evidentiraju po ugovoru, inače trošak nema osnov.',
    ],
    mistakes: [
      'Avans se knjiži kao prihod, pa rezultat meseca nije tačan.',
      'Interni obračun poreza se zaboravi, pa prijava ide sa greškom.',
    ],
  },
  {
    slug: 'frizerske-i-kozmeticke-usluge',
    name: 'Frizerske i kozmetičke usluge',
    code: '96.02',
    summary:
      'Paušal, fiskalni računi i mali broj zaposlenih. Najviše pitanja je oko zakupa i opreme.',
    vatNotes:
      'Usluge idu po opštoj stopi kada postoji obaveza PDV-a; paušalac najčešće nije obveznik.',
    fiscalization: true,
    specifics: [
      'Zakup prostora od fizičkog lica nosi obavezu obračuna poreza po odbitku.',
      'Oprema iznad propisanog iznosa se ne knjiži kao trošak odjednom.',
    ],
    mistakes: [
      'Zakup se plaća bez ugovora, pa nema osnova ni za trošak ni za prijavu.',
      'Rad bez prijave radnika je rizik koji se ne meri novcem.',
    ],
  },
  {
    slug: 'konsalting-i-usluge',
    name: 'Konsalting i usluge',
    code: '70.22',
    summary:
      'Male firme bez zaliha, sa jasnim prihodom i troškom. Pitanje je obično paušal ili knjige.',
    vatNotes: 'Prag za PDV se puni brže nego što vlasnik očekuje kada su klijenti u Srbiji.',
    fiscalization: false,
    specifics: [
      'Prihod se priznaje po izvršenoj usluzi, bez obzira na rok plaćanja.',
      'Putni troškovi se priznaju uz nalog za put i obračun.',
    ],
    mistakes: [
      'Troškovi vlasnika i firme se mešaju, pa poreski bilans gubi vreme na ispravke.',
      'Prag za PDV se primeti kada je već prekoračen.',
    ],
  },
];

/**
 * The Rečnik, in the shape round 7c settled on.
 *
 * `body` is the definition: two to four plain sentences, which the term page
 * prints straight under the heading. `alsoCalled` is every other name the
 * term is looked for under, misspellings and form codes included, and it
 * feeds the search keywords. `draft` marks a term Veljko has not read yet:
 * the seed writes it unpublished and leaves it for him.
 */
const GLOSSARY: {
  term: string;
  slug: string;
  oneLiner: string;
  body: string[];
  alsoCalled?: string[];
  appearsIn?: { what: string; href?: string }[];
  hasDeadline?: boolean;
  legalBasis?: string;
  draft?: boolean;
}[] = [
  {
    term: 'Bruto bilans',
    slug: 'bruto-bilans',
    oneLiner: 'Spisak svih konta sa stanjem, iz kog se vidi gde je firma u tom trenutku.',
    body: [
      'Bruto bilans je tabela svih konta sa početnim stanjem, prometom i završnim stanjem. Iz njega se izvode i bilans stanja i bilans uspeha.',
      'Kada tražimo bruto bilans pre ponude, tražimo ga zato što iz njega vidimo stvarnu količinu posla, a ne procenu.',
    ],
  },
  {
    term: 'Paušalno oporezivanje',
    slug: 'pausalno-oporezivanje',
    oneLiner:
      'Porez i doprinosi se plaćaju po rešenju, u istom iznosu svakog meseca, bez vođenja knjiga.',
    body: [
      'Osnovica se određuje po delatnosti i opštini, a ne po tome koliko je zaista zarađeno. Zato je paušal predvidiv, i zato prestaje da se isplati kada troškovi postanu veliki.',
      'Paušalac vodi knjigu o ostvarenom prometu i prati limit prihoda. Prelazak limita znači knjige od sledeće godine.',
    ],
  },
  {
    term: 'PDV prag',
    slug: 'pdv-prag',
    oneLiner:
      'Iznos prometa u poslednjih dvanaest meseci posle kog se firma mora prijaviti za PDV.',
    body: [
      'Prag se gleda unazad, na dvanaest meseci, i uključuje promet koji se ne oporezuje PDV-om. Zato i firma koja radi samo za inostranstvo može doći do praga.',
      'Prijava se podnosi u propisanom roku od dana kada je prag prekoračen.',
    ],
  },
  {
    term: 'Amortizacija',
    slug: 'amortizacija',
    oneLiner: 'Trošak opreme se priznaje kroz više godina, onoliko koliko se oprema koristi.',
    body: [
      'Laptop kupljen u januaru nije ceo trošak januara. Amortizacija raspoređuje trošak na period korišćenja, pa rezultat meseca ima smisla.',
      'Za porez postoje propisane grupe i stope, koje se razlikuju od onih u knjigama.',
    ],
  },
  {
    term: 'Porez po odbitku',
    slug: 'porez-po-odbitku',
    oneLiner: 'Porez koji isplatilac obračuna i plati umesto primaoca, pre same isplate.',
    body: [
      'Najčešće se javlja kod zakupa od fizičkog lica, ugovora o delu i autorskog ugovora. Prijava ide pre isplate, ne posle.',
      'Ako prijava nije podneta, isplata je izvršena bez osnova i to se vidi na kontroli.',
    ],
  },
  {
    term: 'Test samostalnosti',
    slug: 'test-samostalnosti',
    oneLiner:
      'Devet kriterijuma po kojima se proverava da li je preduzetnik zaista samostalan ili radi kao zaposleni.',
    body: [
      'Ispunjenih pet ili više kriterijuma znači da se prihod oporezuje drugačije, i da nalogodavac ima obavezu.',
      'Test se gleda pre potpisivanja ugovora, zato što se posle potpisa menja mnogo teže.',
    ],
  },
  {
    term: 'Likvidnost',
    slug: 'likvidnost',
    oneLiner: 'Da li firma u datom trenutku ima čime da plati ono što je dospelo.',
    body: [
      'Firma može biti profitabilna i nelikvidna u isto vreme. Profit je rezultat perioda, likvidnost je stanje na dan.',
      'Zato izveštaj uvek pokazuje i rezultat i stanje gotovine i potraživanja.',
    ],
  },
  {
    term: 'Potraživanja',
    slug: 'potrazivanja',
    oneLiner: 'Novac koji je zarađen i fakturisan, ali još nije naplaćen.',
    body: [
      'Veliki prihod sa velikim potraživanjima znači da je posao završen, a novac još kod klijenta.',
      'Starost potraživanja je prvi broj koji gledamo u izveštaju, pre nego profit.',
    ],
  },
  {
    term: 'Bilans uspeha',
    slug: 'bilans-uspeha',
    oneLiner: 'Pregled prihoda i troškova za period, čiji je rezultat profit ili gubitak.',
    body: [
      'Bilans uspeha govori šta se dogodilo tokom perioda. Bilans stanja govori gde je firma na poslednji dan tog perioda.',
      'Oba se čitaju zajedno, inače se dobija pola slike.',
    ],
  },
  {
    term: 'Fiskalizacija',
    slug: 'fiskalizacija',
    oneLiner:
      'Obaveza da se svaka prodaja fizičkom licu evidentira kroz fiskalni račun u realnom vremenu.',
    body: [
      'Obaveza se vezuje za delatnost i za kupca, ne za pravnu formu. Paušalac koji prodaje fizičkim licima je najčešće u obavezi.',
      'Dnevni i periodični izveštaji iz kase su deo knjigovodstvene dokumentacije.',
    ],
  },
  {
    term: 'Bilans stanja',
    slug: 'bilans-stanja',
    oneLiner: 'Slika jednog dana: šta firma ima i odakle joj to.',
    body: [
      'Bilans stanja pokazuje šta firma ima i odakle joj to, na jedan dan, najčešće 31.12. Na jednoj strani je imovina: oprema, zalihe, potraživanja od kupaca i novac.',
      'Na drugoj su izvori te imovine: kapital vlasnika i obaveze prema dobavljačima, bankama i državi. Obe strane uvek imaju isti zbir.',
      'Bilans uspeha pokazuje prihode i rashode za celu godinu, a bilans stanja je slika jednog dana.',
    ],
    alsoCalled: ['aktiva i pasiva', 'imovina i obaveze', 'stanje firme'],
    appearsIn: [
      { what: 'Godišnji finansijski izveštaji koji se predaju APR-u' },
      { what: 'Kako se čita bilans', href: 'https://konfirs.com/kako-citati-bilans' },
    ],
    legalBasis: 'U skladu sa zakonom kojim se uređuje računovodstvo.',
    draft: true,
  },
  {
    term: 'Završni račun',
    slug: 'zavrsni-racun',
    oneLiner: 'Naziv iz prakse za godišnje finansijske izveštaje koji se predaju APR-u.',
    body: [
      'Završni račun je naziv koji se u praksi koristi za godišnje finansijske izveštaje: bilans stanja, bilans uspeha i ostale izveštaje koje firma posle kraja godine predaje Agenciji za privredne registre.',
      'Šta se predaje i do kog roka zavisi od veličine firme, u skladu sa zakonom kojim se uređuje računovodstvo. Rokove za tekuću godinu vidite u Kalendaru rokova.',
    ],
    alsoCalled: [
      'finansijski izveštaj',
      'finansiski izveštaj',
      'godišnji finansijski izveštaj',
      'GFI',
      'izveštaj za APR',
    ],
    appearsIn: [{ what: 'Predaja Agenciji za privredne registre' }],
    hasDeadline: true,
    legalBasis: 'U skladu sa zakonom kojim se uređuje računovodstvo.',
    draft: true,
  },
  {
    term: 'PPP-PD',
    slug: 'ppp-pd',
    oneLiner:
      'Prijava poreza i doprinosa po odbitku, koju isplatilac podnosi najkasnije na dan isplate.',
    body: [
      'PPP-PD je pojedinačna poreska prijava o obračunatom porezu i doprinosima po odbitku. Podnosi je onaj ko isplaćuje, najčešće poslodavac, za svaku isplatu na koju se plaćaju porez i doprinosi po odbitku: zaradu, naknadu po ugovoru o delu, autorski honorar i slično.',
      'Podnosi se elektronski, Poreskoj upravi, najkasnije na dan isplate.',
    ],
    alsoCalled: ['PPPD', 'PPD', 'PP PD', 'PPP PD', 'pojedinačna poreska prijava'],
    appearsIn: [{ what: 'Obrazac PPP-PD, Poreska uprava' }, { what: 'Svaka isplata zarade' }],
    hasDeadline: true,
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dohodak građana.',
    draft: true,
  },
  {
    term: 'PDV',
    slug: 'pdv',
    oneLiner:
      'Porez na dodatu vrednost: plaća ga krajnji kupac, a firma ga naplaćuje i predaje državi.',
    body: [
      'PDV je porez koji se dodaje na cenu robe i usluga. Firma koja je u sistemu PDV-a obračunava ga na svoje račune, a od toga odbija PDV koji je platila dobavljačima i razliku plaća državi, ili je traži nazad.',
      'Opšta stopa je 20%, a za deo robe i usluga važi posebna stopa od 10%. Ko ulazi u sistem PDV-a i kada, zavisi od prometa: vidite PDV prag.',
    ],
    alsoCalled: ['porez na dodatu vrednost', 'pdv obveznik', 'ulazak u pdv'],
    appearsIn: [{ what: 'Kalkulator praga za PDV', href: '/kalkulatori/pdv-prag' }],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dodatu vrednost.',
    draft: true,
  },
  {
    term: 'Prethodni porez',
    slug: 'prethodni-porez',
    oneLiner: 'PDV koji je firma platila dobavljačima i koji odbija od svog PDV-a.',
    body: [
      'Kada firma u sistemu PDV-a kupi robu ili uslugu, PDV sa ulazne fakture je prethodni porez. Za njega umanjuje PDV koji duguje državi.',
      'Pravo na odbitak postoji samo za nabavke koje služe poslovanju i samo na osnovu ispravne fakture, za domaće nabavke one koja je prihvaćena u SEF-u.',
    ],
    alsoCalled: ['ulazni pdv', 'odbitak pdv', 'pdv na ulazu'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dodatu vrednost.',
    draft: true,
  },
  {
    term: 'SEF',
    slug: 'sef',
    oneLiner:
      'Sistem elektronskih faktura: državni sistem preko kog firme šalju i primaju fakture.',
    body: [
      'SEF je sistem Ministarstva finansija preko kog firme jedna drugoj i državi šalju elektronske fakture. Faktura koja nije prošla kroz SEF, a morala je, ne daje kupcu pravo na odbitak PDV-a.',
      'Kupac fakturu prihvata ili odbija u SEF-u, u zakonskom roku. Iz SEF-a se vidi i evidencija PDV-a.',
    ],
    alsoCalled: ['e-faktura', 'elektronska faktura', 'sistem elektronskih faktura', 'efaktura'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje elektronsko fakturisanje.',
    draft: true,
  },
  {
    term: 'Poreski bilans',
    slug: 'poreski-bilans',
    oneLiner: 'Obračun kojim se dobit iz knjiga pretvara u osnovicu za porez na dobit.',
    body: [
      'Dobit iz bilansa uspeha nije isto što i osnovica za porez. Poreski bilans ispravlja dobit za rashode koje zakon ne priznaje i prihode koji se ne oporezuju, pa se tek na tako dobijen iznos računa porez.',
      'Predaje se Poreskoj upravi zajedno sa poreskom prijavom, u roku od 180 dana od kraja godine.',
    ],
    alsoCalled: ['PB1', 'poreska prijava za porez na dobit', 'PDP'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dobit pravnih lica.',
    draft: true,
  },
  {
    term: 'Porez na dobit',
    slug: 'porez-na-dobit',
    oneLiner: 'Porez koji firma plaća na dobit, po stopi od 15%.',
    body: [
      'Firma plaća porez na dobit na osnovicu iz poreskog bilansa. Tokom godine plaća mesečne akontacije, a posle predaje poreskog bilansa doplaćuje razliku ili joj se preplata vraća ili prenosi.',
      'Preduzetnici ne plaćaju porez na dobit nego porez na prihode od samostalne delatnosti.',
    ],
    alsoCalled: ['porez na profit', 'akontacija poreza na dobit', 'PDP'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dobit pravnih lica.',
    draft: true,
  },
  {
    term: 'Likvidacija',
    slug: 'likvidacija',
    oneLiner: 'Uredno zatvaranje firme koja može da plati sve što duguje.',
    body: [
      'Likvidacija je postupak u kome firma prodaje imovinu, plaća sve obaveze i ono što ostane deli vlasnicima, a zatim se briše iz registra. Traje najmanje oko četiri meseca, jer oglas poveriocima stoji 90 dana.',
      'Firma koja ne može da plati svoje obaveze ne ide u likvidaciju nego u stečaj.',
    ],
    alsoCalled: [
      'zatvaranje firme',
      'gašenje firme',
      'brisanje firme',
      'zatvoriti doo',
      'ugasiti firmu',
    ],
    appearsIn: [{ what: 'Likvidacija privrednog društva', href: '/likvidacija' }],
    legalBasis: 'U skladu sa zakonom kojim se uređuju privredna društva.',
    draft: true,
  },
  {
    term: 'Poreski punomoćnik',
    slug: 'poreski-punomocnik',
    oneLiner: 'Domaća firma koja za stranu kompaniju obavlja sve poslove oko PDV-a.',
    body: [
      'Strana kompanija koja u Srbiji prodaje licima koja nisu obveznici PDV-a, a nema ogranak, registruje se za PDV preko poreskog punomoćnika. On u njeno ime izdaje fakture, predaje prijave i plaća PDV.',
      'Punomoćnika odobrava Poreska uprava rešenjem, a on za te obaveze odgovara zajedno sa stranom kompanijom.',
    ],
    alsoCalled: ['poreski zastupnik', 'tax representative', 'punomoćnik za pdv'],
    appearsIn: [{ what: 'Poreski punomoćnik za strane kompanije', href: '/poreski-punomocnik' }],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dodatu vrednost.',
    draft: true,
  },
  {
    term: 'Transferne cene',
    slug: 'transferne-cene',
    oneLiner: 'Cene u poslovima između povezanih lica, koje moraju biti kao između nepovezanih.',
    body: [
      'Kada firma posluje sa povezanim licem, na primer sa matičnom firmom u inostranstvu, mora da pokaže da su cene iste kao one koje bi dogovorila nezavisna lica. To se dokazuje dokumentacijom o transfernim cenama, koja se predaje uz poreski bilans.',
      'Ako cena odstupa, poreska osnovica se ispravlja u poreskom bilansu.',
    ],
    alsoCalled: [
      'transfer pricing',
      'studija transfernih cena',
      'povezana lica',
      'princip van dohvata ruke',
    ],
    appearsIn: [{ what: 'Transferne cene sa povezanim licima', href: '/transferne-cene' }],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dobit pravnih lica.',
    draft: true,
  },
  {
    term: 'Doprinosi',
    slug: 'doprinosi',
    oneLiner:
      'Obavezna davanja na zaradu za penzijsko, zdravstveno i osiguranje za slučaj nezaposlenosti.',
    body: [
      'Na svaku zaradu plaćaju se doprinosi: deo ide iz zarade zaposlenog, a deo plaća poslodavac preko toga. Zajedno sa porezom na zarade to je razlika između neto i bruto iznosa.',
      'Koliko tačno iznose za Vaš iznos plate, vidite u kalkulatoru plate.',
    ],
    alsoCalled: ['doprinosi na platu', 'PIO', 'zdravstveno osiguranje', 'socijalno osiguranje'],
    appearsIn: [{ what: 'Kalkulator plate', href: '/kalkulatori/neto-bruto' }],
    legalBasis: 'U skladu sa zakonom kojim se uređuju doprinosi za obavezno socijalno osiguranje.',
    draft: true,
  },
  {
    term: 'IOS',
    slug: 'ios',
    oneLiner: 'Izvod otvorenih stavki: pismo kojim firme jedna drugoj potvrđuju koliko duguju.',
    body: [
      'IOS je spisak neplaćenih faktura između dve firme na jedan dan, koji jedna strana šalje drugoj da potvrdi ili ospori. Najčešće se šalje sa stanjem na 31.12., uz popis.',
      'Potvrđen IOS je dokaz da se dug i potraživanje slažu, pa je važan i za bilans i za eventualni spor.',
    ],
    alsoCalled: ['izvod otvorenih stavki', 'usaglašavanje', 'usaglašavanje potraživanja i obaveza'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje računovodstvo.',
    draft: true,
  },
  {
    term: 'Avansni račun',
    slug: 'avansni-racun',
    oneLiner: 'Račun za novac primljen pre nego što je roba isporučena ili usluga pružena.',
    body: [
      'Kada kupac plati unapred, firma u sistemu PDV-a izdaje avansni račun i na primljeni iznos obračunava PDV. Kada isporuči robu ili uslugu, izdaje konačni račun i u njemu umanjuje ono što je već obračunato kroz avans.',
      'Avansni račun nije predračun: predračun je samo ponuda za plaćanje i ne stvara poresku obavezu.',
    ],
    alsoCalled: ['avans', 'avansna faktura', 'uplata unapred'],
    legalBasis: 'U skladu sa zakonom kojim se uređuje porez na dodatu vrednost.',
    draft: true,
  },
  {
    term: 'Kompenzacija',
    slug: 'kompenzacija',
    oneLiner: 'Prebijanje međusobnih dugovanja dve firme, bez plaćanja novcem.',
    body: [
      'Kada dve firme duguju jedna drugoj, mogu da se dogovore da manji iznos prebiju sa većim. Zaključuje se pisana izjava o kompenzaciji, a preostali dug se plaća.',
    ],
    alsoCalled: ['prebijanje', 'prebijanje dugova', 'multilateralna kompenzacija', 'asignacija'],
    legalBasis: 'U skladu sa zakonom kojim se uređuju obligacioni odnosi.',
    draft: true,
  },
];

export async function seedTaxonomy(payload: Payload): Promise<TaxonomyIds> {
  const ids: TaxonomyIds = {
    categories: {},
    series: {},
    authors: {},
    instructors: {},
    industries: {},
    glossary: {},
  };
  /** Terms this run created. Only those get their related links written. */
  const freshGlossary = new Set<string>();

  for (const entry of CATEGORIES) {
    const { id } = await upsert(
      payload,
      'categories',
      {
        and: [{ site: { equals: entry.site } }, { slug: { equals: entry.slug } }],
      },
      {
        site: entry.site,
        name: entry.name,
        slug: entry.slug,
        description: entry.description,
      },
    );
    ids.categories[`${entry.site}/${entry.slug}`] = id;
  }

  for (const entry of SERIES) {
    const { id } = await upsert(
      payload,
      'series',
      {
        and: [{ site: { equals: entry.site } }, { slug: { equals: entry.slug } }],
      },
      {
        site: entry.site,
        name: entry.name,
        slug: entry.slug,
        description: entry.description,
      },
    );
    ids.series[`${entry.site}/${entry.slug}`] = id;
  }

  // One person is named on this platform and it is Veljko. An expert text is
  // signed by the licensed accountant, an answer by the business consultant;
  // see src/lib/people.ts. The biography is his to write, so it is still a
  // placeholder, and a placeholder is shown in the preview and nowhere else.
  const veljko = await upsert(
    payload,
    'authors',
    { name: { equals: VELJKO.name } },
    {
      name: VELJKO.name,
      title: VELJKO.accountant,
      answerTitle: VELJKO.consultant,
      licenses: [{ name: 'Ovlašćeni računovođa', number: VELJKO.membership }],
      bio: placeholder(
        'Kratka biografija, dve do tri rečenice, bez marketinga. Ovo je mesto za ono što čitaocu daje osnov da veruje tekstu.',
      ),
      email: VELJKO.email,
    },
  );
  ids.authors['veljko'] = veljko.id;

  // Signs nothing yet, and is here for her membership number: this list is
  // the one place a number is kept, and the team on "O nama" reads it.
  const ljiljana = await upsert(
    payload,
    'authors',
    { name: { equals: LJILJANA.name } },
    {
      name: LJILJANA.name,
      title: LJILJANA.accountant,
      licenses: [{ name: 'Ovlašćeni računovođa', number: LJILJANA.membership }],
    },
  );
  ids.authors['ljiljana'] = ljiljana.id;

  // The same person, as the one who stands in front of a training. A
  // predavač is not an author: an author signs a text and carries a licence
  // number, a predavač is who a learner will be listening to. No photograph:
  // one goes on the site only if Veljko puts it there himself.
  const teacher = await upsert(
    payload,
    'instructors',
    { name: { equals: VELJKO.name } },
    {
      name: VELJKO.name,
      title: VELJKO.accountant,
      bio: placeholder(
        'Dve rečenice o predavaču, za stranu obuke: šta radi i zašto baš on drži ovu obuku.',
      ),
    },
  );
  ids.instructors = { veljko: teacher.id };

  for (const entry of INDUSTRIES) {
    const { id } = await upsert(
      payload,
      'industries',
      { slug: { equals: entry.slug } },
      {
        name: entry.name,
        slug: entry.slug,
        code: entry.code,
        summary: entry.summary,
        vatNotes: entry.vatNotes,
        fiscalization: entry.fiscalization,
        specifics: richText(entry.specifics),
        typicalMistakes: richText(entry.mistakes),
        body: richTextWithHeadings([
          {
            heading: 'Kako izgleda saradnja',
            paragraphs: [
              'Prvi korak je upitnik i pogled u dosadašnje knjige. Posle toga znamo koliko posla ima mesečno i šta nedostaje iz prethodnog perioda.',
              'Sve što dogovorimo stoji u ponudi, pisano. Ništa se ne naplaćuje naknadno bez prethodne pisane potvrde.',
            ],
          },
          {
            heading: 'Šta Vam treba od dokumentacije',
            paragraphs: [
              'Izlazne i ulazne fakture, izvodi iz banke, i ako ih ima, dnevni izveštaji iz kase i evidencija zaliha.',
            ],
          },
        ]),
        placeholderNote: `${PLACEHOLDER} proveriti specifičnosti i PDV napomene sa Veljkom`,
        _status: 'published',
      },
    );
    ids.industries[entry.slug] = id;
  }

  for (const entry of GLOSSARY) {
    const { id, created } = await upsert(
      payload,
      'glossary',
      {
        and: [{ site: { equals: 'insights' } }, { slug: { equals: entry.slug } }],
      },
      {
        site: 'insights',
        term: entry.term,
        slug: entry.slug,
        oneLiner: entry.oneLiner,
        // The paragraphs are the definition, which the term page prints
        // under the heading. `body` stays for whatever a term needs beyond
        // it: examples, exceptions, the long version.
        definition: entry.body.join('\n\n'),
        alsoCalled: (entry.alsoCalled ?? []).map((text) => ({ text })),
        appearsIn: entry.appearsIn ?? [],
        hasDeadline: entry.hasDeadline === true,
        legalBasis: entry.legalBasis,
        _status: entry.draft === true ? 'draft' : 'published',
      },
    );
    ids.glossary[entry.slug] = id;
    if (created) freshGlossary.add(entry.slug);
  }

  // The related-term links are set after everything exists, so a term can
  // point at one that is seeded later in the list.
  const related: Record<string, string[]> = {
    'pausalno-oporezivanje': ['pdv-prag', 'test-samostalnosti'],
    'pdv-prag': ['pausalno-oporezivanje', 'fiskalizacija'],
    'bruto-bilans': ['bilans-uspeha', 'potrazivanja'],
    'bilans-uspeha': ['bruto-bilans', 'amortizacija', 'bilans-stanja'],
    'bilans-stanja': ['bilans-uspeha', 'zavrsni-racun'],
    'zavrsni-racun': ['bilans-stanja', 'bilans-uspeha'],
    'ppp-pd': ['porez-po-odbitku'],
    likvidnost: ['potrazivanja', 'bilans-uspeha'],
    potrazivanja: ['likvidnost', 'bruto-bilans'],
  };

  for (const [slug, targets] of Object.entries(related)) {
    const id = ids.glossary[slug];
    // Only a term this run created is linked; one that was already there may
    // have had its related terms chosen by hand.
    if (!id || !freshGlossary.has(slug)) continue;
    await payload.update({
      collection: 'glossary',
      id,
      data: {
        relatedTerms: targets
          .map((target) => ids.glossary[target])
          .filter((value): value is string | number => value !== undefined) as never,
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }

  return ids;
}

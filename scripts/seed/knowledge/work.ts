import type { KnowledgeDraft } from './types';

/** Otkaz, zarade i rad van radnog odnosa. */
export const WORK: KnowledgeDraft[] = [
  {
    slug: 'otkaz-i-poslednja-isplata',
    title: 'Otkaz ugovora o radu: otkazni rok, neiskorišćen odmor i poslednja isplata',
    summary:
      'Koliki je otkazni rok kada odlazi zaposleni, a koliki kada otkaz daje poslodavac, i šta mora da se isplati u roku od 30 dana od prestanka radnog odnosa.',
    topics: ['Zaposleni', 'Otkaz', 'Zarade'],
    keywords: ['otkaz', 'otkazni rok', 'prestanak radnog odnosa', 'neiskorišćen odmor', 'raskid'],
    questions: ['Šta se isplaćuje zaposlenom kada mu prestane radni odnos?'],
    sources: [['rad', 'članovi 36, 76, 121, 158, 178, 179, 180, 185, 186, 187 i 189']],
    body: `
Kada zaposleni ode, dva pitanja ne trpe odlaganje: koji je poslednji dan rada i šta mora da mu se isplati. Oba odgovora stoje u Zakonu o radu, a Vaš pravilnik i ugovor mogu da daju više, ne manje.

## Otkaz daje zaposleni

Zaposleni daje otkaz u pisanom obliku, najmanje 15 dana pre dana koji je naveo kao dan prestanka radnog odnosa. Vaš opšti akt ili ugovor o radu mogu da propišu i duži rok, ali najviše 30 dana.

## Otkaz daje poslodavac

Za otkaz mora da postoji razlog koji zakon priznaje, na primer rezultati rada i znanje, povreda radne obaveze, nepoštovanje radne discipline ili potrebe firme.

- Kada zaposleni ne ostvaruje rezultate ili nema potrebna znanja, otkazni rok je od 8 do 30 dana. Određuju ga pravilnik ili ugovor, prema stažu osiguranja, a teče od narednog dana od dostavljanja rešenja.
- Kod povrede obaveze ili discipline prvo ide pisano upozorenje, sa razlogom, činjenicama i dokazima. Zaposleni ima najmanje 8 dana da se izjasni.
- U toku probnog rada otkazni rok je najmanje pet radnih dana, i otkaz mora da se obrazloži.
- Kada je zaposleni višak, otpremnina se isplaćuje pre otkaza. Najmanji iznos izračunava [kalkulator otpremnine](/kalkulatori/otpremnina).

Otkaz je uvek pisano rešenje, sa obrazloženjem i poukom o pravnom leku. Uručuje se lično, u firmi ili na adresi zaposlenog. Ako to ne uspe, o tome se piše beleška, rešenje se stavi na oglasnu tablu i smatra se dostavljenim posle osam dana.

Trudnice, porodilje i zaposleni na odsustvu radi nege deteta posebno su zaštićeni. Pre otkaza u takvom slučaju pitajte računovođu ili advokata.

## Šta se isplaćuje

Rok je 30 dana od prestanka radnog odnosa, bez obzira na to ko je dao otkaz:

- sve neisplaćene zarade i naknade zarade do poslednjeg dana,
- druga primanja koja je zaposleni ostvario po pravilniku i ugovoru,
- naknada za neiskorišćeni godišnji odmor, u visini prosečne zarade u prethodnih 12 meseci, srazmerno broju neiskorišćenih dana.

Uz svaku isplatu ide obračun. Obračun zarade koju ste dužni da isplatite je izvršna isprava, pa zaposleni po njemu može da traži naplatu bez parnice o visini duga.
`,
  },
  {
    slug: 'minimalna-zarada',
    title: 'Minimalna zarada: kako se računa i kada sme da se isplaćuje',
    summary:
      'Minimalna cena rada se objavljuje po satu, neto. Kako se od nje dolazi do minimalne zarade, šta se na nju dodaje i koja odluka u firmi mora da postoji.',
    topics: ['Zarade', 'Zaposleni'],
    keywords: ['minimalac', 'minimalna cena rada', 'minimalna plata', 'cena rada po satu'],
    questions: ['Kako se računa minimalna zarada za mesec?'],
    sources: [
      ['rad', 'članovi 108 i 111 do 113'],
      ['cena-rada-2026', 'Službeni glasnik RS, broj 78/2025'],
      ['cena-rada-2027', 'Službeni glasnik RS, broj 75/2026'],
    ],
    body: `
Minimalna cena rada se određuje po radnom času, bez poreza i doprinosa. Utvrđuje se najkasnije do 15. septembra i važi od 1. januara naredne godine.

- Za 2026. godinu iznosi 371,00 dinar neto po satu.
- Za 2027. godinu iznosi 405,00 dinara neto po satu.

## Kako se dolazi do meseca

Cena po satu množi se brojem radnih sati u mesecu. Zato minimalna zarada nije ista svakog meseca. Na primer, za mesec sa 168 radnih sati u 2027. to je 405,00 puta 168, odnosno 68.040 dinara neto. Na to dolaze porez i doprinosi.

Primenjuje se cena koja važi za mesec u kojem se vrši isplata.

## Šta se dodaje

Zaposleni koji prima minimalnu zaradu ima pravo i na uvećanje za rad na praznik, noću i prekovremeno, i na minuli rad. Osnovica za ta uvećanja je njegova minimalna zarada. Ima pravo i na naknadu troškova, na primer za prevoz.

## Šta firma mora da ima

Minimalna zarada nije trajno rešenje po slobodnoj volji. Razlozi za njeno uvođenje utvrđuju se pravilnikom, odnosno ugovorom o radu, i firma donosi odluku. Posle šest meseci poslodavac obaveštava reprezentativni sindikat o razlozima za nastavak.
`,
  },
  {
    slug: 'nocni-i-prekovremeni-rad',
    title: 'Noćni i prekovremeni rad: ograničenja i koliko se plaća',
    summary:
      'Koliko prekovremenog rada je dozvoljeno, kada se rad smatra noćnim i za koliko se najmanje uvećava zarada, uključujući rad na praznik.',
    topics: ['Zarade', 'Zaposleni', 'Radno vreme'],
    keywords: [
      'prekovremeno',
      'prekovremeni sati',
      'noćna smena',
      'rad na praznik',
      'uvećana zarada',
    ],
    questions: ['Koliko se plaća prekovremeni rad?'],
    sources: [['rad', 'članovi 53, 55, 62 i 108']],
    body: `
## Koliko prekovremenog rada

Prekovremeni rad se uvodi kada postoji razlog: viša sila, iznenadno više posla ili rok koji nije mogao da se planira. Ne može da traje duže od osam časova nedeljno, a radni dan sa prekovremenim radom ne sme da bude duži od 12 časova.

Poslodavac vodi dnevnu evidenciju prekovremenog rada. Bez nje se ne vidi ni šta je plaćeno.

## Šta je noćni rad

Noćni je rad između 22.00 i 6.00 narednog dana.

## Za koliko se uvećava zarada

Najmanje, od osnovne zarade:

- rad na dan praznika koji je neradan: 110%,
- rad noću: 26%, ako nije već uračunat u osnovnu zaradu,
- prekovremeni rad: 26%,
- minuli rad: 0,4% za svaku punu godinu kod poslodavca.

Kada se steknu dva osnova, procenti se sabiraju. Ko na praznik radi prekovremeno, dobija najmanje 136% uvećanja. Pravilnik ili ugovor mogu da propišu i više.
`,
  },
  {
    slug: 'obustave-od-zarade',
    title: 'Obustave od zarade: kada poslodavac sme da umanji isplatu',
    summary:
      'Firma ne može sama da odluči da zaposlenom odbije dug, štetu ili manjak od zarade. Kada sme, i koliko najviše.',
    topics: ['Zarade', 'Zaposleni'],
    keywords: [
      'obustava',
      'administrativna zabrana',
      'odbitak od plate',
      'manjak',
      'naknada štete',
    ],
    questions: ['Da li poslodavac sme da odbije štetu od zarade?'],
    sources: [['rad', 'član 123']],
    body: `
Zarada je zaštićena. Ono što zaposleni duguje firmi, poslodavac od zarade može da naplati samo u tri slučaja:

- na osnovu pravnosnažne odluke suda,
- u slučajevima koje propisuje zakon,
- kada zaposleni na to pristane.

Pristanak uzmite u pisanom obliku, sa iznosom i brojem rata. Zakon ne traži poseban obrazac, ali bez papira nemate čime da ga dokažete.

## Koliko najviše

Kada se obustavlja po odluci suda ili po zakonu, najviše jedna trećina zarade, odnosno naknade zarade, ako zakon ne kaže drugačije.

## Česta greška

Manjak u kasi, šteta na vozilu ili neopravdan izostanak ne mogu sami od sebe da se odbiju na kraju meseca. Prvo mora da postoji pisani pristanak ili odluka suda.
`,
  },
  {
    slug: 'bolovanje-preko-30-dana',
    title: 'Bolovanje do 30 i preko 30 dana: ko plaća i šta poslodavac predaje',
    summary:
      'Prvih 30 dana plaća poslodavac, od 31. dana Republički fond. Izuzeci, visina naknade i šta se od 2026. radi preko sistema e-Bolovanje.',
    topics: ['Zarade', 'Zaposleni', 'Bolovanje'],
    keywords: [
      'bolovanje',
      'doznake',
      'refundacija bolovanja',
      'RFZO',
      'e-bolovanje',
      'naknada zarade',
    ],
    questions: ['Ko isplaćuje naknadu zarade posle 30 dana bolovanja?'],
    sources: [
      ['rad', 'član 115'],
      ['zdravstvo', 'članovi 73, 95, 101 i 102'],
      ['ebolovanje', 'članovi 2 do 6'],
    ],
    body: `
## Ko plaća

- Prvih 30 dana naknadu zarade daje poslodavac, iz svojih sredstava.
- Od 31. dana naknada je na teret Republičkog fonda za zdravstveno osiguranje.
- Povreda na radu i profesionalna bolest: plaća poslodavac od prvog dana, za sve vreme dok radni odnos traje.
- Nega bolesnog deteta mlađeg od tri godine: plaća Fond od prvog dana.

## Koliko

Za bolest ili povredu van rada najmanje 65% prosečne zarade u prethodnih 12 meseci, za povredu na radu, profesionalnu bolest i komplikacije u trudnoći 100%. Naknada koju daje poslodavac ne može biti niža od minimalne zarade.

## Kako novac stiže posle 30. dana

Zaposlenom i dalje isplaćuje poslodavac, a sredstva daje Fond. Poslodavac podnosi zahtev. Filijala ima 21 dan od potpunog zahteva da obračuna i prenese novac na poseban račun poslodavca, a poslodavac ga isplaćuje u roku od sedam dana od prijema. Novac koji se u tom roku ne isplati vraća se filijali, sa kamatom.

## e-Bolovanje

Poslodavac koji ima zaposlene dužan je da pristupi sistemu e-Bolovanje. Tu stižu potvrda i izveštaj izabranog lekara, bez papira, i tu se podnosi zahtev za obračun. Pre toga firma mora da bude registrovana na portalu eUprava. Proverite da pristup ima i osoba koja vodi zarade.
`,
  },
  {
    slug: 'privremeni-sezonski-i-dopunski-rad',
    title: 'Privremeni, sezonski i dopunski rad, i nepuno radno vreme',
    summary:
      'Četiri načina da neko radi za Vas, a da to nije radni odnos sa punim radnim vremenom: koga smete da angažujete, koliko dugo i šta mora da bude napisano.',
    topics: ['Zaposleni', 'Ugovori'],
    keywords: [
      'privremeni i povremeni poslovi',
      'PPP ugovor',
      'dopunski rad',
      'sezonski radnici',
      'pola radnog vremena',
      'penzioner',
    ],
    questions: ['Koga mogu da angažujem na privremenim i povremenim poslovima?'],
    sources: [
      ['rad', 'članovi 39 do 41, 197 i 202'],
      ['sezonski', 'članovi 2, 3, 5, 6 i 11'],
    ],
    body: `
## Privremeni i povremeni poslovi

Za posao koji po svojoj prirodi ne traje duže od 120 radnih dana u kalendarskoj godini. Ugovor se zaključuje u pisanom obliku, sa:

- nezaposlenim licem,
- zaposlenim koji radi nepuno radno vreme, do punog radnog vremena,
- korisnikom starosne penzije.

Broji se posao, a ne osoba. Posao koji traje cele godine nije privremen ni kada se ljudi na njemu menjaju.

## Dopunski rad

Za osobu koja već radi puno radno vreme kod drugog poslodavca. Kod Vas može da radi najviše jednu trećinu punog radnog vremena, uz pisani ugovor i naknadu.

## Nepuno radno vreme

Ovo jeste radni odnos, na određeno ili neodređeno vreme. Zaposleni ima ista prava kao i ostali, a zarada i druga primanja srazmerna su vremenu na radu. Može da se zaposli i kod drugog poslodavca do punog radnog vremena.

## Sezonski rad

Pojednostavljeno angažovanje postoji samo za poljoprivredu, šumarstvo i ribarstvo, i to ne za sve grane. Ne važi za ugostiteljstvo, građevinarstvo ni turizam. Ugovor je usmeni, radi se najviše 12 časova dnevno, a radnik se prijavljuje elektronski Poreskoj upravi, najkasnije prvog dana do 10 časova, odnosno između 13 i 15 časova za popodnevnu smenu.

## Kako birate

Pitajte se koliko posao traje i da li ta osoba već negde radi. Ako posao traje stalno, pravi put je radni odnos, i kada je u pitanju nekoliko sati nedeljno. Gotov [ugovor o radu](/dokumenti/ugovor-o-radu) podržava i nepuno radno vreme.
`,
  },
];

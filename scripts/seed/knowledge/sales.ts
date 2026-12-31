import type { KnowledgeDraft } from './types';

/** Fiskalni računi, SEF i sprečavanje pranja novca. */
export const SALES: KnowledgeDraft[] = [
  {
    slug: 'fiskalni-racuni-u-praksi',
    title: 'Fiskalni računi u praksi: pouzeće, povrat robe i prekid interneta',
    summary:
      'Kada se izdaje fiskalni račun za robu koja putuje kupcu, kako se evidentira povrat i greška, i šta radite kada nema interneta.',
    topics: ['Fiskalizacija', 'Maloprodaja'],
    keywords: [
      'pouzeće',
      'refundacija',
      'povrat robe',
      'storno fiskalnog',
      'ESIR',
      'kurir',
      'onlajn prodavnica',
    ],
    questions: ['Kako se fiskalizuje povrat robe?'],
    sources: [
      ['fiskalizacija', 'članovi 3, 4, 5 i 6'],
      ['vrste-racuna', 'članovi 2, 3, 6, 11 i 13'],
      ['pdv', 'član 14'],
    ],
    missing:
      'bakšiš, i kvar ili krađa fiskalnog uređaja: Zakon o fiskalizaciji i Pravilnik o vrstama fiskalnih računa ih ne pominju, pa ih nema ni u tekstu',
    body: `
Fiskalni račun se izdaje za svaku prodaju fizičkom licu i za svaku prodaju u maloprodajnom objektu, bez obzira na to kako kupac plaća. Prodaja firmi van maloprodajnog objekta ne fiskalizuje se, za nju se izdaje faktura.

## Pouzeće i slanje kurirom

I internet prodaja građanima je promet na malo. Račun se izdaje u trenutku prometa. Kada robu šaljete, promet nastaje kada otprema počne, pa račun napravite pre nego što paket preda kuriru, i pošaljite ga uz robu. To što kurir naplaćuje kasnije ne menja taj trenutak.

Ako je kupac platio unapred, izdaje se avansni račun, a pri isporuci račun za promet koji se poziva na broj avansnog.

Račun može da se pošalje i elektronski, ali samo ako kupac na to pristane.

## Povrat i zamena robe

Kada kupcu vraćate novac, ceo iznos ili deo, i kada robu zamenjujete, izdaje se račun sa tipom transakcije refundacija. Na njemu stoji broj računa po kojem je roba prodata.

## Greška na računu

Izdat račun se ne briše. Greška se ispravlja poništavanjem, i to je takođe račun sa tipom refundacija, odnosno poništavanje. Posle njega se izdaje ispravan račun.

## Kada nema interneta

Uređaj koji ima sopstveni procesor fiskalnih računa izdaje račune i bez interneta. Podatke šaljete čim se veza vrati, a najkasnije pet dana od izdavanja svakog računa. Ko koristi rešenje koje radi samo preko interneta, u svakom poslovnom prostoru mora da ima i najmanje jedan uređaj koji radi bez njega. Izuzetak je firma koja prodaje isključivo preko interneta.

Za ispravnost uređaja odgovara firma. Prodaja bez računa nije dozvoljena zato što uređaj ne radi, pa rezervni uređaj obezbedite unapred.
`,
  },
  {
    slug: 'odbijena-e-faktura-i-ispravke',
    title: 'Odbijena e-faktura i ispravke: dokument o smanjenju i dokument o povećanju',
    summary:
      'Šta znači kada kupac odbije fakturu na SEF-u, šta kada ćuti, i kojim dokumentom se ispravlja iznos posle izdavanja.',
    topics: ['E-fakture', 'PDV'],
    keywords: [
      'SEF',
      'odbijena faktura',
      'knjižno odobrenje',
      'knjižno zaduženje',
      'storno fakture',
      'ispravka fakture',
    ],
    questions: ['Kako da ispravim iznos na e-fakturi koja je već izdata?'],
    sources: [
      ['efakture', 'članovi 10 i 16'],
      ['efakture-pravilnik', 'članovi 11, 14, 22 i 23'],
      ['pdv', 'članovi 21 i 28'],
    ],
    body: `
## Prihvatanje i odbijanje

Kupac ima 15 dana od prijema da fakturu prihvati ili odbije.

- **Kupac je iz javnog sektora i ćuti:** faktura se posle 15 dana smatra prihvaćenom.
- **Kupac je firma i ćuti:** sistem ga posle 15 dana obaveštava ponovo. Ako ne odgovori ni u narednih pet dana, faktura se smatra **odbijenom**.
- **Odbijena faktura** može kasnije da se prihvati.

Zato fakturu koju ste primili ne ostavljajte bez odgovora: bez prihvaćene e-fakture nemate pravo na odbitak PDV-a.

## Kada Vam kupac odbije fakturu

- Pitajte ga pisano šta je sporno: cena, količina, podaci ili sama isporuka.
- Ako je faktura tačna, zamolite ga da je prihvati. To može i posle isteka roka.
- Ako je podatak pogrešan, dogovorite sa računovođom da li se faktura stornira i izdaje nova, ili se menja samo iznos.

Odbijanje samo po sebi ne znači da kupac ništa ne duguje. Da li je roba isporučena i po kojoj ceni, dokazuje se ugovorom, otpremnicom i prepiskom.

## Ispravka iznosa

- **Dokument o smanjenju** izdaje se kada se cena smanji posle prometa: popust, vraćena roba, manja količina. Koristi se i kada se smanjuje avans.
- **Dokument o povećanju** izdaje se kada je naknada posle prometa veća.

Oba se na SEF-u vezuju za fakturu koju menjaju, ili za sve fakture jednom kupcu u određenom periodu.

## PDV kod smanjenja

Izdat dokument o smanjenju nije dovoljan da smanjite svoj PDV. Potrebno je i obaveštenje kupca da je ispravio svoj odbitak, odnosno da taj PDV nije koristio. Obaveštenje može da se pošalje kroz SEF. PDV se smanjuje za period u kojem ste ispunili sve uslove do dana pre podnošenja prijave, a najkasnije do 10. u narednom mesecu.
`,
  },
  {
    slug: 'sprecavanje-pranja-novca-za-racunovodje',
    title: 'Sprečavanje pranja novca: šta zakon traži od firme koja vodi knjige drugima',
    summary:
      'Ko pruža računovodstvene usluge obveznik je zakona o sprečavanju pranja novca. Šta mora da ima na papiru, šta proverava kod klijenta i kada prijavljuje Upravi.',
    topics: ['Računovodstvo', 'Sprečavanje pranja novca'],
    keywords: [
      'pranje novca',
      'AML',
      'analiza rizika',
      'stvarni vlasnik',
      'ovlašćeno lice',
      'Uprava za sprečavanje pranja novca',
    ],
    questions: ['Šta mora da ima knjigovodstvena agencija po zakonu o sprečavanju pranja novca?'],
    check:
      'član 95 kaže da se podaci čuvaju pet godina, a kaznena odredba u članu 117 i dalje pominje deset. U tekstu stoji pet; proverite pre objave',
    sources: [
      ['pranje', 'članovi 4 do 9, 25, 35, 38, 47, 49 do 53, 69, 90, 95 i 99'],
      ['pranje-pravilnik', 'članovi 2 do 4'],
    ],
    body: `
Zakon se odnosi i na preduzetnika i na firmu koja pruža računovodstvene usluge, bez obzira na veličinu. Ako knjige vodite samo sebi, ne odnosi se na Vas po tom osnovu.

## Šta morate da imate

- **Analizu rizika,** pisanu, za celo Vaše poslovanje i za svaku grupu klijenata i vrstu usluge. Ocenjujete klijenta, geografski rizik, transakcije i uslugu. Na zahtev nadležnog organa dostavljate je u roku od tri dana. Polazni tekst je u dokumentu [Analiza rizika](/dokumenti/analiza-rizika-pranje-novca).
- **Ovlašćeno lice i zamenika.** Kada imate jednog zaposlenog, on se smatra ovlašćenim licem.
- **Listu indikatora** po kojima prepoznajete sumnjive klijente i transakcije.
- **Program godišnje obuke,** najkasnije do kraja marta za tekuću godinu.
- **Evidenciju** o klijentima, poslovnim odnosima i transakcijama.

## Šta proveravate kod klijenta

Pre nego što potpišete ugovor:

- ko je klijent i ko ga zastupa, iz registra i iz ličnog dokumenta,
- ko je stvarni vlasnik,
- da li je klijent, zastupnik ili stvarni vlasnik funkcioner,
- čime se firma bavi, zašto traži uslugu i odakle joj novac.

Izvod iz registra ne sme da bude stariji od šest meseci. Podatke pratite i dok saradnja traje. Ako proveru ne možete da uradite, saradnju ne započinjete, a postojeću prekidate, i o tome pišete službenu belešku. Pitanja su spremna u [upitniku za novog klijenta](/dokumenti/upitnik-za-novog-klijenta-pranje-novca).

## Kada se prijavljuje

- **Gotovina od 15.000 evra i više,** u dinarskoj protivvrednosti: u roku od tri dana od transakcije.
- **Sumnja na pranje novca:** pre transakcije, sa rokom u kojem treba da se izvrši. Ako to nije moguće, čim saznate, uz pisano obrazloženje zašto nije ranije.
- **Klijent traži savet kako da opere novac:** odmah, a najkasnije u roku od tri dana.

Klijentu ne smete da kažete da ste ga prijavili. Smete da ga odvratite od nezakonitog posla.

## Koliko se čuva

Dokumentacija i podaci o klijentu čuvaju se pet godina od prestanka poslovnog odnosa, a zatim se brišu. Pet godina se čuvaju i podaci o ovlašćenom licu, obukama i unutrašnjim kontrolama.
`,
  },
];

import type { KnowledgeDraft } from './types';

/** Poreski dug, PDV i troškovi koji se priznaju. */
export const TAX: KnowledgeDraft[] = [
  {
    slug: 'opomena-poreske-uprave-i-blokada-racuna',
    title: 'Opomena Poreske uprave i blokada računa: šta sledi i kojim redom',
    summary:
      'Od podsetnika do blokade računa: rokovi u kojima možete da platite, da osporite dug ili da tražite rate, pre nego što krene prinudna naplata.',
    topics: ['Poreski dug', 'Poreska uprava'],
    keywords: ['opomena', 'blokada', 'prinudna naplata', 'dug za porez', 'poresko dugovanje'],
    questions: ['Šta da radim kada stigne opomena za porez?'],
    sources: [['postupak', 'članovi 71, 75, 77, 87, 92 i 95']],
    body: `
## Redosled

- **Podsetnik.** Poreska uprava može da ga pošalje i pre opomene. Rok za plaćanje je pet dana.
- **Opomena.** Šalje se u roku od 30 dana od dospelosti. Plaća se odmah, a najkasnije pet dana od prijema, sa kamatom. U istih pet dana možete sa Poreskom upravom da raspravite šta je sporno u vrsti ili iznosu duga.
- **Rešenje o prinudnoj naplati.** Donosi se ako ne platite u roku iz opomene. Žalba se podnosi u roku od osam dana od dostavljanja.
- **Blokada.** Na osnovu rešenja se zabranjuje prenos novca sa računa, osim za porez, i dug se naplaćuje sa računa. Naplata može da se sprovede i na potraživanjima od Vaših kupaca, na opremi i na nekretninama.

## Šta uraditi kada opomena stigne

- Uporedite iznos sa stanjem koje Poreska uprava vodi za Vašu firmu, i proverite da li je neka uplata otišla na pogrešan račun ili sa pogrešnim pozivom na broj.
- Ako je dug tačan, platite ga u roku od pet dana. Kamata teče od narednog dana od dospelosti, po referentnoj stopi Narodne banke Srbije uvećanoj za deset procentnih poena.
- Ako ne možete da platite odjednom, podnesite zahtev za rate pre nego što se donese rešenje o prinudnoj naplati.
- Ako dug nije tačan, javite se u roku od pet dana, sa dokazom o uplati.

## Kompenzacija i cesija u blokadi

U postupku prinudne naplate Poreska uprava može firmi da zabrani da obaveze prema drugima izmiruje cesijom, asignacijom ili kompenzacijom. Pre potpisivanja takvog ugovora proverite da li postoji zabrana.
`,
  },
  {
    slug: 'placanje-poreskog-duga-na-rate',
    title: 'Plaćanje poreskog duga na rate: uslovi, obezbeđenje i kamata',
    summary:
      'Do 60 rata, bez obezbeđenja za dug do 1.500.000 dinara, i pola kamate se otpisuje onome ko redovno plaća. Šta zahtev mora da sadrži i kada dogovor propada.',
    topics: ['Poreski dug', 'Poreska uprava'],
    keywords: ['rate', 'reprogram', 'odlaganje plaćanja', 'sporazum sa Poreskom upravom'],
    questions: ['Mogu li porez da platim na rate?'],
    sources: [
      ['postupak', 'članovi 73, 74, 75 i 76'],
      ['odlaganje', 'član 2'],
    ],
    body: `
Zahtev se podnosi Poreskoj upravi, preko portala ili na papiru, i mora da bude obrazložen. Za lokalne poreze o zahtevu odlučuje opština, odnosno grad.

## Koliko dugo

Najviše 60 mesečnih rata, a početak plaćanja može da se odloži do 12 meseci.

## Dug do 1.500.000 dinara

Firma i preduzetnik koji ukupno duguju do 1.500.000 dinara ne dokazuju posebne uslove i ne daju obezbeđenje. Za fizičko lice granica je 200.000 dinara. Računa se dug po svim porezima i doprinosima koje naplaćuje Poreska uprava, na dan zahteva.

## Veći dug

Plaćanje odjednom mora da bude neprimereno veliko opterećenje i da nanosi bitnu štetu. Uredba meri dug prema veličini firme:

- preduzetnik i malo pravno lice: najmanje 5% godišnjeg prihoda,
- srednje i veliko pravno lice: najmanje 5% obrtne imovine,
- fizičko lice: najmanje 10% oporezivih prihoda.

Traži se i obezbeđenje: hipoteka, zaloga ili jemac u vrednosti od najmanje 120% duga, bankarska garancija ili menica koju je avalirala banka. Ko ponudi garanciju banke ili avaliranu menicu, može da dobije rate i kada ne ispunjava ostale uslove.

## Kamata

Dok plaćate po dogovoru, kamata je jednaka referentnoj stopi Narodne banke Srbije, bez deset poena koji se inače dodaju. Posle svakih 12 meseci urednog plaćanja otpisuje se 50% kamate na dug plaćen u tom periodu. Isto važi i kada sve otplatite pre roka. Otpisa nema za dug koji je utvrđen u poreskoj kontroli.

## Kada dogovor propada

Dogovor pada ako zakasnite sa ratom ili ne platite tekuću obavezu, i tada isti dug više ne može da se odloži. Ako tekuću obavezu ne možete da platite, zahtev za njeno odlaganje podnosi se najkasnije dva dana od dospelosti.
`,
  },
  {
    slug: 'zastarelost-poreskog-duga',
    title: 'Zastarelost poreskog duga: pet godina, deset godina i izuzetak za doprinose',
    summary:
      'Kada pravo Poreske uprave da naplati porez zastareva, šta prekida taj rok i zašto doprinosi za penzijsko i zdravstveno ne zastarevaju.',
    topics: ['Poreski dug', 'Rokovi'],
    keywords: ['zastarelost', 'zastareva', 'stari dug', 'otpis duga'],
    questions: ['Posle koliko godina zastareva dug za porez?'],
    sources: [['postupak', 'članovi 114 do 114ž']],
    body: `
## Pet godina

Pravo na utvrđivanje i naplatu poreza zastareva za pet godina. Rok teče od 1. januara godine posle one u kojoj je porez dospeo. Za porez koji je dospeo u toku 2024. godine rok teče od 01.01.2025.

## Šta prekida rok

Svaka radnja Poreske uprave preduzeta radi utvrđivanja ili naplate, na primer opomena, prekida zastarelost. Posle prekida pet godina teče iznova. Zato dug star šest ili sedam godina ne mora da bude zastareo.

## Deset godina

Bez obzira na prekide, pravo uvek zastareva deset godina od isteka godine u kojoj je porez trebalo utvrditi ili naplatiti, osim ako zakon ne kaže drugačije.

## Doprinosi su izuzetak

Doprinosi za penzijsko i invalidsko i za zdravstveno osiguranje ne zastarevaju. Kod preduzetnika je to često najveći deo starog duga.

## Kako se dug briše

Posle isteka roka podnosi se zahtev, a Poreska uprava donosi rešenje o prestanku poreske obaveze. Pre zahteva pogledajte stanje kod Poreske uprave, da vidite šta je porez, šta doprinos i da li je rok prekidan.

Isti rok od pet godina važi i za Vaše pravo na povraćaj više plaćenog poreza.
`,
  },
  {
    slug: 'pogresna-uplata-poreza',
    title: 'Pogrešno ili više uplaćen porez: povraćaj ili preknjižavanje',
    summary:
      'Uplata na pogrešan račun ili veći iznos nije izgubljen novac. Kada se traži povraćaj, kada preknjižavanje i u kom roku se odlučuje.',
    topics: ['Poreski dug', 'Poreska uprava'],
    keywords: ['preplata', 'pogrešna uplata', 'preknjižavanje', 'povraćaj poreza'],
    questions: ['Uplatio sam porez na pogrešan račun, šta sada?'],
    sources: [['postupak', 'članovi 10, 75 i 114a']],
    body: `
Porez koji je plaćen pogrešno ili u većem iznosu je preplata. Imate dva puta:

- **Preknjižavanje:** novac se prenosi na porez ili doprinos koji dugujete. Bira se kada je uplata otišla na pogrešan račun, a prava obaveza je ostala otvorena.
- **Povraćaj:** novac se vraća na račun firme. Bira se kada nemate drugih dugova.

## Kako se traži

Zahtevom Poreskoj upravi, uz dokaz o uplati. O zahtevu se odlučuje najkasnije u roku od 15 dana od prijema, ako poreski zakon ne propisuje drugačije. Kada fizičko lice traži povraćaj doprinosa za penzijsko osiguranje, prilaže i rešenje ili uverenje Fonda PIO.

## Ne čekajte sa pravom obavezom

Dok se zahtev rešava, obaveza na pravom računu se vodi kao neplaćena. Zato zahtev podnesite čim primetite grešku.

Kada povraćaj kasni, kamata Vam pripada od isteka 30 dana od prijema zahteva. Pravo na povraćaj zastareva za pet godina.
`,
  },
  {
    slug: 'pravo-na-odbitak-pdv',
    title: 'Pravo na odbitak PDV-a: koji račun, do kada i za šta se ne priznaje',
    summary:
      'PDV sa ulaznog računa može da se odbije kada su ispunjena tri uslova. Kod elektronske fakture odlučuje i dan kada ste je prihvatili.',
    topics: ['PDV'],
    keywords: [
      'ulazni PDV',
      'prethodni porez',
      'odbitak PDV',
      'putnički automobil',
      'reprezentacija',
    ],
    questions: ['Do kada moram da prihvatim fakturu da bih odbio PDV?'],
    sources: [['pdv', 'članovi 28 i 29']],
    body: `
## Tri uslova

- Nabavku koristite za promet na koji se plaća PDV, za izvoz ili za posao u inostranstvu koji bi i ovde bio oporeziv.
- Imate račun drugog obveznika PDV-a sa iskazanim PDV-om, ili dokument o uvozu i dokaz da je PDV plaćen.
- Kada je za promet obavezna elektronska faktura, prihvatili ste je. Bez prihvaćene fakture odbitka nema.

## Do kada se prihvata

PDV se odbija za poreski period ako je faktura prihvaćena najkasnije dan pre podnošenja prijave, a najkasnije 10. dana u mesecu posle tog perioda. Faktura prihvaćena kasnije ide u naredni period. Isto pravilo važi i za prijem drugih računa.

Pravo se ne gubi odmah: može da se iskoristi u roku od pet godina od isteka godine u kojoj je nastala obaveza obračuna PDV-a.

## Za šta se ne priznaje

Zakon izuzima, između ostalog, putničke automobile i troškove u vezi sa njima, reprezentaciju, i ishranu i prevoz zaposlenih na posao. Postoje izuzeci, na primer za firme koje vozila koriste isključivo za njihovu prodaju ili iznajmljivanje, za prevoz ili za obuku vozača.

## Greška u računu

Mali nedostatak u Vašim podacima ne ukida pravo na odbitak. Izuzetak je PIB: ako je pogrešan ili ga nema, odbitak može da se ospori. Zato na svakom ulaznom računu prvo proverite PIB.
`,
  },
  {
    slug: 'stope-pdv-i-oslobodjenja',
    title: 'Stope PDV-a i oslobođenja: kada 20%, kada 10% i kada se PDV ne obračunava',
    summary:
      'Opšta stopa je 20%, a posebna 10% za spisak dobara i usluga iz zakona. Oslobođenja su dve vrste, i razlika između njih odlučuje da li imate pravo na odbitak.',
    topics: ['PDV'],
    keywords: ['stopa PDV', '10 posto', '20 posto', 'oslobođeno PDV', 'bez PDV', 'izvoz'],
    questions: ['Na šta se plaća PDV od 10%?'],
    sources: [['pdv', 'članovi 23, 24, 25 i 33']],
    body: `
## 20%

Opšta stopa. Važi za sve što zakon nije posebno izdvojio.

## 10%

Posebna stopa važi samo za ono što je nabrojano u zakonu, na primer:

- hleb i peciva, mleko i mlečni proizvodi, brašno, šećer i jestivo ulje,
- sveže, rashlađeno i smrznuto voće, povrće, meso, riba i jaja,
- lekovi i određena medicinska sredstva,
- udžbenici, dnevne novine i knjige,
- smeštaj u hotelima i drugim ugostiteljskim objektima,
- ulaznice za bioskop, pozorište, koncerte, muzeje i sportske događaje,
- prevoz putnika,
- prodaja stanova i kuća, kada se na nju plaća PDV,
- prirodni gas, grejanje, ogrevno drvo i pelet,
- voda, osim flaširane, otpadne vode i komunalni otpad.

Šta tačno ulazi u svaku od ovih grupa uređuje pravilnik. Pre nego što spornu robu stavite na 10%, proverite je sa računovođom.

## Oslobođeno, sa pravom na odbitak

Na izvoz dobara i na druge promete iz člana 24. PDV se ne obračunava, a PDV sa nabavki se i dalje odbija. Za izvoz su potrebni dokazi da je roba otpremljena.

## Oslobođeno, bez prava na odbitak

Na promet iz člana 25. PDV se ne obračunava, ali se ni PDV sa nabavki za taj posao ne odbija. Tu su, na primer, krediti i pozajmice, osiguranje, zakup stana za stanovanje, promet zemljišta i zdravstvene usluge.

## Niste u sistemu PDV-a

To nije oslobođenje, nego status. Mali obveznik, sa prometom do 8.000.000 dinara u prethodnih 12 meseci, ne obračunava PDV i nema pravo na odbitak. Gde ste u odnosu na prag pokazuje [kalkulator](/kalkulatori/pdv-prag).
`,
  },
  {
    slug: 'pdv-kada-kupac-ne-plati',
    title: 'PDV kada kupac ne plati: šta možete da uradite',
    summary:
      'PDV se duguje državi i kada račun nije naplaćen. Kada osnovica sme da se smanji, i kako sistem naplate pomaže firmi sa prometom do 50 miliona.',
    topics: ['PDV', 'Naplata'],
    keywords: ['nenaplaćena faktura', 'kupac ne plaća', 'sistem naplate', 'PDV po naplati'],
    questions: ['Da li plaćam PDV na fakturu koju kupac nije platio?'],
    sources: [
      ['pdv', 'članovi 21, 36a i 48'],
      ['dobit', 'član 16'],
    ],
    body: `
Da. Obaveza nastaje kada je promet izvršen, ili ranije ako je stigao avans. To što kupac kasni ne odlaže PDV.

## Smanjenje osnovice

Iznos koji nije naplaćen može da se izuzme iz osnovice samo u dva slučaja:

- postoji pravnosnažna odluka suda o zaključenom stečajnom postupku nad kupcem,
- postoji overen prepis zapisnika o sudskom poravnanju.

Tužba, opomena ili izvršenje nisu dovoljni. Ako se kasnije ipak naplati deo duga, na taj deo se ponovo obračunava PDV.

## Sistem naplate

Firma sa prometom do 50.000.000 dinara u prethodnih 12 meseci može od Poreske uprave da traži da PDV plaća kada naplati. Uslov je da je celih 12 meseci u sistemu PDV-a i da je prijave predavala u roku.

- Na računu mora da piše da se primenjuje sistem naplate.
- PDV sa Vaših nabavki odbijate tek kada platite dobavljaču.
- Prijava se predaje svakog meseca.
- Ako kupac ne plati ni šest meseci posle prometa, PDV se ipak plaća.
- Ne važi za promet sa povezanim licima i za još neke slučajeve iz zakona.

Sistem naplate pomaže firmi čiji kupci kasne, ali plate. Od kupca koji nikada ne plati ne štiti.

## Porez na dobit

Kod poreza na dobit pravilo je blaže: ispravka vrednosti potraživanja priznaje se kada od roka za naplatu do kraja godine prođe najmanje 60 dana.
`,
  },
  {
    slug: 'troskovi-koji-se-priznaju',
    title: 'Troškovi koji se priznaju u poreskom bilansu, i kako se pravdaju',
    summary:
      'Trošak se priznaje kada je nastao zbog posla i kada postoji isprava. Šta se ne priznaje nikada, a šta samo do određenog procenta prihoda.',
    topics: ['Porez na dobit', 'Troškovi'],
    keywords: [
      'priznati troškovi',
      'rashodi',
      'poreski bilans',
      'reprezentacija',
      'amortizacija',
      'otpis',
    ],
    questions: ['Šta mogu da stavim u trošak firme?'],
    sources: [
      ['dobit', 'članovi 7a, 9, 9a, 10, 15 i 16'],
      ['racunovodstvo', 'član 9'],
    ],
    body: `
## Dva uslova

- Trošak je nastao u svrhu poslovne delatnosti.
- Postoji isprava iz koje se vidi šta je kupljeno, od koga i zašto.

Isprava može da bude i elektronska. Ako je original negde drugde, kopija važi kada na njoj piše gde se original čuva i kada je potpiše odgovorno lice.

Ovo važi za d.o.o. i drugo pravno lice, po Zakonu o porezu na dobit.

## Ne priznaje se

- trošak bez dokumentacije i trošak koji nije u vezi sa poslom,
- kazne, ugovorne kazne i penali,
- kamata zbog kašnjenja sa porezom i troškovi prinudne naplate,
- pokloni političkim organizacijama i povezanim licima.

## Priznaje se do granice

- reprezentacija: do 0,5% ukupnog prihoda,
- humanitarne, zdravstvene, obrazovne i sportske namene: zbirno do 5% ukupnog prihoda, i to kada je primalac za to registrovan,
- ulaganja u kulturu: do 5% ukupnog prihoda,
- članarine udruženjima i komorama: do 0,1% ukupnog prihoda, a članarina propisana zakonom u celom iznosu.

## Priznaje se kada se isplati

Zarade i druga primanja zaposlenih priznaju se u godini u kojoj su isplaćena, a ne u godini na koju se odnose. Isto važi i za otpremnine.

## Oprema

Oprema se ne priznaje odjednom, nego kroz poresku amortizaciju. Stopa zavisi od amortizacione grupe, od 2,5% za nekretnine do 30%.

## Potraživanje koje nije naplaćeno

Ispravka vrednosti se priznaje posle 60 dana od roka za naplatu. Konačan otpis se priznaje kada ste kupca tužili, pokrenuli izvršenje ili prijavili dug u stečaju. Tužba nije potrebna samo kada bi takse bile veće od celog duga.

## Kako da papir bude dobar

Na račun iz restorana upišite sa kim ste bili i kojim povodom. Uz putni nalog dodajte razlog puta i račune. Za uslugu koja se ne vidi, na primer savetovanje, sačuvajte ugovor i ono što ste dobili: izveštaj, prepisku ili zapisnik.
`,
  },
];

/**
 * The drafts of 22.12.2026., word for word, for Veljko to check.
 *
 * They stand here and not in the page files because two places need the
 * same sentence: the seed, which writes a new database, and the migration
 * `round-ten-drafts`, which puts it where an older one still holds the
 * marker. `[PROVERITI: ...]` is a fact Veljko confirms; the marker is part
 * of the text, and a page that has one can be neither published nor read.
 */
export const DRAFT_NOTE = '[PLACEHOLDER] nacrt, Veljko proverava';

export const LIKVIDACIJA = {
  intro:
    'Redovna likvidacija traje najmanje oko četiri meseca, jer oglas poveriocima stoji 90 dana, a posle njega slede deoba, završni izveštaji i brisanje. Kada firma ima imovinu koju treba prodati ili sporna potraživanja, traje duže. Ispod je redosled koraka i ko šta radi.',
  steps: [
    {
      when: 'Prvi dan',
      weDo: 'Članovi društva donose odluku o pokretanju likvidacije i imenuju likvidacionog upravnika, najčešće dosadašnjeg direktora. Odluku pripremamo mi, a Vi je potpisujete.',
    },
    {
      when: '90 dana',
      weDo: 'Prijavu za registraciju likvidacije predajemo APR-u. Istog dana na sajtu APR-a izlazi oglas koji stoji 90 dana i poziva poverioce da prijave potraživanja. Poznate poverioce likvidacioni upravnik obaveštava i pismom. Od tada uz naziv firme stoji „u likvidaciji”.',
    },
    {
      when: 'Uz pokretanje',
      weDo: 'Sa stanjem na dan pre registracije likvidacije sastavljamo finansijske izveštaje, poreski bilans i poresku prijavu i predajemo ih APR-u i Poreskoj upravi u roku od 60 dana od registracije likvidacije. Radimo popis imovine i obaveza. Mesečne prijave se predaju i dalje, uključujući naknadu likvidacionom upravniku, sa porezom i doprinosima.',
    },
    {
      when: 'Posle oglasa',
      weDo: 'Kada oglas istekne i svi poverioci su namireni, likvidacioni upravnik sastavlja izveštaj i predlog deobe. Ono što ostane je likvidacioni ostatak i deli se članovima srazmerno udelima. Deo iznad uloženog kapitala oporezuje se kao dividenda, pa porez po odbitku plaćamo pre isplate.',
    },
    {
      when: 'Kraj postupka',
      weDo: 'Članovi donose odluku o okončanju likvidacije. Mi predajemo završne finansijske izveštaje i poresku prijavu, a APR briše firmu iz registra. Poslovne knjige i isprave se i posle brisanja čuvaju u rokovima koje propisuje zakon kojim se uređuje računovodstvo, a Vi dobijate spisak šta se čuva i gde.',
    },
  ],
  note: 'Pored naše naknade plaćaju se naknade APR-a za registraciju pokretanja i okončanja likvidacije, po važećem tarifniku APR-a, i naknada likvidacionom upravniku sa porezom i doprinosima za sve vreme postupka. Tačan iznos pišemo u ponudi pre nego što bilo šta počne.',
  papers: [
    'Osnivački akt sa svim izmenama, izvod iz APR-a i spisak članova sa udelima. Ako je neki član stranac ili strana firma, i dokument kojim se on predstavlja.',
    'Bruto bilans za tekuću godinu, izvodi sa svih računa u banci i otvorene stavke kupaca i dobavljača. Ako knjige vodi neko drugi, preuzimanje od dosadašnjeg knjigovođe radimo mi.',
    'Svi ugovori koji još traju: zakup, lizing, krediti, ugovori sa zaposlenima i sa dobavljačima. Svaki od njih mora da se raskine ili izmiri pre deobe.',
  ],
  papersNote:
    'Ako nešto od ovoga nedostaje, postupak se ipak može pokrenuti. Javite nam šta fali, pa vidimo da li se može pribaviti od banke, APR-a ili Poreske uprave i koliko to produžava postupak.',
  wrongRoad:
    'Likvidacija je postupak za firmu koja može da plati sve što duguje. Ako imovina nije dovoljna da se namire svi poverioci, likvidacija ne može da se završi i postupak prelazi u stečaj. Zato pre nego što bilo šta platite pogledamo bruto bilans i otvorene obaveze i kažemo Vam da li je likvidacija pravi put. Firma koja samo prestane da radi i da predaje izveštaje ne nestaje sama: APR posle nekog vremena pokreće prinudnu likvidaciju, a ona za vlasnike ima teže posledice od dobrovoljne.',
  answers: [
    'Najmanje oko četiri meseca, jer oglas poveriocima stoji 90 dana. Kada firma ima imovinu koju treba prodati, sporna potraživanja ili poresku kontrolu u toku, traje duže. Realan rok pišemo u ponudi, kada vidimo knjige.',
    'Možete, ako firma ima čime da ih plati: dugovi se izmiruju u toku likvidacije, iz imovine firme. Ako nema, likvidacija nije pravi postupak i firma ide u stečaj. To proveravamo pre svega ostalog.',
    'Radni odnos prestaje u skladu sa zakonom kojim se uređuju radni odnosi, uz otkazni rok i otpremninu kada zaposleni na nju ima pravo. Odjave sa obaveznog socijalnog osiguranja predajemo mi. Sve zarade, porezi i doprinosi moraju biti plaćeni pre deobe.',
    'Firma više ne postoji, ali papiri ostaju: poslovne knjige i isprave čuvaju se u rokovima koje propisuje zakon kojim se uređuje računovodstvo. Članovi za obaveze firme odgovaraju do visine onoga što su primili iz likvidacionog ostatka, a poverioci to mogu da traže tri godine od brisanja. Isto važi i za porez koji ostane po završnoj prijavi.',
  ],
} as const;

export const TOPIC_DRAFTS = {
  'osnivanje-doo-za-strane-osnivace': {
    sr: 'Strani osnivač, bilo firma ili fizičko lice, može sam da osnuje d.o.o. u Srbiji. Za firmu kao osnivača treba izvod iz registra države sedišta, sa apostilom i prevodom ovlašćenog sudskog tumača. Za fizičko lice dovoljan je pasoš. Potpis na osnivačkom aktu overava javni beležnik, u Srbiji ili u inostranstvu uz apostil. Kada su papiri potpuni, APR registruje firmu za nekoliko radnih dana i ona istog dana dobija matični broj i PIB. Najduže obično traje otvaranje računa u banci, jer banka mora da utvrdi ko je stvarni vlasnik. Pre nego što krenete da pribavljate papire, proverimo sa APR-om i sa bankom koju izaberete šta tačno traže.',
    en: 'A foreign founder, whether a company or a person, can set up a limited liability company (d.o.o.) in Serbia on their own. A company as founder needs an extract from the business register of its home country, with an apostille and a translation by a sworn court interpreter. A person needs a passport. The signature on the founding act is certified by a notary, in Serbia or abroad with an apostille. Once the papers are complete, the business registry (APR) registers the company within a few working days, and it receives its registration and tax numbers the same day. Opening the bank account usually takes longest, because the bank has to establish the beneficial owner. Before you start collecting papers, we check with the registry and with the bank you choose exactly what they ask for.',
  },
  'poreski-punomocnik': {
    sr: 'Strana kompanija koja nema ogranak u Srbiji, a prodaje robu ili usluge licima koja nisu obveznici PDV-a, mora da se registruje za PDV preko poreskog punomoćnika, bez obzira na iznos prometa. Kada prodaje samo obveznicima PDV-a, PDV obračunava kupac i punomoćnik nije potreban. Punomoćnik je domaće lice koje je najmanje 12 meseci u sistemu PDV-a i nema neplaćenih poreskih dugova, a Poreska uprava ga odobrava rešenjem. Posle toga on u ime strane kompanije izdaje elektronske fakture, predaje prijave i plaća PDV, i za te obaveze odgovara zajedno sa njom. Ulogu poreskog punomoćnika može da preuzme Konfirs.',
    en: "A foreign company with no branch in Serbia that sells goods or services to buyers who are not VAT payers must register for VAT through a tax representative, whatever its turnover. If it sells only to VAT payers, the buyer accounts for the VAT and no representative is needed. The representative is a Serbian person or company that has been registered for VAT for at least 12 months and owes no tax, and the Tax Administration approves them by decision. From then on the representative issues e-invoices, files returns and pays VAT on the foreign company's behalf, and is jointly liable for those obligations. Konfirs can act as the tax representative.",
  },
  'knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu': {
    sr: 'Vodimo knjige po srpskim propisima, obračunavamo zarade i predajemo sve prijave. Svakog meseca, do dogovorenog dana, dobijate izveštaj na engleskom: prihode i rashode, stanje novca, šta firma duguje i šta joj duguju, i promene u propisima koje se tiču Vas. Kada matična firma ima svoj kontni plan i rok za mesečno zatvaranje, izveštaj pravimo po njima, uz preslikavanje na grupni kontni plan. Sa finansijama u inostranstvu radimo pisano i odgovaramo radnim danom u roku od 24 sata.',
    en: 'We keep the books under Serbian rules, run payroll and file every return. Each month, by an agreed day, you receive a report in English: income and costs, cash, what the company owes and is owed, and changes in the rules that affect you. When the parent company has its own chart of accounts and monthly close, we build the report to match, mapped to the group chart. We work with the finance team abroad in writing and answer within 24 hours on working days.',
  },
  'transferne-cene': {
    sr: 'Firma koja posluje sa povezanim licem mora da pokaže da su cene u tim poslovima iste kao između nepovezanih lica. To se pokazuje dokumentacijom o transfernim cenama, koja se predaje uz poreski bilans, u roku od 180 dana od kraja poslovne godine. Dokumentacija opisuje grupu i transakcije, a za veće iznose sadrži i poređenje sa nezavisnim firmama. Kada poslovi sa jednim povezanim licem u toku godine, ili jedna jednokratna transakcija, ne prelaze 8.000.000 dinara, dovoljan je izveštaj u skraćenom obliku. To ne važi za zajmove i kredite. Ako cena odstupa, poreska osnovica se ispravlja u poreskom bilansu.',
    en: 'A company that trades with a related party has to show that the prices in those transactions match what unrelated parties would agree. It does so with transfer pricing documentation, filed with the corporate tax return within 180 days of the end of the business year. The documentation describes the group and the transactions, and for larger amounts compares them with independent companies. When the transactions with one related party during the year, or a single one-off transaction, do not exceed RSD 8,000,000, a shortened report is enough. This does not apply to loans. Where a price deviates, the tax base is adjusted in the tax return.',
  },
  'dividende-i-porez-po-odbitku': {
    sr: 'Kada firma isplaćuje dividendu vlasniku u inostranstvu, porez po odbitku zadržava se po stopi od 20% kada je vlasnik firma, a 15% kada je vlasnik fizičko lice. Ako Srbija sa državom vlasnika ima ugovor o izbegavanju dvostrukog oporezivanja, stopa može biti niža, ali samo ako pre isplate imamo potvrdu o rezidentnosti vlasnika na propisanom obrascu, overenu od poreskog organa njegove države. Bez nje se plaća puna stopa, a kada potvrda stigne kasnije, razlika se smatra više plaćenim porezom. Kada je vlasnik firma, porez i prijava idu u roku od tri dana od isplate, a kada je fizičko lice, prijava ide pre isplate. Prijavu predajemo mi.',
    en: "When a company pays a dividend to an owner abroad, withholding tax is held back at 20% when the owner is a company and at 15% when the owner is a person. If Serbia has a double tax treaty with the owner's country the rate can be lower, but only if, before the payment, we hold a certificate of the owner's tax residence on the prescribed form, certified by the tax authority of their country. Without it the full rate applies, and when the certificate arrives later the difference counts as overpaid tax. When the owner is a company, the tax and the return are due within three days of the payment; when the owner is a person, the return goes before the payment. We file the return.",
  },
} as const;

export const HUB_ANSWERS = {
  founder: {
    sr: 'Ne mora. Osnivački akt može da potpiše u inostranstvu, kod javnog beležnika i uz apostil, ili da punomoćjem ovlasti nekoga u Srbiji da osnuje firmu umesto njega. Za otvaranje računa svaka banka ima svoja pravila, pa pre dolaska proverimo sa bankom koju izaberete šta traži.',
    en: 'No. The founder can sign the founding act abroad before a notary, with an apostille, or authorise someone in Serbia by power of attorney to set the company up. Each bank has its own rules for opening an account, so before you travel we check with the bank you choose what it asks for.',
  },
  auditor: {
    sr: 'Da. Revizoru šaljemo ono što traži: bruto bilans, analitičke kartice, usaglašavanja i objašnjenja na engleskom. Pitanja primamo pisano i odgovaramo u roku koji revizor postavi. Kada revizija radi po grupnom kontnom planu, šaljemo i preslikavanje na njega.',
    en: 'Yes. We send your auditor what they ask for: trial balance, ledger details, reconciliations and explanations in English. We take questions in writing and answer within the deadline the auditor sets. When the audit works from the group chart of accounts, we send the mapping to it as well.',
  },
} as const;

export const KPDV_SUMMARY =
  'kPDV proverava PDV i porez po odbitku iz podataka sa SEF-a pre nego što predate prijavu. Radi na Vašem računaru, pa podaci ne napuštaju Vašu firmu.';

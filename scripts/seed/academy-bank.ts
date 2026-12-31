import type { PoolQuestion } from '../../src/lib/academy/exam/draw';
import type { QuestionUse } from '../../src/lib/academy/model';

/**
 * What the sample trainings ask.
 *
 * In a file of its own because two readers need it: the seed writes it into
 * the bank, and the end-to-end tests answer from it, the way a person who
 * has done the lessons would.
 */
export type Goal = 'rezultat' | 'razlika' | 'gotovina' | 'prijave' | 'priprema' | 'prigovor';

export interface SampleQuestion extends Omit<
  PoolQuestion,
  'points' | 'objective' | 'options' | 'document'
> {
  goal: Goal;
  use: QuestionUse;
  points?: number;
  options?: { text: string; correct?: boolean; feedback: string }[];
  /** A statement about the law that nobody has checked. */
  needsExpertReview?: boolean;
}

export const GOALS: Record<Goal, { statement: string; critical?: boolean }> = {
  rezultat: { statement: 'pročitate rezultat godine red po red' },
  razlika: { statement: 'razlikujete prihod od uplate, i trošak od isplate', critical: true },
  gotovina: { statement: 'objasnite zašto firma sa dobitkom može da ostane bez novca' },
  prijave: { statement: 'odredite koja prijava kada ide i ko je podnosi' },
  priprema: { statement: 'pripremite dokumentaciju pre nego što je kontrola zatraži' },
  prigovor: { statement: 'napišete prigovor na zapisnik u roku' },
};

const right = (text: string, feedback: string) => ({ text, correct: true, feedback });
const wrong = (text: string, feedback: string) => ({ text, correct: false, feedback });

export const FREE_QUESTIONS: SampleQuestion[] = [
  /* ------------------------------------------------------------- pre obuke */
  {
    goal: 'rezultat',
    use: 'diagnostic',
    type: 'single',
    prompt: 'Koji izveštaj pokazuje koliko je firma zaradila tokom godine?',
    options: [
      right('Bilans uspeha', 'Tako je: on skuplja prihode i troškove cele godine.'),
      wrong('Bilans stanja', 'On pokazuje šta firma ima i duguje na jedan dan.'),
      wrong('Izvod iz banke', 'Izvod pokazuje samo kretanje novca na računu.'),
    ],
  },
  {
    goal: 'razlika',
    use: 'diagnostic',
    type: 'single',
    prompt: 'Kupac je platio avans za posao koji ćete raditi sledeće godine. Da li je to prihod?',
    options: [
      right('Nije, dok posao ne bude obavljen', 'Tako je: do tada kupcu dugujete posao.'),
      wrong('Jeste, jer je novac stigao', 'Novac jeste stigao, ali posao još nije obavljen.'),
    ],
  },
  {
    goal: 'gotovina',
    use: 'diagnostic',
    type: 'single',
    prompt: 'Godina je završena sa dobitkom. Da li to znači da na računu ima toliko novca?',
    options: [
      right('Ne mora da znači', 'Tako je: deo dobitka može da stoji kod kupaca ili u robi.'),
      wrong('Da, dobitak je novac', 'Dobitak je razlika prihoda i troškova, a ne stanje računa.'),
    ],
  },
  /* ------------------------------------------------------------------ vežba */
  {
    goal: 'rezultat',
    use: 'practice',
    type: 'number',
    prompt:
      'Dunavik Solutions d.o.o. ima prihod od 2.400.000 dinara i troškove od 1.900.000 dinara. Koliki je rezultat, u dinarima?',
    answerNumber: 500_000,
    tolerance: 0,
    explanation: 'Rezultat je prihod umanjen za troškove: 2.400.000 minus 1.900.000.',
  },
  {
    goal: 'rezultat',
    use: 'practice',
    type: 'classify',
    prompt: 'U kom izveštaju stoji svaka od ovih stavki?',
    pairs: [
      { left: 'Prihod od prodaje', right: 'Bilans uspeha' },
      { left: 'Novac na računu na dan 31.12.', right: 'Bilans stanja' },
      { left: 'Troškovi zarada', right: 'Bilans uspeha' },
      { left: 'Dug prema dobavljačima', right: 'Bilans stanja' },
    ],
    explanation:
      'Bilans uspeha skuplja ono što se desilo tokom godine. Bilans stanja pokazuje šta postoji na jedan dan.',
  },
  {
    goal: 'razlika',
    use: 'practice',
    type: 'single',
    prompt: 'Zakup za decembar platili ste u januaru. Kada je trošak?',
    options: [
      right('U decembru', 'Tako je: prostor ste koristili u decembru.'),
      wrong(
        'U januaru',
        'U januaru je otišao novac. Trošak pripada mesecu u kom je prostor korišćen.',
      ),
      wrong('Pola i pola', 'Trošak se ne deli prema tome kada je plaćen.'),
    ],
  },
  {
    goal: 'razlika',
    use: 'practice',
    type: 'multiple',
    prompt: 'Šta od ovoga menja rezultat godine?',
    options: [
      right('Faktura za obavljen posao', 'Tako je: posao je obavljen, pa je to prihod.'),
      right(
        'Potrošena struja koja još nije plaćena',
        'Tako je: potrošena je, bez obzira na uplatu.',
      ),
      wrong(
        'Uplata po staroj fakturi',
        'Prihod je već ušao u rezultat kada je posao obavljen. Sada samo stiže novac.',
      ),
      wrong('Prenos sa jednog računa na drugi', 'Novac je samo promenio mesto.'),
    ],
  },
  {
    goal: 'gotovina',
    use: 'practice',
    type: 'match',
    prompt: 'Spojite događaj sa onim što radi sa novcem na računu.',
    pairs: [
      { left: 'Kupac kasni sa plaćanjem', right: 'Novac još nije stigao' },
      { left: 'Otplaćena je rata kredita', right: 'Novac je otišao, a trošak je samo kamata' },
      { left: 'Kupljena je roba za magacin', right: 'Novac je sada u robi' },
    ],
    explanation: 'Sva tri događaja smanjuju ili zadržavaju novac, a dobitak skoro ne diraju.',
  },
  {
    goal: 'gotovina',
    use: 'practice',
    type: 'number',
    prompt:
      'Dobitak je 900.000 dinara. Kupci još nisu platili 400.000, a glavnica kredita je odnela 300.000. Koliko je novca ostalo, u dinarima?',
    answerNumber: 200_000,
    tolerance: 0,
    explanation: 'Od dobitka se oduzima ono što kupci još duguju i ono što je otišlo banci.',
  },
  /* ------------------------------------------------------------------ ispit */
  {
    goal: 'rezultat',
    use: 'exam',
    type: 'number',
    prompt:
      'Prihod je 1.000.000 dinara, troškovi su 850.000 dinara. Koliki je rezultat, u dinarima?',
    answerNumber: 150_000,
    tolerance: 0,
    explanation: 'Rezultat je prihod umanjen za troškove.',
  },
  {
    goal: 'rezultat',
    use: 'exam',
    type: 'order',
    prompt: 'Poređajte redove bilansa uspeha onako kako se čitaju, od vrha ka dnu.',
    items: [
      { text: 'Prihodi iz poslovanja' },
      { text: 'Troškovi poslovanja' },
      { text: 'Rezultat pre poreza' },
      { text: 'Neto rezultat' },
    ],
    explanation: 'Od prihoda se oduzimaju troškovi, zatim porez, pa ostaje neto rezultat.',
  },
  {
    goal: 'rezultat',
    use: 'exam',
    type: 'text',
    prompt: 'Kako se zove izveštaj koji pokazuje stanje na dan, a ne tok kroz godinu?',
    accepted: [{ text: 'bilans stanja' }],
    explanation: 'To je bilans stanja. Tok kroz godinu pokazuje bilans uspeha.',
  },
  {
    goal: 'razlika',
    use: 'exam',
    type: 'single',
    prompt: 'Kada se prihod priznaje u bilansu?',
    options: [
      right('Kada je usluga izvršena ili roba predata', 'Tako je: prihod ide uz posao.'),
      wrong('Kada novac legne na račun', 'To je trenutak naplate, a ne prihoda.'),
      wrong(
        'Kada faktura bude poslata, bez obzira na sve',
        'Faktura prati posao. Sama po sebi ne stvara prihod.',
      ),
    ],
  },
  {
    goal: 'razlika',
    use: 'exam',
    type: 'classify',
    prompt: 'Razvrstajte: šta menja rezultat, a šta samo novac?',
    pairs: [
      { left: 'Obavljen posao, još nenaplaćen', right: 'Rezultat' },
      { left: 'Naplata prošlogodišnje fakture', right: 'Samo novac' },
      { left: 'Potrošen materijal koji nije plaćen', right: 'Rezultat' },
      { left: 'Primljen kredit', right: 'Samo novac' },
    ],
    explanation: 'Rezultat menja ono što je urađeno ili potrošeno, a ne ono što je plaćeno.',
  },
  {
    goal: 'razlika',
    use: 'exam',
    type: 'match',
    prompt: 'Spojite pojam sa njegovim značenjem.',
    pairs: [
      { left: 'Prihod', right: 'Vrednost obavljenog posla' },
      { left: 'Uplata', right: 'Novac koji je stigao na račun' },
      { left: 'Trošak', right: 'Vrednost onoga što je potrošeno' },
    ],
    explanation: 'Prihod i trošak govore o poslu. Uplata govori o novcu.',
  },
  {
    goal: 'gotovina',
    use: 'exam',
    type: 'multiple',
    prompt: 'Firma ima dobitak i prazan račun. Šta sve može da bude razlog?',
    options: [
      right('Kupci kasne sa plaćanjem', 'Tako je: prihod postoji, a novac je kod kupaca.'),
      right('Novac je uložen u zalihe', 'Tako je: roba u magacinu još nije trošak.'),
      right('Otplaćena je glavnica kredita', 'Tako je: glavnica odnosi novac, a nije trošak.'),
      wrong('Prihod je bio mali', 'Mali prihod bi smanjio dobitak, a ovde dobitak postoji.'),
    ],
  },
  {
    goal: 'gotovina',
    use: 'exam',
    type: 'number',
    prompt:
      'Firma je zaradila 600.000 dinara. Kupci još duguju 350.000, a glavnica kredita je odnela 150.000. Koliko je novca ostalo, u dinarima?',
    answerNumber: 100_000,
    tolerance: 0,
    explanation: '600.000 minus 350.000 minus 150.000.',
  },
  {
    goal: 'gotovina',
    use: 'exam',
    type: 'single',
    prompt: 'Potraživanja rastu brže od prihoda. Šta to govori?',
    options: [
      right('Kupci plaćaju sve sporije', 'Tako je: sve veći deo prihoda čeka naplatu.'),
      wrong('Firma troši previše', 'Potraživanja govore o naplati, a ne o troškovima.'),
      wrong('U knjigama je greška', 'Može i tako da izgleda, ali ovo je najčešće spora naplata.'),
    ],
  },
  /* ------------------------------------------------------------ posle obuke */
  {
    goal: 'rezultat',
    use: 'followUp',
    type: 'number',
    prompt: 'Prihod je 3.000.000 dinara, a dobitak 450.000. Koliki su troškovi, u dinarima?',
    answerNumber: 2_550_000,
    tolerance: 0,
    explanation: 'Troškovi su prihod umanjen za dobitak.',
  },
  {
    goal: 'razlika',
    use: 'followUp',
    type: 'single',
    prompt: 'U martu ste platili osiguranje za celu narednu godinu. Šta je trošak marta?',
    options: [
      right('Samo deo koji se odnosi na mart', 'Tako je: ostatak pripada narednim mesecima.'),
      wrong('Ceo iznos', 'Ceo iznos je otišao sa računa, ali osiguranje traje godinu dana.'),
      wrong('Ništa, jer je plaćeno unapred', 'I mart je pokriven, pa mu pripada njegov deo.'),
    ],
  },
  {
    goal: 'gotovina',
    use: 'followUp',
    type: 'single',
    prompt: 'Prodaja raste, kupci plaćaju za 90 dana, a dobavljačima plaćate za 15. Šta sledi?',
    options: [
      right('Novca će biti sve manje', 'Tako je: svaki novi posao finansirate 75 dana.'),
      wrong('Novca će biti sve više', 'Biće ga, ali tek kada kupci plate.'),
      wrong('Rezultat će biti gubitak', 'Rezultat može da bude odličan. Problem je u rokovima.'),
    ],
  },
  {
    goal: 'gotovina',
    use: 'followUp',
    type: 'multiple',
    prompt: 'Koja dva broja prvo pogledate kada je račun prazan, a dobitak dobar?',
    options: [
      right('Koliko kupci duguju', 'Tako je: tu najčešće stoji novac.'),
      right('Koliko je robe u magacinu', 'Tako je: i roba je zarobljen novac.'),
      wrong('Broj izdatih faktura', 'Broj faktura ne govori da li su plaćene.'),
    ],
  },
];

export const PAID_QUESTIONS: SampleQuestion[] = [
  {
    goal: 'prijave',
    use: 'practice',
    type: 'single',
    prompt: 'Odakle počinjete kada proveravate da li je prijava podneta na vreme?',
    options: [
      right('Od potvrde o podnošenju', 'Tako je: na njoj stoje dan i broj.'),
      wrong('Od datuma na radnoj verziji', 'Radna verzija ne dokazuje da je prijava otišla.'),
      wrong('Od uplate poreza', 'Uplata i prijava su dve različite obaveze.'),
    ],
  },
  {
    goal: 'prijave',
    use: 'practice',
    type: 'classify',
    prompt: 'Šta dokazuje šta?',
    pairs: [
      { left: 'Potvrda o prijemu prijave', right: 'Da je prijava podneta' },
      { left: 'Izvod sa uplatom poreza', right: 'Da je porez plaćen' },
      { left: 'Broj prijave u portalu', right: 'Da je prijava podneta' },
    ],
    explanation: 'Podnošenje i plaćanje se dokazuju odvojeno.',
  },
  {
    goal: 'priprema',
    use: 'practice',
    type: 'order',
    prompt: 'Kojim redom se priprema dokumentacija?',
    items: [
      { text: 'Popišete šta se traži' },
      { text: 'Pronađete dokumente' },
      { text: 'Proverite da li se slažu sa knjigama' },
      { text: 'Složite ih i popišete šta predajete' },
    ],
    explanation:
      'Bez popisa na početku ne zna se šta nedostaje, a bez popisa na kraju šta je dato.',
  },
  {
    goal: 'priprema',
    use: 'practice',
    type: 'single',
    prompt: 'Dokument koji je kontrola tražila ne možete da nađete. Šta radite prvo?',
    options: [
      right(
        'Tražite kopiju od druge strane i to zapišete',
        'Tako je: ostaje trag da ste reagovali.',
      ),
      wrong('Ćutite dok ne pitaju ponovo', 'Tako gubite vreme koje Vam je potrebno.'),
      wrong('Napravite novi sa starim datumom', 'To je falsifikat, i mnogo veći problem.'),
    ],
  },
  {
    goal: 'prigovor',
    use: 'practice',
    type: 'single',
    prompt: 'Šta čini primedbu na zapisnik upotrebljivom?',
    options: [
      right('Tačna stavka i dokaz uz nju', 'Tako je: neko mora da može da je proveri.'),
      wrong('Opšte neslaganje sa nalazom', 'Na opštu rečenicu niko ne može da odgovori.'),
    ],
  },
  {
    goal: 'prigovor',
    use: 'practice',
    type: 'multiple',
    prompt: 'Šta proveravate pre slanja prigovora?',
    options: [
      right('Dan kada je zapisnik uručen', 'Tako je: od njega se računa rok.'),
      right('Da li je svaki dokaz priložen', 'Tako je: na dokaz koji nije priložen ne računajte.'),
      wrong('Koliko strana ima zapisnik', 'Dužina zapisnika ne menja ništa.'),
    ],
  },
  {
    goal: 'prijave',
    use: 'exam',
    type: 'single',
    prompt: 'Prijava je pripremljena, ali na portalu nema njenog broja. Šta to znači?',
    options: [
      right('Nije podneta', 'Tako je: podneta prijava ima broj i potvrdu.'),
      wrong('Čeka obradu', 'I prijava koja čeka obradu već ima broj.'),
      wrong('Podneta je, broj stiže poštom', 'Broj se dobija odmah, u portalu.'),
    ],
  },
  {
    goal: 'prijave',
    use: 'exam',
    type: 'multiple',
    prompt: 'Šta sve čuvate uz podnetu prijavu?',
    options: [
      right('Potvrdu o prijemu', 'Tako je: ona dokazuje dan.'),
      right('Podatke iz kojih je prijava izvedena', 'Tako je: iz njih se objašnjava svaki broj.'),
      wrong('Prazan obrazac', 'Prazan obrazac ne dokazuje ništa.'),
    ],
  },
  {
    goal: 'prijave',
    use: 'exam',
    type: 'match',
    prompt: 'Spojite pitanje sa mestom na kome je odgovor.',
    pairs: [
      { left: 'Kada je prijava otišla?', right: 'Potvrda o prijemu' },
      { left: 'Odakle ovaj broj u prijavi?', right: 'Obračun iz knjiga' },
      { left: 'Da li je plaćeno?', right: 'Izvod iz banke' },
    ],
    explanation: 'Svako pitanje ima svoj dokaz, i nijedan ne zamenjuje drugi.',
  },
  {
    goal: 'priprema',
    use: 'exam',
    type: 'order',
    prompt: 'Poređajte korake od poziva do predaje dokumentacije.',
    items: [
      { text: 'Pročitate na šta se kontrola odnosi' },
      { text: 'Napravite spisak traženih dokumenata' },
      { text: 'Uporedite dokumente sa knjigama' },
      { text: 'Predate ih uz potpisan spisak' },
    ],
    explanation: 'Obim kontrole određuje spisak, a spisak određuje šta se predaje.',
  },
  {
    goal: 'priprema',
    use: 'exam',
    type: 'single',
    prompt: 'Faktura iz spiska se ne slaže sa iznosom u knjigama. Kada to rešavate?',
    options: [
      right('Pre predaje', 'Tako je: razliku objašnjavate Vi, a ne kontrola.'),
      wrong('Kada kontrola primeti', 'Tada je to već nalaz.'),
      wrong('Posle zapisnika', 'Tada se više ne ispravlja, nego osporava.'),
    ],
  },
  {
    goal: 'priprema',
    use: 'exam',
    type: 'multiple',
    prompt: 'Šta stoji na spisku predatih dokumenata?',
    options: [
      right('Naziv i datum svakog dokumenta', 'Tako je: da se zna šta je tačno predato.'),
      right('Ko je primio i kada', 'Tako je: bez toga nema dokaza o predaji.'),
      wrong('Vaše mišljenje o kontroli', 'Mišljenju ovde nije mesto.'),
    ],
  },
  {
    goal: 'prigovor',
    use: 'exam',
    type: 'single',
    prompt: 'Koliki je rok za prigovor na zapisnik o poreskoj kontroli?',
    needsExpertReview: true,
    options: [
      right('Osam dana od uručenja', 'Rok se računa od dana kada je zapisnik uručen.'),
      wrong('Trideset dana od uručenja', 'To je mnogo duže nego što stoji u pouci.'),
      wrong('Nema roka', 'Rok uvek postoji i piše u pouci na kraju zapisnika.'),
    ],
  },
  {
    goal: 'prigovor',
    use: 'exam',
    type: 'multiple',
    prompt: 'Šta se prilaže uz prigovor?',
    options: [
      right('Dokazi na koje se prigovor poziva', 'Tako je: tvrdnja bez dokaza ne vredi.'),
      right('Spisak primedbi po stavkama zapisnika', 'Tako je: odgovara se stavku po stavku.'),
      wrong('Izvod iz banke za celu godinu', 'Samo ako se neka primedba na njega poziva.'),
    ],
  },
  {
    goal: 'prigovor',
    use: 'exam',
    type: 'text',
    prompt: 'Kojim aktom se završava poreska kontrola, nakon zapisnika?',
    needsExpertReview: true,
    accepted: [{ text: 'rešenjem' }, { text: 'poreskim rešenjem' }, { text: 'rešenje' }],
    explanation: 'Zapisnik opisuje šta je nađeno, a rešenje određuje obavezu.',
  },
];

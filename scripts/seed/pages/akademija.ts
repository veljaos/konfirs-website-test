import {
  certificateShowcase,
  ctaPanel,
  faq,
  form,
  heroBand,
  stepLine,
  trainingList,
  valueCards,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * akademija.konfirs.com: the one page in front of the catalogue.
 *
 * It used to say the academy was still being written, which was true when
 * there was nothing behind it. There is now: a catalogue, enrolment, lessons,
 * tests, two completion documents and a verification page. So this page says
 * what the academy is and how a training runs, and sends the reader to the
 * catalogue rather than to a waiting list.
 *
 * What it does not do is quote a price. Prices are set per training, in the
 * admin, and until one is set a training cannot be ordered. A price list here
 * would be a promise the platform cannot keep.
 */

export const akademijaPages: PageBuilder = () => [
  {
    site: 'akademija',
    slug: 'pocetna',
    title: 'Konfirs Akademija',
    seo: {
      title: 'Konfirs Akademija',
      description:
        'Obuke, seminari i kursevi za vlasnike i za knjigovođe. Lekcije se čitaju, znanje se proverava, a na kraju dobijate sertifikat sa brojem koji svako može da proveri.',
    },
    blocks: [
      heroBand({
        label: 'Konfirs Akademija',
        heading: 'Obuka koja se završava dokumentom.',
        lead: 'Lekcije se čitaju i gledaju svojim tempom, znanje se proverava testom, a na kraju dobijate sertifikat sa brojem koji svako može da proveri.',
        primaryCta: { label: 'Pogledajte obuke', href: '/kursevi' },
        secondaryCta: { label: 'Kako teče obuka', href: '#kako' },
        reassurance:
          'Prijava i kupovina idu kroz Konfirs nalog. Nalog za Liro Business Apps nije potreban.',
        composition: 'lesson',
      }),
      trainingList({
        eyebrow: 'Obuke',
        heading: 'Šta je trenutno u ponudi.',
        intro:
          'Svaka obuka kaže kada počinje, koliko traje, šta košta i koji dokument se dobija na kraju.',
        count: 6,
        moreLabel: 'Pogledajte sve obuke',
        anchor: 'obuke',
      }),
      valueCards({
        eyebrow: 'Šta je u lekciji',
        heading: 'Lekcija je tekst, slika, animacija, snimak i provera.',
        columns: '3',
        items: [
          {
            title: 'Tekst i ilustracije',
            text: 'Lekcija se čita. Uz nju idu sheme, tabele i primeri sa izmišljenom firmom, a ne sa tuđim podacima.',
          },
          {
            title: 'Animacije i provere',
            text: 'Tamo gde se nešto menja kroz vreme stoji animacija, a posle svakog dela ide kratko pitanje koje se ne ocenjuje.',
          },
          {
            title: 'Snimci i žive sesije',
            text: 'Snimak ekrana, govor pred kamerom i, gde obuka to ima, jedna živa sesija sa pitanjima.',
          },
        ],
        note: 'Gde ste stali pamti se, pa obuku nastavljate na drugom uređaju.',
      }),
      stepLine({
        eyebrow: 'Kako to ide',
        heading: 'Od prijave do dokumenta.',
        anchor: 'kako',
        items: [
          {
            title: 'Prijavite se i platite',
            text: 'Konfirs nalogom, istim kojim ulazite u ostatak sajta. Besplatna obuka se otvara odmah; za onu koja se plaća stiže predračun sa IPS QR kodom, i otvara se kada uplata legne.',
          },
          {
            title: 'Radite lekcije',
            text: 'Svojim tempom, ili u grupi koja ima datum početka i jednu živu sesiju, zavisno od obuke.',
          },
          {
            title: 'Položite proveru',
            text: 'Test se izvlači iz skupa pitanja, pa dva polaznika ne dobijaju isti. Uslov za završetak piše na strani obuke.',
          },
          {
            title: 'Dobijate dokument',
            text: 'Sertifikat sa brojem i adresom na kojoj svako može da proveri da je naš. Ako Vam uz njega treba i obična potvrda o pohađanju, tražite je iz svog naloga.',
          },
        ],
      }),
      certificateShowcase({
        eyebrow: 'Ono zbog čega se obuka i završava',
        heading: 'Sertifikat koji svako može da proveri.',
        intro:
          'Ovako izgleda. Sertifikat dobijate kada ispunite uslov za završetak obuke. Potvrda o pohađanju je obično pismo koje tražite iz naloga kada Vam zatreba.',
        points: [
          {
            title: 'Kvalifikovani elektronski potpis',
            text: 'Potpisuje ga Veljko Stanojević, pa se potpis vidi i u čitaču PDF-a, kao na svakom dokumentu koji ima pravnu težinu.',
          },
          {
            title: 'Broj i QR kod za proveru',
            text: 'Otvorite adresu sa dokumenta ili otpremite sam PDF: vidi se da li je baš taj fajl naš. Bez naloga i bez prijave.',
          },
          {
            title: 'Open Badge za LinkedIn',
            text: 'Uz sertifikat ide i značka po standardu Open Badges, koja se dodaje na LinkedIn profil u par klikova.',
          },
        ],
        note: 'Na slici je sertifikat nacrtan istim kodom kojim se crtaju pravi, sa očigledno lažnim potpisom. Ako Vam se promeni ime, dokument se izdaje ponovo, a stari broj ostaje zapisan kao zamenjen.',
      }),
      valueCards({
        eyebrow: 'Za firme',
        heading: 'Kada obuku plaća firma.',
        columns: '2',
        spacing: 'tight',
        items: [
          {
            title: 'Mesta, ne nalozi',
            text: 'Firma kupi onoliko mesta koliko joj treba i sama ih dodeljuje ljudima. Mesto koje se oslobodi dodeljuje se drugom.',
          },
          {
            title: 'Jedan predračun, jedan račun',
            text: 'Predračun na firmu, sa PDV-om, i konačan račun kada uplata legne. Ko je završio i sa kojim rezultatom vidite na jednom mestu, a pojedinačni odgovori ostaju kod polaznika.',
          },
        ],
      }),
      faq({
        heading: 'Česta pitanja',
        spacing: 'tight',
        items: [
          {
            question: 'Kada počinju obuke?',
            answer:
              'Datum početka piše na strani svake obuke, a obuke bez datuma radite kad Vama odgovara. Spisak je na strani Obuke i dopunjava se kako koja bude gotova.',
          },
          {
            question: 'Koliko košta?',
            answer:
              'Cena stoji na strani svake obuke. Dok cena nije upisana, obuka ne može da se naruči, pa ne može ni da se desi da platite nešto čija cena nije objavljena. Ima i besplatnih obuka.',
          },
          {
            question: 'Kako se plaća?',
            answer:
              'Predračunom, sa IPS QR kodom koji se skenira bankarskom aplikacijom. Plaćanje karticom uključujemo kada banka odobri elektronsko plaćanje; do tada ga nigde ne nudimo.',
          },
          {
            question: 'Treba li mi nalog za Liro Business Apps?',
            answer:
              'Ne. Akademija radi sa Konfirs nalogom, istim kojim ulazite u ostatak sajta, sa istom dvostrukom proverom. Nalog za Liro Business Apps je odvojen i ovde se ne koristi.',
          },
          {
            question: 'Šta ako obuka koja me zanima još nije objavljena?',
            answer:
              'Na njenoj strani stoji „Javite mi kada počne”. Ostavite imejl adresu i pišemo Vam jednom, kada bude objavljena.',
          },
          {
            question: 'Mogu li da radim obuku na telefonu?',
            answer:
              'Lekcije možete. Nadgledani ispit ne: on traži računar sa kamerom, i to Vam piše pre nego što ga počnete.',
          },
        ],
      }),
      form({
        heading: 'Javite mi kada bude novih obuka',
        intro:
          'Ako na spisku još nema onoga što Vas zanima, ostavite imejl adresu i napišite koja tema. Pišemo Vam kada bude objavljena, i ništa drugo.',
        formKind: 'academy-interest',
        anchor: 'prijava',
        whatHappensNext:
          'Čuvamo samo ono što ovde napišete. Odjavljujete se jednim klikom iz te poruke.',
      }),
      ctaPanel({
        heading: 'Spisak obuka je otvoren.',
        lead: 'Besplatne i one koje se plaćaju, za vlasnike i za knjigovođe, sa uslovom za završetak na svakoj strani.',
        cta: { label: 'Pogledajte obuke', href: '/kursevi' },
      }),
    ],
  },
];

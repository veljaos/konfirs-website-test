import { placeholder } from '../helpers';
import { VELJKO, signedByConsultant } from '@/lib/people';
import {
  assetSection,
  caseStudyList,
  comparison,
  ctaPanel,
  factorList,
  faq,
  form,
  heroBand,
  moduleSection,
  peopleSection,
  postList,
  prose,
  quietBanner,
  stats,
  stepLine,
  timelineCards,
  valueCards,
} from '../blocks';
import type { PageBuilder } from './types';

/**
 * intelligence.konfirs.com: Business Decision Intelligence.
 *
 * The host used to say one thing, "one question, seven days", and that
 * undersold it: it read as a report service. What is actually being sold is
 * the hard part of deciding, where the answer cannot be read off a
 * spreadsheet because the problem has constraints, uncertainty, and too
 * many combinations to try by hand. Operations research, statistics,
 * simulation and decision analysis, on the client's own data.
 *
 * So the host now carries two ways in, and they are the same craft at two
 * sizes:
 *
 *   /jedno-pitanje          one decision, modelled and answered, in a week
 *   /finansijski-direktor   the standing job: Konfirs as the finance
 *                           director of a company too small to employ one
 *
 * and one page that is the reason to believe either of them, `/metode`,
 * which names the methods instead of gesturing at "analytics". Naming them
 * is the point. A reader who recognises linear programming, a confidence
 * interval or a Monte Carlo run knows within a line whether this is
 * serious; a reader who does not recognises that each method is written
 * next to the question it answers.
 *
 * Two things stay as they were, because they are promises: no price list,
 * and no number is put on a page before the data behind it has been seen.
 */

const DELIVERY =
  'Odgovor dobijate pisano, sa podacima, metodom i izvorima. Rok je sedam dana od potvrde.';

export const intelligencePages: PageBuilder = (refs) => [
  {
    site: 'intelligence',
    slug: 'pocetna',
    title: 'Odluke koje se računaju',
    seo: {
      title: 'Konfirs Intelligence, Business Decision Intelligence',
      description:
        'Operaciona istraživanja, statistika i simulacija na Vašim podacima. Prvo model odluke, pa odgovor, pa granice u kojima taj odgovor važi.',
    },
    blocks: [
      heroBand({
        label: 'Konfirs Intelligence',
        heading: 'Odluke koje se računaju, a ne procenjuju.',
        lead: 'Business Decision Intelligence. Od Vašeg pitanja pravimo model, na Vašim podacima računamo šta je najbolje, i pišemo u kojim granicama to važi. Operaciona istraživanja, statistika i simulacija.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Koje metode', href: '/metode' },
        reassurance: DELIVERY,
        asset: 'BROJ-N01',
      }),
      valueCards({
        eyebrow: 'Kada ovo treba',
        heading: 'Pitanja koja tabela ne rešava.',
        intro:
          'Ne zato što je račun težak, nego zato što odluka ima ograničenja, neizvesnost i previše kombinacija da bi se isprobale redom.',
        columns: '4',
        items: [
          {
            title: 'Raspored ljudi i smena',
            text: 'Zakon, želje zaposlenih i vrhovi u prometu su ograničenja. Kombinacija ima više nego što godina ima sekundi.',
          },
          {
            title: 'Koliko robe držati',
            text: 'I tražnja i rok isporuke su slučajne veličine. Zaliha je odgovor na obe, uz nivo usluge koji Vi birate.',
          },
          {
            title: 'Koliko sme da poraste cena',
            text: 'Elastičnost se procenjuje iz Vaših podataka, sa intervalom poverenja, pa se tek onda računa prihod.',
          },
          {
            title: 'Da li ulaganje prolazi',
            text: 'Ne jedan scenario, nego deset hiljada. Rezultat je verovatnoća da ne prođe, a ne jedan broj u tabeli.',
          },
        ],
      }),
      factorList({
        eyebrow: 'Čime se to radi',
        heading: 'Četiri porodice metoda.',
        intro:
          'Metod se bira prema pitanju, nikada obrnuto. Nijedna od ovih porodica nije nova: sve se predaju na fakultetima i sve se mogu proveriti.',
        listHeading: 'Porodice',
        cta: { label: 'Sve metode, uz pitanje koje rešavaju', href: '/metode' },
        items: [
          {
            title: 'Operaciona istraživanja',
            text: 'Optimizacija pod ograničenjima: linearno i celobrojno programiranje, raspoređivanje, rutiranje, zalihe, redovi čekanja.',
          },
          {
            title: 'Statistika i verovatnoća',
            text: 'Regresija, vremenske serije, testiranje hipoteza, intervali poverenja, Bajesovo ažuriranje.',
          },
          {
            title: 'Simulacija',
            text: 'Monte Karlo i simulacija diskretnih događaja, kada formula ne postoji a sistem može da se opiše.',
          },
          {
            title: 'Analiza odluke',
            text: 'Stabla odluke, vrednost informacije, više kriterijuma, analiza osetljivosti i provera robusnosti.',
          },
        ],
      }),
      comparison({
        heading: 'Tabela naspram modela',
        intro:
          'Tabela je sasvim dovoljna dok ima jedan scenario i nekoliko redova. Odluka sa ograničenjima i neizvesnošću traži model.',
        columns: [{ label: 'Tabela' }, { label: 'Model odluke', highlighted: true }],
        rows: [
          {
            label: 'Neizvesnost',
            cells: [
              { value: 'Jedna procena po polju', tone: 'bad' },
              { value: 'Raspodela, pa verovatnoća ishoda', tone: 'good' },
            ],
          },
          {
            label: 'Ograničenja',
            cells: [
              { value: 'Drže se u glavi', tone: 'bad' },
              { value: 'Zapisana, i nijedno se ne krši', tone: 'good' },
            ],
          },
          {
            label: 'Broj scenarija',
            cells: [
              { value: 'Tri, koliko se stigne', tone: 'neutral' },
              { value: 'Koliko treba, obično desetine hiljada', tone: 'good' },
            ],
          },
          {
            label: 'Provera',
            cells: [
              { value: 'Oko i poverenje', tone: 'bad' },
              { value: 'Test na podacima koje model nije video', tone: 'good' },
            ],
          },
          {
            label: 'Kada se brojevi promene',
            cells: [
              { value: 'Prepravlja se ispočetka', tone: 'neutral' },
              { value: 'Pusti se ponovo', tone: 'good' },
            ],
          },
        ],
        note: 'Ako Vaše pitanje rešava tabela, reći ćemo Vam to i nećemo praviti model.',
      }),
      assetSection({
        eyebrow: 'Šta dobijate',
        heading: 'Odgovor, model i granice u kojima važi.',
        intro:
          'Odgovor počinje zaključkom, pa tek onda objašnjava kako se do njega došlo. Metod je ispisan, podaci su navedeni, a ograničenja stoje u istom dokumentu, a ne u fusnoti.',
        bullets: [
          'Zaključak na vrhu, u jednoj rečenici',
          'Model i podaci, tako da se račun može ponoviti',
          'Analiza osetljivosti: šta bi moralo da se promeni da zaključak padne',
        ],
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        asset: 'DOK-N01',
        side: 'right',
      }),
      assetSection({
        eyebrow: 'Druga usluga',
        heading: 'Ili da taj posao radimo stalno, kao Vaš finansijski direktor.',
        intro:
          'Jedno pitanje je jedna odluka. Finansijski direktor je stalan posao: plan, novčani tok, cene i marže, ulaganja i razgovor sa bankom, svakog meseca, na istim brojevima.',
        bullets: [
          'Mesečni pregled za vlasnika, pisano',
          'Novčani tok na trinaest nedelja unapred',
          'Model cena i marži koji ostaje Vaš',
        ],
        cta: { label: 'Finansijski direktor', href: '/finansijski-direktor' },
        asset: 'DOK-N02',
        side: 'left',
      }),
      stepLine({
        eyebrow: 'Kako to ide',
        heading: 'Četiri koraka, svi pisani.',
        items: [
          {
            title: 'Pitanje i podaci',
            text: 'Postavljate pitanje pisano i prilažete ono što imate. Jedan dan.',
          },
          {
            title: 'Potvrda obima',
            text: 'Kažemo šta može da se odgovori sa tim podacima i šta nam još treba. Jedan dan.',
          },
          {
            title: 'Model i račun',
            text: 'Pišemo šta je promenljiva, šta ograničenje i šta kriterijum, pa računamo. Pretpostavke se vide. Pet dana.',
          },
          {
            title: 'Provera i odgovor',
            text: 'Tražimo ono što bi zaključak oborilo, pa pišemo odgovor sa modelom, rezultatom i granicama.',
          },
        ],
      }),
      /*
       * Two numbers, not three. The third was "odgovorenih pitanja" with a
       * placeholder in it, and a counter with no count is not a counter: it
       * goes on the page when there is a real number to put in it.
       */
      stats({
        heading: 'Šta odgovor sadrži',
        items: [
          { value: '7', label: 'dana do odgovora', note: 'od potvrde obima' },
          { value: '1', label: 'pitanje', note: 'celo, ne deo' },
          { value: '0', label: 'dinara za prvo pitanje', note: 'prvo pitanje je besplatno' },
        ],
      }),
      caseStudyList({
        heading: 'Studije slučaja',
        intro: 'Šta je bilo pitanje, kako je izgledao model i kakva je odluka bila.',
        limit: 3,
      }),
      ctaPanel({
        heading: 'Postavite pitanje. Za sedam dana imate odgovor.',
        lead: DELIVERY,
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'finansijski-direktor',
    title: 'Vaš finansijski direktor',
    seo: {
      title: 'Finansijski direktor za firmu koja ga ne može zaposliti',
      description:
        'Plan, novčani tok, cene i marže, ulaganja i razgovor sa bankom. Mesečno, pisano, na Vašim brojevima.',
    },
    blocks: [
      heroBand({
        label: 'Usluga',
        heading: 'Vaš finansijski direktor, bez zapošljavanja.',
        lead: 'Posao finansijskog direktora radimo mi: plan i budžet, novčani tok, cene i marže, ulaganja, i brojevi za banku. Vi donosite odluke, mi donosimo osnov za njih.',
        primaryCta: { label: 'Pišite nam šta Vam treba', href: '#razgovor' },
        secondaryCta: { label: 'Koje metode', href: '/metode' },
        reassurance:
          'Prvi korak je pregled Vaših brojeva i pisano mišljenje šta bi se prvo menjalo. Taj korak se ne naplaćuje.',
        asset: 'DOK-N02',
      }),
      prose({
        paragraphs: [
          'Firma od deset do pedeset ljudi retko može da zaposli finansijskog direktora, a odluke koje bi on nosio postoje i kod nje: koja usluga nosi profit, sme li cena da poraste, hoće li novca biti u martu, isplati li se mašina, i šta reći banci. Te odluke danas najčešće nosi vlasnik, uveče, bez brojeva.',
          'Mi radimo taj posao spolja, mesečno i pisano, i računamo ga istim metodama kojima radimo i jedno pitanje.',
        ],
        variant: 'narrow',
      }),
      factorList({
        eyebrow: 'Šta pokrivamo',
        heading: 'Posao finansijskog direktora, po delovima.',
        listHeading: 'Delovi posla',
        items: [
          {
            title: 'Plan i budžet',
            text: 'Godišnji plan koji se svakog meseca poredi sa stvarnim stanjem, sa objašnjenjem razlike.',
          },
          {
            title: 'Novčani tok',
            text: 'Trinaest nedelja unapred, sa naplatom, obavezama i porezima. Model, a ne pretpostavka.',
          },
          {
            title: 'Cene i marže',
            text: 'Marža po usluzi, po proizvodu i po kupcu. Puna cena, sa troškovima koji se obično ne raspoređuju.',
          },
          {
            title: 'Ulaganja',
            text: 'Da li se mašina, lokal ili zaposleni isplate, računato kroz scenarije i verovatnoću, ne kroz jedan broj.',
          },
          {
            title: 'Finansiranje i banka',
            text: 'Šta banka traži, kako brojevi stoje pre razgovora i šta se može popraviti pre nego što se zatraži.',
          },
          {
            title: 'Kontrola i rizik',
            text: 'Ko šta odobrava, gde novac može da iscuri, i šta se prati svakog meseca da bi se to videlo na vreme.',
          },
        ],
      }),
      timelineCards({
        eyebrow: 'Kako izgleda mesec',
        heading: 'Šta se dešava i ko to radi.',
        items: [
          {
            when: 'Svake nedelje',
            who: 'Konfirs',
            tone: 'us',
            title: 'Novčani tok se osvežava',
            text: 'Model trinaest nedelja se pomera za jednu nedelju i uz njega ide napomena ako se nešto bitno pomerilo.',
          },
          {
            when: 'Do 15. u mesecu',
            who: 'Konfirs',
            tone: 'us',
            title: 'Mesečni pregled',
            text: 'Jedna strana: rezultat, plan naspram stvarnog, marže i tri odluke koje predlažemo. Pisano.',
          },
          {
            when: 'Kada treba',
            who: 'Vi',
            tone: 'you',
            title: 'Pitate i odlučujete',
            text: 'Pitanja se postavljaju pisano, odgovor dobijate pisano. Odluku donosite Vi.',
          },
          {
            when: 'Kvartalno',
            who: 'Konfirs',
            tone: 'us',
            title: 'Plan se preračunava',
            text: 'Model se pušta ponovo sa novim brojevima i plan za ostatak godine se ispravlja.',
          },
        ],
        note: 'Sve ide pisano, da ostane zapisano i da odgovor bude proveren. Prezentacije ne držimo.',
      }),
      comparison({
        heading: 'Zaposlen direktor, povremeni savetnik, ili mi',
        intro: 'Tri načina da firma dobije ovaj posao, i u čemu se razlikuju.',
        variant: 'multiColumn',
        columns: [
          { label: 'Zaposlen' },
          { label: 'Povremeni savetnik' },
          { label: 'Konfirs', highlighted: true },
        ],
        rows: [
          {
            label: 'Kada počinje da radi',
            cells: [
              { value: 'Posle potrage i otkaznog roka', tone: 'bad' },
              { value: 'Brzo', tone: 'good' },
              { value: 'Posle pregleda brojeva', tone: 'good' },
            ],
          },
          {
            label: 'Poznaje Vaše knjige',
            cells: [
              { value: 'Vremenom', tone: 'neutral' },
              { value: 'Retko', tone: 'bad' },
              { value: 'Radimo i knjige, ako to želite', tone: 'good' },
            ],
          },
          {
            label: 'Računa ili procenjuje',
            cells: [
              { value: 'Zavisi od osobe', tone: 'neutral' },
              { value: 'Najčešće procenjuje', tone: 'bad' },
              { value: 'Model, pa račun', tone: 'good' },
            ],
          },
          {
            label: 'Ostaje li trag',
            cells: [
              { value: 'U glavi i u tabelama', tone: 'neutral' },
              { value: 'U prezentaciji', tone: 'bad' },
              { value: 'Pisano, sa modelom koji je Vaš', tone: 'good' },
            ],
          },
          {
            label: 'Kada ode',
            cells: [
              { value: 'Znanje odlazi sa njim', tone: 'bad' },
              { value: 'Ostaje malo', tone: 'bad' },
              { value: 'Modeli i pregledi ostaju kod Vas', tone: 'good' },
            ],
          },
        ],
        note: 'Cena se ne poredi ovde, zato što zavisi od obima. Pišemo je pošto vidimo brojeve.',
      }),
      valueCards({
        eyebrow: 'Kako se uklapa',
        heading: 'Sa onim što već imate.',
        columns: '3',
        items: [
          {
            title: 'Imate svog knjigovođu',
            text: 'Radimo sa njim. Treba nam pristup izveštajima, ne promena knjigovođe.',
          },
          {
            title: 'Knjige vodi Konfirs',
            text: 'Onda su brojevi već kod nas i pregled nema kašnjenje.',
          },
          {
            title: 'Koristite Liro Business Apps',
            text: 'Fakture, troškovi i plaćanja su već na jednom mestu, pa se novčani tok osvežava sam.',
          },
        ],
      }),
      prose({
        heading: 'Šta ovo nije',
        paragraphs: [
          'Nismo potpisnik u Vaše ime i ne zastupamo Vas pred bankom ili poreskom upravom. Ne držimo sastanke umesto Vas i ne pravimo prezentacije. Ne govorimo Vam šta da odlučite: dajemo brojeve, model i posledice svake opcije, a odluka je Vaša i ostaje Vaša.',
        ],
        variant: 'callout',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Koliko ovo košta?',
            answer:
              'Zavisi od obima: broja društava, broja računa i toga da li knjige već vodimo mi. Cenu pišemo posle pregleda brojeva, pre nego što bilo šta počne, i ona se posle ne menja sama.',
          },
          {
            question: 'Koliko dugo traje dogovor?',
            answer:
              'Nema minimalnog trajanja. Otkazni rok je 30 dana, sa obe strane. U tih 30 dana predajemo modele, tabele i sve što smo napravili, bez naknade za predaju.',
          },
          {
            question: 'Da li menjamo knjigovođu?',
            answer:
              'Ne morate. Ako želite da pređete kod nas, to je poseban posao i opisan je na konfirs.com.',
          },
          {
            question: 'Šta Vam treba od nas na početku?',
            answer:
              'Poslednji bruto bilans, bilans stanja i uspeha za prethodnu godinu, i jedna rečenica o tome šta Vas trenutno najviše muči. Ostalo tražimo kada vidimo to.',
          },
        ],
      }),
      form({
        heading: 'Pišite nam šta Vam treba',
        intro:
          'Napišite čime se firma bavi, koliko ima ljudi i koja odluka Vam je sada na stolu. Priložite poslednji bruto bilans ako ga imate pri ruci.',
        formKind: 'cfo',
        anchor: 'razgovor',
        whatHappensNext:
          'Potvrđujemo prijem, pregledamo brojeve i pišemo šta bi se prvo menjalo i koliko bi posao koštao. Taj prvi pregled se ne naplaćuje.',
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'metode',
    title: 'Metode',
    seo: {
      title: 'Metode: operaciona istraživanja, statistika, simulacija',
      description:
        'Koje metode koristimo i koje pitanje svaka od njih rešava. Linearno programiranje, redovi čekanja, vremenske serije, Monte Karlo, stabla odluke.',
    },
    blocks: [
      heroBand({
        label: 'Metode',
        heading: 'Šta tačno računamo.',
        lead: 'Ovo nije spisak da bi se videlo da ga imamo. Uz svaku metodu piše pitanje koje ona rešava, zato što se metod bira prema pitanju, a ne pitanje prema metodu koji je trenutno u modi.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Kako radimo', href: '/kako-radimo' },
        asset: 'BROJ-N02',
      }),
      moduleSection({
        label: 'Porodica 1',
        heading: 'Operaciona istraživanja',
        lead: 'Kada postoji najbolje rešenje, ali ga ima previše kandidata da bi se isprobali redom, i svaki mora da poštuje ograničenja koja se ne smeju prekršiti.',
        bullets: [
          'Linearno programiranje: najbolja kombinacija proizvoda ili usluga kada su kapacitet, ljudi i materijal ograničeni.',
          'Celobrojno i mešovito programiranje: kada se odluka ne deli, jer se ne otvara pola lokala i ne zapošljava se pola čoveka.',
          'Raspoređivanje: smene i poslovi tako da nijedno pravilo ne bude prekršeno, a prekovremeni budu najmanji.',
          'Rutiranje: redosled isporuka i podela po vozilima, sa prozorima isporuke i kapacitetom.',
          'Upravljanje zalihama: tačka naručivanja i količina, uz nivo usluge koji Vi birate, kada su i tražnja i rok isporuke neizvesni.',
          'Redovi čekanja: koliko šaltera, kasa ili ljudi na telefonu treba da čekanje ostane ispod dogovorene granice.',
          'Transportni problem i dodeljivanje: ko radi šta, i šta ide odakle dokle, uz najmanji ukupan trošak.',
        ],
        side: 'right',
        anchor: 'operaciona-istrazivanja',
      }),
      moduleSection({
        label: 'Porodica 2',
        heading: 'Statistika i verovatnoća',
        lead: 'Kada je pitanje da li je nešto stvarno ili je slučajnost, i koliko se u to može biti siguran. Odgovor nikada nije samo broj: uz njega ide i koliko je širok.',
        bullets: [
          'Regresija: koliko koji činilac zaista objašnjava prihod, trošak ili otkaz, kada svi deluju u isto vreme.',
          'Procena elastičnosti: koliko tražnja pada kada cena poraste, prema Vašim podacima, a ne prema proseku grane.',
          'Vremenske serije: sezona, trend i prognoza prodaje ili naplate, sa intervalom, ne sa jednom linijom.',
          'Testiranje hipoteza i intervali poverenja: da li je razlika između dva meseca, dva lokala ili dve cene stvarna.',
          'Bajesovo ažuriranje: kako se procena menja kada stigne novi podatak, umesto da se računa ispočetka.',
          'Analiza preživljavanja: koliko dugo klijent ostaje i šta pomera taj rok.',
          'Kontrolne karte: kada je odstupanje u procesu šum, a kada znak da se nešto pokvarilo.',
        ],
        side: 'left',
        anchor: 'statistika',
      }),
      moduleSection({
        label: 'Porodica 3',
        heading: 'Simulacija',
        lead: 'Kada formula ne postoji, ali sistem može da se opiše korak po korak. Onda se ne računa jedan ishod nego njihova raspodela, i odluka se donosi prema verovatnoći, ne prema proseku.',
        bullets: [
          'Monte Karlo: deset hiljada scenarija novčanog toka ili ulaganja, pa verovatnoća da se padne ispod nule.',
          'Simulacija diskretnih događaja: red, proizvodna linija ili magacin u vremenu, sa zastojima i vrhovima.',
          'Bootstrap: koliko je procena pouzdana kada podataka ima malo, a pretpostavka o raspodeli ne drži.',
          'Scenariji i stres test: šta se dešava ako najveći kupac ode, ako kurs skoči, ako naplata kasni mesec dana.',
        ],
        side: 'right',
        anchor: 'simulacija',
      }),
      moduleSection({
        label: 'Porodica 4',
        heading: 'Analiza odluke',
        lead: 'Kada račun postoji, ali ciljeva ima više i oni se sukobljavaju, ili kada treba odlučiti da li se uopšte isplati sačekati i saznati više.',
        bullets: [
          'Stablo odluke: redosled odluka i ishoda, sa verovatnoćama, do očekivane vrednosti svake grane.',
          'Vrednost informacije: koliko vredi istraživanje, test ili pilot pre nego što se odluči.',
          'Više kriterijuma: kada se cena, rok i rizik ne svode na jedan broj, pa se vagaju otvoreno.',
          'Analiza osetljivosti: koja pretpostavka drži zaključak i koliko sme da se pomeri pre nego što padne.',
          'Robusnost: rešenje koje je dobro u većini scenarija umesto najboljeg u jednom.',
        ],
        side: 'left',
        anchor: 'analiza-odluke',
      }),
      prose({
        heading: 'Kako biramo metod',
        paragraphs: [
          'Prvo pitanje, pa podaci, pa metod. Ako podaci ne mogu da nose metod koji bi pitanje tražio, biramo jednostavniji i to pišemo, umesto da složenijim metodom damo zaključak koji nema osnov.',
          'Najjednostavniji metod koji odgovara na pitanje je najbolji metod. Složenost je u problemu, ne u alatu, i posao je da se ona razume, a ne da se njom impresionira.',
        ],
        variant: 'callout',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Da li je ovo veštačka inteligencija?',
            answer:
              'Nije. Ovo su metode starije od svih nas, koje se predaju, objavljene su i mogu se proveriti. Gde model uči iz podataka, pišemo koji je to model, na čemu je učen i koliko greši na podacima koje nije video.',
          },
          {
            question: 'Imam malu firmu. Da li je ovo preveliko za mene?',
            answer:
              'Veličina firme ne određuje složenost odluke. Raspored za dvanaest ljudi i zaliha od tri stotine artikala su problemi iste vrste kao i oni u velikoj firmi, samo brže za računanje i jeftiniji.',
          },
          {
            question: 'Nemam uredne podatke. Ima li onda ovo smisla?',
            answer:
              'Pošaljite šta imate. Prvi korak je uvek provera da li podaci mogu da nose zaključak. Ako ne mogu, reći ćemo Vam to pre nego što bilo šta počne i pre nego što se bilo šta naplati, i često je prvi posao da se podaci dovedu u red.',
          },
          {
            question: 'Dobijam li model ili samo odgovor?',
            answer:
              'Dobijate oba. Model je ispisan tako da se račun može ponoviti, a kod i tabela ostaju Vaši. Nema zaključanog alata koji morate da iznajmljujete da biste videli svoj broj.',
          },
          {
            question: 'Ko ovo radi?',
            answer: `Analizu radi i potpisuje ${VELJKO.name}, ${VELJKO.consultant}. Isti čovek je i ovlašćeni računovođa, članski broj ${VELJKO.membership}, pa knjige i model nisu dve odvojene priče. Uz svaki odgovor stoji ime, pa pitanje o odgovoru ide direktno osobi koja ga je napisala.`,
            link: { label: 'Kako radimo', href: '/kako-radimo' },
          },
        ],
      }),
      ctaPanel({
        heading: 'Imate odluku koja se ne rešava u tabeli?',
        lead: DELIVERY,
        cta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'kako-radimo',
    title: 'Kako radimo',
    blocks: [
      heroBand({
        label: 'Metod',
        heading: 'Kako nastaje odgovor.',
        lead: 'Između pitanja i zaključka stoji model, i on je uvek ispisan. Ako ne možete da ponovite put od podataka do zaključka, odgovor nije završen.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Koje metode', href: '/metode' },
      }),
      stepLine({
        eyebrow: 'Metod',
        heading: 'Od pitanja do zaključka.',
        items: [
          {
            title: 'Pitanje se precizira',
            text: 'Nejasno pitanje daje nejasan odgovor. Prvo se dogovara šta se tačno pita i šta bi bio koristan odgovor.',
          },
          {
            title: 'Podaci se proveravaju',
            text: 'Gledamo da li podaci mogu da nose zaključak. Ako ne mogu, to kažemo pre posla.',
          },
          {
            title: 'Model se postavlja i računa',
            text: 'Šta je promenljiva, šta ograničenje, šta kriterijum, i koja pretpostavka stoji iza svakog broja. Sve se zapisuje pre računa.',
          },
          {
            title: 'Odgovor se piše',
            text: 'Rezultat, model, ograničenja i šta bi ga promenilo, uključujući i protivdokaz koji smo sami tražili.',
          },
        ],
      }),
      factorList({
        eyebrow: 'Provera',
        heading: 'Kako znamo da model nije samo lep.',
        intro:
          'Model koji se slaže sa podacima na kojima je napravljen ne dokazuje ništa. Ovo je ono što radimo da bismo ga oborili pre nego što Vi donesete odluku na osnovu njega.',
        listHeading: 'Pet provera',
        items: [
          {
            title: 'Podaci koje model nije video',
            text: 'Deo perioda se ostavi sa strane, model se pravi bez njega, pa se na njemu meri koliko greši.',
          },
          {
            title: 'Provera unazad',
            text: 'Pustimo model na prošlu godinu i pitamo šta bi savetovao tada, pa poredimo sa onim što se zaista dogodilo.',
          },
          {
            title: 'Analiza osetljivosti',
            text: 'Svaka pretpostavka se pomeri gore i dole. Ako zaključak pada na pomeraj od procenta, to piše u odgovoru.',
          },
          {
            title: 'Drugi metod',
            text: 'Tamo gde je moguće, isto pitanje se računa i jednostavnijim putem. Dva puta koja se ne slažu znače da se nešto ne razume.',
          },
          {
            title: 'Red veličine',
            text: 'Rezultat se uporedi sa grubom procenom na papiru. Model koji promaši red veličine je greška u modelu, ne otkriće.',
          },
        ],
      }),
      prose({
        heading: 'Pretpostavke se broje',
        paragraphs: [
          'Svaki model stoji na pretpostavkama, i one su najčešći razlog zašto zaključak kasnije ne važi. Zato se u odgovoru vode kao spisak: svaka pretpostavka, odakle dolazi, i koliko sme da se pomeri pre nego što zaključak padne.',
          'Tu je i granica usluge. Model govori šta se isplati pod tim pretpostavkama. Da li su one i dalje tačne, zna onaj ko vodi firmu, i zato odluka ostaje Vaša.',
        ],
        variant: 'narrow',
      }),
      prose({
        heading: 'Šta ne radimo',
        paragraphs: [
          'Ne pišemo izveštaje koji zvuče dobro a ne menjaju ništa. Ne dajemo preporuku bez brojeva. Ne odgovaramo na deset pitanja istovremeno, zato što bi onda svaki odgovor bio polovičan. Ne koristimo složeniji metod nego što pitanje traži: složenost je u problemu, ne u alatu.',
        ],
        variant: 'callout',
      }),
      peopleSection({
        eyebrow: 'Ko radi analizu',
        heading: 'Analizu potpisuje osoba, ne firma.',
        intro:
          'Uz svaki odgovor stoji ko ga je napisao. Ako nešto u njemu nije jasno, pišete toj osobi, a ne na opštu adresu.',
        people: [
          {
            key: 'veljko',
            name: VELJKO.name,
            role: VELJKO.consultant,
            note: placeholder(
              'kratka biografija i obrazovanje osobe koja potpisuje analizu, dve do tri rečenice',
            ),
          },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'cena',
    title: 'Cena',
    seo: {
      description:
        'Cena po pitanju, napisana pre nego što posao počne. Ako podaci ne mogu da nose odgovor, ne naplaćujemo.',
    },
    blocks: [
      heroBand({
        label: 'Cena',
        heading: 'Cena se zna pre nego što počnemo.',
        lead: 'Cenu pišemo pošto vidimo pitanje i podatke, pre nego što posao počne. Ako podaci ne mogu da nose odgovor, to kažemo i ne naplaćujemo ništa.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
        secondaryCta: { label: 'Finansijski direktor', href: '/finansijski-direktor' },
      }),
      quietBanner({
        text: 'Poslovi koji se ponavljaju imaju napisanu cenu, u cenovniku dodatnih usluga.',
        cta: { label: 'Dodatne usluge i cene', href: 'https://konfirs.com/cenovnik' },
      }),
      valueCards({
        eyebrow: 'Dve usluge',
        heading: 'Dva obima, isti način računanja cene.',
        columns: '2',
        items: [
          {
            title: 'Jedno pitanje',
            text: 'Jedna odluka, od modela do odgovora, u sedam dana. Naplaćuje se jednom, po pitanju.',
          },
          {
            title: 'Finansijski direktor',
            text: 'Stalan posao, mesečno. Naplaćuje se mesečno, prema obimu: broju društava, broju računa i tome da li knjige vodimo mi.',
          },
        ],
        note: 'Ni za jedno ni za drugo nema cenovnika na sajtu. Cena se piše posle pregleda, i posle se ne menja sama.',
      }),
      /*
       * No figure and no price list: Konfirs prices each question after it
       * has seen what the data can carry, and the only public price list on
       * the platform is Liro Business Apps.
       */
      stepLine({
        eyebrow: 'Kako se određuje cena',
        heading: 'Prvo obim, pa cena.',
        items: [
          {
            title: 'Pitanje i podaci',
            text: 'Šaljete pitanje i ono što imate. Ovaj korak se ne naplaćuje.',
          },
          {
            title: 'Potvrda obima i cena',
            text: 'Pišemo šta može da se odgovori i koliko to košta. Bez obaveze.',
          },
          {
            title: 'Posao počinje na Vašu potvrdu',
            text: 'Cena se posle ne menja, osim ako Vi ne proširite pitanje.',
          },
        ],
      }),
      valueCards({
        heading: 'Šta je uključeno u jedno pitanje',
        columns: '4',
        items: [
          { title: 'Precizirano pitanje', text: 'Dogovor šta se tačno pita, pisano.' },
          { title: 'Analiza na Vašim podacima', text: 'Ne na prosecima iz tuđe grane.' },
          { title: 'Pisani odgovor sa metodom', text: 'Zaključak, put do njega i ograničenja.' },
          { title: 'Jedno dodatno pojašnjenje', text: 'Posle odgovora, bez dodatne naplate.' },
        ],
        note: 'Nastavak analize na novo pitanje je novi posao, sa svojom cenom. Prezentacije i sastanke ne držimo.',
      }),
      faq({
        heading: 'Česta pitanja',
        items: [
          {
            question: 'Zašto cena ne piše na sajtu?',
            answer:
              'Zato što zavisi od pitanja i od stanja podataka. Cena koju bismo stavili na sajt bila bi ili previsoka za jedne ili nerealna za druge.',
          },
          {
            question: 'Šta ako mi trebaju dva pitanja?',
            answer: 'Dva pitanja su dva posla, sa dve cene. Tako svako dobije ceo odgovor.',
          },
          {
            question: 'Ako pitanja ima stalno?',
            answer:
              'Onda je to posao finansijskog direktora, a ne niz pojedinačnih pitanja, i naplaćuje se mesečno. Tako izlazi jeftinije i brže, jer se brojevi ne postavljaju iznova svaki put.',
          },
          {
            question: 'Kada se plaća?',
            answer:
              'Posle potvrde obima dobijate predračun koji važi 15 dana. Rad počinje kad uplata legne, a rok od sedam dana računa se od tog dana. Prvo pitanje ne plaćate.',
          },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'jedno-pitanje',
    title: 'Postavite jedno pitanje',
    blocks: [
      heroBand({
        label: 'Vaše pitanje',
        heading: 'Napišite pitanje i priložite podatke.',
        lead: 'Dokumenti se čuvaju odvojeno i otvaramo ih samo mi. Brišemo ih po Vašem zahtevu.',
        primaryCta: { label: 'Napišite pitanje', href: '#pitanje' },
        asset: 'DOK-N01',
      }),
      form({
        heading: 'Pitanje i podaci',
        intro:
          'Bruto bilans, izvodi ili tabela prodaje. Bez podataka odgovor je opšti, a opšti odgovor Vam ne treba.',
        formKind: 'one-question',
        anchor: 'pitanje',
        whatHappensNext: `Potvrđujemo prijem i kažemo šta nam još treba. ${DELIVERY}`,
      }),
      faq({
        heading: 'O podacima',
        items: [
          {
            question: 'Da li su moji podaci bezbedni?',
            answer:
              'Dokumenti se čuvaju izvan javnog dela sajta i dostupni su samo kroz prijavu. Ne delimo ih ni sa kim i brišemo ih po Vašem zahtevu.',
          },
          {
            question: 'Šta ako nemam uredne podatke?',
            answer:
              'Pošaljite šta imate. Ako ne može da nosi odgovor, reći ćemo Vam to pre nego što počnemo i pre nego što se bilo šta naplati.',
          },
          {
            question: 'Ko potpisuje odgovor?',
            answer: `${signedByConsultant}. Prvo pitanje ne plaćate, a rok je sedam dana od potvrde obima.`,
          },
        ],
      }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'studije',
    // Out of sight until the first study is published: a list of nothing.
    hold: true,
    title: 'Studije',
    blocks: [
      heroBand({
        label: 'Studije slučaja',
        heading: 'Pitanje, podaci, metod i odluka.',
        lead: 'Bez imena klijenta gde za njega nemamo pisanu saglasnost.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      caseStudyList({ heading: 'Sve studije', variant: 'list', limit: 24 }),
    ],
  },

  {
    site: 'intelligence',
    slug: 'arhiva-pitanja',
    title: 'Arhiva pitanja',
    blocks: [
      heroBand({
        label: 'Arhiva',
        heading: 'Pitanja koja se ponavljaju.',
        lead: 'Odgovori u skraćenom obliku, bez podataka klijenta i bez detalja po kojima bi se firma prepoznala.',
        primaryCta: { label: 'Postavite jedno pitanje', href: '/jedno-pitanje' },
      }),
      postList({
        heading: 'Pitanja i odgovori',
        variant: 'latest',
        category: refs.categories['intelligence/analitika'],
        count: 12,
      }),
      prose({
        paragraphs: [
          'Arhivu punimo iz stvarnih pitanja, uz anonimizaciju, i tek kad klijent na to pristane. Zato raste onoliko koliko pitanja stigne, a ne brže od toga.',
        ],
        variant: 'callout',
      }),
    ],
  },
];

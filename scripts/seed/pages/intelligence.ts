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
    en: {
      slug: 'home',
      title: 'Decisions that are calculated',
      seo: {
        title: 'Konfirs Intelligence, Business Decision Intelligence',
        description:
          'Operations research, statistics and simulation on your own data. First a model of the decision, then the answer, then the limits within which it holds.',
      },
      blocks: [
        heroBand({
          label: 'Konfirs Intelligence',
          heading: 'Decisions that are calculated, not guessed.',
          lead: 'Business Decision Intelligence. We turn your question into a model, compute the best course on your own data, and write down the limits within which it holds. Operations research, statistics and simulation.',
          primaryCta: { label: 'Ask one question', href: '/en/one-question' },
          secondaryCta: { label: 'Which methods', href: '/en/methods' },
          reassurance:
            'The answer comes in writing, with the data, the method and the sources. Seven days from the confirmed scope.',
          asset: 'BROJ-N01',
        }),
        valueCards({
          eyebrow: 'When you need this',
          heading: 'Questions a spreadsheet does not settle.',
          intro:
            'Not because the arithmetic is hard, but because the decision carries constraints, uncertainty and more combinations than anyone can try one by one.',
          columns: '4',
          items: [
            {
              title: 'Staffing and shifts',
              text: 'The law, what your staff want and the peaks in trade are the constraints. There are more combinations than there are seconds in a year.',
            },
            {
              title: 'How much stock to hold',
              text: 'Demand and lead time are both random. Stock answers both, at a service level you choose.',
            },
            {
              title: 'How far a price can rise',
              text: 'Elasticity is estimated from your own data, with a confidence interval, and only then is revenue computed.',
            },
            {
              title: 'Whether an investment clears',
              text: 'Not one scenario but ten thousand. The result is the probability that it fails, not a single number in a cell.',
            },
          ],
        }),
        factorList({
          eyebrow: 'What it is done with',
          heading: 'Four families of method.',
          intro:
            'The method follows the question, never the other way round. None of these families is new: all of them are taught at university and all of them can be checked.',
          listHeading: 'Families',
          cta: { label: 'Every method, beside the question it answers', href: '/en/methods' },
          items: [
            {
              title: 'Operations research',
              text: 'Optimisation under constraints: linear and integer programming, scheduling, routing, inventory, queueing.',
            },
            {
              title: 'Statistics and probability',
              text: 'Regression, time series, hypothesis testing, confidence intervals, Bayesian updating.',
            },
            {
              title: 'Simulation',
              text: 'Monte Carlo and discrete-event simulation, where no formula exists but the system can be described.',
            },
            {
              title: 'Decision analysis',
              text: 'Decision trees, the value of information, multiple criteria, sensitivity and robustness checks.',
            },
          ],
        }),
        comparison({
          heading: 'A spreadsheet against a model',
          intro:
            'A spreadsheet is perfectly enough while there is one scenario and a few rows. A decision with constraints and uncertainty needs a model.',
          columns: [{ label: 'Spreadsheet' }, { label: 'Decision model', highlighted: true }],
          rows: [
            {
              label: 'Uncertainty',
              cells: [
                { value: 'One estimate per cell', tone: 'bad' },
                { value: 'A distribution, then the probability of each outcome', tone: 'good' },
              ],
            },
            {
              label: 'Constraints',
              cells: [
                { value: 'Held in your head', tone: 'bad' },
                { value: 'Written down, and none of them broken', tone: 'good' },
              ],
            },
            {
              label: 'Number of scenarios',
              cells: [
                { value: 'Three, as many as there is time for', tone: 'neutral' },
                { value: 'As many as needed, usually tens of thousands', tone: 'good' },
              ],
            },
            {
              label: 'Checking',
              cells: [
                { value: 'The eye, and trust', tone: 'bad' },
                { value: 'A test on data the model has not seen', tone: 'good' },
              ],
            },
            {
              label: 'When the numbers change',
              cells: [
                { value: 'Rebuilt from scratch', tone: 'neutral' },
                { value: 'Run again', tone: 'good' },
              ],
            },
          ],
          note: 'If a spreadsheet settles your question, we will say so and build no model.',
        }),
        assetSection({
          eyebrow: 'What you get',
          heading: 'The answer, the model, and the limits it holds within.',
          intro:
            'The answer opens with the conclusion and only then explains how it was reached. The method is written out, the data are named, and the limits stand in the same document rather than in a footnote.',
          bullets: [
            'The conclusion at the top, in one sentence',
            'The model and the data, so the computation can be repeated',
            'Sensitivity analysis: what would have to change for the conclusion to fall',
          ],
          cta: { label: 'Ask one question', href: '/en/one-question' },
          asset: 'DOK-N01',
          side: 'right',
        }),
        assetSection({
          eyebrow: 'The other service',
          heading: 'Or we do that work continuously, as your finance director.',
          intro:
            'One question is one decision. The finance director is a standing job: the plan, cash flow, prices and margins, investment and the conversation with the bank, every month, on the same numbers.',
          bullets: [
            'A monthly review for the owner, in writing',
            'Cash flow thirteen weeks ahead',
            'A pricing and margin model that stays yours',
          ],
          cta: { label: 'Finance director', href: '/en/finance-director' },
          asset: 'DOK-N02',
          side: 'left',
        }),
        stepLine({
          eyebrow: 'How it goes',
          heading: 'Four steps, all of them written.',
          items: [
            {
              title: 'The question and the data',
              text: 'You ask in writing and attach what you have. One day.',
            },
            {
              title: 'The scope confirmed',
              text: 'We say what can be answered with those data and what else we need. One day.',
            },
            {
              title: 'The model and the computation',
              text: 'We write down what is a variable, what is a constraint and what is the criterion, then compute. The assumptions are visible. Five days.',
            },
            {
              title: 'The check and the answer',
              text: 'We look for what would overturn the conclusion, then write the answer with the model, the result and the limits.',
            },
          ],
        }),
        stats({
          heading: 'What the answer contains',
          items: [
            { value: '7', label: 'days to the answer', note: 'from the confirmed scope' },
            { value: '1', label: 'question', note: 'the whole of it, not a part' },
            {
              value: '0',
              label: 'dinars for the first question',
              note: 'the first question is free',
            },
          ],
        }),
        ctaPanel({
          heading: 'Ask your question. In seven days you have the answer.',
          lead: 'The answer comes in writing, with the data, the method and the sources. Seven days from the confirmed scope.',
          cta: { label: 'Ask one question', href: '/en/one-question' },
        }),
      ],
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
    en: {
      slug: 'finance-director',
      title: 'Your finance director',
      seo: {
        title: 'A finance director, by the month',
        description:
          'The plan, cash flow, prices and margins, investment and the conversation with the bank. Monthly, in writing, on your own numbers.',
      },
      blocks: [
        heroBand({
          label: 'The service',
          heading: 'Your finance director, without hiring one.',
          lead: 'We do the finance director\u2019s job: the plan and the budget, cash flow, prices and margins, investment, and the numbers for the bank. You take the decisions; we bring the ground to take them on.',
          primaryCta: { label: 'Write and tell us what you need', href: '#razgovor' },
          secondaryCta: { label: 'Which methods', href: '/en/methods' },
          reassurance:
            'The first step is a review of your numbers and a written opinion on what we would change first. That step is not charged.',
          asset: 'DOK-N02',
        }),
        prose({
          paragraphs: [
            'A company of ten to fifty people can rarely employ a finance director, and yet the decisions such a person would carry exist there too: which service makes the profit, whether the price may rise, whether there will be money in March, whether the machine pays for itself, and what to tell the bank. Today the owner usually carries those decisions, in the evening, without numbers.',
            'We do that job from outside, monthly and in writing, and we compute it with the same methods we use for a single question.',
          ],
          variant: 'narrow',
        }),
        factorList({
          eyebrow: 'What we cover',
          heading: 'The finance director\u2019s job, part by part.',
          listHeading: 'The parts of the job',
          items: [
            {
              title: 'The plan and the budget',
              text: 'An annual plan compared with the real position every month, with the difference explained.',
            },
            {
              title: 'Cash flow',
              text: 'Thirteen weeks ahead, with collection, liabilities and taxes. A model, not a guess.',
            },
            {
              title: 'Prices and margins',
              text: 'Margin by service, by product and by customer. The full cost, including the costs that usually go unallocated.',
            },
            {
              title: 'Investment',
              text: 'Whether a machine, a shop or an employee pays for itself, computed through scenarios and probability rather than one number.',
            },
            {
              title: 'Financing and the bank',
              text: 'What the bank asks for, how the numbers stand before the conversation, and what can be put right before you ask.',
            },
            {
              title: 'Control and risk',
              text: 'Who approves what, where money can leak, and what is watched every month so that it shows up in time.',
            },
          ],
        }),
        timelineCards({
          eyebrow: 'What a month looks like',
          heading: 'What happens, and who does it.',
          items: [
            {
              when: 'Every week',
              who: 'Konfirs',
              tone: 'us',
              title: 'Cash flow is refreshed',
              text: 'The thirteen-week model moves on by one week, with a note if something material has shifted.',
            },
            {
              when: 'By the 15th',
              who: 'Konfirs',
              tone: 'us',
              title: 'The monthly review',
              text: 'One page: the result, plan against actual, margins, and three decisions we propose. In writing.',
            },
            {
              when: 'Whenever needed',
              who: 'You',
              tone: 'you',
              title: 'You ask and you decide',
              text: 'Questions are asked in writing and answered in writing. The decision is yours.',
            },
            {
              when: 'Quarterly',
              who: 'Konfirs',
              tone: 'us',
              title: 'The plan is recomputed',
              text: 'The model is run again with the new numbers and the plan for the rest of the year is corrected.',
            },
          ],
          note: 'Everything goes in writing, so that it stays on record and the answer can be checked. We hold no presentations.',
        }),
        comparison({
          heading: 'An employed director, an occasional adviser, or us',
          intro: 'Three ways for a company to get this work done, and how they differ.',
          variant: 'multiColumn',
          columns: [
            { label: 'Employed' },
            { label: 'Occasional adviser' },
            { label: 'Konfirs', highlighted: true },
          ],
          rows: [
            {
              label: 'When the work starts',
              cells: [
                { value: 'After a search and a notice period', tone: 'bad' },
                { value: 'Quickly', tone: 'good' },
                { value: 'After a review of the numbers', tone: 'good' },
              ],
            },
            {
              label: 'Knows your books',
              cells: [
                { value: 'In time', tone: 'neutral' },
                { value: 'Rarely', tone: 'bad' },
                { value: 'We keep the books too, if you want', tone: 'good' },
              ],
            },
            {
              label: 'Computes or estimates',
              cells: [
                { value: 'Depends on the person', tone: 'neutral' },
                { value: 'Usually estimates', tone: 'bad' },
                { value: 'A model, then the computation', tone: 'good' },
              ],
            },
            {
              label: 'Is there a record',
              cells: [
                { value: 'In their head and in spreadsheets', tone: 'neutral' },
                { value: 'In a presentation', tone: 'bad' },
                { value: 'In writing, with a model that is yours', tone: 'good' },
              ],
            },
            {
              label: 'When they leave',
              cells: [
                { value: 'The knowledge leaves with them', tone: 'bad' },
                { value: 'Little stays behind', tone: 'bad' },
                { value: 'The models and reviews stay with you', tone: 'good' },
              ],
            },
          ],
          note: 'Price is not compared here, because it depends on the scope. We write it once we have seen the numbers.',
        }),
        valueCards({
          eyebrow: 'How it fits',
          heading: 'With what you already have.',
          columns: '3',
          items: [
            {
              title: 'You have your own accountant',
              text: 'We work with them. We need access to the reports, not a change of accountant.',
            },
            {
              title: 'Konfirs keeps the books',
              text: 'Then the numbers are already with us and the review runs without delay.',
            },
            {
              title: 'You use Liro Business Apps',
              text: 'Invoices, costs and payments are already in one place, so cash flow refreshes itself.',
            },
          ],
        }),
        prose({
          heading: 'What this is not',
          paragraphs: [
            'We are not a signatory on your behalf and we do not represent you before a bank or the tax authority. We do not hold meetings in your place and we make no presentations. We do not tell you what to decide: we give the numbers, the model and the consequences of each option, and the decision is yours and stays yours.',
          ],
          variant: 'callout',
        }),
        faq({
          heading: 'Frequent questions',
          items: [
            {
              question: 'What does this cost?',
              answer:
                'It depends on the scope: how many companies, how many accounts, and whether we already keep the books. We write the price after reviewing the numbers, before anything starts, and it does not change by itself afterwards.',
            },
            {
              question: 'How long does the arrangement run?',
              answer:
                'There is no minimum. Notice is 30 days, on both sides. Within those 30 days we hand over the models, the spreadsheets and everything we have built, at no charge for the handover.',
            },
            {
              question: 'Do we have to change accountant?',
              answer:
                'You do not. If you want to move to us, that is a separate job and it is described on konfirs.com.',
            },
            {
              question: 'What do you need from us at the start?',
              answer:
                'The latest trial balance, the balance sheet and income statement for last year, and one sentence on what troubles you most right now. We ask for the rest once we have seen that.',
            },
          ],
        }),
        form({
          heading: 'Write and tell us what you need',
          intro:
            'Tell us what the company does, how many people it has and which decision is on your desk now. Attach the latest trial balance if you have it to hand.',
          formKind: 'cfo',
          anchor: 'razgovor',
          whatHappensNext:
            'We confirm it arrived, review the numbers and write what we would change first and what the work would cost. That first review is not charged.',
        }),
      ],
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
    en: {
      slug: 'methods',
      title: 'Methods',
      seo: {
        title: 'The methods behind the answers',
        description:
          'Which methods we use and which question each of them answers. Linear programming, queueing, time series, Monte Carlo, decision trees.',
      },
      blocks: [
        heroBand({
          label: 'Methods',
          heading: 'What exactly we compute.',
          lead: 'This is not a list for the sake of having one. Beside every method stands the question it answers, because the method follows the question and not the other way round.',
          primaryCta: { label: 'Ask one question', href: '/en/one-question' },
          asset: 'BROJ-N02',
        }),
        moduleSection({
          label: 'Family 1',
          heading: 'Operations research',
          lead: 'When a best solution exists but there are too many candidates to try one by one, and each of them has to respect constraints that must not be broken.',
          bullets: [
            'Linear programming: the best mix of products or services when capacity, people and materials are limited.',
            'Integer and mixed programming: when a decision does not divide, because you cannot open half a shop or hire half a person.',
            'Scheduling: shifts and jobs such that no rule is broken and overtime is as small as possible.',
            'Routing: the order of deliveries and the split between vehicles, with delivery windows and capacity.',
            'Inventory: the reorder point and the quantity, at a service level you choose, when demand and lead time are both uncertain.',
            'Queueing: how many counters, tills or people on the phone it takes to keep waiting below an agreed limit.',
            'Transportation and assignment: who does what, and what goes from where to where, at the lowest total cost.',
          ],
          side: 'right',
          anchor: 'operations-research',
        }),
        moduleSection({
          label: 'Family 2',
          heading: 'Statistics and probability',
          lead: 'When the question is whether something is real or a coincidence, and how sure one can be. The answer is never only a number: it comes with how wide it is.',
          bullets: [
            'Regression: how much each factor really explains revenue, cost or attrition, when all of them act at once.',
            'Elasticity estimation: how far demand falls when the price rises, from your data rather than an industry average.',
            'Time series: season, trend and a forecast of sales or collection, with an interval rather than a single line.',
            'Hypothesis testing and confidence intervals: whether the difference between two months, two shops or two prices is real.',
            'Bayesian updating: how an estimate changes as a new figure arrives, instead of being computed from scratch.',
            'Survival analysis: how long a client stays and what moves that.',
            'Control charts: when variation in a process is noise, and when it is a sign that something has broken.',
          ],
          side: 'left',
          anchor: 'statistics',
        }),
        moduleSection({
          label: 'Family 3',
          heading: 'Simulation',
          lead: 'When no formula exists but the system can be described step by step. Then one does not compute a single outcome but their distribution, and decides on probability rather than on the average.',
          bullets: [
            'Monte Carlo: ten thousand scenarios of cash flow or of an investment, and then the probability of falling below zero.',
            'Discrete-event simulation: a queue, a production line or a warehouse through time, with stoppages and peaks.',
            'Bootstrap: how reliable an estimate is when the data are few and the distributional assumption does not hold.',
            'Scenarios and stress tests: what happens if your largest customer leaves, if the exchange rate jumps, if collection runs a month late.',
          ],
          side: 'right',
          anchor: 'simulation',
        }),
        moduleSection({
          label: 'Family 4',
          heading: 'Decision analysis',
          lead: 'When the computation exists but there are several goals and they conflict, or when the question is whether it is worth waiting to learn more at all.',
          bullets: [
            'Decision trees: the order of decisions and outcomes, with probabilities, down to the expected value of every branch.',
            'The value of information: what a study, a test or a pilot is worth before the decision is taken.',
            'Multiple criteria: when price, time and risk do not reduce to one number, so they are weighed in the open.',
            'Sensitivity analysis: which assumption holds the conclusion up, and how far it may move before it falls.',
            'Robustness: a solution that is good across most scenarios instead of best in one.',
          ],
          side: 'left',
          anchor: 'decision-analysis',
        }),
        prose({
          heading: 'How we choose a method',
          paragraphs: [
            'The question first, then the data, then the method. If the data cannot carry the method the question would call for, we choose a simpler one and write that down, rather than use a more elaborate method to produce a conclusion with no ground under it.',
            'The simplest method that answers the question is the best method. The complexity is in the problem, not in the tool, and the job is to understand it rather than to impress anyone with it.',
          ],
          variant: 'callout',
        }),
        faq({
          heading: 'Frequent questions',
          items: [
            {
              question: 'Is this artificial intelligence?',
              answer:
                'It is not. These methods are older than all of us: they are taught, published and can be checked. Where a model learns from data, we write down which model it is, what it was trained on and how far it is wrong on data it has not seen.',
            },
            {
              question: 'I have a small company. Is this too much for me?',
              answer:
                'The size of the company does not set the complexity of the decision. A roster for twelve people and stock of three hundred items are problems of the same kind as in a large company, only quicker to compute and cheaper.',
            },
            {
              question: 'My data are not in order. Does this still make sense?',
              answer:
                'Send what you have. The first step is always a check of whether the data can carry a conclusion. If they cannot, we will tell you before anything starts and before anything is charged, and often the first job is to put the data in order.',
            },
            {
              question: 'Do I get the model or only the answer?',
              answer:
                'You get both. The model is written out so the computation can be repeated, and the code and the spreadsheet stay yours. There is no locked tool you have to rent in order to see your own number.',
            },
            {
              question: 'Who does this?',
              answer: `The analysis is done and signed by ${VELJKO.name}, ${VELJKO.consultant}. The same person is a certified accountant, membership number ${VELJKO.membership}, so the books and the model are not two separate stories. Every answer carries a name, so a question about an answer goes straight to the person who wrote it.`,
            },
          ],
        }),
        ctaPanel({
          heading: 'Have a decision that a spreadsheet does not settle?',
          lead: 'The answer comes in writing, with the data, the method and the sources. Seven days from the confirmed scope.',
          cta: { label: 'Ask one question', href: '/en/one-question' },
        }),
      ],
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
    en: {
      slug: 'one-question',
      title: 'Ask one question',
      seo: {
        title: 'One question, answered in writing',
        description:
          'Write the question and attach the data. The answer comes in writing, with the model and the sources, seven days from the confirmed scope.',
      },
      blocks: [
        heroBand({
          label: 'Your question',
          heading: 'Write the question and attach the data.',
          lead: 'Documents are kept separately and only we open them. We delete them at your request.',
          primaryCta: { label: 'Write your question', href: '#pitanje' },
          asset: 'DOK-N01',
        }),
        form({
          heading: 'The question and the data',
          intro:
            'A trial balance, bank statements or a sales table. Without data the answer is general, and a general answer is of no use to you.',
          formKind: 'one-question',
          anchor: 'pitanje',
          whatHappensNext:
            'We confirm it arrived and say what else we need. The answer comes in writing, with the data, the method and the sources. Seven days from the confirmed scope.',
        }),
        faq({
          heading: 'About the data',
          items: [
            {
              question: 'Are my data safe?',
              answer:
                'Documents are kept outside the public part of the site and are reachable only behind a sign-in. We share them with nobody and delete them at your request.',
            },
            {
              question: 'What if my data are not in order?',
              answer:
                'Send what you have. If it cannot carry an answer, we will tell you so before we start and before anything is charged.',
            },
            {
              question: 'Who signs the answer?',
              answer: `${signedByConsultant}. The first question is free, and the deadline is seven days from the confirmed scope.`,
            },
          ],
        }),
      ],
    },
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

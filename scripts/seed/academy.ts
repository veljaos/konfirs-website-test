import { perPlace, setPrices } from './catalogue';
import { VELJKO } from '@/lib/people';
import fs from 'node:fs/promises';
import path from 'node:path';
import { cyrillicVtt } from '@/lib/academy/video/captions';
import { CAPTION_FILES, exists, videoFolder } from '@/lib/academy/video/files';
import type { Payload } from 'payload';
import { richText, richTextWithHeadings } from '../../src/lib/payload/rich-text';
import {
  FREE_QUESTIONS,
  GOALS,
  PAID_QUESTIONS,
  type Goal,
  type SampleQuestion,
} from './academy-bank';
import { PLACEHOLDER, upsert } from './helpers';

/**
 * Three sample trainings, so that the whole of Akademija can be walked through
 * on a seeded database.
 *
 * All are marked `sample`, so a visitor never meets one, and where a machine
 * opens them a "primer" badge says what they are: nothing here is an offer.
 * The third is the worked example of the method. Its tax content is written
 * by nobody who may write it, so it is a draft that waits for an expert. The price on the paid one is an example
 * too, because Akademija's real prices are still open (docs/DATA-NEEDED.md).
 *
 * The lessons are built the way lessons really are: text, an illustration, an
 * animation, a note, a check and flashcards, with video as one block among
 * them rather than the thing a lesson is made of.
 *
 * The Level 1 test is seeded as a draft on purpose. A watched test cannot be
 * published while the consent text and the retention period are empty, and
 * they are Veljko's to write, so the seed leaves it unpublished rather than
 * invent a sentence about recording people.
 */

const SITE = 'akademija';

/** A tiny Lottie: a bar that grows, so the animation block has something real. */
const LOTTIE = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 60,
  w: 480,
  h: 270,
  nm: 'Rastuci stubac',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'stubac',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [120, 230, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 10, 100], i: { x: [0.4], y: [1] }, o: { x: [0.3], y: [0] } },
            { t: 50, s: [100, 100, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          it: [
            {
              ty: 'rc',
              d: 1,
              s: { a: 0, k: [80, 180] },
              p: { a: 0, k: [0, -90] },
              r: { a: 0, k: 6 },
            },
            { ty: 'fl', c: { a: 0, k: [0.18, 0.49, 0.31, 1] }, o: { a: 0, k: 100 }, r: 1 },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
      bm: 0,
    },
  ],
  markers: [],
};

interface Uploads {
  illustration: string | number;
  animation: string | number;
  handout: string | number;
}

export async function seedAcademy(payload: Payload): Promise<void> {
  const uploads = await seedUploads(payload);
  const instructor = await instructorId(payload);
  await seedFreeCourse(payload, uploads, instructor);
  await seedPaidCourse(payload, uploads, instructor);
  await seedVatCourse(payload, uploads, instructor);
}

/** What a sample teaches, by the name the bank calls it. */
async function seedGoals<Name extends Goal>(
  payload: Payload,
  course: number | string,
  names: readonly Name[],
): Promise<Record<Name, number>> {
  const out = {} as Record<Name, number>;
  for (const name of names) {
    const { statement, critical } = GOALS[name];
    const row = await upsert(
      payload,
      'objectives',
      { and: [{ course: { equals: course } }, { statement: { equals: statement } }] },
      { course, statement, critical: critical === true },
    );
    out[name] = Number(row.id);
  }
  return out;
}

async function seedBank(
  payload: Payload,
  course: number | string,
  goals: Partial<Record<Goal, number>>,
  questions: readonly SampleQuestion[],
): Promise<void> {
  for (const { goal, points = 1, ...question } of questions) {
    await upsert(
      payload,
      'questions',
      { and: [{ course: { equals: course } }, { prompt: { equals: question.prompt } }] },
      { ...question, points, course, objective: goals[goal], _status: 'published' },
    );
  }
}

const SAMPLE_VIDEO = path.join(process.cwd(), 'scripts/seed/files/snimak');

/* ------------------------------------------------------------------- uploads */

async function seedUploads(payload: Payload): Promise<Uploads> {
  const illustration = await existingUpload(payload, 'media', 'rokovi-status');
  const illustrationId =
    illustration ??
    (
      await payload.create({
        collection: 'media',
        data: { alt: 'Ekran sa rokovima i njihovim statusom' },
        filePath: path.join(process.cwd(), 'public/media/www/ekran-w02_www_rokovi-status_2x.png'),
        overrideAccess: true,
        context: { skipRevalidate: true },
      })
    ).id;

  // These two are written as a file object rather than a path on disk,
  // because `file-type` cannot sniff JSON or CSV from their bytes and Payload
  // would then store no MIME type at all. Through the admin the browser sends
  // the type; here the seed has to say it.
  const animationId =
    (await existingUpload(payload, 'academyFiles', 'rastuci-stubac')) ??
    (
      await payload.create({
        collection: 'academyFiles',
        data: { title: 'Rastući stubac, primer animacije' },
        file: {
          name: 'rastuci-stubac.json',
          data: Buffer.from(JSON.stringify(LOTTIE), 'utf8'),
          mimetype: 'application/json',
          size: Buffer.byteLength(JSON.stringify(LOTTIE)),
        },
        overrideAccess: true,
      })
    ).id;

  const sheet = 'red,stavka,iznos\n1,Prihod,0\n2,Trošak,0\n3,Rezultat,0\n';
  const handoutId =
    (await existingUpload(payload, 'academyFiles', 'radni-list')) ??
    (
      await payload.create({
        collection: 'academyFiles',
        data: { title: 'Radni list, primer materijala za preuzimanje' },
        file: {
          name: 'radni-list.csv',
          data: Buffer.from(sheet, 'utf8'),
          mimetype: 'text/csv',
          size: Buffer.byteLength(sheet),
        },
        overrideAccess: true,
      })
    ).id;

  return { illustration: illustrationId, animation: animationId, handout: handoutId };
}

/** An upload already there is left alone: a real file must survive a re-seed. */
async function existingUpload(
  payload: Payload,
  collection: 'media' | 'academyFiles',
  stem: string,
): Promise<string | number | null> {
  const found = await payload.find({
    collection: collection as never,
    where: { filename: { like: stem } } as never,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as { id: string | number } | undefined;
  return row?.id ?? null;
}

/* ---------------------------------------------------------------- free course */

async function seedFreeCourse(
  payload: Payload,
  uploads: Uploads,
  instructor: string | number | null,
): Promise<void> {
  const slug = 'citanje-bilansa-za-vlasnike';

  const test = await upsert(
    payload,
    'tests',
    { title: { equals: 'Čitanje bilansa, provera znanja' } },
    {
      title: 'Čitanje bilansa, provera znanja',
      intro: 'Šest pitanja, po dva iz svakog cilja obuke. Nije pod nadzorom, a imate tri pokušaja.',
      // The test's rules are plain fields, laid out in rows in the admin.
      // Nesting them under a "rules" key would be quietly dropped.
      proctoring: '0',
      passMark: 80,
      attemptsAllowed: 3,
      drawCount: 6,
      showAnswers: true,
      oneAtATime: false,
      _status: 'published',
    },
  );

  const { id: courseId } = await upsert(
    payload,
    'courses',
    { and: [{ site: { equals: SITE } }, { slug: { equals: slug } }] },
    {
      site: SITE,
      sample: true,
      instructor,
      title: 'Čitanje bilansa za vlasnike',
      slug,
      kind: 'kurs',
      audience: 'owners',
      summary:
        'Pet brojeva koje vlasnik treba da ume da pročita, i pitanja koja posle toga može da postavi knjigovođi. Radite svojim tempom, bez roka.',
      forWhom:
        'Za vlasnike i direktore malih firmi koji dobijaju bilans jednom godišnje i ne znaju odakle da počnu da ga čitaju.',
      outcome:
        'Posle ovoga umete da pročitate svoj bilans red po red i postavite knjigovođi tri pitanja koja imaju smisla.',
      notForWhom: 'Za knjigovođe. Ovde nema knjiženja ni obrazaca.',
      needs: 'Ništa posebno. Ako imate bilans svoje firme, držite ga pored sebe.',
      takeaway: 'Radni list na kome upisujete svoja tri broja: prihod, trošak i rezultat.',
      level: 'beginner',
      body: richTextWithHeadings([
        {
          paragraphs: [
            'Kurs je napravljen od kratkih lekcija koje se čitaju. Uz tekst idu ilustracije, jedna animacija, kratak snimak i provere razumevanja.',
          ],
        },
        {
          heading: 'Kako se radi',
          paragraphs: [
            'Lekcije možete da radite u bilo kom redu. Kada prođete sve i položite proveru znanja, dobijate potvrdu o završenoj obuci.',
          ],
        },
      ]),
      topics: [
        { text: 'Prihod i trošak' },
        { text: 'Rezultat godine' },
        { text: 'Potraživanja i gotovina' },
      ],
      format: 'self-paced',
      hours: 3,
      pricing: 'free',
      lessonOrder: 'free',
      completion: {
        rule: 'combination',
        minScore: 80,
        needsLessons: true,
        needsTest: true,
        needsAttendance: false,
      },
      finalTest: test.id,
      documentKind: 'sertifikat',
      placeholderNote: `${PLACEHOLDER} primer obuke iz seed-a, nije ponuda`,
      _status: 'published',
    },
  );

  // The test points back at its training, so the admin can be opened from
  // either side and the exam page can find the course from the test alone.
  // Only for a test this run made: an existing one is somebody's.
  if (test.created) {
    await payload.update({
      collection: 'tests',
      id: test.id,
      data: { course: courseId } as never,
      overrideAccess: true,
    });
  }

  const goals = await seedGoals(payload, courseId, ['rezultat', 'razlika', 'gotovina']);
  await seedBank(payload, courseId, goals, FREE_QUESTIONS);
  const kasnjenje = await upsert(
    payload,
    'cases',
    {
      and: [{ course: { equals: courseId } }, { title: { equals: 'Dobra godina, prazan račun' } }],
    },
    {
      title: 'Dobra godina, prazan račun',
      course: courseId,
      objective: goals.gotovina,
      company: 'Dunavik Solutions d.o.o.',
      supportLevel: 'independent',
      situation:
        'Dunavik Solutions d.o.o. je godinu završio sa dobitkom od 1.200.000 dinara. Na računu je 80.000. Kupci duguju 900.000, a glavnica kredita je tokom godine odnela 220.000. Vlasnik pita gde je novac.',
      solution: 'Novac je kod kupaca i u banci: 900.000 čeka naplatu, a 220.000 je vraćeno banci.',
      reasoning:
        'Pođite od dobitka i oduzimajte ono što je odnelo novac, a nije trošak. 1.200.000 minus 900.000 minus 220.000 je 80.000, koliko i stoji na računu.',
      misleadingDetail:
        'Prvo se pomisli na velike troškove. Oni su već oduzeti kada je izračunat dobitak.',
      _status: 'published',
    },
  );

  const osnove = await upsert(
    payload,
    'courseModules',
    { and: [{ course: { equals: courseId } }, { order: { equals: 1 } }] },
    { title: 'Osnove', course: courseId, order: 1 },
  );
  const brojevi = await upsert(
    payload,
    'courseModules',
    { and: [{ course: { equals: courseId } }, { order: { equals: 2 } }] },
    { title: 'Brojevi koji se čitaju', course: courseId, order: 2 },
  );

  await upsert(
    payload,
    'lessons',
    { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-uvod` } }] },
    {
      site: SITE,
      title: 'Uvod: šta je bilans, u dve rečenice',
      type: 'concept',
      objective: goals.rezultat,
      slug: `${slug}-uvod`,
      course: courseId,
      module: osnove.id,
      order: 1,
      summary: 'Šta ćemo raditi, u kom redu i šta Vam treba od materijala.',
      durationMinutes: 8,
      preview: true,
      access: 'public',
      body: [
        {
          blockType: 'lessonText',
          body: richTextWithHeadings([
            {
              paragraphs: [
                'Bilans je slika firme na jedan dan, a bilans uspeha je film o godini. Ta razlika je jedino što treba da zapamtite iz ove lekcije, jer se sve ostalo iz nje izvodi.',
              ],
            },
            {
              heading: 'Zašto se ne čita kao izvod iz banke',
              paragraphs: [
                'Izvod pokazuje novac. Bilans pokazuje obaveze i prava, pa i ono što će novac postati, i ono što je novac već prestao da bude.',
              ],
            },
          ]),
        },
        {
          blockType: 'lessonImage',
          layout: 'single',
          items: [
            {
              image: uploads.illustration,
              alt: 'Pregled rokova sa statusom, kao primer liste koja se čita po redovima',
              caption: 'Lista se čita po redovima, isto kao bilans.',
            },
          ],
        },
        {
          blockType: 'lessonNote',
          tone: 'counterexample',
          title: 'Šta bilans nije',
          body: richText([
            'Izvod iz banke nije bilans. On ne zna ko Vam duguje, ni šta ste potrošili a niste platili.',
          ]),
        },
        { blockType: 'lessonQuestions', count: 2 },
        {
          blockType: 'lessonNote',
          tone: 'info',
          title: 'Kako da pratite kurs',
          body: richText([
            'Lekcije možete da radite u bilo kom redu, a napredak se pamti. Kada sve prođete, ostaje još samo provera znanja.',
          ]),
        },
      ],
      _status: 'published',
    },
  );

  await upsert(
    payload,
    'lessons',
    { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-prihod-i-trosak` } }] },
    {
      site: SITE,
      title: 'Prihod i trošak',
      type: 'concept',
      objective: goals.razlika,
      slug: `${slug}-prihod-i-trosak`,
      course: courseId,
      module: osnove.id,
      order: 2,
      summary: 'Kada se priznaju i zašto to nije kada novac legne.',
      durationMinutes: 14,
      access: 'email',
      body: [
        {
          blockType: 'lessonText',
          body: richTextWithHeadings([
            {
              paragraphs: [
                'Prihod se priznaje kada je posao obavljen. Ako ste u decembru izvršili uslugu, a plaćeni ste u februaru, prihod je decembarski, a novac je februarski.',
              ],
            },
            {
              heading: 'Isti red, drugi datum',
              paragraphs: [
                'Zato se u decembru može videti dobra godina, a u januaru prazan račun. To nije greška u knjigama; to je razlika između prava na novac i novca.',
              ],
            },
          ]),
        },
        {
          blockType: 'lessonAnimation',
          source: 'lottie',
          file: uploads.animation,
          alt: 'Stubac koji raste, kao prikaz prihoda koji se priznaje tokom godine',
          caption: 'Prihod raste kako se posao obavlja, a ne kako novac ulazi.',
          loop: true,
        },
        {
          blockType: 'lessonNote',
          tone: 'example',
          title: 'Primer',
          body: richText([
            'Faktura od 300.000 dinara, izdata 28. decembra, sa rokom od 45 dana. Prihod je u decembru. Novac je u februaru. Rezultat godine se ne menja time kada je uplata legla.',
          ]),
        },
        {
          blockType: 'lessonCheck',
          prompt: 'Usluga je izvršena u decembru, a plaćena u februaru. U kojoj godini je prihod?',
          kind: 'single',
          options: [
            {
              text: 'U godini u kojoj je usluga izvršena',
              correct: true,
              feedback: 'Tako je: prihod ide uz posao, ne uz uplatu.',
            },
            {
              text: 'U godini u kojoj je novac legao',
              correct: false,
              feedback: 'To bi bio izvod iz banke, a ne bilans uspeha.',
            },
          ],
        },
        {
          blockType: 'lessonNote',
          tone: 'counterexample',
          title: 'Uplata bez prihoda',
          body: richText([
            'Kupac uplati avans za posao koji tek dolazi. Novac je tu, a prihoda još nema.',
          ]),
        },
        { blockType: 'lessonQuestions', count: 2 },
        {
          blockType: 'lessonFlashcards',
          title: 'Pojmovi iz ove lekcije',
          cards: [
            { front: 'Prihod', back: 'Pravo na naplatu za posao koji je obavljen.' },
            { front: 'Trošak', back: 'Potrošeni resurs, bez obzira na to kada je plaćen.' },
            { front: 'Uplata', back: 'Novac koji je legao na račun. Nije prihod.' },
          ],
        },
      ],
      _status: 'published',
    },
  );

  await upsert(
    payload,
    'lessons',
    { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-gotovina` } }] },
    {
      site: SITE,
      title: 'Potraživanja i gotovina',
      type: 'concept',
      objective: goals.gotovina,
      slug: `${slug}-gotovina`,
      course: courseId,
      module: brojevi.id,
      order: 3,
      summary: 'Zašto profitabilna firma može da ostane bez novca.',
      durationMinutes: 16,
      access: 'email',
      body: [
        {
          blockType: 'lessonText',
          body: richText([
            'Dobitak nije gotovina. Firma koja raste najčešće ima sve veća potraživanja, i svaki dinar rasta je dinar koji neko drugi još drži.',
          ]),
        },
        {
          blockType: 'lessonNote',
          tone: 'warning',
          title: 'Odakle dolazi rupa',
          body: richText([
            'Ako Vam potraživanja rastu brže od prihoda, novac stoji kod kupaca. Rezultat je dobar, a račun je prazan, i to nije greška u knjigama.',
          ]),
        },
        {
          blockType: 'lessonNote',
          tone: 'counterexample',
          title: 'Prazan račun bez dobitka',
          body: richText([
            'Firma koja posluje sa gubitkom takođe ostaje bez novca, ali tu se ne traži ko duguje, nego šta se menja u poslu.',
          ]),
        },
        { blockType: 'lessonQuestions', count: 2 },
        { blockType: 'lessonCase', case: kasnjenje.id },
        {
          blockType: 'lessonFile',
          file: uploads.handout,
          label: 'Radni list: prihod, trošak, rezultat',
          note: 'Preuzmite i popunite svojim brojevima.',
        },
      ],
      _status: 'published',
    },
  );

  // A sample of a lesson with a recording: twenty-two seconds of moving
  // columns, made for this and showing invented figures. It is a draft on
  // purpose. An editor sees it, a learner does not.
  const video = await seedSampleVideo(payload);
  await upsert(
    payload,
    'lessons',
    { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-video` } }] },
    {
      site: SITE,
      title: 'Primer video lekcije: kako se čita tok gotovine',
      type: 'concept',
      objective: goals.gotovina,
      slug: `${slug}-video`,
      course: courseId,
      module: brojevi.id,
      order: 4,
      summary: 'Kratak snimak uz poglavlja, titl i transkript.',
      durationMinutes: 1,
      access: 'email',
      placeholderNote: `${PLACEHOLDER} primer snimka, zameniti pravim pre objave`,
      body: [
        {
          blockType: 'lessonVideo',
          video,
          title: 'Kako se čita tok gotovine',
          chapters: [
            { at: 0, title: 'Dobitak nije novac' },
            { at: 6, title: 'Šta kupci još nisu platili' },
            { at: 11, title: 'Šta je otišlo banci' },
            { at: 16, title: 'Šta je zaista ostalo' },
          ],
          transcript:
            'Firma je zaradila 800.000 dinara. Kupci još nisu platili 500.000, a rata kredita je odnela 200.000. Na računu je ostalo 100.000. Primer sa izmišljenim brojevima.',
          countsForCompletion: true,
        },
      ],
      _status: 'draft',
    },
  );
}

/**
 * The sample recording, ready to play.
 *
 * The files are put where the encoder would have put them, so the seed needs
 * no ffmpeg and takes no time.
 */
async function seedSampleVideo(payload: Payload): Promise<number> {
  const title = 'Primer snimka: tok gotovine';
  const found = await payload.find({
    collection: 'lessonVideos',
    where: { title: { equals: title } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row =
    found.docs[0] ??
    (await payload.create({
      collection: 'lessonVideos',
      data: {
        title,
        state: 'ready',
        percent: 100,
        durationSeconds: 22,
        dimensions: '1280 × 720',
        bytes: (await fs.stat(path.join(SAMPLE_VIDEO, 'video.mp4'))).size,
      },
      overrideAccess: true,
    }));
  const folder = videoFolder(row.id);
  if (!(await exists(path.join(folder, 'video.mp4')))) {
    await fs.mkdir(folder, { recursive: true });
    for (const file of await fs.readdir(SAMPLE_VIDEO)) {
      await fs.copyFile(path.join(SAMPLE_VIDEO, file), path.join(folder, file));
    }
    const spoken = await fs.readFile(path.join(folder, CAPTION_FILES.sr), 'utf8');
    await fs.writeFile(path.join(folder, CAPTION_FILES['sr-cir']), cyrillicVtt(spoken));
  }
  return row.id;
}

/* ---------------------------------------------------------------- paid course */

async function seedPaidCourse(
  payload: Payload,
  uploads: Uploads,
  instructor: string | number | null,
): Promise<void> {
  const slug = 'poreski-postupak-u-praksi';

  const test = await upsert(
    payload,
    'tests',
    { title: { equals: 'Poreski postupak, završni ispit' } },
    {
      title: 'Poreski postupak, završni ispit',
      intro:
        'Završni ispit se radi pod nadzorom u pregledaču. Pre početka ćete pročitati šta se snima i koliko se čuva, i sami odlučiti da li pristajete.',
      proctoring: '1',
      passMark: 80,
      timeLimitMinutes: 30,
      attemptsAllowed: 2,
      drawCount: 3,
      showAnswers: false,
      oneAtATime: true,
      // A watched test stays a draft until the consent text and the retention
      // period are written. The guard refuses to publish it, and that refusal
      // is the point: nobody is recorded on a sentence we invented.
      _status: 'draft',
    },
  );

  const { id: courseId, created } = await upsert(
    payload,
    'courses',
    { and: [{ site: { equals: SITE } }, { slug: { equals: slug } }] },
    {
      site: SITE,
      sample: true,
      instructor,
      title: 'Poreski postupak u praksi',
      slug,
      kind: 'seminar',
      audience: 'accountants',
      summary:
        'Rokovi, prijave i postupak po kontroli, iz prakse. Grupa radi zajedno, sa jednom živom sesijom i završnim ispitom.',
      forWhom:
        'Za knjigovođe koji vode male firme i žele da postupak po kontroli prođu bez improvizacije.',
      outcome:
        'Posle ovoga umete da se pripremite za kontrolu i da na zapisnik odgovorite stavku po stavku.',
      notForWhom: 'Za vlasnike koji ne vode knjige sami. Njima kontrolu priprema knjigovođa.',
      needs: 'Iskustvo u vođenju knjiga bar jedne firme.',
      takeaway: 'Kontrolna lista za pripremu dokumentacije.',
      accessNote: 'Primer: na ovom mestu piše koliko dugo imate pristup.',
      level: 'working',
      needsExpertReview: true,
      body: richText([
        'Seminar ide u grupi: materijal se čita svojim tempom, a jedna živa sesija je zajednička. Sertifikat dobijate kada prisustvujete sesiji i položite završni ispit.',
      ]),
      topics: [
        { text: 'Prijave i rokovi' },
        { text: 'Postupak po kontroli' },
        { text: 'Prigovor na zapisnik' },
      ],
      format: 'cohort',
      startsOn: '2027-02-15',
      endsOn: '2027-03-15',
      seatLimit: 12,
      hours: 8,
      pricing: 'paid',
      lessonOrder: 'sequential',
      // A seminar is finished by being there and by passing the test at the
      // end of it, which is the realistic case and the one the page
      // promises. The test is watched, so it stays a draft until the consent
      // text and the retention period are written: that is deliberate.
      completion: {
        rule: 'combination',
        minScore: 80,
        needsLessons: false,
        needsTest: true,
        needsAttendance: true,
      },
      finalTest: test.id,
      documentKind: 'sertifikat',
      placeholderNote: `${PLACEHOLDER} primer obuke iz seed-a; cena je probna, nije ponuda`,
      _status: 'published',
    },
  );

  if (created) await setPrices(payload, 'courses', courseId, perPlace(18_000, 12_000));
  if (test.created) {
    await payload.update({
      collection: 'tests',
      id: test.id,
      data: { course: courseId } as never,
      overrideAccess: true,
    });
  }

  const goals = await seedGoals(payload, courseId, ['prijave', 'priprema', 'prigovor']);
  await seedBank(payload, courseId, goals, PAID_QUESTIONS);

  const modul = await upsert(
    payload,
    'courseModules',
    { and: [{ course: { equals: courseId } }, { order: { equals: 1 } }] },
    { title: 'Postupak, korak po korak', course: courseId, order: 1 },
  );

  await upsert(
    payload,
    'lessons',
    { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-rokovi` } }] },
    {
      site: SITE,
      title: 'Prijave i rokovi',
      type: 'concept',
      objective: goals.prijave,
      needsExpertReview: true,
      slug: `${slug}-rokovi`,
      course: courseId,
      module: modul.id,
      order: 1,
      summary: 'Koja prijava kada ide i šta se dešava kada zakasni.',
      durationMinutes: 25,
      preview: true,
      access: 'public',
      body: [
        {
          blockType: 'lessonText',
          body: richTextWithHeadings([
            {
              paragraphs: [
                'Rok se računa od dana uručenja, a ne od dana kada je akt napisan. Ta jedna razlika rešava većinu zakašnjenja koja vidimo u praksi.',
              ],
            },
            {
              heading: 'Kada rok pada na neradni dan',
              paragraphs: [
                'Rok koji pada u subotu, nedelju ili na praznik prelazi na prvi radni dan. Kalendar rokova na konfirs.com to već računa, pa ga koristite kao proveru.',
              ],
            },
          ]),
        },
        {
          blockType: 'lessonNote',
          tone: 'warning',
          title: 'Osam dana je kratko',
          body: richText([
            'Prigovor na zapisnik ide u roku od osam dana od uručenja. Dokumentacija se priprema pre toga, jer se u osam dana ne skuplja, nego samo prilaže.',
          ]),
        },
        { blockType: 'lessonQuestions', count: 2 },
        {
          blockType: 'lessonFile',
          file: uploads.handout,
          label: 'Kontrolna lista pre kontrole',
          note: 'Primer radnog lista; pravi materijal dolazi uz seminar.',
        },
      ],
      _status: 'published',
    },
  );

  await upsert(
    payload,
    'liveSessions',
    {
      and: [
        { course: { equals: courseId } },
        { title: { equals: 'Živa sesija: postupak po kontroli' } },
      ],
    },
    {
      title: 'Živa sesija: postupak po kontroli',
      course: courseId,
      startsAt: '2027-02-18T17:00:00+01:00',
      endsAt: '2027-02-18T19:00:00+01:00',
      joinLink: '',
    },
  );
}

/* ------------------------------------------------- the example of the method */

const UNWRITTEN = `${PLACEHOLDER} poreski sadržaj piše i proverava stručno lice`;

/** The five lessons of section 14, each with its kind and its objective. */
const VAT_LESSONS = [
  {
    slug: 'sta-je-prethodni-pdv',
    title: 'Šta je prethodni PDV',
    type: 'concept',
    goal: 'razlikujete prethodni i obračunati PDV',
  },
  {
    slug: 'uslovi-za-odbitak',
    title: 'Uslovi za odbitak',
    type: 'decision',
    goal: 'proverite da li su ispunjeni svi uslovi za odbitak',
  },
  {
    slug: 'kada-odbitka-nema',
    title: 'Kada odbitka nema',
    type: 'decision',
    goal: 'prepoznate nabavke bez prava na odbitak',
  },
  {
    slug: 'provera-fakture',
    title: 'Provera fakture korak po korak',
    type: 'procedure',
    goal: 'proverite fakturu pomoću kontrolne liste',
  },
  {
    slug: 'pomesani-slucajevi',
    title: 'Pomešani slučajevi',
    type: 'decision',
    goal: 'donesete odluku bez pomoći',
  },
] as const;

async function seedVatCourse(
  payload: Payload,
  uploads: Uploads,
  instructor: string | number | null,
): Promise<void> {
  const slug = 'da-li-smem-da-odbijem-ovaj-pdv';
  const waits = { needsExpertReview: true, _status: 'draft' as const };
  const { id: courseId, created } = await upsert(
    payload,
    'courses',
    { and: [{ site: { equals: SITE } }, { slug: { equals: slug } }] },
    {
      site: SITE,
      sample: true,
      instructor,
      title: 'Da li smem da odbijem ovaj PDV?',
      slug,
      kind: 'kurs',
      audience: 'accountants',
      summary: 'Pet kratkih lekcija i jedna odluka: da li za ovu fakturu postoji pravo na odbitak.',
      outcome:
        'Posle ovoga umete da za primljenu fakturu odredite da li firma ima pravo na odbitak prethodnog PDV-a i da to obrazložite.',
      forWhom: 'Za knjigovođe i vlasnike firmi koje su u sistemu PDV-a.',
      notForWhom: 'Za firme koje nisu u sistemu PDV-a.',
      takeaway: 'Kontrolna lista na jednoj strani: „Provera fakture pre odbitka”.',
      format: 'self-paced',
      hours: 1,
      pricing: 'free',
      lessonOrder: 'sequential',
      documentKind: 'none',
      lawDated: true,
      placeholderNote: `${PLACEHOLDER} ogledni primer iz metodologije, nije ponuda`,
      ...waits,
    },
  );
  if (!created) return;

  const goals: number[] = [];
  for (const one of VAT_LESSONS) {
    const row = await upsert(
      payload,
      'objectives',
      { and: [{ course: { equals: courseId } }, { statement: { equals: one.goal } }] },
      { course: courseId, statement: one.goal },
    );
    goals.push(Number(row.id));
  }
  const noDeduction = goals[2];

  const told = async (
    title: string,
    supportLevel: 'worked' | 'partial' | 'independent',
    situation: string,
    extra: Record<string, unknown> = {},
  ) =>
    (
      await upsert(
        payload,
        'cases',
        { and: [{ course: { equals: courseId } }, { title: { equals: title } }] },
        {
          title,
          course: courseId,
          objective: noDeduction,
          company: 'Dunavik Solutions d.o.o.',
          supportLevel,
          situation,
          solution: UNWRITTEN,
          reasoning: UNWRITTEN,
          ...extra,
          ...waits,
        },
      )
    ).id;
  const car = await told(
    'Automobil za direktora',
    'worked',
    'Dunavik Solutions d.o.o. bavi se izradom softvera. Kupila je putnički automobil za direktora i dobila ispravnu fakturu sa PDV-om.',
  );
  const lunch = await told(
    'Poslovni ručak sa kupcem',
    'partial',
    'Direktor je izveo kupca na ručak i doneo fakturu restorana sa PDV-om.',
    { startOfReasoning: UNWRITTEN },
  );
  const truck = await told(
    'Teretno vozilo za dostavu',
    'independent',
    'Firma je kupila teretno vozilo kojim dostavlja opremu kupcima.',
  );
  const rental = await told(
    'Automobil u firmi koja iznajmljuje vozila',
    'independent',
    'Firma koja se bavi iznajmljivanjem vozila kupila je putnički automobil.',
    { misleadingDetail: 'Izgleda isto kao prvi slučaj, ali je delatnost drugačija.' },
  );

  const question = await upsert(
    payload,
    'questions',
    {
      and: [
        { course: { equals: courseId } },
        { objective: { equals: noDeduction } },
        { use: { equals: 'practice' } },
      ],
    },
    {
      course: courseId,
      objective: noDeduction,
      use: 'practice',
      type: 'single',
      points: 1,
      prompt:
        'Dunavik Solutions d.o.o. bavi se izradom softvera. Kupila je putnički automobil za potrebe direktora i dobila ispravnu fakturu sa PDV-om. Da li ima pravo na odbitak prethodnog PDV-a?',
      options: [
        {
          text: 'Da, jer je faktura ispravna.',
          correct: false,
          feedback:
            'Ispravna faktura jeste uslov, ali nije jedini. Za putničke automobile postoji posebno ograničenje, bez obzira na to kakva je faktura.',
        },
        {
          text: 'Ne, jer za putničke automobile važi ograničenje.',
          correct: true,
          feedback:
            'Tako je. Izuzetak postoji za firme kojima je vozilo predmet delatnosti, na primer za iznajmljivanje, a to ovde nije slučaj.',
        },
        {
          text: 'Da, ali samo polovinu iznosa.',
          correct: false,
          feedback:
            'Podela na pola postoji u nekim drugim zemljama, pa se ovo pravilo često pogrešno prenosi kod nas.',
        },
      ],
      ...waits,
    },
  );

  const modul = await upsert(
    payload,
    'courseModules',
    { and: [{ course: { equals: courseId } }, { order: { equals: 1 } }] },
    { title: 'Od fakture do odluke', course: courseId, order: 1 },
  );
  for (const [at, one] of VAT_LESSONS.entries()) {
    await upsert(
      payload,
      'lessons',
      { and: [{ site: { equals: SITE } }, { slug: { equals: `${slug}-${one.slug}` } }] },
      {
        site: SITE,
        title: one.title,
        slug: `${slug}-${one.slug}`,
        type: one.type,
        objective: goals[at],
        course: courseId,
        module: modul.id,
        order: at + 1,
        access: 'email',
        statesRule: true,
        // The third is written out block by block, as the method shows it.
        // The others are left to the template of their kind.
        ...(at === 2
          ? {
              body: [
                {
                  blockType: 'lessonNote',
                  tone: 'situation',
                  title: 'Automobil za direktora',
                  body: richText([
                    'Dunavik Solutions d.o.o. kupuje putnički automobil za direktora. Faktura je ispravna i na njoj je iskazan PDV.',
                  ]),
                },
                {
                  blockType: 'lessonCommit',
                  prompt: 'Da li firma sme da odbije taj PDV? Odgovorite pre objašnjenja.',
                  options: [{ text: 'Sme' }, { text: 'Ne sme' }],
                },
                { blockType: 'lessonText', body: richText([UNWRITTEN]) },
                { blockType: 'lessonCase', case: car },
                { blockType: 'lessonCase', case: lunch },
                { blockType: 'lessonCase', case: truck },
                { blockType: 'lessonCase', case: rental },
                {
                  blockType: 'lessonNote',
                  tone: 'mistake',
                  body: richText(['„Imam fakturu, znači imam i odbitak.”']),
                },
                { blockType: 'lessonQuestions', questions: [question.id], count: 3 },
                { blockType: 'lessonLaw' },
              ],
            }
          : {}),
        ...(at === 3
          ? {
              body: [
                {
                  blockType: 'lessonChecklist',
                  title: 'Provera fakture pre odbitka',
                  items: [{ text: UNWRITTEN }],
                  download: uploads.handout,
                },
              ],
            }
          : {}),
        ...waits,
      },
    );
  }
}

/**
 * The predavač the sample trainings point at.
 *
 * Looked up by name rather than handed down from the taxonomy seed, so the
 * Akademija's own seed does not depend on the order of the two, and so a
 * database where the row is missing gets trainings without a predavač rather
 * than no trainings at all.
 */
async function instructorId(payload: Payload): Promise<string | number | null> {
  const found = await payload.find({
    collection: 'instructors',
    where: { name: { equals: VELJKO.name } },
    limit: 1,
    overrideAccess: true,
  });
  return found.docs[0]?.id ?? null;
}

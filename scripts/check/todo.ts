/**
 * "Za uraditi" against a real database: every row appears when its thing is
 * open, closes when it is done, and is mailed once.
 *
 * It makes one of each, looks, finishes it, looks again, and takes away what
 * it made. Time is moved by asking for the list as of another moment. Mail
 * goes into a file, never to anybody.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { getPayload } from 'payload';
import config from '@payload-config';
import { addDays, calendarDay, dayStart, today } from '@/lib/time/day';
import { momentAt, workingDayFrom } from '@/lib/time/working-days';
import { sendReminders } from '@/lib/todo/mail';
import { todoList } from '@/lib/todo/list';
import { BACKUP_KEY } from '@/lib/todo/sources';
import type { TodoKind } from '@/lib/todo/kinds';

const folder = mkdtempSync(path.join(tmpdir(), 'todo-'));
const log = path.join(folder, 'mail.log');
writeFileSync(log, '');
delete process.env.RESEND_API_KEY;
process.env.EMAIL_LOG_FILE = log;

const payload = await getPayload({ config });
const HOUR = 3_600_000;
const now = new Date();
const day = today(now);
const problems: string[] = [];
const made: [string, number][] = [];
const undo: (() => Promise<unknown>)[] = [];

const check = (ok: boolean, what: string) => {
  console.log(`${ok ? 'ok  ' : 'NE  '} ${what}`);
  if (!ok) problems.push(what);
};
type Data = Record<string, unknown>;
const create = async (collection: string, data: Data, more: Data = {}): Promise<number> => {
  // Straight into the table: this is about the list, and an order made
  // through its hooks would send invoices.
  const row = (await payload.db.create({
    collection,
    data: { createdAt: now.toISOString(), updatedAt: now.toISOString(), ...data },
    ...more,
  } as never)) as unknown as { id: number };
  made.push([collection, row.id]);
  return row.id;
};
const change = (collection: string, id: number, data: Data) =>
  payload.db.updateOne({ collection, id, data } as never);
const rowsOf = async (kind: TodoKind, at: Date) =>
  (await todoList(payload, at)).items.filter((one) => one.kind === kind);

const keys = async (kind: TodoKind, at: Date) => (await rowsOf(kind, at)).map((one) => one.key);

/** Opens it, sees the row, finishes it, and sees that the row is gone. */
async function comesAndGoes(
  kind: TodoKind,
  key: string,
  finish: () => Promise<unknown>,
  at: Date = now,
): Promise<void> {
  const row = (await rowsOf(kind, at)).find((one) => one.key === key);
  check(
    row !== undefined,
    `${kind}: red se pojavio: ${row ? `${row.what}, ${row.who || 'bez imena'}, do ${calendarDay(row.due)}` : key}`,
  );
  await finish();
  check(!(await rowsOf(kind, at)).some((one) => one.key === key), `${kind}: red se zatvorio sam`);
}

const first = async (collection: string) =>
  (
    await payload.find({
      collection: collection as never,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
  ).docs[0] as unknown as { id: number };

try {
  const user = (await first('users')).id;
  const course = (await first('courses')).id;
  const lesson = (await first('lessons')).id;
  const test = (await first('tests')).id;
  const plan = (await first('plans')).id;
  const later = new Date(now.getTime() + 2 * HOUR);

  const lead = await create('leads', {
    kind: 'contact',
    site: 'www',
    name: 'Mira Test',
    email: 'mira@example.com',
    status: 'new',
    consentAt: now.toISOString(),
  });
  await comesAndGoes('inquiry', `inquiry:${String(lead)}`, () =>
    change('leads', lead, { status: 'answered' }),
  );

  const certificate = await create('certificates', {
    kind: 'sertifikat',
    user,
    course,
    holderName: 'Mira Test',
    courseTitle: 'Proba',
    issuedOn: dayStart(day).toISOString(),
    status: 'queued',
    needsSignature: true,
  });
  await comesAndGoes('certificate', `certificate:${String(certificate)}`, () =>
    change('certificates', certificate, { status: 'issued' }),
  );

  const attempt = await create('testAttempts', {
    user,
    test,
    status: 'review',
    startedAt: now.toISOString(),
    submittedAt: now.toISOString(),
  });
  await create('proctorRecordings', {
    attempt,
    stream: 'camera',
    filename: `proba-${String(attempt)}`,
  });
  const looked = (await todoList(payload, now)).items.find(
    (one) => one.key === `recording:${String(attempt)}`,
  );
  check(
    looked?.alerts.map((one) => calendarDay(one.at)).join() ===
      [addDays(day, 7), addDays(day, 35)].join(),
    'recording: podseća 7. i ponovo 35. dana',
  );
  await comesAndGoes('recording', `recording:${String(attempt)}`, () =>
    change('testAttempts', attempt, {
      status: 'accepted',
      review: { decidedAt: now.toISOString(), decidedBy: user },
    }),
  );

  const withdrawal = await create('withdrawals', {
    state: 'open',
    name: 'Mira Test',
    email: 'mira@example.com',
    statedAt: now.toISOString(),
    returnBy: dayStart(addDays(day, 14)).toISOString(),
    number: 'KA-P-PROBA',
  });
  await comesAndGoes('withdrawal', `withdrawal:${String(withdrawal)}`, () =>
    change('withdrawals', withdrawal, { state: 'returned' }),
  );

  const complaint = await create('complaints', {
    number: 'R-PROBA',
    state: 'received',
    name: 'Mira Test',
    email: 'mira@example.com',
    receivedAt: now.toISOString(),
    what: 'Obuka',
    description: 'Proba',
    demand: 'money',
    answerBy: dayStart(addDays(day, 8)).toISOString(),
    solveBy: dayStart(addDays(day, 15)).toISOString(),
  });
  await comesAndGoes('complaint', `complaint:${String(complaint)}:answer`, () =>
    change('complaints', complaint, { state: 'answered' }),
  );
  await comesAndGoes('complaint', `complaint:${String(complaint)}:solve`, () =>
    change('complaints', complaint, { state: 'closed' }),
  );

  const question = await create('lessonQuestions', {
    lesson,
    course,
    user,
    question: 'Proba?',
    askedAt: now.toISOString(),
  });
  await comesAndGoes('question', `question:${String(question)}`, () =>
    change('lessonQuestions', question, { answer: 'Da.', answeredAt: now.toISOString() }),
  );

  const payment = await create('payments', {
    title: '1.000,00 RSD',
    receivedOn: dayStart(day).toISOString(),
    amount: 1000,
    status: 'unmatched',
  });
  await comesAndGoes('payment', `payment:${String(payment)}`, () =>
    change('payments', payment, { status: 'ignored' }),
  );

  const order = (buyer: Data, more: Data = {}) =>
    create('orders', {
      user,
      kind: 'course',
      course,
      amount: 1000,
      currency: 'RSD',
      status: 'paid',
      paidAt: now.toISOString(),
      proformaNumber: `PROBA-${String(made.length)}-${String(now.getTime())}`,
      buyer,
      ...more,
    });
  const company = await order({ name: 'Proba d.o.o.', pib: '100000001' });
  check(
    !(await keys('payment', now)).includes(`invoice:${String(company)}`),
    'payment: prvi sat čeka, jer fakturu izdaje sajt',
  );
  await comesAndGoes(
    'payment',
    `invoice:${String(company)}`,
    () => change('orders', company, { invoiceNumber: 'PROBA' }),
    later,
  );

  const invoice = await create('invoices', {
    number: `PROBA-${String(now.getTime())}`,
    series: 'A',
    year: 2099,
    counter: now.getTime() % 1_000_000,
    order: company,
    issuedOn: dayStart(day).toISOString(),
    sef: { required: true, status: 'greska', lastError: 'Proba' },
  });
  await comesAndGoes(
    'payment',
    `sending:${String(invoice)}`,
    () => change('invoices', invoice, { sentAt: now.toISOString() }),
    later,
  );

  const person = await order({ name: 'Mira Test' }, { requiresFiscalReceipt: true });
  await comesAndGoes('receipt', `receipt:${String(person)}`, () =>
    change('orders', person, { fiscalReceiptRef: 'PROBA' }),
  );

  const ends = addDays(day, 10);
  const subscription = await create('subscriptions', {
    user,
    plan,
    status: 'active',
    places: 5,
    validFrom: dayStart(addDays(day, -300)).toISOString(),
    validUntil: dayStart(ends).toISOString(),
  });
  await comesAndGoes('ending', `ending:${String(subscription)}:${ends}`, () =>
    change('subscriptions', subscription, {
      validUntil: dayStart(addDays(day, 375)).toISOString(),
    }),
  );

  const post = (await first('posts')).id;
  await change('posts', post, { lawChanged: true });
  await comesAndGoes('review', `review:posts:${String(post)}`, () =>
    change('posts', post, { lawChanged: false }),
  );
  await change('posts', post, { reviewBy: dayStart(day).toISOString() });
  await comesAndGoes('review', `review:posts:${String(post)}`, () =>
    change('posts', post, { reviewBy: null }),
  );

  const job = await create('payload-jobs', {
    taskSlug: 'exam-sweep',
    hasError: true,
    error: { message: 'Proba' },
    updatedAt: new Date(now.getTime() + 60_000).toISOString(),
  });
  await comesAndGoes('job', `job:${String(job)}`, () =>
    create('payload-jobs', {
      taskSlug: 'exam-sweep',
      hasError: false,
      completedAt: new Date(now.getTime() + 120_000).toISOString(),
    }),
  );

  const { record } = await import('@/lib/todo/undelivered');
  const letter = {
    to: 'proba@example.com',
    tag: 'predracun',
    subject: 'Proba',
    html: '',
    text: '',
  };
  await record(payload, letter, { delivered: false, error: 'Proba' });
  await record(payload, letter, { delivered: false, error: 'Proba' });
  const mails = await payload.find({
    collection: 'undeliveredMail',
    where: { to: { equals: 'proba@example.com' } },
    overrideAccess: true,
  });
  for (const one of mails.docs) made.push(['undeliveredMail', one.id]);
  check(mails.docs.length === 1 && mails.docs[0]?.times === 2, 'mail: dva pokušaja su jedan red');
  await comesAndGoes('mail', `mail:${String(mails.docs[0]?.id)}`, () =>
    record(payload, letter, { delivered: true }),
  );

  const contract = await order(
    { name: 'Mira Test' },
    { status: 'issued', right: { applies: true, contractProblem: 'Proba' } },
  );
  await comesAndGoes('mail', `contract:${String(contract)}`, () =>
    change('orders', contract, { right: { applies: true, contractSentAt: now.toISOString() } }),
  );

  const kept = await payload.kv.get(BACKUP_KEY);
  undo.push(() =>
    kept ? payload.kv.set(BACKUP_KEY, kept as never) : payload.kv.delete(BACKUP_KEY),
  );
  const old = new Date(now.getTime() - 5 * 24 * HOUR);
  await payload.kv.set(BACKUP_KEY, { at: old.toISOString() });
  const production = process.env.NODE_ENV === 'production' && process.env.RUN_JOBS !== 'false';
  if (production) {
    await comesAndGoes('backup', `backup:${calendarDay(old)}`, () =>
      payload.kv.set(BACKUP_KEY, { at: now.toISOString() }),
    );
  } else console.log('—    backup: samo na serveru (NODE_ENV=production)');

  // Three years ahead nothing is written down yet, so all of it is asked for.
  const far = Number(day.slice(0, 4)) + 3;
  const farNow = momentAt(`${String(far)}-01-01`, '10:00');
  const asked = await keys('figures', farNow);
  check(
    [`figures:${String(far)}`, `figures:holidays-${String(far)}`].every((one) =>
      asked.includes(one),
    ),
    `figures: traži vrednosti i neradne dane za ${String(far)}.`,
  );
  const holiday = await create('holidays', {
    date: `${String(far)}-01-01T00:00:00.000Z`,
    name: 'Proba',
  });
  check(
    !(await keys('figures', farNow)).includes(`figures:holidays-${String(far)}`),
    'figures: red se zatvorio kada je dan upisan',
  );
  await payload.db.deleteOne({ collection: 'holidays', where: { id: { equals: holiday } } });

  const unread = (await keys('unread', now)).length;
  console.log(`—    unread: ${unread ? 'jedan red' : 'sve je pročitano'}`);

  // His own duty, every month: finishing it is the next date, not the end.
  const task = await payload.create({
    collection: 'tasks',
    data: { title: 'Proba', due: dayStart(day).toISOString(), repeat: 'month' },
    overrideAccess: true,
  });
  made.push(['tasks', task.id]);
  await comesAndGoes('own', `own:${String(task.id)}:${day}`, () =>
    payload.update({
      collection: 'tasks',
      id: task.id,
      data: { done: true },
      overrideAccess: true,
    }),
  );
  const again = await payload.findByID({ collection: 'tasks', id: task.id, overrideAccess: true });
  check(calendarDay(again.due) > day && !again.doneAt, 'own: ponovo sledećeg meseca');

  /* ---------------------------------------------------------------- mail */

  const last = await payload.kv.get('todo-morning');
  undo.push(() =>
    last ? payload.kv.set('todo-morning', last as never) : payload.kv.delete('todo-morning'),
  );
  await payload.kv.delete('todo-morning');
  const sent = () => {
    const lines = readFileSync(log, 'utf8').trim().split('\n').filter(Boolean);
    writeFileSync(log, '');
    return lines.map((line) => JSON.parse(line) as { subject: string; to: string[] });
  };
  const { holidays } = await todoList(payload, now);
  const morning = momentAt(workingDayFrom(addDays(day, 1), holidays), '08:00');
  const urgent = await create('payments', {
    title: '2.000,00 RSD',
    receivedOn: dayStart(day).toISOString(),
    amount: 2000,
    status: 'unmatched',
  });
  // Clears whatever was late in this database before the check came along.
  const before = new Date(now.getTime() + 60_000);
  await sendReminders(payload, before);
  const once = sent();
  check(once.length > 0, 'imejl: problem sa uplatom se javlja odmah');
  await sendReminders(payload, before);
  check(sent().length === 0, 'imejl: isto se ne javlja dva puta');

  await sendReminders(payload, new Date(morning.getTime() - 60_000));
  sent();
  await sendReminders(payload, morning);
  const letters = sent();
  check(
    letters.filter((one) => one.subject.startsWith('Za uraditi:')).length === 1,
    `imejl: jutarnji stiže u 8 (${letters[0]?.subject ?? 'nije stigao'})`,
  );
  await sendReminders(payload, new Date(morning.getTime() + 5 * 60_000));
  check(sent().length === 0, 'imejl: jutarnji stiže jednom');
  await change('payments', urgent, { status: 'ignored' });
} finally {
  for (const [collection, id] of made.reverse()) {
    await payload.db
      .deleteOne({ collection: collection as never, where: { id: { equals: id } } })
      .catch(() => undefined);
  }
  for (const one of undo) await one();
  // Every key this run was told about belongs to a moment that never was.
  await payload.delete({
    collection: 'todoStates',
    where: { createdAt: { greater_than_equal: now.toISOString() } },
    overrideAccess: true,
  });
  rmSync(folder, { recursive: true, force: true });
}

console.log(problems.length ? `\n${String(problems.length)} nije u redu.` : '\nSve je u redu.');
process.exit(problems.length ? 1 : 0);

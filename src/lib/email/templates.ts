import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import { formatDateTime } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';

/**
 * Plain e-mail. One column, system fonts, no images and no tracking pixel.
 * Both a text and an HTML part, because a text part is what a mail client
 * with images off, and a person with a screen reader, actually get.
 */

const RESPONSE_PROMISE = 'Odgovaramo pisano, na Vašu imejl adresu, radnim danom u roku od 24 sata.';

/** The trial report is work and not an answer, and it takes two days. */
const TRIAL_REPORT_PROMISE =
  'Izveštaj Vam stiže pisano, na Vašu imejl adresu, u roku od 48 časova.';

const WHATSAPP = 'Ako Vam je lakše, pišite nam na WhatsApp.';

const promiseFor = (kind: LeadKind) =>
  kind === 'trial-report' ? TRIAL_REPORT_PROMISE : RESPONSE_PROMISE;

function layout(title: string, bodyHtml: string, footer?: string): string {
  return `<!doctype html>
<html lang="sr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#faf9f7;color:#141210;font:16px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e3dfda;border-radius:12px;padding:24px;">
    <p style="margin:0 0 20px;font-weight:600;letter-spacing:-0.01em;">Konfirs</p>
    <h1 style="margin:0 0 16px;font-size:20px;line-height:1.25;">${escapeHtml(title)}</h1>
    ${bodyHtml}
  </div>
  <p style="max-width:560px;margin:16px auto 0;font-size:13px;color:#5d5853;">
    ${escapeHtml(footer ?? 'Konfirs d.o.o. Beograd, office@konfirs.com')}
  </p>
</body>
</html>`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function paragraphs(lines: string[]): string {
  return lines.map((line) => `<p style="margin:0 0 12px;">${escapeHtml(line)}</p>`).join('\n');
}

function definitionList(rows: [string, string][]): string {
  const cells = rows
    .filter(([, value]) => value && value.trim() !== '')
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5d5853;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;vertical-align:top;">${escapeHtml(value)}</td></tr>`,
    )
    .join('\n');
  return `<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px;">${cells}</table>`;
}

export interface LeadSummaryRow {
  label: string;
  value: string;
}

/** What the sender gets: what they sent, and when we answer. */
export function confirmationEmail(options: {
  kind: LeadKind;
  name: string;
  rows: LeadSummaryRow[];
  fileNames: string[];
  /** From the admin, or null. One quiet line, never the number itself. */
  whatsapp?: string | null;
}): { subject: string; html: string; text: string } {
  const meta = LEAD_KIND_META[options.kind];
  const subject = `Primili smo Vaš zahtev: ${meta.label}`;

  const intro = [
    `Dobar dan, ${options.name},`,
    'primili smo ono što ste poslali. Ispod je prepis, da imate i Vi.',
  ];

  const filesHtml = options.fileNames.length
    ? `<p style="margin:16px 0 8px;font-weight:600;">Dokumenti koje ste priložili</p><ul style="margin:0 0 12px;padding-left:20px;">${options.fileNames
        .map((name) => `<li>${escapeHtml(name)}</li>`)
        .join('')}</ul>`
    : '<p style="margin:16px 0 12px;color:#5d5853;">Niste priložili dokumente. To je u redu, odgovor će biti načelan.</p>';

  const html = layout(
    subject,
    [
      paragraphs(intro),
      definitionList(options.rows.map((row) => [row.label, row.value] as [string, string])),
      filesHtml,
      `<p style="margin:16px 0 0;padding:12px 16px;background:#e4efe9;border-radius:8px;">${escapeHtml(promiseFor(options.kind))}</p>`,
      options.whatsapp
        ? `<p style="margin:16px 0 0;"><a href="${escapeHtml(options.whatsapp)}" style="color:#1f5a48;">${WHATSAPP}</a></p>`
        : '',
      '<p style="margin:16px 0 0;color:#5d5853;font-size:14px;">Ako ovo nije od Vas, javite nam na office@konfirs.com i brišemo zapis.</p>',
    ].join('\n'),
  );

  const text = [
    ...intro,
    '',
    ...options.rows.filter((row) => row.value).map((row) => `${row.label}: ${row.value}`),
    '',
    options.fileNames.length ? `Dokumenti: ${options.fileNames.join(', ')}` : 'Dokumenti: nijedan.',
    '',
    promiseFor(options.kind),
    '',
    ...(options.whatsapp ? [`${WHATSAPP} ${options.whatsapp}`, ''] : []),
    'Ako ovo nije od Vas, javite nam na office@konfirs.com i brišemo zapis.',
  ].join('\n');

  return { subject, html, text };
}

/** What the office gets: everything, with the links into the admin. */
export function officeNotificationEmail(options: {
  kind: LeadKind;
  /** What the subject starts with, when the form has words of its own. */
  subject?: string;
  leadId: string | number;
  adminUrl: string;
  rows: LeadSummaryRow[];
  fileLinks: { name: string; url: string }[];
  sourceUrl?: string | null;
}): { subject: string; html: string; text: string } {
  const meta = LEAD_KIND_META[options.kind];
  const subject = `${options.subject || meta.label}: ${options.rows[0]?.value ?? options.leadId}`;

  const filesHtml = options.fileLinks.length
    ? `<p style="margin:16px 0 8px;font-weight:600;">Dokumenti</p><ul style="margin:0 0 12px;padding-left:20px;">${options.fileLinks
        .map((file) => `<li><a href="${escapeHtml(file.url)}">${escapeHtml(file.name)}</a></li>`)
        .join('')}</ul>`
    : '';

  const html = layout(
    subject,
    [
      definitionList([
        ...options.rows.map((row) => [row.label, row.value] as [string, string]),
        ['Primljeno', formatDateTime(new Date())],
        ['Sa strane', options.sourceUrl ?? ''],
      ]),
      filesHtml,
      `<p style="margin:20px 0 0;"><a href="${escapeHtml(options.adminUrl)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite u administraciji</a></p>`,
    ].join('\n'),
    options.kind === 'trial-report'
      ? 'Obaveštenje sa sajta. Izveštaj se šalje pisano, u roku od 48 časova.'
      : 'Obaveštenje sa sajta. Odgovara se pisano, u roku od 24 sata.',
  );

  const text = [
    subject,
    '',
    ...options.rows.filter((row) => row.value).map((row) => `${row.label}: ${row.value}`),
    `Primljeno: ${formatDateTime(new Date())}`,
    options.sourceUrl ? `Sa strane: ${options.sourceUrl}` : '',
    '',
    ...options.fileLinks.map((file) => `${file.name}: ${file.url}`),
    '',
    options.adminUrl,
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text };
}

/** Double opt-in for the newsletter. One link, nothing else on the page. */
/**
 * A calculation someone asked us to send them. It is not a request for an
 * answer, so it carries no reply promise: it is the figures they were looking
 * at, the year the parameters belong to, and the link back.
 */
export function calculatorResultEmail(options: {
  calculatorName: string;
  year: number;
  rows: LeadSummaryRow[];
  url: string;
}): { subject: string; html: string; text: string } {
  const subject = `Izračun: ${options.calculatorName}`;
  const intro = [
    'Dobar dan,',
    `ovo je izračun koji ste tražili. Parametri važe za ${options.year}.`,
  ];
  const closing =
    'Izračun je informativan. Ako Vam treba obavezujući odgovor za Vaš slučaj, pošaljite upitnik.';

  const html = layout(
    subject,
    [
      paragraphs(intro),
      definitionList(options.rows.map((row) => [row.label, row.value])),
      `<p style="margin:16px 0 12px;"><a href="${escapeHtml(options.url)}" style="color:#1d4e3f;">Otvorite izračun sa istim vrednostima</a></p>`,
      paragraphs([closing]),
    ].join('\n'),
  );

  const text = [
    ...intro,
    '',
    ...options.rows.map((row) => `${row.label}: ${row.value}`),
    '',
    options.url,
    '',
    closing,
  ].join('\n');

  return { subject, html, text };
}

export function newsletterOptInEmail(confirmUrl: string): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = 'Potvrdite prijavu na bilten';
  const html = layout(
    subject,
    [
      paragraphs([
        'Dobar dan,',
        'ostalo je samo da potvrdite da je ova adresa Vaša. Jedan klik i to je sve.',
      ]),
      `<p style="margin:16px 0;"><a href="${escapeHtml(confirmUrl)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Potvrdite prijavu</a></p>`,
      paragraphs([
        'Jedna poruka mesečno. Odjava je jedan klik, bez prijave na nalog.',
        'Ako se niste prijavljivali, nemojte ništa raditi. Bez potvrde ne šaljemo ništa.',
      ]),
    ].join('\n'),
  );
  const text = [
    'Dobar dan,',
    '',
    'ostalo je samo da potvrdite da je ova adresa Vaša:',
    confirmUrl,
    '',
    'Jedna poruka mesečno. Odjava je jedan klik, bez prijave na nalog.',
    'Ako se niste prijavljivali, nemojte ništa raditi. Bez potvrde ne šaljemo ništa.',
  ].join('\n');

  return { subject, html, text };
}

/**
 * Somebody has been trying to get past the second factor on an account, often
 * enough that the attempt is now refused for a while. The account holder is
 * the only person who can tell whether that was them.
 *
 * It names no address, no device and no browser: whoever receives it may be
 * the attacker reading a stranger's mailbox, and the letter should not hand
 * them anything they did not already have.
 */
export function lockoutNoticeEmail(options: { until: Date | null }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = 'Previše pokušaja prijave na Vaš nalog';
  const when = options.until
    ? `Prijava sa drugog koraka je privremeno zaključana, do ${formatDateTime(options.until)}.`
    : 'Prijava sa drugog koraka je privremeno zaključana.';

  const lines = [
    'Dobar dan,',
    `neko je više puta uneo pogrešan kôd za Vaš nalog. ${when}`,
    'Ako ste to bili Vi, sačekajte i pokušajte ponovo, ili upotrebite jedan od kodova za oporavak.',
    'Ako niste, promenite lozinku čim budete mogli. Dok drugi korak stoji, sama lozinka nikome nije dovoljna.',
    'Pišite nam na office@konfirs.com.',
  ];

  return {
    subject,
    html: layout(subject, paragraphs(lines)),
    text: lines.join('\n\n'),
  };
}

/**
 * Somebody entered, changed or deleted a key on "Veze i ključevi".
 *
 * It says what and who, never the key: a mailbox is exactly the place a key
 * must not end up in.
 */
export function connectionChangedEmail(options: {
  service: string;
  what: string;
  after: string;
  by: string;
  at: Date;
}): { subject: string; html: string; text: string } {
  const subject = `Izmena: ${options.service}`;
  const rows: [string, string][] = [
    ['Veza', options.service],
    ['Polje', options.what],
    ['Šta se desilo', options.after],
    ['Ko', options.by],
    ['Kada', formatDateTime(options.at)],
  ];
  const close = 'Ako ovo niste bili Vi, zatražite od tog servisa nov ključ i promenite lozinku.';
  return {
    subject,
    html: layout(subject, `${definitionList(rows)}${paragraphs(['', close])}`),
    text: [...rows.map(([label, value]) => `${label}: ${value}`), '', close].join('\n'),
  };
}

/**
 * Confirm the address an account was opened with. The link goes to a page of
 * ours rather than to Payload's own endpoint, so that the reader lands in
 * the site, in their own language, and is told what to do next.
 */
export function verifyEmailMessage(verifyUrl: string): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = 'Potvrdite imejl adresu za Konfirs nalog';
  const lines = [
    'Dobar dan,',
    'otvoren je nalog sa ovom adresom. Ostalo je da potvrdite da je adresa Vaša.',
    'Posle potvrde, pri prvoj prijavi postavljate drugi korak: kod iz aplikacije za autentifikaciju. Bez njega se nalog ne otvara.',
    'Ako niste Vi otvarali nalog, nemojte ništa raditi. Bez potvrde nalog ostaje zatvoren.',
  ];

  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(verifyUrl)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Potvrdite adresu</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );

  const text = [lines[0], '', lines[1], '', verifyUrl, '', lines[2], '', lines[3]].join('\n');

  return { subject, html, text };
}

/**
 * The pro forma, as a message. The invoice itself stays on the site, behind
 * the reader's own account, because it carries their PIB and their address
 * and an e-mail is not a safe place for either.
 */
export function proformaEmail(options: {
  number: string;
  planName: string;
  amount: string;
  validUntil: string;
  url: string;
  payable: boolean;
  /** `97 162026000001`, so it can be copied out of the message. */
  reference?: string | null;
  /** What was bought, so the message does not call a training a subscription. */
  kind?: 'course' | 'subscription' | 'bundle';
  /** True when the PDF travels with the message. */
  attached?: boolean;
}): { subject: string; html: string; text: string } {
  const subject = `Predračun ${options.number}`;
  const rows: [string, string][] = [
    ['Predračun', options.number],
    [
      options.kind === 'course' ? 'Obuka' : options.kind === 'bundle' ? 'Obuke' : 'Pretplata',
      options.planName,
    ],
    ['Iznos', options.amount],
    ...(options.reference ? ([['Poziv na broj', options.reference]] as [string, string][]) : []),
    ['Plativo do', options.validUntil],
  ];

  const lines = options.payable
    ? [
        'Dobar dan,',
        options.attached
          ? 'predračun je u prilogu. Na njemu su podaci za uplatu i IPS QR kod, koji većina bankarskih aplikacija čita i sama popuni nalog.'
          : 'predračun je spreman. Na njemu su podaci za uplatu i IPS QR kod, koji većina bankarskih aplikacija čita i sama popuni nalog.',
        options.kind === 'course'
          ? 'Mesto na obuci je Vaše kada uplata legne. Javljamo se pisano istog radnog dana.'
          : options.kind === 'bundle'
            ? 'Mesta na obukama su Vaša kada uplata legne. Javljamo se pisano istog radnog dana.'
            : 'Pretplatu uključujemo ručno, kada vidimo uplatu na računu. Javljamo se pisano kada bude aktivna.',
      ]
    : [
        'Dobar dan,',
        'predračun je zabeležen, ali podaci za uplatu još nisu spremni. Pišite nam na office@konfirs.com i poslaćemo ih.',
      ];

  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      definitionList(rows),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite predračun</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );

  const text = [
    lines[0],
    '',
    lines[1],
    '',
    rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    '',
    options.url,
    ...(lines[2] ? ['', lines[2]] : []),
  ].join('\n');

  return { subject, html, text };
}

/**
 * The e-mail that says the money arrived.
 *
 * There is no document called a confirmation of payment, so this is the
 * confirmation: one message, sent once, when a payment is matched in full.
 * What follows it depends on the buyer: an advance invoice attached, an
 * advance invoice through SEF, or the fiscal receipt's own line.
 */
export function paymentReceivedEmail(options: {
  title: string;
  /** A subscription has no day, no room and nobody to greet at the door. */
  subscription: boolean;
  amount: string;
  when: string;
  place: string;
  attendees: string[];
  proformaNumber?: string | null;
  /** What happens about the invoice, in one sentence. */
  invoiceLine: string;
  /** When it is not open yet: from when, in one sentence. */
  opens?: string | null;
}): { subject: string; html: string; text: string } {
  const subject = `Uplata je primljena · ${options.title}`;
  const rows: [string, string][] = [
    [options.subscription ? 'Pretplata' : 'Obuka', options.title],
    ...(options.subscription
      ? []
      : ([
          ...(options.when ? [['Datum i vreme', options.when]] : []),
          ['Mesto', options.place],
          ['Polaznici', options.attendees.join(', ')],
        ] as [string, string][])),
    ...(options.proformaNumber
      ? ([['Broj predračuna', options.proformaNumber]] as [string, string][])
      : []),
  ];

  const lines = [
    'Poštovani,',
    `Vaša uplata u iznosu od ${options.amount} za ${options.subscription ? 'pretplatu' : 'obuku'} „${options.title}” je uspešno primljena.`,
  ];
  const last = options.opens
    ? options.opens
    : options.subscription
      ? 'Pretplata je uključena i sve je otvoreno na Vašem nalogu.'
      : 'Radujemo se što ćemo Vas videti na obuci.';

  const html = layout(
    subject,
    [paragraphs(lines), definitionList(rows), paragraphs([options.invoiceLine, last])].join('\n'),
  );

  const text = [
    lines[0],
    '',
    lines[1],
    '',
    rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    '',
    options.invoiceLine,
    '',
    last,
    '',
    ...(options.subscription
      ? ['Konfirs', 'konfirs.com · office@konfirs.com']
      : ['Konfirs Akademija', 'akademija.konfirs.com · office@konfirs.com']),
  ].join('\n');

  return { subject, html, text };
}

/**
 * The contract of a private buyer, with the notice, the form and the
 * confirmation of what they ticked. The PDF is the paper; the message says
 * the same three things in case nobody opens it.
 */
export function contractEmail(options: {
  number: string;
  title: string;
  /** The sentence the buyer ticked, or nothing. */
  consent: string | null;
  opensOn: string | null;
  lastDay: string;
  page: string;
}): { subject: string; html: string; text: string } {
  const subject = `Ugovor uz predračun ${options.number}`;
  const lines = [
    'Dobar dan,',
    `u prilogu je ugovor za „${options.title}”, sa obaveštenjem o pravu na odustanak i obrascem za odustanak. Sačuvajte ga.`,
    ...(options.consent
      ? [`Prilikom kupovine ste označili: „${options.consent.replaceAll('\n', ' ')}”`]
      : options.opensOn
        ? [`Pristup otvaramo ${options.opensOn}, kada istekne rok za odustanak.`]
        : []),
    `Od ugovora možete da odustanete do ${options.lastDay}`,
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0 0;"><a href="${escapeHtml(options.page)}" style="color:#1f5a48;">Izjava o odustanku</a></p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, options.page].join('\n\n') };
}

/** The statement arrived: said at once, with the statement itself. */
export function withdrawalReceivedEmail(options: {
  receipt: string;
  statement: string;
  at: string;
}): { subject: string; html: string; text: string } {
  const subject = 'Primili smo Vašu izjavu o odustanku';
  const lines = ['Dobar dan,', ...options.receipt.split(/\n+/), `Primljeno ${options.at}.`];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0 0;padding:12px 16px;background:#f3f1ee;border-radius:8px;white-space:pre-line;">${escapeHtml(options.statement)}</p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, options.statement].join('\n\n') };
}

/** The money is on its way back. */
export function moneyReturnedEmail(text: string): { subject: string; html: string; text: string } {
  const subject = 'Novac je vraćen';
  const lines = ['Dobar dan,', ...text.split(/\n+/)];
  return { subject, html: layout(subject, paragraphs(lines)), text: lines.join('\n\n') };
}

/** The term is over and what was bought is open. */
export function purchaseOpenEmail(options: { title: string; url: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Otvoreno je: ${options.title}`;
  const lines = ['Dobar dan,', `„${options.title}” je otvoreno na Vašem nalogu.`];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0 0;"><a href="${escapeHtml(options.url)}" style="color:#1f5a48;">Otvorite nalog</a></p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, options.url].join('\n\n') };
}

/**
 * An invoice on its own, as a PDF.
 *
 * The advance invoice usually travels with the "money arrived" message, so
 * this is mostly the final one: it closes the advance, asks for nothing, and
 * still has to reach the buyer, because an invoice nobody receives is not an
 * invoice. A buyer registered in SEF never gets this message: theirs goes
 * through SEF.
 */
export function invoiceEmail(options: {
  number: string;
  /** `Avansna faktura` or `Konačna faktura`. */
  kindName: string;
  what: string;
  amount: string;
  issuedOn: string;
  /** True when the invoice is already paid and asks for nothing. */
  settled: boolean;
}): { subject: string; html: string; text: string } {
  const subject = `${options.kindName} ${options.number}`;
  const rows: [string, string][] = [
    [options.kindName, options.number],
    ['Za', options.what],
    ['Iznos', options.amount],
    ['Datum', options.issuedOn],
  ];

  const lines = [
    'Dobar dan,',
    `u prilogu Vam šaljemo ${options.kindName.toLowerCase()} ${options.number}.`,
    options.settled
      ? 'Ova faktura je zatvorena avansom koji ste već uplatili, pa po njoj nema šta da se plati. Služi Vam za knjiženje.'
      : 'Podaci za uplatu su na samoj fakturi.',
  ];

  const html = layout(
    subject,
    [paragraphs(lines.slice(0, 2)), definitionList(rows), paragraphs(lines.slice(2))].join('\n'),
  );

  const text = [
    lines[0],
    '',
    lines[1],
    '',
    rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
    '',
    lines[2],
    '',
    'Konfirs Akademija',
    'akademija.konfirs.com · office@konfirs.com',
  ].join('\n');

  return { subject, html, text };
}

/**
 * The monthly message. The body is written in the admin and converted from
 * Lexical before it gets here, so this only wraps it and adds the line that
 * says how to stop receiving it — which is at the bottom of every one, in
 * words, as well as in the List-Unsubscribe header.
 */
export function newsletterEmail(options: {
  subject: string;
  preheader?: string | null;
  bodyHtml: string;
  bodyText: string;
  unsubscribeUrl: string;
}): { subject: string; html: string; text: string } {
  const leave = 'Odjava sa biltena';

  const preheader = options.preheader
    ? `<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(options.preheader)}</span>`
    : '';

  const html = layout(
    options.subject,
    [
      preheader,
      `<div style="font-size:16px;line-height:1.6;">${options.bodyHtml}</div>`,
      `<p style="margin:24px 0 0;font-size:13px;color:#5d5853;"><a href="${escapeHtml(options.unsubscribeUrl)}" style="color:#5d5853;">${leave}</a></p>`,
    ].join('\n'),
  );

  const text = [options.bodyText.trim(), '', `${leave}: ${options.unsubscribeUrl}`].join('\n');

  return { subject: options.subject, html, text };
}

/* ---------------------------------------------------------------------------
 * Konfirs Akademija
 *
 * Six messages. They are written in the same plain voice as the rest: what
 * happened, what it means, and the one link that does the next thing.
 * ------------------------------------------------------------------------ */

/** Someone on the waitlist is told a training is open. */
export function waitlistEmail(options: { title: string; url: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Počinje: ${options.title}`;
  const lines = [
    'Dobar dan,',
    `obuka „${options.title}" je objavljena na Konfirs Akademiji. Ostavili ste nam adresu da Vam javimo kada počne, pa Vam javljamo.`,
    'Ako Vas više ne zanima, samo nemojte otvarati link. Nema ničega što treba da otkažete.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Pogledajte obuku</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return { subject, html, text: [...lines.slice(0, 2), '', options.url, '', lines[2]].join('\n') };
}

/** A learner is enrolled and can start. */
export function enrolmentEmail(options: {
  title: string;
  url: string;
  startsOn?: string | null;
  seatFrom?: string | null;
}): { subject: string; html: string; text: string } {
  const subject = `Prijavljeni ste: ${options.title}`;
  const lines = [
    'Dobar dan,',
    options.seatFrom
      ? `prijavljeni ste na obuku „${options.title}". Mesto je platio ${options.seatFrom}.`
      : `prijavljeni ste na obuku „${options.title}".`,
    options.startsOn
      ? `Počinje ${options.startsOn}. Do tada možete da pogledate program.`
      : 'Možete da počnete odmah: gradivo je otvoreno.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite obuku</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return { subject, html, text: [...lines.slice(0, 2), '', options.url, '', lines[2]].join('\n') };
}

/** A seat is offered to somebody by the company that bought it. */
export function seatInviteEmail(options: { title: string; buyer: string; url: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Mesto na obuci: ${options.title}`;
  const lines = [
    'Dobar dan,',
    `${options.buyer} Vam je platio mesto na obuci „${options.title}" na Konfirs Akademiji.`,
    'Mesto se preuzima jednim klikom. Ako već imate Konfirs nalog, prijavite se; ako ne, napravićete ga u istom koraku.',
    'Firma koja je platila mesto vidi samo da li ste završili obuku i Vaš ukupan rezultat. Pojedinačne odgovore ne vidi.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Preuzmite mesto</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return {
    subject,
    html,
    text: [...lines.slice(0, 2), '', options.url, '', ...lines.slice(2)].join('\n'),
  };
}

/** Three questions, days after a training was finished. */
export function followUpEmail(options: {
  title: string;
  url: string;
  stopUrl: string;
  days: number;
}): { subject: string; html: string; text: string } {
  const subject = `Tri pitanja iz obuke „${options.title}”`;
  const lines = [
    'Dobar dan,',
    `završili ste obuku „${options.title}”. Tri kratka pitanja pomažu da naučeno ostane. Ne morate da se prijavljujete, a rezultat ne utiče na sertifikat.`,
    `Link važi ${String(options.days)} dana i otvara se jednom.`,
  ];
  const stop = 'Ne šaljite mi više ova pitanja';
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Odgovorite na pitanja</a></p>`,
      paragraphs(lines.slice(2)),
      `<p style="margin:24px 0 0;font-size:13px;color:#5d5853;"><a href="${escapeHtml(options.stopUrl)}" style="color:#5d5853;">${stop}</a></p>`,
    ].join('\n'),
  );
  return {
    subject,
    html,
    text: [
      ...lines.slice(0, 2),
      '',
      options.url,
      '',
      lines[2],
      '',
      `${stop}: ${options.stopUrl}`,
    ].join('\n'),
  };
}

/** The result of an exam a person had to look at. */
export function examResultEmail(options: {
  title: string;
  outcome: 'passed' | 'failed' | 'annulled';
  percent: number;
  url: string;
}): { subject: string; html: string; text: string } {
  const subject = `Rezultat ispita: ${options.title}`;
  const said = {
    passed: `pregledali smo Vaš ispit iz obuke „${options.title}”. Položili ste, sa ${String(options.percent)}%.`,
    failed: `pregledali smo Vaš ispit iz obuke „${options.title}”. Rezultat je ${String(options.percent)}%, što ovog puta nije dovoljno. Na strani ispita piše čemu da se vratite.`,
    annulled: `pregledali smo Vaš ispit iz obuke „${options.title}” i taj pokušaj ne računamo. Ako mislite da smo pogrešili, odgovorite na ovu poruku.`,
  }[options.outcome];
  const lines = ['Dobar dan,', said];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite ispit</a></p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, '', options.url].join('\n') };
}

/** A lesson was corrected because the rule it teaches has changed. */
export function correctionEmail(options: { title: string; lesson: string; url: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Ispravka u obuci: ${options.title}`;
  const lines = [
    'Dobar dan,',
    `u obuci „${options.title}” ispravili smo lekciju „${options.lesson}”, jer se promenio propis o kome govori.`,
    'Ispravljena lekcija je već na Vašem nalogu. Ako radite po ovoj obuci, pročitajte je ponovo.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite lekciju</a></p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, '', options.url].join('\n') };
}

/** Somebody who pays for a subscription gives one of its places to a colleague. */
export function planSeatInviteEmail(options: { title: string; buyer: string; url: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = `Pristup: ${options.title}`;
  const lines = [
    'Dobar dan,',
    `${options.buyer} Vam je dodelio pristup uz pretplatu „${options.title}” na Konfirsu. Za Vas nema troška.`,
    'Ako već imate Konfirs nalog, prijavite se. Ako ga nemate, napravićete ga u istom koraku.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Prihvatite pristup</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return { subject, html, text: [...lines.slice(0, 2), '', options.url, '', lines[2]].join('\n') };
}

/** The mark "Klijent Konfirsa" was taken off the account. */
export function clientAccessEndsEmail(options: { until: string }): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = 'Pristup Bazi znanja uz računovodstvo';
  const lines = [
    'Dobar dan,',
    `dok Vam je Konfirs vodio poslovne knjige, uz to ste imali Bazu znanja i dokumente bez ograničenja. Taj pristup traje do ${options.until}`,
    'Ako želite da ga zadržite i posle toga, pretplatu možete da uključite na svom nalogu. Dokumenta koja ste do sada napravili ostaju Vaša.',
  ];
  return {
    subject,
    html: layout(subject, paragraphs(lines)),
    text: lines.join('\n\n'),
  };
}

/** A completion document is in the learner's hands. */
export function certificateEmail(options: {
  kind: 'potvrda' | 'sertifikat';
  number: string;
  title: string;
  url: string;
  verifyUrl: string;
}): { subject: string; html: string; text: string } {
  const name = options.kind === 'potvrda' ? 'Potvrda' : 'Sertifikat';
  const subject = `${name} ${options.number}: ${options.title}`;
  const lines = [
    'Dobar dan,',
    `${options.kind === 'potvrda' ? 'potvrda' : 'sertifikat'} o završenoj obuci „${options.title}" je izdat pod brojem ${options.number}.`,
    `Svako kome ga pokažete može da proveri da je pravi na adresi ${options.verifyUrl}, bez naloga i bez prijave.`,
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Preuzmite dokument</a></p>`,
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return { subject, html, text: [...lines.slice(0, 2), '', options.url, '', lines[2]].join('\n') };
}

/** The answer to a question a learner asked under a lesson. */
export function lessonAnswerEmail(options: {
  lessonTitle: string;
  question: string;
  answer: string;
  url: string;
}): { subject: string; html: string; text: string } {
  const subject = `Odgovor na pitanje uz lekciju „${options.lessonTitle}"`;
  const html = layout(
    subject,
    [
      paragraphs(['Dobar dan,', 'odgovor na Vaše pitanje:']),
      `<blockquote style="margin:0 0 12px;padding:0 0 0 12px;border-left:3px solid #e3dfda;color:#5d5853;">${escapeHtml(options.question)}</blockquote>`,
      paragraphs([options.answer]),
      `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Otvorite lekciju</a></p>`,
    ].join('\n'),
  );
  const text = [
    'Dobar dan,',
    '',
    'odgovor na Vaše pitanje:',
    '',
    `> ${options.question}`,
    '',
    options.answer,
    '',
    options.url,
  ].join('\n');
  return { subject, html, text };
}

/** The fiscal receipt for a card payment, attached or by its number. */
export function fiscalReceiptEmail(options: {
  number: string;
  reference: string | null;
  url: string | null;
}): { subject: string; html: string; text: string } {
  const subject = `Fiskalni račun za uplatu ${options.number}`;
  const lines = [
    'Dobar dan,',
    options.reference
      ? `fiskalni račun za Vašu uplatu nosi broj ${options.reference}.`
      : 'fiskalni račun za Vašu uplatu je u prilogu.',
    'Pristup obuci ste dobili kada je uplata evidentirana i ne zavisi od ovog računa.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines.slice(0, 2)),
      options.url
        ? `<p style="margin:16px 0;"><a href="${escapeHtml(options.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">Preuzmite račun</a></p>`
        : '',
      paragraphs(lines.slice(2)),
    ].join('\n'),
  );
  return {
    subject,
    html,
    text: [...lines.slice(0, 2), ...(options.url ? ['', options.url] : []), '', lines[2]].join(
      '\n',
    ),
  };
}

/** Confirms the address of somebody who wants to be told about a program. */
export function programWaitlistOptInEmail(options: {
  program: string;
  url: string;
  locale: Locale;
}): { subject: string; html: string; text: string } {
  return options.locale === 'en'
    ? oneButton({
        subject: `Confirm your address: ${options.program}`,
        lines: [
          'Hello,',
          `you asked to be told when ${options.program} is ready. Confirm that this address is yours and that is all.`,
        ],
        button: 'Confirm the address',
        url: options.url,
        after: [
          'You will get one message, when the program is ready. Then we delete the address.',
          'If it was not you, do nothing. An address nobody confirms is deleted after thirty days.',
        ],
      })
    : oneButton({
        subject: `Potvrdite imejl adresu: ${options.program}`,
        lines: [
          'Dobar dan,',
          `tražili ste da Vam javimo kada ${options.program} bude gotov. Ostalo je samo da potvrdite da je ova adresa Vaša.`,
        ],
        button: 'Potvrdite adresu',
        url: options.url,
        after: [
          'Dobićete jednu poruku, kada program bude gotov. Posle nje adresu brišemo.',
          'Ako to niste bili Vi, nemojte ništa raditi. Adresu koju niko ne potvrdi brišemo posle trideset dana.',
        ],
      });
}

/** The one message they asked for. */
export function programReadyEmail(options: { program: string; url: string; locale: Locale }): {
  subject: string;
  html: string;
  text: string;
} {
  return options.locale === 'en'
    ? oneButton({
        subject: `${options.program} is ready`,
        lines: ['Hello,', `${options.program} can now be downloaded.`],
        button: 'Open the page',
        url: options.url,
        after: ['This was the only message you asked for. We have deleted your address.'],
      })
    : oneButton({
        subject: `${options.program} je gotov`,
        lines: ['Dobar dan,', `${options.program} od sada može da se preuzme.`],
        button: 'Otvorite stranu',
        url: options.url,
        after: ['Ovo je jedina poruka koju ste tražili. Vašu adresu smo obrisali.'],
      });
}

function oneButton(parts: {
  subject: string;
  lines: string[];
  button: string;
  url: string;
  after: string[];
}): { subject: string; html: string; text: string } {
  const html = layout(
    parts.subject,
    [
      paragraphs(parts.lines),
      `<p style="margin:16px 0;"><a href="${escapeHtml(parts.url)}" style="display:inline-block;padding:10px 16px;background:#1f5a48;color:#ffffff;border-radius:8px;text-decoration:none;">${escapeHtml(parts.button)}</a></p>`,
      paragraphs(parts.after),
    ].join('\n'),
  );
  return {
    subject: parts.subject,
    html,
    text: [...parts.lines, '', parts.url, '', ...parts.after].join('\n'),
  };
}

/**
 * The reminders of "Za uraditi". It is written so that it can lie open on a
 * screen in a room full of people: what is to be done and a first name, and
 * for anything more there is the admin.
 */
export function reminderEmail(options: {
  subject: string;
  title: string;
  rows: { what: string; name: string; due: string; late: boolean; href: string }[];
  more: number;
  href: string;
}): { subject: string; html: string; text: string } {
  const { rows, more, href } = options;
  const cells = rows
    .map(
      (one) =>
        `<tr><td style="padding:10px 12px 10px 0;border-top:1px solid #e3dfda;vertical-align:top;"><a href="${escapeHtml(one.href)}" style="color:#141210;">${escapeHtml(one.what)}</a>${
          one.name ? `<br><span style="color:#5d5853;">${escapeHtml(one.name)}</span>` : ''
        }</td><td style="padding:10px 0;border-top:1px solid #e3dfda;vertical-align:top;white-space:nowrap;${
          one.late ? 'color:#b42318;font-weight:600;' : ''
        }">${escapeHtml(one.due)}</td></tr>`,
    )
    .join('\n');
  const rest = more ? `I još ${String(more)} na listi.` : '';
  const html = layout(
    options.title,
    `<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px;">${cells}</table>
    ${rest ? `<p style="margin:12px 0 0;color:#5d5853;">${rest}</p>` : ''}
    <p style="margin:20px 0 0;"><a href="${escapeHtml(href)}" style="color:#141210;font-weight:600;">Otvorite „Za uraditi”</a></p>`,
    'Šta stiže, kome i kada menjate u adminu: Za uraditi, Podsetnici.',
  );
  const text = [
    options.title,
    '',
    ...rows.map((one) => `- ${one.what}${one.name ? ` (${one.name})` : ''}: ${one.due}`),
    ...(rest ? ['', rest] : []),
    '',
    `Otvorite „Za uraditi”: ${href}`,
  ].join('\n');
  return { subject: options.subject, html, text };
}

/** A complaint arrived: its number and by when it is answered and solved. */
export function complaintReceivedEmail(options: {
  number: string;
  at: string;
  answerBy: string;
  solveBy: string;
  said: string;
}): { subject: string; html: string; text: string } {
  const subject = `Primili smo Vašu reklamaciju, broj ${options.number}`;
  const lines = [
    'Dobar dan,',
    `Vaša reklamacija je primljena ${options.at} i zavedena pod brojem ${options.number}.`,
    `Odgovor sa odlukom dobijate najkasnije ${options.answerBy}, a rešenje najkasnije ${options.solveBy}`,
    'Na ovu poruku možete da odgovorite ako želite nešto da dodate.',
  ];
  const html = layout(
    subject,
    [
      paragraphs(lines),
      `<p style="margin:16px 0 0;padding:12px 16px;background:#f3f1ee;border-radius:8px;white-space:pre-line;">${escapeHtml(options.said)}</p>`,
    ].join('\n'),
  );
  return { subject, html, text: [...lines, options.said].join('\n\n') };
}

/**
 * The answer to a complaint. What the buyer has to do next, by when, and
 * what silence means, is in the message because the law says it has to be.
 */
export function complaintAnswerEmail(options: {
  number: string;
  refused: boolean;
  answer: string;
  proposal: string;
  promisedBy: string | null;
  replyBy: string;
}): { subject: string; html: string; text: string } {
  const subject = `Odgovor na reklamaciju ${options.number}`;
  const lines = [
    'Dobar dan,',
    ...options.answer.split(/\n+/),
    ...(options.refused
      ? [
          'Ako se sa ovim ne slažete, spor možete da rešite i vansudskim putem. Listu tela za vansudsko rešavanje potrošačkih sporova vodi i objavljuje ministarstvo nadležno za trgovinu. U tom postupku smo dužni da učestvujemo.',
        ]
      : [
          `Predlog: ${options.proposal}`,
          ...(options.promisedBy ? [`Rok za rešavanje: ${options.promisedBy}`] : []),
        ]),
    `Molimo Vas da nam na ovu poruku odgovorite da li se slažete, najkasnije tri dana od prijema, to jest do ${options.replyBy} Ako ne odgovorite, po zakonu se smatra da se ne slažete. Rok za rešavanje reklamacije miruje od prijema ove poruke dok ne dobijemo Vaš odgovor.`,
  ].filter(Boolean);
  const html = layout(subject, paragraphs(lines));
  return { subject, html, text: lines.join('\n\n') };
}

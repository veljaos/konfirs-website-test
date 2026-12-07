import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import { formatDateTime } from '@/lib/i18n/format';

/**
 * Plain e-mail. One column, system fonts, no images and no tracking pixel.
 * Both a text and an HTML part, because a text part is what a mail client
 * with images off, and a person with a screen reader, actually get.
 */

const RESPONSE_PROMISE = 'Odgovaramo pisano, na Vašu e-adresu, radnim danom u roku od 24 sata.';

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
      `<p style="margin:16px 0 0;padding:12px 16px;background:#e4efe9;border-radius:8px;">${escapeHtml(RESPONSE_PROMISE)}</p>`,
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
    RESPONSE_PROMISE,
    '',
    'Ako ovo nije od Vas, javite nam na office@konfirs.com i brišemo zapis.',
  ].join('\n');

  return { subject, html, text };
}

/** What the office gets: everything, with the links into the admin. */
export function officeNotificationEmail(options: {
  kind: LeadKind;
  leadId: string | number;
  adminUrl: string;
  rows: LeadSummaryRow[];
  fileLinks: { name: string; url: string }[];
  sourceUrl?: string | null;
}): { subject: string; html: string; text: string } {
  const meta = LEAD_KIND_META[options.kind];
  const subject = `${meta.label}: ${options.rows[0]?.value ?? options.leadId}`;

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
    'Obaveštenje iz sajta. Odgovara se pisano, u roku od 24 sata.',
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

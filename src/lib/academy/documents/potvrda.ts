import { readFile } from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';
import type { BillingDetails } from '@/payload/globals/billing';

/**
 * The Potvrda o završenoj obuci, as a Liro Folio document.
 *
 * It used to be a designed page of its own, drawn by the worker with a
 * guilloche frame, and it was issued automatically beside the Sertifikat.
 * Veljko's decision in round 6 was that one document is enough: the
 * Sertifikat is what somebody shows. A Potvrda is what a bank or an employer
 * sometimes asks for, so it is made when it is asked for, and it is what it
 * sounds like, a plain business document: a certificate of a fact the issuer
 * knows, which is exactly Liro Folio's `statement.certificate`.
 *
 * It carries the same kind of number as the Sertifikat and a QR to the
 * verification page, so whoever receives one can check it without asking
 * Konfirs. Veljko can turn the number and the QR off in the admin; they are
 * on by default.
 */

export interface PotvrdaInput {
  number: string;
  /** The day it is issued, as `01.12.2026.` */
  issuedOn: string;
  /** `5. decembra 2026. godine`, for the sentence that reads as a sentence. */
  issuedOnWords: string;
  holderName: string;
  /** `f` writes "završila", `m` writes "završio". */
  gender: 'f' | 'm';
  courseTitle: string;
  completedOn: string;
  hours: number | null;
  topics: string[];
  place: string;
  billing: BillingDetails;
  senderEmail: string;
  signatory: string;
  signatoryRole: string;
  verifyUrl: string;
  /** Whether the number and the QR are printed at all. */
  withNumber: boolean;
  /**
   * Whether an empty box is left for a signature to be drawn into.
   *
   * eUprava prints the certificate's common name inside its visible
   * signature box, and that name contains Veljko's personal number. So he
   * signs without a visible signature, and the box would then be an empty
   * dashed rectangle on every document. Off by default; on for a signing
   * tool that does draw into it, such as Liro Bridge.
   */
  signatureBox: boolean;
  logo: { mime: string; data: string };
  qr?: { mime: string; data: string };
}

/** The logo the Akademija's documents carry, read off disk once per drawing. */
export async function potvrdaAssets(verifyUrl: string): Promise<{
  logo: { mime: string; data: string };
  qr: { mime: string; data: string };
}> {
  const logo = await readFile(
    path.join(process.cwd(), 'documents', 'assets', 'logo-akademija.svg'),
  );
  const png = await QRCode.toBuffer(verifyUrl, {
    type: 'png',
    errorCorrectionLevel: 'M',
    margin: 0,
    width: 360,
  });
  return {
    logo: { mime: 'image/svg+xml', data: logo.toString('base64') },
    qr: { mime: 'image/png', data: png.toString('base64') },
  };
}

/**
 * "1 čas", "2 časa", "5 časova": Serbian counts in three, by the last digit,
 * except in the teens, which all take the third form.
 */
export function hoursInWords(count: number): string {
  const last = count % 10;
  const teen = count % 100 >= 11 && count % 100 <= 14;
  if (!teen && last === 1) return `${String(count)} čas`;
  if (!teen && last >= 2 && last <= 4) return `${String(count)} časa`;
  return `${String(count)} časova`;
}

function sentence(input: PotvrdaInput): string {
  const finished = input.gender === 'f' ? 'završila' : 'završio';
  const hours = input.hours ? ` u trajanju od ${hoursInWords(input.hours)}` : '';
  return (
    `Potvrđuje se da je ${input.holderName} ${finished} obuku ` +
    `„${input.courseTitle}”${hours}, u organizaciji Konfirs Akademije, ` +
    `i da je obuka završena ${input.completedOn} u ${input.place}u.`
  );
}

export function potvrdaDocument(input: PotvrdaInput): Record<string, unknown> {
  const company = input.billing.companyName ?? 'Konfirs d.o.o. Beograd';
  const lines = [
    input.billing.address,
    input.billing.city,
    input.billing.pib ? `PIB: ${input.billing.pib}` : null,
    input.billing.mb ? `MB: ${input.billing.mb}` : null,
  ].filter((one): one is string => Boolean(one));

  const blocks: Record<string, unknown>[] = [
    {
      k: 'letterhead',
      gap: 0,
      name: company,
      lines,
      logo: true,
      qr: input.withNumber && input.qr ? true : false,
    },
  ];

  if (input.withNumber) {
    blocks.push({
      k: 'meta',
      gap: 5,
      rows: [
        { key: 'number', value: input.number },
        { key: 'date', value: input.issuedOn },
      ],
    });
  } else {
    blocks.push({ k: 'meta', gap: 5, rows: [{ key: 'date', value: input.issuedOn }] });
  }

  blocks.push({
    k: 'preamble',
    gap: 4.8,
    text:
      `Direktor privrednog društva ${company}, ${input.signatory}, ` +
      `dana ${input.issuedOnWords} izdaje`,
  });

  blocks.push({ k: 'title', gap: 5.04, lines: ['P O T V R D U', 'O ZAVRŠENOJ OBUCI'] });
  blocks.push({ k: 'point', gap: 4.8, text: sentence(input) });

  if (input.topics.length > 0) {
    blocks.push({ k: 'point', gap: 4.8, text: 'Obuka je obuhvatila sledeće teme:' });
    for (const topic of input.topics) {
      blocks.push({ k: 'numbered-sub', gap: 0, text: `${topic};` });
    }
  }

  blocks.push({
    k: 'point',
    gap: 4.8,
    text: 'Potvrda se izdaje na zahtev polaznika i služi za ostvarivanje prava kod trećih lica.',
  });

  if (input.withNumber) {
    blocks.push({
      k: 'plain',
      gap: 4.8,
      text: `Verodostojnost ove potvrde proverava se na adresi ${input.verifyUrl}.`,
    });
  }

  // Without a box there is nothing on the page to say the document is signed
  // at all, so one line says it. Where to check is only added when there is
  // a number to check by: without one the verification page has nothing to
  // look up, and a line about it would send somebody nowhere.
  if (!input.signatureBox) {
    blocks.push({
      k: 'plain',
      gap: 4.8,
      text: input.withNumber
        ? 'Dokument je potpisan kvalifikovanim elektronskim potpisom. ' +
          `Verodostojnost proverite na ${input.verifyUrl}.`
        : 'Dokument je potpisan kvalifikovanim elektronskim potpisom.',
    });
  }

  blocks.push({ k: 'plain', gap: 4.8, text: `u ${input.place}u,\n${input.issuedOnWords}` });
  blocks.push({
    k: 'signature',
    gap: 0,
    role: input.signatoryRole.toUpperCase(),
    lines: [input.signatory],
    area: input.signatureBox,
  });

  return {
    type: 'statement.certificate',
    schemaVersion: '1',
    locale: { lang: 'sr', script: 'Latn' },
    issuer: { name: company, email: input.senderEmail, logo: { asset: 'logo' } },
    options: { pdfStandard: 'a-2b' },
    assets: {
      logo: input.logo,
      ...(input.withNumber && input.qr ? { qr: input.qr } : {}),
    },
    document: {
      ...(input.withNumber ? { number: input.number } : {}),
      footer: [
        company,
        'Konfirs Akademija',
        input.billing.mb ? `MB: ${input.billing.mb}` : null,
        input.senderEmail,
      ]
        .filter(Boolean)
        .join(' · '),
      ...(input.withNumber && input.qr ? { qr: { asset: 'qr' } } : {}),
      blocks,
    },
  };
}

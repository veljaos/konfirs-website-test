#!/usr/bin/env node
/**
 * The signed PDFs the signature tests read.
 *
 * The validator is the only thing between a learner and a document that
 * claims Veljko signed it, so it is tested against real signed files rather
 * than against made-up bytes: one signed with the certificate the admin is
 * told to expect, one signed with a different certificate, and one altered
 * after signing.
 *
 * Run it with `node scripts/make-signing-fixtures.mjs`. The files it writes
 * are committed, so the suite needs neither openssl nor a signing library.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import signpdfModule from '@signpdf/signpdf';
import signerModule from '@signpdf/signer-p12';
import placeholderModule from '@signpdf/placeholder-plain';

const signpdf = signpdfModule.default ?? signpdfModule;
const { P12Signer } = signerModule;
const { plainAddPlaceholder } = placeholderModule;

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../src/lib/academy/documents/__tests__/fixtures');
const work = resolve(here, '../.fixture-work');

mkdirSync(out, { recursive: true });
mkdirSync(work, { recursive: true });

/** A minimal, valid PDF. Enough to sign; nobody reads it. */
function plainPdf(text) {
  const body = `1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length ${text.length + 44}>>stream
BT /F1 18 Tf 72 760 Td (${text}) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
`;
  const header = '%PDF-1.7\n';
  const offsets = [];
  let position = header.length;
  for (const object of body.split(/(?<=endobj\n)/)) {
    if (!object.trim()) continue;
    offsets.push(position);
    position += Buffer.byteLength(object, 'latin1');
  }
  let xref = `xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) xref += `${String(offset).padStart(10, '0')} 00000 n \n`;
  const trailer = `trailer<</Size ${offsets.length + 1}/Root 1 0 R>>\nstartxref\n${position}\n%%EOF\n`;
  return Buffer.from(header + body + xref + trailer, 'latin1');
}

function p12(name, file) {
  const key = resolve(work, `${file}.key`);
  const certificate = resolve(work, `${file}.crt`);
  const bundle = resolve(work, `${file}.p12`);
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-keyout',
      key,
      '-out',
      certificate,
      '-days',
      '3650',
      '-nodes',
      '-subj',
      `/CN=${name}/O=Test/C=RS`,
    ],
    { stdio: 'ignore' },
  );
  execFileSync(
    'openssl',
    [
      'pkcs12',
      '-export',
      '-out',
      bundle,
      '-inkey',
      key,
      '-in',
      certificate,
      '-passout',
      'pass:test',
      '-legacy',
    ],
    { stdio: 'ignore' },
  );
  const serial = execFileSync('openssl', ['x509', '-in', certificate, '-noout', '-serial'], {
    encoding: 'utf8',
  })
    .trim()
    .replace('serial=', '');
  return { bundle, serial };
}

async function sign(pdf, bundle) {
  const placed = plainAddPlaceholder({
    pdfBuffer: pdf,
    reason: 'Potvrda o zavrsenoj obuci',
    contactInfo: 'office@konfirs.com',
    name: 'Veljko Stanojevic',
    location: 'Beograd',
    signatureLength: 8192,
  });
  return signpdf.sign(placed, new P12Signer(readFileSync(bundle), { passphrase: 'test' }));
}

const mine = p12('Veljko Stanojevic', 'veljko');
const other = p12('Neko Drugi', 'other');

const unsigned = plainPdf('Potvrda o zavrsenoj obuci KA-2027-000001');
writeFileSync(resolve(out, 'unsigned.pdf'), unsigned);

const valid = await sign(unsigned, mine.bundle);
writeFileSync(resolve(out, 'signed-valid.pdf'), valid);

const wrong = await sign(unsigned, other.bundle);
writeFileSync(resolve(out, 'signed-other-signer.pdf'), wrong);

/* Altered after signing: one visible character changed inside the signed
   part, with the file length kept, which is the attack the byte range and the
   digest are there to catch. */
const altered = Buffer.from(valid);
const marker = altered.indexOf('KA-2027-000001');
if (marker < 0) throw new Error('The text to alter was not found.');
altered.write('KA-2027-000002', marker, 'latin1');
writeFileSync(resolve(out, 'signed-altered.pdf'), altered);

writeFileSync(
  resolve(out, 'signers.json'),
  `${JSON.stringify(
    {
      note: 'Written by scripts/make-signing-fixtures.mjs. Self-signed, for tests only.',
      mine: { commonName: 'Veljko Stanojevic', serialNumber: mine.serial },
      other: { commonName: 'Neko Drugi', serialNumber: other.serial },
    },
    null,
    2,
  )}\n`,
);

rmSync(work, { recursive: true, force: true });
console.log('fixtures written');

import { Buffer } from 'node:buffer';

/**
 * A one-page PDF, built by hand, for the seeded documents.
 *
 * The seed needs a file behind every `documents` row, and the real forms are
 * Veljko's to supply. Rather than ship a binary into the repository, each
 * seeded document gets a generated page that says, in the file itself, that
 * it is a placeholder. Nothing here is a dependency: it is the smallest PDF
 * that opens, with Helvetica and WinAnsi text.
 */

const FOLD: Record<string, string> = {
  č: 'c',
  ć: 'c',
  đ: 'dj',
  š: 's',
  ž: 'z',
  Č: 'C',
  Ć: 'C',
  Đ: 'Dj',
  Š: 'S',
  Ž: 'Z',
};

/** Helvetica has no Serbian letters, so the placeholder page folds them. */
function ascii(input: string): string {
  return input
    .replace(/[čćđšžČĆĐŠŽ]/g, (letter) => FOLD[letter] ?? letter)
    .replace(/[^\x20-\x7e]/g, '?')
    .replace(/([\\()])/g, '\\$1');
}

export function placeholderPdf(title: string, lines: string[]): Buffer {
  const content = [
    'BT',
    '/F1 16 Tf 56 780 Td 20 TL',
    `(${ascii(title)}) Tj`,
    'T* T*',
    '/F1 11 Tf',
    ...lines.flatMap((line) => wrap(line, 88).map((part) => `(${ascii(part)}) Tj T*`)),
    'ET',
  ].join('\n');

  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
    `<</Length ${Buffer.byteLength(content, 'latin1')}>>\nstream\n${content}\nendstream`,
  ];

  let body = '%PDF-1.4\n';
  const offsets: number[] = [];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(body, 'latin1'));
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const startxref = Buffer.byteLength(body, 'latin1');
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    xref += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${startxref}\n%%EOF\n`;

  return Buffer.from(body + xref, 'latin1');
}

function wrap(line: string, width: number): string[] {
  if (!line) return [''];
  const words = line.split(/\s+/);
  const out: string[] = [];
  let current = '';
  for (const word of words) {
    if (current && `${current} ${word}`.length > width) {
      out.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) out.push(current);
  return out;
}

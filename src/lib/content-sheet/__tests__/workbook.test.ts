import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { afterAll, describe, expect, it } from 'vitest';
import { readWorkbook, writeWorkbook } from '../workbook';
import type { SheetRow } from '../rows';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-sheet-'));
const file = path.join(dir, 'export.xlsx');
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

const row = (more: Partial<SheetRow>, leaf: Partial<SheetRow['leaf']>): SheetRow => ({
  site: 'www',
  collection: 'pages',
  id: 4,
  title: 'Osnivanje  /osnivanje',
  path: leaf.path ?? 'title',
  label: 'Naslov',
  locale: 'sr',
  status: 'published',
  leaf: {
    path: 'title',
    label: 'Naslov',
    kind: 'text',
    localized: true,
    text: 'Osnivanje',
    locked: null,
    placeholder: false,
    price: false,
    ...leaf,
  },
  ...more,
});

const ROWS = [
  row({}, { text: 'Prvi pasus.\n\nDrugi, „pod navodnicima”.' }),
  row({}, { path: 'blocks[0:faq].items[0].answer', text: 'Taksa je 8.000 RSD.', price: true }),
  row(
    { collection: 'plans', site: 'insights', locale: null },
    { path: 'price', text: '0', price: true, kind: 'number' },
  ),
  row({ site: 'akademija' }, { path: 'body', text: 'Tabela', locked: 'tabela' }),
];

describe('the file', () => {
  it('has a tab for every site and one for prices, and says how many rows each has', async () => {
    const counts = await writeWorkbook(ROWS, file);
    expect(Object.fromEntries(counts)).toEqual({
      'konfirs.com': 2,
      Liro: 0,
      Intelligence: 0,
      // An amount and nothing else is on the price tab only.
      Insights: 0,
      Akademija: 1,
      Cene: 2,
    });
  });

  it('asks for nothing while the yellow column is empty', async () => {
    expect(await readWorkbook(file)).toEqual([]);
  });

  it('reads back what somebody typed, whatever Excel made of it', async () => {
    const book = new ExcelJS.Workbook();
    await book.xlsx.readFile(file);
    const next = 11;
    const site = book.getWorksheet('konfirs.com')!;
    site.getCell(2, next).value = {
      richText: [{ text: 'Podebljan ' }, { text: 'tekst.\r\n\r\nI još.' }],
    };
    book.getWorksheet('Cene')!.getCell(3, next).value = 2400.5;
    await book.xlsx.writeFile(file);

    expect(await readWorkbook(file)).toEqual([
      {
        tab: 'konfirs.com',
        line: 2,
        site: 'www',
        title: expect.any(String) as string,
        collection: 'pages',
        id: 4,
        path: 'title',
        locale: 'sr',
        current: 'Prvi pasus.\n\nDrugi, „pod navodnicima”.',
        next: 'Podebljan tekst.\n\nI još.',
      },
      {
        tab: 'Cene',
        line: 3,
        site: 'insights',
        title: expect.any(String) as string,
        collection: 'plans',
        id: 4,
        path: 'price',
        locale: null,
        current: '0',
        next: '2400,5',
      },
    ]);
  });
});

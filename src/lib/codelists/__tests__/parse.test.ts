import { describe, expect, it } from 'vitest';

import { filterRows, parseTable, sniffSeparator } from '../parse';

describe('sniffSeparator', () => {
  it('reads the separator out of the header, whichever was pasted', () => {
    expect(sniffSeparator('Šifra\tNaziv')).toBe('\t');
    expect(sniffSeparator('Šifra;Naziv;Napomena')).toBe(';');
    expect(sniffSeparator('Šifra,Naziv')).toBe(',');
    expect(sniffSeparator('Šifra|Naziv')).toBe('|');
  });

  it('falls back to a comma when the header is one column', () => {
    expect(sniffSeparator('Šifra')).toBe(',');
  });
});

describe('parseTable', () => {
  it('takes the first line as the column names', () => {
    const table = parseTable('Šifra;Naziv\n221;Promet robe');
    expect(table.columns).toEqual(['Šifra', 'Naziv']);
    expect(table.rows).toEqual([['221', 'Promet robe']]);
  });

  it('ignores blank lines and lines that are a note', () => {
    const table = parseTable('Šifra;Naziv\n# preuzeto 1.12.2026.\n\n221;Promet robe\n');
    expect(table.rows).toHaveLength(1);
  });

  it('squares a short row off and cuts a long one', () => {
    const table = parseTable('A;B;C\n1;2\n1;2;3;4');
    expect(table.rows).toEqual([
      ['1', '2', ''],
      ['1', '2', '3'],
    ]);
  });

  it('reads a quoted cell that holds the separator', () => {
    const table = parseTable('Šifra;Naziv\n221;"Promet robe, usluga i radova"');
    expect(table.rows[0]?.[1]).toBe('Promet robe, usluga i radova');
  });

  it('reads a doubled quote inside a quoted cell', () => {
    expect(parseTable('A;B\n1;"kaže ""tako"""').rows[0]?.[1]).toBe('kaže "tako"');
  });

  it('drops the byte order mark a spreadsheet leaves at the front', () => {
    expect(parseTable('﻿Šifra;Naziv\n221;Promet').columns[0]).toBe('Šifra');
  });

  it('reads a file saved on Windows', () => {
    expect(parseTable('Šifra;Naziv\r\n221;Promet\r\n').rows).toEqual([['221', 'Promet']]);
  });

  it('answers an empty table for an empty field', () => {
    expect(parseTable('')).toEqual({ columns: [], rows: [] });
  });
});

describe('filterRows', () => {
  const table = parseTable(
    ['Šifra;Naziv', '221;Promet robe i usluga', '241;Plaćanje poreza', '289;Ostalo'].join('\n'),
  );

  it('returns everything for an empty search', () => {
    expect(filterRows(table, '')).toHaveLength(3);
  });

  it('finds a word in any column', () => {
    expect(filterRows(table, '241')).toHaveLength(1);
    expect(filterRows(table, 'poreza')).toHaveLength(1);
  });

  it('wants every word, in any order', () => {
    expect(filterRows(table, 'promet usluga')).toHaveLength(1);
    expect(filterRows(table, 'usluga promet')).toHaveLength(1);
    expect(filterRows(table, 'promet poreza')).toHaveLength(0);
  });

  it('ignores case and our letters, for a keyboard that does not have them', () => {
    const letters = parseTable('Šifra;Naziv\n1;Šećer i čaj');
    expect(filterRows(letters, 'secer')).toHaveLength(1);
    expect(filterRows(letters, 'ČAJ')).toHaveLength(1);
  });
});

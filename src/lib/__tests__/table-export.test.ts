import { describe, expect, it } from 'vitest';

import { csvCell, escapeXml, toCsv, xmlAttribute, type CsvOptions } from '../table-export';

const PLAIN: CsvOptions = { separator: ',', decimal: '.', header: true, bom: false };

describe('csvCell', () => {
  it('quotes a cell holding the separator, a quote or a line break', () => {
    expect(csvCell('Promet robe, usluga', PLAIN)).toBe('"Promet robe, usluga"');
    expect(csvCell('kaže "tako"', PLAIN)).toBe('"kaže ""tako"""');
    expect(csvCell('dva\nreda', PLAIN)).toBe('"dva\nreda"');
  });

  it('moves the decimal mark on a number and on nothing else', () => {
    const serbian: CsvOptions = { ...PLAIN, separator: ';', decimal: ',' };
    expect(csvCell('117.2345', serbian)).toBe('117,2345');
    // A name with a full stop in it is a name, not a number.
    expect(csvCell('d.o.o.', serbian)).toBe('d.o.o.');
  });
});

describe('toCsv', () => {
  it('writes CRLF endings and a trailing break, as RFC 4180 asks', () => {
    expect(toCsv(['a', 'b'], [['1', '2']], PLAIN)).toBe('a,b\r\n1,2\r\n');
  });

  it('leaves the header out when it is not wanted', () => {
    expect(toCsv(['a'], [['1']], { ...PLAIN, header: false })).toBe('1\r\n');
  });

  it('puts a BOM in front only when asked', () => {
    expect(toCsv(['a'], [], { ...PLAIN, bom: true }).charCodeAt(0)).toBe(0xfeff);
  });
});

describe('xml', () => {
  it('escapes what would otherwise close a tag', () => {
    expect(escapeXml('a & b < c > "d"')).toBe('a &amp; b &lt; c &gt; &quot;d&quot;');
  });

  it('writes nothing at all for a value there is none of', () => {
    expect(xmlAttribute('number', null)).toBe('');
    expect(xmlAttribute('number', '')).toBe('');
    expect(xmlAttribute('number', 237)).toBe(' number="237"');
  });
});

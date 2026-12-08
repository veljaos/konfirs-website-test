import { describe, expect, it } from 'vitest';
import { parseRateList, readDate } from '../parse';

/**
 * The service answers with a .NET DataSet whose element names the WSDL does
 * not describe, and it refuses every call without a licence, so these
 * fixtures are the shapes the bank's own documentation shows and the two
 * variations most likely to turn up instead. The parser is built to read all
 * of them, and to say what it could not read rather than invent a figure.
 *
 * When the licence arrives, `pnpm nbs:probe` prints the real answer. If a
 * name in it is not listed in `ALIASES`, this file gets that shape too.
 */

const documented = `<ExchangeRateList>
  <ExchangeRate>
    <Date>2026-12-08T00:00:00+01:00</Date>
    <Exchange_rate_list_number>236</Exchange_rate_list_number>
    <Currency>978</Currency>
    <Alphabetic_Code>EUR</Alphabetic_Code>
    <Unit>1</Unit>
    <Buying_Rate>116.8210</Buying_Rate>
    <Middle_Rate>117.1718</Middle_Rate>
    <Selling_Rate>117.5226</Selling_Rate>
  </ExchangeRate>
  <ExchangeRate>
    <Date>2026-12-08T00:00:00+01:00</Date>
    <Exchange_rate_list_number>236</Exchange_rate_list_number>
    <Currency>392</Currency>
    <Alphabetic_Code>JPY</Alphabetic_Code>
    <Unit>100</Unit>
    <Buying_Rate>64.1200</Buying_Rate>
    <Middle_Rate>64.3127</Middle_Rate>
    <Selling_Rate>64.5054</Selling_Rate>
  </ExchangeRate>
</ExchangeRateList>`;

describe('parseRateList', () => {
  it('reads the shape the bank documents', () => {
    const list = parseRateList(documented, '2026-12-01');
    expect(list.date).toBe('2026-12-08');
    expect(list.number).toBe(236);
    expect(list.rates).toHaveLength(2);

    const eur = list.rates.find((rate) => rate.currency === 'EUR');
    expect(eur).toEqual({
      currency: 'EUR',
      unit: 1,
      buying: '116.8210',
      middle: '117.1718',
      selling: '117.5226',
    });

    // A rate quoted per hundred units keeps its unit; the conversion divides
    // by it rather than the parser silently rescaling the figure.
    expect(list.rates.find((rate) => rate.currency === 'JPY')?.unit).toBe(100);
    expect(list.unknown).toEqual([]);
  });

  it('takes the three-letter code over a numeric one, whatever the element is called', () => {
    const list = parseRateList(
      `<Rows><Row><CurrencyCode>978</CurrencyCode><Oznaka>EUR</Oznaka>
       <MiddleRate>117,1718</MiddleRate></Row></Rows>`,
      '2026-12-08',
    );
    expect(list.rates[0]?.currency).toBe('EUR');
    // A comma is a decimal mark, not a thousands separator.
    expect(list.rates[0]?.middle).toBe('117.1718');
    expect(list.unknown).toContain('oznaka');
  });

  it('falls back to the date it was given when the answer carries none', () => {
    const list = parseRateList(
      `<Rows><Row><Alphabetic_Code>USD</Alphabetic_Code><Middle_Rate>101.5</Middle_Rate></Row></Rows>`,
      '2026-12-08',
    );
    expect(list.date).toBe('2026-12-08');
    expect(list.number).toBeNull();
    expect(list.rates[0]?.buying).toBeNull();
  });

  it('drops a row with no middle rate rather than storing a zero', () => {
    const list = parseRateList(
      `<Rows>
         <Row><Alphabetic_Code>EUR</Alphabetic_Code><Middle_Rate>117.17</Middle_Rate></Row>
         <Row><Alphabetic_Code>CHF</Alphabetic_Code><Middle_Rate></Middle_Rate></Row>
         <Row><Middle_Rate>12.5</Middle_Rate></Row>
       </Rows>`,
      '2026-12-08',
    );
    expect(list.rates.map((rate) => rate.currency)).toEqual(['EUR']);
  });

  it('keeps one row per currency, the last one winning', () => {
    const list = parseRateList(
      `<Rows>
         <Row><Alphabetic_Code>EUR</Alphabetic_Code><Middle_Rate>117.00</Middle_Rate></Row>
         <Row><Alphabetic_Code>EUR</Alphabetic_Code><Middle_Rate>117.50</Middle_Rate></Row>
       </Rows>`,
      '2026-12-08',
    );
    expect(list.rates).toHaveLength(1);
    expect(list.rates[0]?.middle).toBe('117.50');
  });

  it('answers with nothing readable rather than throwing on rubbish', () => {
    const list = parseRateList('<html><body>Service unavailable</body></html>', '2026-12-08');
    expect(list.rates).toEqual([]);
  });
});

describe('readDate', () => {
  it('reads every form the bank writes a date in', () => {
    expect(readDate('2026-12-08T00:00:00+01:00')).toBe('2026-12-08');
    expect(readDate('2026-12-08')).toBe('2026-12-08');
    expect(readDate('8.12.2026.')).toBe('2026-12-08');
    expect(readDate('08.12.2026')).toBe('2026-12-08');
    expect(readDate('next Tuesday')).toBeNull();
    expect(readDate(null)).toBeNull();
  });
});

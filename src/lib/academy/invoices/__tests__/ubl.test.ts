import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildUbl, INVOICE_TYPE, ublAmount, xmlText, type UblInvoice } from '../ubl';
import { isRegisteredInSef, sefHost, sefUrl, sendToSef } from '../sef';

/**
 * The document SEF reads, and the two calls that carry it.
 *
 * What is checked here is what a wrong value would cost: a final invoice
 * that does not name the advance it closes is turnover counted twice, a
 * prepaid amount left out is a second payment asked for, and a request
 * without the idempotency key is an invoice filed twice.
 */

const base: UblInvoice = {
  number: 'KA-F-2026-000003',
  issueDate: '2026-12-18',
  supplyDate: '2026-12-18',
  type: INVOICE_TYPE.final,
  seller: {
    name: 'Konfirs d.o.o. Beograd',
    pib: '114457216',
    mb: '22026429',
    street: 'Timočka 22',
    city: 'Beograd',
  },
  buyer: { name: 'Kupac d.o.o.', pib: '987654321', mb: '12345678', city: 'Novi Sad' },
  reference: '97 162026000003',
  account: '340-0001000152520-11',
  lines: [{ name: 'Čitanje bilansa', quantity: 2, unitPricePara: 1_200_000, netPara: 2_400_000 }],
  netPara: 2_400_000,
  vatPara: 480_000,
  grossPara: 2_880_000,
  prepaidPara: 2_880_000,
  closes: {
    number: 'KA-A-2026-000002',
    issueDate: '2026-12-14',
    netPara: 2_400_000,
    vatPara: 480_000,
  },
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('amounts', () => {
  it('prints para with two decimals and a full stop', () => {
    expect(ublAmount(2_880_000)).toBe('28800.00');
    expect(ublAmount(5)).toBe('0.05');
    expect(ublAmount(-150)).toBe('-1.50');
  });
});

describe('xml', () => {
  it('escapes the five characters XML cannot hold', () => {
    expect(xmlText('A & B <c> "d" \'e\'')).toBe('A &amp; B &lt;c&gt; &quot;d&quot; &apos;e&apos;');
  });

  it('escapes a company name with an ampersand in it', () => {
    const xml = buildUbl({ ...base, buyer: { ...base.buyer, name: 'Pera & sin d.o.o.' } });
    expect(xml).toContain('Pera &amp; sin d.o.o.');
    expect(xml).not.toContain('Pera & sin');
  });
});

describe('the final invoice', () => {
  const xml = buildUbl(base);

  it('is an ordinary invoice, not an advance one', () => {
    expect(xml).toContain('<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>');
  });

  it('names the longer specification, because it uses the extension', () => {
    expect(xml).toContain('urn:mfin.gov.rs:srbdt:2022#conformant#urn:mfin.gov.rs:srbdtext:2022');
  });

  it('carries the Serbian extension with the advance it uses up', () => {
    expect(xml).toContain('<sbt:SrbDtExt xmlns:sbt="http://mfin.gov.rs/srbdt/srbdtext">');
    expect(xml).toContain('<sbt:InvoicedPrepaymentAmmount><cbc:ID>KA-A-2026-000002</cbc:ID>');
    // Nothing is left over, so the reduced totals are zero.
    expect(xml).toContain(
      '<sbt:ReducedTotals><cac:TaxTotal><cbc:TaxAmount currencyID="RSD">0.00</cbc:TaxAmount>',
    );
  });

  it('puts the extension before anything else, as UBL wants', () => {
    expect(xml.indexOf('<ext:UBLExtensions>')).toBeLessThan(xml.indexOf('<cbc:CustomizationID>'));
  });

  it('names the day of supply as the moment the tax falls due', () => {
    expect(xml).toContain('<cac:InvoicePeriod><cbc:DescriptionCode>35</cbc:DescriptionCode>');
    expect(xml).toContain('<cbc:ActualDeliveryDate>2026-12-18</cbc:ActualDeliveryDate>');
  });

  it('names the advance it closes', () => {
    expect(xml).toContain('<cbc:ID>KA-A-2026-000002</cbc:ID>');
    expect(xml).toContain('<cbc:IssueDate>2026-12-14</cbc:IssueDate>');
  });

  it('subtracts the advance, so nothing is left to pay', () => {
    expect(xml).toContain('<cbc:PrepaidAmount currencyID="RSD">28800.00</cbc:PrepaidAmount>');
    expect(xml).toContain('<cbc:PayableAmount currencyID="RSD">0.00</cbc:PayableAmount>');
  });

  it('carries both parties with their PIB and matični broj', () => {
    expect(xml).toContain('<cbc:CompanyID>RS114457216</cbc:CompanyID>');
    expect(xml).toContain('<cbc:CompanyID>RS987654321</cbc:CompanyID>');
    expect(xml).toContain('<cbc:CompanyID>22026429</cbc:CompanyID>');
  });

  it('counts the tax at twenty per cent of the net', () => {
    expect(xml).toContain('<cbc:TaxableAmount currencyID="RSD">24000.00</cbc:TaxableAmount>');
    expect(xml).toContain('<cbc:TaxAmount currencyID="RSD">4800.00</cbc:TaxAmount>');
    expect(xml).toContain(
      '<cbc:TaxInclusiveAmount currencyID="RSD">28800.00</cbc:TaxInclusiveAmount>',
    );
  });
});

describe('the advance invoice', () => {
  const advance = buildUbl({
    ...base,
    number: 'KA-A-2026-000002',
    type: INVOICE_TYPE.advance,
    prepaidPara: 0,
    closes: null,
  });

  it('carries the advance type code and asks for the whole amount', () => {
    expect(advance).toContain('<cbc:InvoiceTypeCode>386</cbc:InvoiceTypeCode>');
    expect(advance).not.toContain('PrepaidAmount');
    expect(advance).toContain('<cbc:PayableAmount currencyID="RSD">28800.00</cbc:PayableAmount>');
    expect(advance).not.toContain('BillingReference');
    expect(advance).not.toContain('SrbDtExt');
  });

  // The three rules SEF refuses an advance invoice for. Each of these was a
  // refusal from the demo host before it was a line of code.
  it('carries no delivery date, because nothing has been delivered', () => {
    expect(advance).not.toContain('ActualDeliveryDate');
  });

  it('says the tax falls due on the day of payment, not of supply', () => {
    expect(advance).toContain('<cac:InvoicePeriod><cbc:DescriptionCode>432</cbc:DescriptionCode>');
  });

  it('is one line of quantity one, whatever was bought', () => {
    expect(advance).toContain('<cbc:InvoicedQuantity unitCode="H87">1</cbc:InvoicedQuantity>');
    expect(advance).toContain('<cbc:PriceAmount currencyID="RSD">24000.00</cbc:PriceAmount>');
  });
});

describe('the address of SEF', () => {
  it('takes the host with or without the old path on it', () => {
    vi.stubEnv('SEF_API_URL', 'https://demoefaktura.mfin.gov.rs');
    expect(sefHost()).toBe('https://demoefaktura.mfin.gov.rs');
    expect(sefUrl('sales-invoice/ubl')).toBe(
      'https://demoefaktura.mfin.gov.rs/api/publicApi/sales-invoice/ubl',
    );

    vi.stubEnv('SEF_API_URL', 'https://demoefaktura.mfin.gov.rs/api/publicApi/');
    expect(sefUrl('sales-invoice/ubl')).toBe(
      'https://demoefaktura.mfin.gov.rs/api/publicApi/sales-invoice/ubl',
    );
  });
});

describe('the registration check', () => {
  it('reads the object the host answers with', async () => {
    vi.stubEnv('SEF_API_KEY', 'k');
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(new Response(JSON.stringify({ EFakturaRegisteredCompany: true }))),
      ),
    );
    await expect(isRegisteredInSef('114457216')).resolves.toMatchObject({ registered: true });
  });

  it('asks with a POST and the PIB in the body', async () => {
    vi.stubEnv('SEF_API_KEY', 'k');
    const asked = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ EFakturaRegisteredCompany: false }))),
    );
    vi.stubGlobal('fetch', asked);
    await isRegisteredInSef('123456789');
    const [url, init] = asked.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/Company/CheckIfCompanyRegisteredOnEfaktura');
    expect(init.method).toBe('POST');
    expect(String(init.body)).toContain('123456789');
  });

  it('says it was not asked, rather than no, without a key', async () => {
    vi.stubEnv('SEF_API_KEY', '');
    await expect(isRegisteredInSef('114457216')).resolves.toMatchObject({ registered: null });
  });
});

describe('sending', () => {
  it('carries the invoice number as the idempotency key', async () => {
    vi.stubEnv('SEF_API_KEY', 'k');
    const asked = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ InvoiceId: 42 }))));
    vi.stubGlobal('fetch', asked);

    const result = await sendToSef('<Invoice/>', { requestId: 'KA-F-2026-000003' });
    expect(result).toMatchObject({ ok: true, sefId: '42' });
    const [url] = asked.mock.calls[0] as unknown as [string];
    expect(url).toContain('requestId=KA-F-2026-000003');
    expect(url).toContain('sendToCir=No');
  });

  it('refuses rather than pretending, without a key', async () => {
    vi.stubEnv('SEF_API_KEY', '');
    await expect(sendToSef('<Invoice/>', { requestId: 'x' })).resolves.toMatchObject({
      ok: false,
      reason: 'not-configured',
    });
  });

  it('keeps what the host said when it refuses', async () => {
    vi.stubEnv('SEF_API_KEY', 'k');
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(new Response('PDV identifikacioni broj nije ispravan', { status: 400 })),
      ),
    );
    await expect(sendToSef('<Invoice/>', { requestId: 'x' })).resolves.toMatchObject({
      ok: false,
      reason: 'refused',
      detail: 'PDV identifikacioni broj nije ispravan',
      status: 400,
    });
  });
});

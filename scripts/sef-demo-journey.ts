/**
 * The whole SEF journey, against the demo host, with the application's own
 * UBL.
 *
 *   SEF_API_URL=... SEF_API_KEY=... npx tsx scripts/sef-demo-journey.ts
 *
 * It files an advance invoice, then the final invoice that closes it, then
 * sends the final a second time to prove that nothing is filed twice. Every
 * request and answer is printed with the key redacted, so the output can go
 * straight into a report.
 *
 * It refuses to run against the production host, because it files real
 * documents, and it never prints the key.
 */

import { buildUbl, INVOICE_TYPE, type UblInvoice } from '../src/lib/academy/invoices/ubl';

const HOST = (process.env.SEF_API_URL ?? '').replace(/\/+$/, '');
const KEY = process.env.SEF_API_KEY ?? '';

if (!HOST || !KEY) {
  console.error('Set SEF_API_URL and SEF_API_KEY first. Neither belongs in the repository.');
  process.exit(1);
}
if (!HOST.includes('demo')) {
  console.error(`This files real invoices. It runs against a demo host only, not ${HOST}.`);
  process.exit(1);
}

/** Whatever the key is, it never reaches the output. */
function redact(text: string): string {
  return KEY ? text.split(KEY).join('[REDACTED]') : text;
}

async function post(path: string, body: string, type: string): Promise<string> {
  const url = `${HOST}/api/publicApi/${path}`;
  console.log(`\n=== POST ${url}`);
  console.log('    ApiKey: [REDACTED]');
  console.log(`    content-type: ${type}`);
  console.log(redact(body));
  const response = await fetch(url, {
    method: 'POST',
    headers: { ApiKey: KEY, 'content-type': type },
    body,
  });
  const text = await response.text();
  console.log(`--- ${String(response.status)}`);
  console.log(redact(text));
  return text;
}

const stamp = String(Date.now());
const party = {
  name: 'Konfirs d.o.o. Beograd',
  pib: '114457216',
  mb: '22026429',
  street: 'Timočka 22',
  city: 'Beograd',
};

/**
 * Today, as a calendar day in Serbia.
 *
 * SEF refuses an invoice whose issue date is not its own today
 * (`IssueDateCannotBeDifferentFromTodays`), so the day cannot be written
 * out here: a date typed in on the day the script was written works once.
 */
const DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade' }).format(new Date());

const common = {
  issueDate: DAY,
  supplyDate: DAY,
  dueDate: DAY,
  seller: party,
  buyer: { ...party },
  reference: '97 162026000001',
  account: '340-0001000152520-11',
  lines: [
    { name: 'Obuka Citanje bilansa', quantity: 2, unitPricePara: 1_200_000, netPara: 2_400_000 },
  ],
  netPara: 2_400_000,
  vatPara: 480_000,
  grossPara: 2_880_000,
};

// 1. Is the buyer registered?
await post(
  'Company/CheckIfCompanyRegisteredOnEfaktura',
  JSON.stringify({ vatNumber: party.pib }),
  'application/json',
);

// 2. The advance invoice.
const aNumber = `KA-A-DEMO-${stamp}`;
const advance: UblInvoice = { ...common, number: aNumber, type: INVOICE_TYPE.advance };
await post(
  `sales-invoice/ubl?requestId=${encodeURIComponent(aNumber)}&sendToCir=No`,
  buildUbl(advance),
  'application/xml',
);

// SEF refuses a final invoice while the advance it closes has not settled
// there, so the real job retries rather than giving up. Here we simply wait.
console.log('\n…waiting for the advance to settle in SEF…');
await new Promise((resolve) => setTimeout(resolve, 10_000));

// 3. The final invoice, which closes the advance.
const fNumber = `KA-F-DEMO-${stamp}`;
const final: UblInvoice = {
  ...common,
  number: fNumber,
  type: INVOICE_TYPE.final,
  prepaidPara: 2_880_000,
  closes: { number: aNumber, issueDate: DAY, netPara: 2_400_000, vatPara: 480_000 },
};
const first = await post(
  `sales-invoice/ubl?requestId=${encodeURIComponent(fNumber)}&sendToCir=No`,
  buildUbl(final),
  'application/xml',
);

// 4. The same request again: the same answer, and nothing filed twice.
const second = await post(
  `sales-invoice/ubl?requestId=${encodeURIComponent(fNumber)}&sendToCir=No`,
  buildUbl(final),
  'application/xml',
);

console.log(`\nIdempotent: ${String(first === second)}`);

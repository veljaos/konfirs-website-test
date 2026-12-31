import { getPayload } from 'payload';
import config from '@payload-config';
import {
  getCurrentExchangeRate,
  getCurrentExchangeRateRsdEur,
  getExchangeRateByDate,
  NbsError,
} from '../../src/lib/nbs/soap';
import { nbsConnection } from '../../src/lib/connections/store';
import { parseRateList } from '../../src/lib/nbs/parse';

/**
 * `pnpm nbs:probe` — print what the National Bank actually answers.
 *
 * This exists because the service's answer could not be seen while the code
 * was written: the WSDL declares every result as a plain string, and the
 * service refuses every call that carries no licence. The parser therefore
 * reads by meaning rather than by exact element name (see `parse.ts`).
 *
 * Run this once, on the machine that has the credentials. It prints the raw
 * XML of all three operations and what the parser made of the first one. If
 * an element name in the raw XML is listed under "unmapped", add it to
 * `ALIASES` in `parse.ts` and to the fixtures in `parse.test.ts`. Nothing is
 * written to the database here.
 */

const payload = await getPayload({ config });
const credentials = await nbsConnection(payload);
if (!credentials) {
  console.error('The user name, the password and the licence are not all entered.');
  console.error('Admin → Veze i ključevi, or .env on the server, then run this again.');
  process.exit(1);
}

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
const asDdMmYyyy = `${String(yesterday.getDate()).padStart(2, '0')}.${String(
  yesterday.getMonth() + 1,
).padStart(2, '0')}.${String(yesterday.getFullYear())}`;

async function show(name: string, call: () => Promise<string>): Promise<string | null> {
  console.log(`\n=== ${name} ===`);
  try {
    const xml = await call();
    console.log(xml);
    return xml;
  } catch (error) {
    if (error instanceof NbsError) {
      console.error(`${error.kind} ${error.code}: ${error.message}`);
    } else {
      console.error(error instanceof Error ? error.message : String(error));
    }
    return null;
  }
}

const current = await show('GetCurrentExchangeRate (list type 1)', () =>
  getCurrentExchangeRate(credentials, 1),
);
await show(`GetExchangeRateByDate (${asDdMmYyyy}, list type 1)`, () =>
  getExchangeRateByDate(credentials, asDdMmYyyy, 1),
);
await show('GetCurrentExchangeRateRsdEur', () => getCurrentExchangeRateRsdEur(credentials));

if (current) {
  const list = parseRateList(current, new Date().toISOString().slice(0, 10));
  console.log('\n=== what the parser read ===');
  console.log(`list number: ${list.number === null ? 'none' : String(list.number)}`);
  console.log(`date: ${list.date}`);
  console.log(`rates: ${String(list.rates.length)}`);
  console.log(JSON.stringify(list.rates.slice(0, 5), null, 2));
  console.log(`unmapped element names: ${list.unknown.join(', ') || 'none'}`);
}

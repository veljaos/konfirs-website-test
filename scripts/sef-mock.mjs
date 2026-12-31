import { createServer } from 'node:http';

/**
 * A stand-in for the system of electronic invoices.
 *
 * Konfirs has a key for the demo environment and none for the real one, and
 * CI has neither, so the money journeys walk both sides of the rule against
 * this: a buyer registered in SEF gets no PDF, one who is not gets one. The
 * branch is decided by the PIB rather than by a key nobody has: a PIB that
 * begins with 9 is registered here, and every other is not.
 *
 *   node scripts/sef-mock.mjs
 *   SEF_API_URL=http://127.0.0.1:8099 SEF_API_KEY=mock pnpm start
 *
 * It answers the three calls the application makes and refuses every other, so
 * a mistake in a test reads as a refusal rather than as a quiet "false".
 *
 * The upload is idempotent the way the real one is: `requestId` is the key,
 * and the same key twice gives back the first invoice id rather than filing
 * a second document. `/__mock/invoices` lists what it has, for the test.
 */

const PORT = Number(process.env.SEF_MOCK_PORT ?? 8099);
const CHECK = '/api/publicApi/Company/CheckIfCompanyRegisteredOnEfaktura';
const UNITS = '/api/publicApi/get-unit-measures';
const UBL = '/api/publicApi/sales-invoice/ubl';

/** requestId -> { salesInvoiceId, ubl, at } */
const filed = new Map();
let nextId = 4100;

function body(request) {
  return new Promise((resolve) => {
    let text = '';
    request.on('data', (chunk) => (text += chunk));
    request.on('end', () => resolve(text));
  });
}

function json(response, status, value) {
  response.writeHead(status, { 'content-type': 'application/json' });
  response.end(JSON.stringify(value));
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${String(PORT)}`);

  if (url.pathname === '/__mock/invoices') {
    json(response, 200, {
      count: filed.size,
      invoices: [...filed.entries()].map(([requestId, row]) => ({
        requestId,
        salesInvoiceId: row.salesInvoiceId,
        at: row.at,
        bytes: row.ubl.length,
      })),
    });
    return;
  }

  if (url.pathname === '/__mock/reset') {
    filed.clear();
    json(response, 200, { ok: true });
    return;
  }

  // The one "Proverite vezu" asks: refused without the right key, as there.
  if (url.pathname === UNITS && request.method === 'GET') {
    const good = request.headers.apikey === 'mock-not-a-real-key';
    json(response, good ? 200 : 401, good ? [{ Code: 'H87' }] : {});
    return;
  }

  if (url.pathname === CHECK && request.method === 'POST') {
    void body(request).then((text) => {
      let parsed = {};
      try {
        parsed = JSON.parse(text || '{}');
      } catch {
        parsed = {};
      }
      const vat = String(parsed.vatNumber ?? '').replace(/\D/g, '');
      if (vat.length !== 9) {
        json(response, 400, { error: 'vatNumber must be nine digits' });
        return;
      }
      const registered = vat.startsWith('9');
      console.log(`[sef-mock] check ${vat} -> ${String(registered)}`);
      json(response, 200, { EFakturaRegisteredCompany: registered });
    });
    return;
  }

  if (url.pathname === UBL && request.method === 'POST') {
    void body(request).then((text) => {
      if (!text.includes('<Invoice')) {
        json(response, 400, { error: 'that is not a UBL invoice' });
        return;
      }
      const requestId = url.searchParams.get('requestId') ?? '';
      if (!requestId) {
        json(response, 400, { error: 'requestId is required' });
        return;
      }
      const already = filed.get(requestId);
      if (already) {
        console.log(`[sef-mock] ubl ${requestId} -> ${String(already.salesInvoiceId)} (again)`);
        json(response, 200, {
          InvoiceId: already.salesInvoiceId,
          SalesInvoiceId: already.salesInvoiceId,
        });
        return;
      }
      const salesInvoiceId = (nextId += 1);
      filed.set(requestId, { salesInvoiceId, ubl: text, at: new Date().toISOString() });
      console.log(`[sef-mock] ubl ${requestId} -> ${String(salesInvoiceId)}`);
      json(response, 200, { InvoiceId: salesInvoiceId, SalesInvoiceId: salesInvoiceId });
    });
    return;
  }

  json(response, 404, { error: 'the mock answers the registration check and the UBL upload' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[sef-mock] listening on http://127.0.0.1:${String(PORT)}`);
});

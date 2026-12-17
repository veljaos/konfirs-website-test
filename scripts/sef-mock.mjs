import { createServer } from 'node:http';

/**
 * A stand-in for the system of electronic invoices.
 *
 * Konfirs has no SEF key yet, and the money journeys have to walk both sides
 * of the rule anyway: a buyer registered in SEF gets no PDF, one who is not
 * gets one. So the branch is decided by the PIB rather than by a key nobody
 * has: a PIB that begins with 9 is registered here, and every other is not.
 *
 *   node scripts/sef-mock.mjs
 *   SEF_API_URL=http://127.0.0.1:8099 SEF_API_KEY=mock pnpm start
 *
 * It answers the one call the application makes, and refuses every other, so
 * a mistake in a test reads as a refusal rather than as a quiet "false".
 */

const PORT = Number(process.env.SEF_MOCK_PORT ?? 8099);
const PATH = '/Company/CheckIfCompanyRegisteredOnEfakturaPublic';

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${String(PORT)}`);
  if (url.pathname !== PATH) {
    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ error: 'the mock answers only the registration check' }));
    return;
  }

  const vat = (url.searchParams.get('Vat') ?? '').replace(/\D/g, '');
  if (vat.length !== 9) {
    response.writeHead(400, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ error: 'Vat must be nine digits' }));
    return;
  }

  const registered = vat.startsWith('9');
  console.log(`[sef-mock] ${vat} -> ${String(registered)}`);
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(registered ? 'true' : 'false');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[sef-mock] listening on http://127.0.0.1:${String(PORT)}`);
});

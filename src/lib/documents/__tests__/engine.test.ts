import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { EngineError, engineConfigured, listTypes, renderDocument } from '../engine';

/**
 * The engine itself needs a licence and is not in this checkout, so these
 * run against a stub that answers exactly what `docs/service.md` says the
 * service answers: the file with its headers, and the one error shape every
 * endpoint refuses with. What is tested here is our half — the key, the
 * headers, and that a refusal arrives as something a caller can act on.
 */

let server: http.Server;
let origin = '';
const seen: { path: string; key: string | undefined; accept: string | undefined }[] = [];

beforeAll(async () => {
  server = http.createServer((request, response) => {
    seen.push({
      path: request.url ?? '',
      key: request.headers['x-api-key'] as string | undefined,
      accept: request.headers.accept,
    });

    if (request.headers['x-api-key'] !== 'test-key') {
      response.writeHead(401, { 'content-type': 'application/json' });
      response.end(
        JSON.stringify({
          error: { code: 'unauthorized', message: 'No key, or not one of ours.', retryable: false },
        }),
      );
      return;
    }

    if (request.url === '/v1/types') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify([{ key: 'act.decision', description: 'A decision.' }]));
      return;
    }

    if (request.url === '/v1/render') {
      let body = '';
      request.on('data', (chunk: Buffer) => (body += chunk.toString('utf8')));
      request.on('end', () => {
        const envelope = JSON.parse(body) as { type?: string };
        if (envelope.type === 'no.such.type') {
          response.writeHead(422, { 'content-type': 'application/json' });
          response.end(
            JSON.stringify({
              error: {
                code: 'unknown_document_type',
                message: 'The document was not accepted.',
                retryable: false,
                issues: [{ path: '/type', message: 'unknown' }],
              },
            }),
          );
          return;
        }
        if (envelope.type === 'unlicensed') {
          response.writeHead(403, { 'content-type': 'application/json' });
          response.end(
            JSON.stringify({
              error: {
                code: 'licence_refused',
                message: 'This installation may not render.',
                retryable: false,
                reason: 'no_licence',
              },
            }),
          );
          return;
        }
        response.writeHead(200, {
          'content-type': 'application/pdf',
          'x-liro-folio-pages': '2',
          'x-liro-folio-sha256': 'abc123',
          'x-liro-folio-standard': 'PDF/A-2b',
        });
        response.end(Buffer.from('%PDF-1.7\n', 'latin1'));
      });
      return;
    }

    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ error: { code: 'unknown_endpoint', message: 'No.' } }));
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
  process.env.LIRO_FOLIO_URL = origin;
  process.env.LIRO_FOLIO_API_KEY = 'test-key';
});

afterAll(async () => {
  delete process.env.LIRO_FOLIO_URL;
  delete process.env.LIRO_FOLIO_API_KEY;
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe('the document engine client', () => {
  it('knows whether it is configured at all', () => {
    expect(engineConfigured()).toBe(true);
  });

  it('asks for the file itself and reads the manifest off the headers', async () => {
    const result = await renderDocument({ type: 'act.decision' });
    expect(Buffer.from(result.pdf).toString('latin1')).toBe('%PDF-1.7\n');
    expect(result.pages).toBe(2);
    expect(result.sha256).toBe('abc123');
    expect(result.standard).toBe('PDF/A-2b');
    expect(seen.at(-1)?.accept).toBe('application/pdf');
    expect(seen.at(-1)?.key).toBe('test-key');
  });

  it('reads the catalogue', async () => {
    await expect(listTypes()).resolves.toEqual([
      { key: 'act.decision', description: 'A decision.' },
    ]);
  });

  it('turns a refusal into an error that carries its code and its issues', async () => {
    const error = await renderDocument({ type: 'no.such.type' }).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(EngineError);
    const engineError = error as EngineError;
    expect(engineError.code).toBe('unknown_document_type');
    expect(engineError.status).toBe(422);
    expect(engineError.retryable).toBe(false);
    expect(engineError.issues).toEqual([{ path: '/type', message: 'unknown' }]);
    expect(engineError.isLicence).toBe(false);
  });

  it('says plainly when the installation has no licence', async () => {
    const error = (await renderDocument({ type: 'unlicensed' }).catch(
      (reason: unknown) => reason,
    )) as EngineError;
    expect(error.isLicence).toBe(true);
    expect(error.reason).toBe('no_licence');
  });

  it('refuses to call anything at all without a key', async () => {
    const url = process.env.LIRO_FOLIO_URL;
    delete process.env.LIRO_FOLIO_API_KEY;
    expect(engineConfigured()).toBe(false);
    const error = (await renderDocument({ type: 'act.decision' }).catch(
      (reason: unknown) => reason,
    )) as EngineError;
    expect(error.code).toBe('not_configured');
    process.env.LIRO_FOLIO_API_KEY = 'test-key';
    process.env.LIRO_FOLIO_URL = url;
  });
});

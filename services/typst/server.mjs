#!/usr/bin/env node
/**
 * The document engine for Konfirs Akademija.
 *
 * A Potvrda and a Sertifikat have to be exact: the same millimetre every
 * time, the fonts inside the file, and text that is text rather than a
 * picture of text. That is what Typst does, so this service is a thin shell
 * around the Typst compiler and nothing else. It does not know what a
 * certificate is; it is handed a template, some data and a few files, and it
 * gives back a PDF.
 *
 * Liro Folio draws the rest of the platform's documents. These two are not
 * drawn there, by decision: they need typographic control that a form filler
 * is not for, and Veljko wants to change their design without touching
 * another product.
 *
 * It listens on the internal network only. No port is published, Caddy does
 * not proxy to it, and it takes a shared key in a header so that a mistake in
 * the network configuration is not immediately an open PDF compiler.
 */
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, normalize, isAbsolute } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

const PORT = Number(process.env.PORT ?? 8081);
const BIN = process.env.TYPST_BIN ?? 'typst';
const FONTS = process.env.TYPST_FONTS ?? '/app/fonts';
const KEYS = (process.env.TYPST_API_KEYS ?? '')
  .split(',')
  .map((key) => key.trim())
  .filter(Boolean);
const MAX_BODY = 8 * 1024 * 1024;
const TIMEOUT_MS = 20_000;

function json(response, status, body) {
  const text = JSON.stringify(body);
  response.writeHead(status, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(text),
  });
  response.end(text);
}

async function body(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error('too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

/** A name a caller may write a file under: no directories, no climbing out. */
function safeName(name) {
  const clean = normalize(String(name));
  if (isAbsolute(clean) || clean.includes('..') || clean.startsWith('/')) return null;
  return clean;
}

async function render(payload) {
  const source = String(payload.source ?? '');
  if (!source.trim()) throw new Error('no source');

  const directory = await mkdtemp(join(tmpdir(), 'typst-'));
  try {
    await writeFile(join(directory, 'main.typ'), source, 'utf8');

    for (const [name, base64] of Object.entries(payload.files ?? {})) {
      const safe = safeName(name);
      if (!safe) throw new Error(`bad file name: ${name}`);
      const full = join(directory, safe);
      await mkdir(join(full, '..'), { recursive: true });
      await writeFile(full, Buffer.from(String(base64), 'base64'));
    }

    const args = ['compile', '--root', directory, '--font-path', FONTS];
    for (const [key, value] of Object.entries(payload.inputs ?? {})) {
      args.push('--input', `${key}=${String(value)}`);
    }
    if (payload.standard) args.push('--pdf-standard', String(payload.standard));
    args.push('main.typ', 'main.pdf');

    await run(BIN, args, { cwd: directory, timeout: TIMEOUT_MS, maxBuffer: 4 * 1024 * 1024 });
    return await readFile(join(directory, 'main.pdf'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

const server = createServer((request, response) => {
  void (async () => {
    if (request.method === 'GET' && request.url === '/health') {
      try {
        const { stdout } = await run(BIN, ['--version'], { timeout: 5000 });
        json(response, 200, { ok: true, typst: stdout.trim() });
      } catch {
        json(response, 503, { ok: false });
      }
      return;
    }

    if (request.method !== 'POST' || request.url !== '/render') {
      json(response, 404, { ok: false, error: 'not found' });
      return;
    }

    const key = request.headers['x-api-key'];
    if (KEYS.length && (typeof key !== 'string' || !KEYS.includes(key))) {
      json(response, 401, { ok: false, error: 'bad key' });
      return;
    }

    try {
      const pdf = await render(await body(request));
      response.writeHead(200, {
        'content-type': 'application/pdf',
        'content-length': pdf.byteLength,
      });
      response.end(pdf);
    } catch (error) {
      // The compiler's own message is the useful part: it names the line in
      // the template. It goes back to the admin, which is the only caller.
      const detail = String(error?.stderr || error?.message || error).slice(0, 4000);
      json(response, 422, { ok: false, error: detail });
    }
  })();
});

server.listen(PORT, () => console.log(`typst service on ${PORT}`));

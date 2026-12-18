import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every setting the code reads has to be written down somewhere.
 *
 * A variable that only exists in one `process.env.X` in one file is a
 * variable nobody knows to set, and the first anybody hears of it is a
 * feature quietly not working on the server. So this walks the source, finds
 * every name it reads, and asks whether `.env.example` or the compose file
 * says anything about it.
 *
 * It is the cheap half of the check. The expensive half is `docker compose
 * config`, which CI runs, and which proves the file still parses with those
 * names in it.
 */

const ROOT = path.resolve(import.meta.dirname, '../..');

function filesUnder(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.next' || entry.startsWith('.')) continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      filesUnder(full, out);
      continue;
    }
    if (/\.(ts|tsx|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

/** Every `process.env.NAME` and `env('NAME')` the source reads. */
function namesRead(): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const file of [
    ...filesUnder(path.join(ROOT, 'src')),
    ...filesUnder(path.join(ROOT, 'scripts')),
  ]) {
    // This file names two settings in its own patterns, which are the
    // patterns and not settings.
    if (file === import.meta.filename) continue;
    const text = readFileSync(file, 'utf8');
    for (const pattern of [/process\.env\.([A-Z_][A-Z0-9_]*)/g, /\benv\('([A-Z_][A-Z0-9_]*)'\)/g]) {
      for (const match of text.matchAll(pattern)) {
        const name = match[1] as string;
        const where = found.get(name) ?? [];
        const short = path.relative(ROOT, file);
        if (!where.includes(short)) where.push(short);
        found.set(name, where);
      }
    }
  }
  return found;
}

/**
 * Names the runtime itself provides or the harness sets. None of them is a
 * setting anybody types into a file.
 */
const PROVIDED = new Set(['NODE_ENV', 'NEXT_PHASE', 'PORT', 'CI', 'TZ', 'PWD', 'HOME']);

const example = readFileSync(path.join(ROOT, '.env.example'), 'utf8');
const compose = readFileSync(path.join(ROOT, 'docker/docker-compose.yml'), 'utf8');

describe('every setting the code reads is written down', () => {
  const read = namesRead();

  it('finds the settings at all, so a broken scan cannot pass quietly', () => {
    expect(read.size).toBeGreaterThan(30);
    expect(read.has('DATABASE_URI')).toBe(true);
    expect(read.has('SEF_API_KEY')).toBe(true);
  });

  it('names each of them in .env.example or in the compose file', () => {
    const missing: string[] = [];
    for (const [name, where] of read) {
      if (PROVIDED.has(name)) continue;
      const named =
        new RegExp(`^${name}=`, 'm').test(example) ||
        new RegExp(`(^|[^A-Z_])${name}([^A-Z0-9_]|$)`, 'm').test(compose);
      if (!named) missing.push(`${name} (read in ${where.join(', ')})`);
    }
    expect(missing).toEqual([]);
  });
});

describe('the compose file', () => {
  it('builds the Akademija document worker from the repository, not a service that is gone', () => {
    expect(compose).toContain('akademija-documents:');
    expect(compose).toContain('context: ../documents');
    // `services/typst/Dockerfile` never existed, and `web` depended on it.
    expect(compose).not.toContain('typst');
    expect(compose).not.toContain('AKADEMIJA_TYPST');
  });

  it('has the embedding worker, with a memory limit', () => {
    expect(compose).toContain('embeddings:');
    expect(compose).toContain('context: ../embeddings');
    expect(compose).toMatch(/limits:\s*\n\s*memory:/);
  });

  it('pins Meilisearch to an exact version rather than a moving tag', () => {
    const tag = /getmeili\/meilisearch:(\S+)/.exec(compose)?.[1];
    expect(tag).toMatch(/^v\d+\.\d+\.\d+$/);
  });

  it('gives the application the names it reads for the two document engines', () => {
    expect(compose).toContain('AKADEMIJA_DOCUMENTS_URL');
    expect(compose).toContain('AKADEMIJA_DOCUMENTS_API_KEY');
    expect(compose).toContain('LIRO_FOLIO_URL');
  });
});

import fs from 'node:fs';
import path from 'node:path';
import en from '../../../../messages/en.json';
import sr from '../../../../messages/sr.json';

/**
 * Everything a visitor can read, gathered from where it is written.
 *
 * Four sources: both message catalogues, every string literal in the seed,
 * which is where the pages themselves are written, the asset manifest, whose
 * alt text a screen reader reads out like any other copy, and the e-mails.
 * The document generators are read too, because a certificate is read by a
 * person like any page.
 */

type Tree = { [key: string]: string | Tree };

export const ROOT = path.resolve(__dirname, '../../../..');

function flatten(tree: Tree, prefix = ''): [string, string][] {
  const out: [string, string][] = [];
  for (const [key, value] of Object.entries(tree)) {
    const at = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.push([at, value]);
    else out.push(...flatten(value, at));
  }
  return out;
}

/**
 * Every single or double quoted string, and every template literal, with
 * comments stripped first. It is a blunt reader, and that is the point: it
 * sees the same words the page will.
 */
export function literals(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1 ');
  return [...code.matchAll(/'([^'\\\n]*)'|"([^"\\\n]*)"|`([^`\\]*)`/g)].map(
    (match) => match[1] ?? match[2] ?? match[3] ?? '',
  );
}

/** Both sides of a JSON file: its names are Serbian sentences in one of the two. */
export function jsonStrings(source: string): string[] {
  const out: string[] = [];
  JSON.parse(source, (key: string, value: unknown) => {
    out.push(key);
    if (typeof value === 'string') out.push(value);
    return value;
  });
  return out;
}

/** Python's quoted strings, with its comments and docstrings left out. */
export function pythonLiterals(source: string): string[] {
  const code = source.replace(/"""[\s\S]*?"""/g, ' ').replace(/^\s*#.*$/gm, ' ');
  return [...code.matchAll(/'([^'\\\n]*)'|"([^"\\\n]*)"/g)].map(
    (match) => match[1] ?? match[2] ?? '',
  );
}

function files(dir: string, ending: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return files(full, ending);
    return entry.isFile() && entry.name.endsWith(ending) ? [full] : [];
  });
}

function fromFile(file: string, read: (source: string) => string[]): [string, string][] {
  return read(fs.readFileSync(file, 'utf8')).map((text): [string, string] => [
    path.relative(ROOT, file),
    text,
  ]);
}

/** The message catalogues, the seed, the manifest. */
export const pageCopy: [string, string][] = [
  ...flatten(sr as Tree).map(([key, text]): [string, string] => [`sr:${key}`, text]),
  ...flatten(en as Tree).map(([key, text]): [string, string] => [`en:${key}`, text]),
  ...files(path.join(ROOT, 'scripts/seed'), '.ts').flatMap((file) => fromFile(file, literals)),
  ...fromFile(path.join(ROOT, 'scripts/seed/service-prices.json'), jsonStrings),
  ...fromFile(path.join(ROOT, 'scripts/seed/english/table.json'), jsonStrings),
  ...fromFile(path.join(ROOT, 'src/lib/assets/manifest.ts'), literals),
];

/**
 * What Veljko and the office read in the admin, and what the server says to
 * a person: labels, descriptions, messages. Blunt, like the rest: a slug or
 * a class name comes along, and no rule here can mistake one for a sentence.
 */
export const adminCopy: [string, string][] = ['src/payload', 'src/lib', 'src/app', 'src/components']
  .flatMap((dir) => [...files(path.join(ROOT, dir), '.ts'), ...files(path.join(ROOT, dir), '.tsx')])
  .filter((file) => !/__tests__|payload-types|names\.ts$|[\\/]search[\\/]/.test(file))
  .flatMap((file) => fromFile(file, literals));

/** The e-mails and the two documents, which are read by people as well. */
export const otherCopy: [string, string][] = [
  ...fromFile(path.join(ROOT, 'src/lib/email/templates.ts'), literals),
  ...['texts.py', 'certificate.py', 'confirmation.py']
    .map((name) => path.join(ROOT, 'documents/konfirs_documents', name))
    .filter((file) => fs.existsSync(file))
    .flatMap((file) => fromFile(file, pythonLiterals)),
];

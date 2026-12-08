/**
 * Every address the platform answers at, checked against the status it
 * should answer with. Run it against a server that is already up:
 * `pnpm dev` in one terminal, `pnpm smoke` in another.
 *
 *   pnpm smoke                                   the dev server on 3100
 *   pnpm smoke --base http://127.0.0.1:3200      a production build
 *
 * The address is an argument rather than an environment variable so that
 * one line works in PowerShell and in bash alike. `BASE` is read too, for
 * a shell that would rather set it.
 *
 * A route that answers 404 because its host does not serve it is as much a
 * part of the design as one that answers 200, so both are listed here and
 * both are checked.
 *
 * It is Node rather than curl and bash: the server is Linux and the work is
 * done on Windows, and a script that only runs on one of them is a script
 * that stops being run.
 */

import http from 'node:http';
import https from 'node:https';

const flag = process.argv.indexOf('--base');
const BASE =
  (flag === -1 ? undefined : process.argv[flag + 1]) ?? process.env.BASE ?? 'http://127.0.0.1:3100';

/**
 * One request, with the Host header the proxy reads.
 *
 * `fetch` cannot do this: undici treats Host as its own and writes the one
 * from the URL, so every check would silently go to the same host and pass
 * for the wrong reason. `node:http` sends what it is given.
 */
function ask(base, path, host) {
  const url = new URL(path, base);
  const client = url.protocol === 'https:' ? https : http;
  return new Promise((resolve, reject) => {
    const request = client.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port,
        path: `${url.pathname}${url.search}`,
        method: 'GET',
        headers: { Host: host },
      },
      (response) => {
        response.resume();
        response.on('end', () => resolve(response.statusCode ?? 0));
      },
    );
    request.on('error', reject);
    request.setTimeout(30_000, () => {
      request.destroy(new Error('no answer within thirty seconds'));
    });
    request.end();
  });
}

const W = 'www.konfirs.localhost';
const L = 'liro.konfirs.localhost';
const I = 'intelligence.konfirs.localhost';
const N = 'insights.konfirs.localhost';
const A = 'akademija.konfirs.localhost';

/** [host, path, expected status] */
const CHECKS = [
  ['Home pages'],
  ...[W, L, I, N, A].map((host) => [host, '/', 200]),

  ['Pages an editor writes'],
  [W, '/racunovodstvo', 200],
  [W, '/administracija', 200],
  [W, '/konsalting', 200],
  [W, '/znanje', 200],
  [W, '/prelazak', 200],
  [W, '/kalkulatori', 200],
  [W, '/dokumenti', 200],
  [W, '/baza-znanja', 200],
  [W, '/pravno/privatnost', 200],
  [L, '/poredjenje/excel', 200],
  [I, '/studije', 200],
  [N, '/kako-citati-bilans', 200],
  [A, '/kursevi', 200],

  ['Routes the application renders'],
  [W, '/blog', 200],
  [W, '/blog/kada-ulazim-u-pdv', 200],
  [W, '/blog/rss.xml', 200],
  [W, '/kalkulatori/pausalni-porez', 200],
  [W, '/kalkulatori/kursna-lista', 200],
  [W, '/dokumenti/ugovor-o-delu', 200],
  [W, '/dokumenti/odluka-o-popisu', 200],
  [W, '/knjigovodstvo-za/it-i-programiranje', 200],
  [W, '/kalendar-rokova', 200],
  [W, '/kalendar-rokova.ics', 200],
  [W, '/upitnik', 200],
  [W, '/upitnik?kind=prelazak', 200],
  [W, '/pausal-ili-doo', 200],
  [W, '/pausal-ili-doo?promet=under&klijenti=domestic&troskovi=low&zaposleni=no&partneri=no', 200],
  [W, '/bilten/potvrda', 200],
  [N, '/recnik', 200],

  ['Routes a host does not serve'],
  [L, '/upitnik', 404],
  [I, '/upitnik', 404],
  [W, '/recnik', 404],
  [W, '/kako-citati-bilans', 404],
  [L, '/kalkulatori/pausalni-porez', 404],

  // Cyrillic is rendered on the server, and a rich-text article is where it
  // used to break: the transliterator turned the `h2` of a heading into `х2`
  // and every article answered 500.
  ['The same pages in Cyrillic'],
  [W, '/?pismo=cir', 200],
  [W, '/racunovodstvo?pismo=cir', 200],
  [W, '/blog/kada-ulazim-u-pdv?pismo=cir', 200],
  [W, '/baza-znanja?pismo=cir', 200],
  [W, '/kalkulatori/pausalni-porez?pismo=cir', 200],
  [W, '/upitnik?pismo=cir', 200],
  [L, '/?pismo=cir', 200],
  [N, '/recnik?pismo=cir', 200],
  [I, '/studije/da-li-se-isplati-drugi-lokal?pismo=cir', 200],
  [A, '/kursevi?pismo=cir', 200],

  ['Pages the redesign removed'],
  [W, '/cenovnik', 404],
  [W, '/tim', 404],
  [W, '/knjigovodstvo', 404],

  ['Endpoints'],
  [W, '/api/og', 200],
  [W, '/api/preview', 401],
  [W, '/api/newsletter/confirm', 303],
  [W, '/api/upload', 200],
  [W, '/api/health', 200],
  [W, '/robots.txt', 200],
  [W, '/sitemap.xml', 200],
  [N, '/sitemap.xml', 200],

  ['Search and the newsletter'],
  [W, '/pretraga', 200],
  [W, '/pretraga?q=porez', 200],
  [N, '/pretraga', 200],
  [W, '/bilten', 200],
  [N, '/bilten', 200],
  [W, '/knjigovodstvo-za', 200],
];

let failures = 0;

for (const check of CHECKS) {
  if (check.length === 1) {
    console.log(`\n${String(check[0])}`);
    continue;
  }
  const [host, path, want] = check;
  let code = 0;
  try {
    code = await ask(BASE, String(path), String(host));
  } catch (error) {
    console.log(`FAIL  ---  ${String(host)}${String(path)}`);
    console.log(`        ${error instanceof Error ? error.message : String(error)}`);
    failures += 1;
    continue;
  }

  if (code === want) {
    console.log(`  ok  ${String(code)}  ${String(host)}${String(path)}`);
  } else {
    console.log(`FAIL  ${String(code)}  (want ${String(want)}) ${String(host)}${String(path)}`);
    failures += 1;
  }
}

console.log('');
if (failures === 0) {
  console.log('All addresses answered as they should.');
} else {
  console.log(`${String(failures)} address(es) answered wrongly.`);
  process.exit(1);
}

/**
 * Every address the platform answers at, checked against the status it
 * should answer with. Run it against a server that is already up:
 * `pnpm dev` in one terminal, `pnpm smoke` in another.
 *
 *   pnpm smoke                                   the dev server on 3100
 *   pnpm smoke --base http://127.0.0.1:3200      a production build
 *   pnpm smoke --seed                            seed twice first
 *
 * `--seed` runs `pnpm seed` twice against the database the site is reading,
 * because seeding is an update and not a first write: a seed that only
 * works on an empty database is a seed nobody can repeat. It used to fail
 * the second time, on the holidays, and that is why the check exists.
 *
 * The address is an argument rather than an environment variable so that
 * one line works in PowerShell and in bash alike. `BASE` is read too, for
 * a shell that would rather set it.
 *
 * A route that answers 404 because its host does not serve it is as much a
 * part of the design as one that answers 200, so both are listed here and
 * both are checked. Where the right answer depends on data that a fresh
 * checkout does not have, the check names more than one status.
 *
 * It is Node rather than curl and bash: the server is Linux and the work is
 * done on Windows, and a script that only runs on one of them is a script
 * that stops being run.
 */

import http from 'node:http';
import https from 'node:https';
import { execFileSync } from 'node:child_process';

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
  [L, '/upit', 200],
  [I, '/studije', 404],
  [I, '/finansijski-direktor', 200],
  [I, '/metode', 200],
  [N, '/kako-citati-bilans', 200],
  [A, '/kursevi', 200],

  ['Routes the application renders'],
  [W, '/blog', 200],
  [W, '/blog/kada-ulazim-u-pdv', 200],
  [W, '/feed.xml', 200],
  [W, '/blog/rss.xml', 308],
  [W, '/kalkulatori/pausalni-porez', 200],
  [W, '/kalkulatori/kursna-lista', 200],
  [W, '/dokumenti/ugovor-o-delu', 200],
  [W, '/dokumenti/odluka-o-popisu', 200],
  [W, '/knjigovodstvo-za/it-i-programiranje', 200],
  [W, '/kalendar-rokova', 200],
  [W, '/kalendar-rokova.ics', 200],
  [W, '/srednji-kurs', 200],
  [W, '/srednji-kurs?datum=2026-12-06', 200],
  [W, '/upitnik', 200],
  [W, '/upitnik?kind=prelazak', 200],
  [W, '/pausal-ili-doo', 200],
  [W, '/pausal-ili-doo?promet=under&klijenti=domestic&troskovi=low&zaposleni=no&partneri=no', 200],
  [W, '/bilten/potvrda', 200],
  [N, '/recnik', 200],

  // The exchange-rate feed. It answers at an address with an extension, so
  // the proxy lets it through without rewriting the host into the path, and
  // the handler works the host out for itself.
  //
  // Two statuses are allowed where the answer depends on the data: until
  // the bank's credentials are in `.env` and the job has run, there is no
  // list to serve and 404 is the right answer. A malformed request is 400
  // whether a list exists or not, so those are checked exactly.
  ['The exchange rate feed'],
  [W, '/srednji-kurs.json', [200, 404]],
  [W, '/srednji-kurs.xml', [200, 404]],
  [W, '/srednji-kurs.csv', [200, 404]],
  [W, '/srednji-kurs.csv?valuta=EUR&decimala=,', [200, 404]],
  [W, '/srednji-kurs.json?od=2026-12-01&do=2026-12-08', [200, 404]],
  [W, '/srednji-kurs.json?datum=1.12.2026.', 400],
  [W, '/srednji-kurs.json?datum=2026-12-01&od=2026-11-01', 400],
  [W, '/srednji-kurs.json?valuta=euro', 400],
  [W, '/srednji-kurs.json?datum=1999-01-04', 404],

  // The code lists. The seeded example is one list; a site with none of
  // its own answers an empty index rather than 404, because the section
  // exists either way.
  ['Code lists'],
  [W, '/sifarnici', 200],
  [W, '/sifarnici/sifre-valuta', [200, 404]],
  [W, '/sifarnici/sifre-valuta?q=evro', [200, 404]],
  [W, '/sifarnici.json', 200],
  [W, '/sifarnici.xml', 200],
  [W, '/sifarnici.csv', 200],
  [W, '/sifarnici.json?lista=sifre-valuta', [200, 404]],
  [W, '/sifarnici.json?lista=nema-ovoga', 404],
  [W, '/sifarnici.csv?razdvojnik=abc', 400],
  [L, '/sifarnici', 404],

  // Akademija. These are the pages a visitor can open without an account,
  // and they are here because two of them answered 500 once a lesson block
  // or a checkout handed a function to a client component: a page that is
  // only ever opened by a signed-in learner is still a page a 500 can hide
  // in, and the free lesson and the checkout are open to everybody.
  ['Konfirs Akademija'],
  [A, '/kursevi', 200],
  [A, '/kursevi/citanje-bilansa-za-vlasnike', 200],
  [A, '/kursevi/poreski-postupak-u-praksi', 200],
  [A, '/kursevi/citanje-bilansa-za-vlasnike/citanje-bilansa-za-vlasnike-uvod', 200],
  // Buying needs an account, so a stranger is sent to sign in first.
  [A, '/kupovina/poreski-postupak-u-praksi', 307],
  [A, '/ispit/citanje-bilansa-za-vlasnike', 200],
  [A, '/provera', 200],
  [A, '/provera/KA-2027-000001', 200],
  [A, '/kursevi/nema-ove-obuke', 404],

  ['Routes a host does not serve'],
  [L, '/upitnik', 404],
  [I, '/upitnik', 404],
  [W, '/finansijski-direktor', 404],
  [W, '/metode', 404],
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
  // A seeded case study is not confirmed, so its own page answers 404 outside
  // preview: an unconfirmed study is never shown to a visitor. The Cyrillic
  // check that used to live here moves to an article that is published.
  [I, '/studije/da-li-se-isplati-drugi-lokal?pismo=cir', 404],
  [I, '/blog/jedno-pitanje-i-zasto-samo-jedno?pismo=cir', 200],
  [A, '/kursevi?pismo=cir', 200],

  // English is offered page by page, so three things have to hold: a page that
  // was translated answers on its English slug, a code route answers in
  // English, and a document that was never translated still answers under
  // `/en/` with its Serbian text rather than 404.
  ['The same pages in English'],
  [W, '/en/home', 200],
  [W, '/en/accounting', 200],
  [W, '/en/administration', 200],
  [W, '/en/for-foreigners', 200],
  [W, '/en/upitnik', 200],
  [L, '/en/home', 200],
  [L, '/en/pricing', 200],
  [L, '/en/enquiry', 200],
  // While NEXT_PUBLIC_LIRO_DEMO_URL is empty there is no demo to show, so
  // the address hands the visitor to the written enquiry.
  [L, '/demo', 307],
  [L, '/en/demo', 307],
  [N, '/en/home', 200],
  [N, '/en/trial-report', 200],
  [N, '/en/recnik', 200],
  [N, '/en/recnik/likvidnost', 200],
  [I, '/en/home', 200],
  [I, '/en/methods', 200],
  [I, '/en/one-question', 200],
  [I, '/en/finance-director', 200],
  [L, '/en/pricing-in-serbian', 404],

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

if (process.argv.includes('--seed')) {
  console.log('\nSeeding twice, on the same database');
  for (const run of [1, 2]) {
    try {
      execFileSync('pnpm', ['seed'], { stdio: 'pipe', encoding: 'utf8' });
      console.log(`  ok  ---  pnpm seed (run ${String(run)})`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.log(`FAIL  ---  pnpm seed (run ${String(run)})`);
      console.log(`        ${detail.split('\n').slice(0, 6).join('\n        ')}`);
      failures += 1;
    }
  }
}

for (const check of CHECKS) {
  if (check.length === 1) {
    console.log(`\n${String(check[0])}`);
    continue;
  }
  const [host, path, want] = check;
  const allowed = Array.isArray(want) ? want : [want];
  let code = 0;
  try {
    code = await ask(BASE, String(path), String(host));
  } catch (error) {
    console.log(`FAIL  ---  ${String(host)}${String(path)}`);
    console.log(`        ${error instanceof Error ? error.message : String(error)}`);
    failures += 1;
    continue;
  }

  if (allowed.includes(code)) {
    console.log(`  ok  ${String(code)}  ${String(host)}${String(path)}`);
  } else {
    console.log(
      `FAIL  ${String(code)}  (want ${allowed.join(' or ')}) ${String(host)}${String(path)}`,
    );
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

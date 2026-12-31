/**
 * The addresses the suite walks.
 *
 * One list, used by the accessibility sweep and by the smoke test, so a
 * page added to the site is checked for both by being named once.
 */
export interface Address {
  site: string;
  path: string;
  /** Pages that answer 404 on purpose. */
  status?: number;
}

export const PUBLIC_PAGES: Address[] = [
  { site: 'www', path: '/' },
  { site: 'www', path: '/upitnik' },
  { site: 'www', path: '/kalkulatori' },
  { site: 'www', path: '/kalkulatori/zatezna-kamata' },
  { site: 'www', path: '/kalkulatori/otpremnina' },
  { site: 'www', path: '/predaja-kancelarije' },
  { site: 'www', path: '/saradnja' },
  { site: 'www', path: '/pausal-ili-doo' },
  { site: 'www', path: '/kalendar-rokova' },
  { site: 'www', path: '/blog' },
  { site: 'www', path: '/dokumenti' },
  { site: 'www', path: '/baza-znanja' },
  { site: 'www', path: '/knjigovodstvo-za' },
  { site: 'www', path: '/bilten' },
  { site: 'www', path: '/pretraga?q=porez' },
  { site: 'www', path: '/?pismo=cir' },
  { site: 'www', path: '/nalog/registracija?pismo=cir' },
  { site: 'www', path: '/en' },
  { site: 'www', path: '/nalog/prijava' },
  { site: 'www', path: '/nalog/registracija' },
  { site: 'www', path: '/nalog/lozinka' },
  { site: 'www', path: '/ove-strane-nema', status: 404 },
  { site: 'liro', path: '/' },
  { site: 'liro', path: '/partner' },
  { site: 'intelligence', path: '/' },
  { site: 'intelligence', path: '/metode' },
  { site: 'insights', path: '/' },
  { site: 'insights', path: '/recnik' },
  { site: 'insights', path: '/kako-citati-bilans' },
  { site: 'akademija', path: '/' },
  { site: 'akademija', path: '/kursevi' },
  { site: 'akademija', path: '/odustanak' },
  { site: 'akademija', path: '/kursevi/citanje-bilansa-za-vlasnike' },
  { site: 'akademija', path: '/kursevi/poreski-postupak-u-praksi' },
  {
    site: 'akademija',
    path: '/kursevi/citanje-bilansa-za-vlasnike/citanje-bilansa-za-vlasnike-uvod',
  },
  { site: 'akademija', path: '/provera' },
];

/** Behind the sign-in, so they need the signed-in fixture. */
export const MEMBER_PAGES: Address[] = [
  { site: 'www', path: '/nalog' },
  { site: 'www', path: '/nalog/pretplata' },
  { site: 'www', path: '/nalog/podaci' },
  { site: 'www', path: '/nalog/dokumenti' },
  { site: 'www', path: '/nalog/placanja' },
  { site: 'www', path: '/nalog/upiti' },
  { site: 'www', path: '/nalog/2fa' },
  { site: 'www', path: '/nalog/bezbednost' },
  { site: 'akademija', path: '/nalog/obuke' },
  { site: 'akademija', path: '/kupovina/poreski-postupak-u-praksi' },
  { site: 'akademija', path: '/ispit/citanje-bilansa-za-vlasnike' },
];

const PORT = process.env.E2E_PORT ?? '3000';

/** For the browser, which resolves *.localhost by itself. */
export function url(address: Address): string {
  return `http://${address.site}.konfirs.localhost:${PORT}${address.path}`;
}

/**
 * For a request made from Node, which does not resolve `*.localhost` the
 * way a browser does. The host is carried in the header instead, which is
 * where the application reads it from anyway.
 */
export function direct(address: Address): { url: string; headers: Record<string, string> } {
  return {
    url: `http://127.0.0.1:${PORT}${address.path}`,
    headers: { Host: `${address.site}.konfirs.localhost:${PORT}` },
  };
}

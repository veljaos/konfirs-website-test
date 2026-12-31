/**
 * What can be typed on "Veze i ključevi", described once.
 *
 * The screen, the endpoint and the readers all go by this list, so a new
 * service is an entry here and an adapter where it is used. Nothing in this
 * file touches the database or the environment, so the browser may have it.
 */
export interface ConnectionField {
  name: string;
  label: string;
  /** A secret is encrypted and never shown again. The rest is read back. */
  secret?: boolean;
  /** A whole certificate, over several lines. */
  long?: boolean;
  kind?: 'address';
  /** What is used while the field is empty. */
  fallback?: string;
  hint?: string;
}

export interface ConnectionGroup {
  /** The heading, when a service has more than one set of fields. */
  title?: string;
  fields: ConnectionField[];
}

export interface ConnectionService {
  id: 'sef' | 'nbs' | 'card' | 'esir';
  title: string;
  about: string;
  mode?: { name: string; label: string; options: { value: string; label: string }[] };
  groups: ConnectionGroup[];
  /** Whether "Proverite vezu" has somebody to ask. */
  check: boolean;
}

export const SEF_HOSTS = {
  test: 'https://demoefaktura.mfin.gov.rs',
  production: 'https://efaktura.mfin.gov.rs',
} as const;

export type SefMode = keyof typeof SEF_HOSTS;

export const SERVICES: ConnectionService[] = [
  {
    id: 'sef',
    title: 'SEF, sistem elektronskih faktura',
    about:
      'Odavde idu fakture kupcima koji su upisani u SEF. Probni i pravi SEF imaju svako svoj ključ, i oba mogu da stoje upisana.',
    mode: {
      name: 'sef.mode',
      label: 'Koji SEF se koristi',
      options: [
        { value: 'test', label: 'Probni (demo)' },
        { value: 'production', label: 'Pravi (produkcija)' },
      ],
    },
    groups: [
      {
        title: 'Probni SEF',
        fields: [
          {
            name: 'sef.test.address',
            label: 'Adresa probnog SEF-a',
            kind: 'address',
            fallback: SEF_HOSTS.test,
          },
          { name: 'sef.test.key', label: 'API ključ probnog SEF-a', secret: true },
        ],
      },
      {
        title: 'Pravi SEF',
        fields: [
          {
            name: 'sef.production.address',
            label: 'Adresa pravog SEF-a',
            kind: 'address',
            fallback: SEF_HOSTS.production,
          },
          { name: 'sef.production.key', label: 'API ključ pravog SEF-a', secret: true },
        ],
      },
    ],
    check: true,
  },
  {
    id: 'nbs',
    title: 'Narodna banka Srbije, kursna lista',
    about: 'Podaci za servis kojim se svakog dana preuzima zvanični srednji kurs.',
    groups: [
      {
        fields: [
          { name: 'nbs.username', label: 'Korisničko ime', secret: true },
          { name: 'nbs.password', label: 'Lozinka', secret: true },
          { name: 'nbs.licenceId', label: 'Broj licence', secret: true },
        ],
      },
    ],
    check: true,
  },
  {
    id: 'card',
    title: 'Plaćanje karticom',
    about:
      'Banka još nije izabrana, pa se dugme za karticu ne vidi na sajtu. Podatke možete da upišete čim ih dobijete, a uključuju se kada se ta banka poveže.',
    groups: [
      {
        fields: [
          { name: 'card.address', label: 'Adresa servisa', kind: 'address' },
          { name: 'card.merchant', label: 'Oznaka prodajnog mesta', secret: true },
          { name: 'card.key', label: 'Tajni ključ', secret: true },
        ],
      },
    ],
    check: false,
  },
  {
    id: 'esir',
    title: 'ESIR, fiskalni računi',
    about:
      'ESIR još nije izabran, pa se radi ručno: na porudžbini stoji da treba fiskalni račun, a Vi ga dodate i sajt ga pošalje kupcu.',
    mode: {
      name: 'esir.mode',
      label: 'Kako se izdaje fiskalni račun',
      options: [{ value: 'manual', label: 'Ručno' }],
    },
    groups: [
      {
        fields: [
          { name: 'esir.address', label: 'Adresa servisa', kind: 'address' },
          { name: 'esir.key', label: 'Ključ', secret: true },
          { name: 'esir.certificate', label: 'Sertifikat', secret: true, long: true },
          { name: 'esir.certificatePassword', label: 'Lozinka sertifikata', secret: true },
        ],
      },
    ],
    check: false,
  },
];

export const fieldsOf = (service: ConnectionService): ConnectionField[] =>
  service.groups.flatMap((group) => group.fields);

/** The service and the field with this name, or null for a name nobody declared. */
export function fieldNamed(
  name: string,
): { service: ConnectionService; field: ConnectionField } | null {
  for (const service of SERVICES) {
    const field = fieldsOf(service).find((one) => one.name === name);
    if (field) return { service, field };
  }
  return null;
}

/** The secrets that are sent to an address: `sef.test.address` → `sef.test.key`. */
export function secretsSentTo(address: string): string[] {
  const prefix = address.replace(/address$/, '');
  return SERVICES.flatMap(fieldsOf)
    .filter((field) => field.secret && field.name.startsWith(prefix))
    .map((field) => field.name);
}

/**
 * An address a key may be sent to: https, a host and nothing that hides
 * another one in it.
 */
export function cleanAddress(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    return null;
  }
  if (!url.hostname.includes('.') || /^[\d.]+$/.test(url.hostname) || url.hostname.includes('[')) {
    return null;
  }
  return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
}

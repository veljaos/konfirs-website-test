import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isEditor, type Role } from '@/lib/access';
import { writtenAmount } from '@/lib/calculators/amounts';
import { resolveEveryPeriod } from '@/lib/calculators/resolve';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { changedFrom, FIGURES, inForceOn, periodsOf, type Period } from '@/lib/calculators/history';
import { parseStatutory } from '@/lib/calculators/statutory';
import { parseTable } from '@/lib/codelists/parse';
import { parseRules, ruleApplies, type DeadlineRule } from '@/lib/deadlines';
import { today } from '@/lib/time/day';
import { dan } from './format';

/**
 * "Vrednosti kroz vreme": every figure, every period, and the one that
 * applies today.
 *
 * The figures are edited year by year in Settings, which is the right place
 * to type them and the wrong place to read them: a row there shows one year
 * at a time, so the question "when did the non-taxable amount change, and to
 * what" takes four screens. Here they are one table, oldest period on the
 * left, with the column in force today marked and every figure that moved
 * from the period before it marked too.
 *
 * It also says, per period, whether somebody typed it in or whether it is
 * the fallback bundled in the code. A figure nobody confirmed is drawn as
 * what it is.
 */

function number(value: number | undefined, unit: 'rsd' | 'percent' | 'number'): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '-';
  const formatted = new Intl.NumberFormat('sr-Latn-RS', {
    maximumFractionDigits: unit === 'percent' ? 2 : 0,
  }).format(value);
  if (unit === 'percent') return `${formatted} %`;
  if (unit === 'rsd') return `${formatted} RSD`;
  return formatted;
}

const cell: React.CSSProperties = {
  padding: '0.4rem 0.75rem',
  borderBottom: '1px solid var(--theme-elevation-100)',
  whiteSpace: 'nowrap',
};

const head: React.CSSProperties = { ...cell, textAlign: 'left', fontWeight: 600 };

/** The same words the deadline's own field offers, so one screen reads like the other. */
const PROFILE_LABELS: Record<string, string> = {
  pausalac: 'Paušalac',
  'preduzetnik-knjige': 'Preduzetnik, knjige',
  doo: 'd.o.o.',
  employer: 'Sa zaposlenima',
  vat: 'U sistemu PDV-a',
};

function Mark({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: '0.75rem',
        padding: '0.1rem 0.4rem',
        borderRadius: '0.25rem',
        background: 'var(--theme-elevation-100)',
      }}
    >
      {children}
    </span>
  );
}

function Timeline({ periods, now }: { periods: Period[]; now: Period | null }) {
  if (periods.length === 0) return <p>Nijedan red nije upisan.</p>;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
        <thead>
          <tr>
            <th style={head}>Vrednost</th>
            {periods.map((period) => (
              <th
                key={period.validFrom}
                style={{
                  ...head,
                  background:
                    period.validFrom === now?.validFrom ? 'var(--theme-success-100)' : undefined,
                }}
              >
                <div>Važi od {dan(`${period.validFrom}T00:00:00.000Z`)}</div>
                <div style={{ fontWeight: 400, opacity: 0.75, fontSize: '0.8rem' }}>
                  {period.validFrom === now?.validFrom ? 'danas važi · ' : ''}
                  {period.from === 'admin' ? 'iz admina' : 'rezerva iz koda'}
                  {period.confirmed ? ' · potvrđeno' : ' · nije potvrđeno'}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FIGURES.map((figure) => (
            <tr key={figure.key}>
              <th style={{ ...head, fontWeight: 500 }}>
                <div>{figure.label}</div>
                <code style={{ fontWeight: 400, fontSize: '0.75rem', opacity: 0.7 }}>
                  {figure.key}
                </code>
                {figure.act ? (
                  <div style={{ fontWeight: 400, opacity: 0.7, fontSize: '0.78rem' }}>
                    {figure.act}
                  </div>
                ) : null}
              </th>
              {periods.map((period, index) => (
                <td
                  key={period.validFrom}
                  style={{
                    ...cell,
                    textAlign: 'right',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: changedFrom(periods, index, figure.key) ? 600 : 400,
                    background:
                      period.validFrom === now?.validFrom
                        ? 'var(--theme-success-50)'
                        : changedFrom(periods, index, figure.key)
                          ? 'var(--theme-elevation-50)'
                          : undefined,
                  }}
                >
                  {number(period.values[figure.key], figure.unit)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Values({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;

  const stored = isEditor(user)
    ? ((await req.payload.findGlobal({
        slug: 'calculatorParameters' as never,
        depth: 0,
        overrideAccess: true,
      })) as { years?: Record<string, unknown>[] })
    : {};

  // The rows as they are typed, or the bundled ones where nobody has typed
  // any. Which of the two it is, is said per period rather than guessed at.
  const rows = await resolveEveryPeriod(DEFAULT_LOCALE);
  const typed = new Set(
    (stored.years ?? []).map((row) => String(row.validFrom ?? '').slice(0, 10)),
  );
  const periods = periodsOf(rows, (row) =>
    typed.has((row.validFrom ?? '').slice(0, 10)) ? 'admin' : 'bundled',
  );
  const now = inForceOn(periods, today());

  const statutory = isEditor(user)
    ? parseStatutory(
        (await req.payload.findGlobal({
          slug: 'statutoryFigures',
          depth: 0,
          overrideAccess: true,
        })) as never,
      )
    : null;

  const accounts = isEditor(user)
    ? await req.payload.find({
        collection: 'bankAccounts',
        limit: 50,
        sort: '-inUseFrom',
        depth: 0,
        overrideAccess: true,
      })
    : { docs: [] };

  const holidays = isEditor(user)
    ? await req.payload.find({
        collection: 'holidays',
        limit: 200,
        sort: 'date',
        depth: 0,
        overrideAccess: true,
      })
    : { docs: [] };

  const codeLists = isEditor(user)
    ? await req.payload.find({
        collection: 'code-lists',
        limit: 100,
        sort: 'slug',
        depth: 0,
        locale: DEFAULT_LOCALE,
        overrideAccess: true,
      })
    : { docs: [] };

  const deadlines = isEditor(user)
    ? parseRules(
        (
          (await req.payload.findGlobal({
            slug: 'deadlines',
            depth: 0,
            locale: DEFAULT_LOCALE,
            overrideAccess: true,
          })) as { items?: unknown }
        ).items,
      )
    : [];

  const years = new Map<number, number>();
  for (const row of holidays.docs as { date?: string }[]) {
    const year = Number(String(row.date ?? '').slice(0, 4));
    if (Number.isFinite(year)) years.set(year, (years.get(year) ?? 0) + 1);
  }

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <h1 style={{ marginBottom: '0.25rem' }}>Vrednosti kroz vreme</h1>
        {!isEditor(user) ? (
          <p>Ova strana je za zaposlene.</p>
        ) : (
          <>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Svaki broj koji se menja sa godinom, od najstarijeg perioda ka najnovijem. Zelena
              kolona je ono što važi danas. Podebljan broj je onaj koji se promenio u odnosu na
              prethodni period. Upisuje se u Podešavanja, Vrednosti za kalkulatore: jedan red po
              periodu, sa danom od kog važi. Broj koji se promeni usred godine je svoj red. U
              lekciji i pitanju ga ne kucate: upišete {'{{iznos:ključ}}'}, sa ključem koji stoji uz
              njega, i polaznik čita iznos koji važi tog dana.
            </p>
            {now ? (
              <p style={{ marginTop: 0 }}>
                <Mark>Danas važi period od {dan(`${now.validFrom}T00:00:00.000Z`)}</Mark>{' '}
                {now.confirmed ? null : (
                  <Mark>Brojevi još nisu potvrđeni, i kalkulatori to pišu</Mark>
                )}
              </p>
            ) : (
              <p>Za današnji dan nema nijednog perioda.</p>
            )}

            <Timeline periods={periods} now={now} />

            <h2 style={{ marginTop: '2rem' }}>Ostale vrednosti, po periodu</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Brojevi koje ste dodali sami, bez svog polja u šemi. Isti red, isti dan od kog važe.
            </p>
            {periods.some((period) => period.extra.length > 0) ? (
              <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr>
                    <th style={head}>Važi od</th>
                    <th style={head}>Ključ</th>
                    <th style={head}>Naziv</th>
                    <th style={{ ...head, textAlign: 'right' }}>Vrednost</th>
                    <th style={head}>Napomena</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.flatMap((period) =>
                    period.extra.map((value) => (
                      <tr key={`${period.validFrom}-${value.key}`}>
                        <td style={cell}>
                          {dan(`${value.validFrom ?? period.validFrom}T00:00:00.000Z`)}
                        </td>
                        <td style={cell}>
                          <code>{value.key}</code>
                        </td>
                        <td style={cell}>{value.label}</td>
                        <td style={{ ...cell, textAlign: 'right' }}>
                          {writtenAmount(value.value, value.unit ?? 'number', DEFAULT_LOCALE)}
                        </td>
                        <td style={cell}>{value.note ?? ''}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            ) : (
              <p style={{ opacity: 0.7 }}>Nijedna nije upisana.</p>
            )}

            <h2 style={{ marginTop: '2rem' }}>Referentna stopa NBS</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Upisuje se u Podešavanja, Kamata i otpremnina. Zatezna kamata je ova stopa plus
              dodatak iz zakona, i svaki period duga se računa po stopi koja je tada važila.
            </p>
            <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr>
                  <th style={head}>Odluka od</th>
                  <th style={{ ...head, textAlign: 'right' }}>Referentna</th>
                  <th style={{ ...head, textAlign: 'right' }}>Dug firmi ili osobi</th>
                  <th style={{ ...head, textAlign: 'right' }}>Porez i doprinosi</th>
                  <th style={head}>Stanje</th>
                </tr>
              </thead>
              <tbody>
                {statutory?.referenceRates.toReversed().map((one, position) => (
                  <tr key={one.from}>
                    <td style={cell}>{dan(`${one.from}T00:00:00.000Z`)}</td>
                    {[0, statutory.marginDebt, statutory.marginPublic].map((margin) => (
                      <td key={margin} style={{ ...cell, textAlign: 'right' }}>
                        {number(one.rate + margin, 'percent')}
                      </td>
                    ))}
                    <td style={cell}>{position === 0 ? <Mark>poslednja</Mark> : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h2 style={{ marginTop: '2rem' }}>Prosečna zarada u Srbiji</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Po njoj se računa najmanja otpremnina za odlazak u penziju. Uzima se najnoviji mesec.
            </p>
            <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr>
                  <th style={head}>Mesec</th>
                  <th style={{ ...head, textAlign: 'right' }}>Bruto</th>
                  <th style={{ ...head, textAlign: 'right' }}>Neto</th>
                  <th style={head}>Izvor</th>
                </tr>
              </thead>
              <tbody>
                {statutory?.averageWages.toReversed().map((one) => (
                  <tr key={one.month}>
                    <td style={cell}>{one.month.split('-').reverse().join('.')}.</td>
                    <td style={{ ...cell, textAlign: 'right' }}>{number(one.gross, 'rsd')}</td>
                    <td style={{ ...cell, textAlign: 'right' }}>{number(one.net, 'rsd')}</td>
                    <td style={cell}>{one.publishedIn}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h2 style={{ marginTop: '2rem' }}>Bankovni računi</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Faktura nosi račun koji je važio na dan izdavanja, pa stari račun ostaje zapisan i
              posle promene.
            </p>
            <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr>
                  <th style={head}>Račun</th>
                  <th style={head}>Banka</th>
                  <th style={head}>U upotrebi od</th>
                  <th style={head}>Do</th>
                  <th style={head}>Stanje</th>
                </tr>
              </thead>
              <tbody>
                {(
                  accounts.docs as {
                    id: number;
                    number?: string;
                    bank?: string;
                    inUseFrom?: string;
                    inUseUntil?: string;
                    forAcademy?: boolean;
                  }[]
                ).map((account) => {
                  const from = String(account.inUseFrom ?? '').slice(0, 10);
                  const until = String(account.inUseUntil ?? '').slice(0, 10);
                  const current = from <= today() && (!until || until >= today());
                  return (
                    <tr key={account.id}>
                      <td style={cell}>{account.number}</td>
                      <td style={cell}>{account.bank}</td>
                      <td style={cell}>{dan(account.inUseFrom)}</td>
                      <td style={cell}>{until ? dan(account.inUseUntil) : 'i dalje'}</td>
                      <td style={cell}>
                        {current ? (
                          <Mark>danas važi</Mark>
                        ) : (
                          <span style={{ opacity: 0.6 }}>ranije</span>
                        )}
                        {account.forAcademy ? ' · Akademija' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <h2 style={{ marginTop: '2rem' }}>Neradni dani, po godinama</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Kalendar rokova pomera rok koji padne na neradni dan. Svaka godina je svoj spisak, pa
              se prošle godine ne menjaju kad upišete novu.
            </p>
            {years.size === 0 ? (
              <p style={{ opacity: 0.7 }}>Nijedan nije upisan.</p>
            ) : (
              <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr>
                    <th style={head}>Godina</th>
                    <th style={{ ...head, textAlign: 'right' }}>Dana</th>
                    <th style={head}>Stanje</th>
                  </tr>
                </thead>
                <tbody>
                  {[...years.entries()]
                    .sort((first, second) => first[0] - second[0])
                    .map(([year, count]) => (
                      <tr key={year}>
                        <td style={cell}>{year}.</td>
                        <td style={{ ...cell, textAlign: 'right' }}>{count}</td>
                        <td style={cell}>
                          {String(year) === today().slice(0, 4) ? <Mark>tekuća godina</Mark> : ''}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            <h2 style={{ marginTop: '2rem' }}>Šifarnici</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Svaki šifarnik nosi dan od kog važi, pa se vidi da li je ono što sajt izdaje poslednje
              objavljeno ili još čeka da počne da važi.
            </p>
            {codeLists.docs.length === 0 ? (
              <p style={{ opacity: 0.7 }}>Nijedan nije upisan.</p>
            ) : (
              <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr>
                    <th style={head}>Šifarnik</th>
                    <th style={head}>Izvor</th>
                    <th style={head}>Važi od</th>
                    <th style={{ ...head, textAlign: 'right' }}>Redova</th>
                    <th style={head}>Stanje</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    codeLists.docs as {
                      id: number;
                      slug?: string;
                      name?: string;
                      authority?: string;
                      validFrom?: string;
                      data?: string;
                    }[]
                  ).map((list) => {
                    const from = String(list.validFrom ?? '').slice(0, 10);
                    return (
                      <tr key={list.id}>
                        <td style={cell}>{list.name ?? list.slug}</td>
                        <td style={cell}>{list.authority ?? ''}</td>
                        <td style={cell}>{from ? dan(list.validFrom) : '-'}</td>
                        <td style={{ ...cell, textAlign: 'right' }}>
                          {typeof list.data === 'string' ? parseTable(list.data).rows.length : 0}
                        </td>
                        <td style={cell}>
                          {!from ? (
                            <span style={{ opacity: 0.6 }}>bez dana</span>
                          ) : from <= today() ? (
                            <Mark>danas važi</Mark>
                          ) : (
                            <Mark>počinje da važi</Mark>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            <h2 style={{ marginTop: '2rem' }}>Rokovi</h2>
            <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '52rem' }}>
              Rok koji se promeni ne prepravlja se: stari se zatvori danom do kog je važio, a nov se
              upiše od svog dana. Kalendar za neku godinu crta rokove koji su u njoj važili, pa
              prošlogodišnji kalendar ostaje tačan.
            </p>
            {deadlines.length === 0 ? (
              <p style={{ opacity: 0.7 }}>Nijedan nije upisan.</p>
            ) : (
              <table style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr>
                    <th style={head}>Rok</th>
                    <th style={head}>Za koga</th>
                    <th style={head}>Kada</th>
                    <th style={head}>Važi od</th>
                    <th style={head}>Važi do</th>
                    <th style={head}>Stanje</th>
                  </tr>
                </thead>
                <tbody>
                  {deadlines.map((rule: DeadlineRule, index: number) => (
                    <tr key={`${rule.title}-${index}`}>
                      <td style={cell}>{rule.title}</td>
                      <td style={cell}>
                        {rule.profiles.map((key) => PROFILE_LABELS[key] ?? key).join(', ') || '-'}
                      </td>
                      <td style={cell}>
                        {rule.recurrence === 'monthly'
                          ? `svakog meseca, ${rule.dayOfMonth}.`
                          : rule.recurrence === 'quarterly'
                            ? `svakog tromesečja, ${rule.dayOfMonth}.`
                            : `jednom godišnje, ${rule.dayOfMonth}. ${rule.month ?? 1}.`}
                      </td>
                      <td style={cell}>
                        {rule.validFrom ? dan(`${rule.validFrom}T00:00:00.000Z`) : 'oduvek'}
                      </td>
                      <td style={cell}>
                        {rule.validUntil ? dan(`${rule.validUntil}T00:00:00.000Z`) : 'i dalje'}
                      </td>
                      <td style={cell}>
                        {ruleApplies(rule, today()) ? (
                          <Mark>danas važi</Mark>
                        ) : (
                          <span style={{ opacity: 0.6 }}>ne važi</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <p style={{ marginTop: '2rem', opacity: 0.8 }}>
              Ko je šta promenio i šta je tu pisalo pre toga stoji u Dnevnik, Izmene podešavanja.
            </p>
          </>
        )}
      </Gutter>
    </DefaultTemplate>
  );
}

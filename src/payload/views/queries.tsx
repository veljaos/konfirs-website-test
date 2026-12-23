import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isEditor, type Role } from '@/lib/access';
import { queryReport } from '@/lib/search/log';
import { indexStatus } from '@/lib/search/store';
import { ReindexButton } from './queries-actions';

/**
 * "Šta ljudi traže": the questions, and whether the site answered them.
 *
 * Three lists out of one read, because each says something different.
 *
 * The questions asked most are what the site is for, whether or not anybody
 * planned it that way. The questions that find nothing are gaps in the
 * content, and the shortest way to close one is to write the page. The
 * questions that find plenty and are never opened are the ones ranking gets
 * wrong, and the fix for those is a synonym or a pinned result, both of
 * which take effect the moment they are saved.
 *
 * Nothing here says who asked. The rows carry no address, no account and no
 * browser; see lib/search/log.ts.
 */
export default async function Queries({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;

  const frame = (children: React.ReactNode) => (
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
      <Gutter>{children}</Gutter>
    </DefaultTemplate>
  );

  if (!isEditor(user)) {
    return frame(
      <>
        <h1>Šta ljudi traže</h1>
        <p>Ova strana je za urednika i administratora.</p>
      </>,
    );
  }

  const rows = await queryReport(req.payload, 90);
  const status = await indexStatus(req.payload);

  const top = rows.slice(0, 30);
  const empty = rows.filter((row) => row.empty > 0 || row.noAnswer > 0).slice(0, 30);
  const unopened = rows
    .filter((row) => row.empty === 0 && row.noAnswer === 0 && row.clicks === 0)
    .slice(0, 30);

  const table = (
    title: string,
    note: string,
    list: typeof rows,
    columns: { head: string; of: (row: (typeof rows)[number]) => string }[],
  ) => (
    <section style={{ marginTop: '2.5rem' }}>
      <h2 style={{ marginBottom: '0.25rem' }}>{title}</h2>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>{note}</p>
      {list.length ? (
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Upit</th>
              {columns.map((column) => (
                <th key={column.head} style={{ padding: '0.5rem 0' }}>
                  {column.head}
                </th>
              ))}
              <th style={{ padding: '0.5rem 0' }} />
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.query} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>{row.query}</td>
                {columns.map((column) => (
                  <td
                    key={column.head}
                    style={{ padding: '0.5rem 0', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {column.of(row)}
                  </td>
                ))}
                <td style={{ padding: '0.5rem 0' }}>
                  <a
                    href={`/admin/collections/searchSynonyms/create?term=${encodeURIComponent(row.query)}`}
                  >
                    Dodajte sinonim
                  </a>
                  {' · '}
                  <a
                    href={`/admin/collections/searchPins/create?query=${encodeURIComponent(row.query)}`}
                  >
                    Zakucajte stranu
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: '1rem' }}>Ništa u poslednjih devedeset dana.</p>
      )}
    </section>
  );

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Šta ljudi traže</h1>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Upiti iz poslednjih devedeset dana, bez ijednog podatka o tome ko ih je otkucao: nema
        adrese, naloga ni pregledača. Iz svakog reda možete dodati sinonim ili zakucati stranu kao
        odgovor, i jedno i drugo važi odmah.
      </p>

      <p style={{ opacity: 0.7 }}>
        {status
          ? `U pretrazi je ${String(status.pages)} strana, na oba jezika.`
          : 'Indeks pretrage nije dostupan.'}
      </p>
      <ReindexButton />

      {table('Najčešća pitanja', 'Šta ljudi zaista traže na sajtu.', top, [
        { head: 'Puta', of: (row) => String(row.times) },
        { head: 'Otvoreno', of: (row) => String(row.clicks) },
        { head: 'Najčešće otvorena strana', of: (row) => row.opened ?? '' },
      ])}

      {table(
        'Nemamo tekst o tome',
        'Rupe u sadržaju. Najkraći način da se zatvore jeste napisati stranu.',
        empty,
        [
          { head: 'Puta', of: (row) => String(row.times) },
          { head: 'Bez rezultata', of: (row) => String(row.empty) },
          { head: 'Samo nešto slično', of: (row) => String(row.noAnswer) },
        ],
      )}

      {table(
        'Nađu, ali niko ne otvori',
        'Ovde rangiranje promašuje. Sinonim ili zakucana strana to rešavaju bez objavljivanja sajta.',
        unopened,
        [{ head: 'Puta', of: (row) => String(row.times) }],
      )}
    </div>,
  );
}

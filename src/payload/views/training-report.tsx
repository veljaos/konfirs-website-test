import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import Link from 'next/link';
import { isEditor, type Role } from '@/lib/access';
import {
  SMALL_SAMPLE,
  trainingReport,
  type Figure,
  type QuestionLine,
  type TrainingReport,
} from '@/lib/academy/report';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';

/** One training in numbers: who drops off where, and what stays with them. */
export default async function TrainingReportView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;
  const resolved = await searchParams;
  const chosen = Number(Array.isArray(resolved?.obuka) ? resolved.obuka[0] : resolved?.obuka);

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
      <Gutter>
        <div style={{ paddingBottom: '4rem' }}>{children}</div>
      </Gutter>
    </DefaultTemplate>
  );

  if (!isEditor(user)) return frame(<p>Ovu stranu vide urednici i administratori.</p>);

  if (Number.isInteger(chosen) && chosen > 0) {
    const report = await trainingReport(req.payload, chosen);
    return frame(report ? <Report report={report} /> : <h1>Te obuke nema.</h1>);
  }

  const courses = await req.payload.find({
    collection: 'courses',
    locale: DEFAULT_LOCALE,
    sort: 'title',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });
  return frame(
    <>
      <h1>Izveštaj po obuci</h1>
      <ul>
        {courses.docs.map((one) => (
          <li key={one.id} style={{ margin: '0.35rem 0' }}>
            <Link href={`/admin/izvestaj-obuke?obuka=${String(one.id)}`}>{one.title}</Link>
          </li>
        ))}
      </ul>
    </>,
  );
}

const cell = { padding: '0.4rem 1rem 0.4rem 0', textAlign: 'left' as const, verticalAlign: 'top' };
const line = { borderTop: '1px solid var(--theme-elevation-150)' };

function Said({ of, unit = '%' }: { of: Figure; unit?: string }) {
  if (of.value === null) return <>još nema podataka</>;
  return (
    <>
      {of.value}
      {unit}{' '}
      <span style={{ opacity: 0.7 }}>
        ({of.people} {of.people < SMALL_SAMPLE ? 'ljudi, mali uzorak' : 'ljudi'})
      </span>
    </>
  );
}

function Report({ report }: { report: TrainingReport }) {
  const { surveys } = report;
  return (
    <>
      <p style={{ marginBottom: '0.25rem' }}>
        <Link href="/admin/izvestaj-obuke">Nazad na listu</Link>
      </p>
      <h1 style={{ marginBottom: '0.25rem' }}>{report.title}</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        Sve vrednosti su medijane, uz broj ljudi iz kog su izvedene. Ispod {SMALL_SAMPLE} ljudi piše
        „mali uzorak”.{' '}
        <a href={`/api/akademija/izvestaj/${String(report.id)}`}>Preuzmite kao CSV</a>
      </p>

      <h2>Od upisa do kraja</h2>
      <table style={{ borderCollapse: 'collapse' }}>
        <tbody>
          {[
            ['Upisano', report.enrolled],
            ['Počelo', report.started],
            ...report.lessons.map((one, at) => [
              `Lekcija ${String(at + 1)}: ${one.title}`,
              one.done,
            ]),
            ['Završilo', report.completed],
          ].map(([label, value]) => (
            <tr key={String(label)} style={line}>
              <td style={cell}>{label}</td>
              <td style={cell}>
                {value}
                {report.enrolled
                  ? ` (${String(Math.round((Number(value) / report.enrolled) * 100))}%)`
                  : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ marginTop: '2rem' }}>Rezultat</h2>
      <p>
        Prvi pokušaj ispita: <Said of={report.examFirst} />
      </p>
      <p>
        Najbolji pokušaj: <Said of={report.exam} />
      </p>
      <p>
        Posle mesec dana: <Said of={report.month} />
      </p>

      <h2 style={{ marginTop: '2rem' }}>Po ciljevima</h2>
      {report.objectives.length ? (
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              {['Cilj', 'Pre obuke', 'Na ispitu', 'Napredak', 'Posle mesec dana'].map((one) => (
                <th key={one} style={cell}>
                  {one}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {report.objectives.map((one) => (
              <tr key={one.id} style={line}>
                <td style={cell}>{one.statement}</td>
                <td style={cell}>
                  <Said of={one.before} />
                </td>
                <td style={cell}>
                  <Said of={one.after} />
                </td>
                <td style={cell}>
                  <Said of={one.gain} unit=" poena" />
                </td>
                <td style={cell}>
                  <Said of={one.month} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Obuka još nema upisane ciljeve.</p>
      )}

      <Questions
        title="Najteža pitanja"
        note="Pitanje na koje skoro niko ne odgovori tačno češće je loše napisano nego teško."
        rows={report.hardest}
      />
      <Questions
        title="Prelaka pitanja"
        note="Tačno odgovara 95% ljudi ili više, pa ne razdvaja onog ko zna od onog ko ne zna."
        rows={report.tooEasy}
      />

      <h2 style={{ marginTop: '2rem' }}>Ankete</h2>
      <p>
        Da li je vredelo vremena: da {surveys.end.yes}, delimično {surveys.end.partly}, ne{' '}
        {surveys.end.no}.
      </p>
      <p>
        Da li je primenjeno na poslu: da {surveys.work.yes}, delimično {surveys.work.partly}, ne{' '}
        {surveys.work.no}.
      </p>
      {surveys.said.length ? (
        <ul>
          {surveys.said.map((one, at) => (
            <li key={at} style={{ margin: '0.5rem 0' }}>
              {one.when === 'end' ? 'Na kraju obuke' : 'Posle mesec dana'}:{' '}
              {[one.obstacle, one.example].filter(Boolean).join(' / ')}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function Questions({ title, note, rows }: { title: string; note: string; rows: QuestionLine[] }) {
  return (
    <>
      <h2 style={{ marginTop: '2rem', marginBottom: '0.25rem' }}>{title}</h2>
      <p style={{ opacity: 0.7, marginTop: 0 }}>{note}</p>
      {rows.length ? (
        <table style={{ borderCollapse: 'collapse' }}>
          <tbody>
            {rows.map((one) => (
              <tr key={one.key} style={line}>
                <td style={cell}>{one.prompt}</td>
                <td style={cell}>
                  <Said of={{ value: one.right, people: one.people }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Još nema takvih.</p>
      )}
    </>
  );
}

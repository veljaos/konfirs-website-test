import type { PayloadRequest, UIFieldServerComponent } from 'payload';
import Link from 'next/link';
import { courseGaps, type Gap } from '@/lib/academy/method/gate';
import { courseParts } from '@/lib/academy/method/parts';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';

/**
 * On a training: what is still missing before it may be published.
 *
 * The same list the publishing hook refuses with, each line with the place
 * where it is put right, so it can be worked through before the button is
 * pressed and not after.
 */
export const MethodState: UIFieldServerComponent = async (props) => {
  const { payload } = props;
  const id = (props as { id?: number }).id;
  if (!id) return null;
  const course = await payload
    .findByID({
      collection: 'courses',
      id,
      locale: DEFAULT_LOCALE,
      draft: true,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);
  if (!course) return null;
  const parts = await courseParts(
    { payload, transactionID: undefined } as unknown as PayloadRequest,
    course as unknown as Record<string, unknown>,
  );
  const gaps = courseGaps(parts);
  const stopping = gaps.filter((one) => one.level !== 'warn');
  const warnings = gaps.filter((one) => one.level === 'warn');

  const list = (rows: Gap[]) => (
    <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem' }}>
      {rows.map((one, index) => (
        <li key={`${String(index)}-${one.what}`} style={{ marginBottom: '0.2rem' }}>
          {one.href ? <Link href={one.href}>{one.what}</Link> : one.what}
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-label="Šta nedostaje do objavljivanja"
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '0.25rem',
        padding: '0.75rem 1rem',
        marginBottom: '1.5rem',
        fontSize: '0.875rem',
      }}
    >
      <strong>
        {stopping.length
          ? `Do objavljivanja nedostaje: ${String(stopping.length)}`
          : 'Obuka ispunjava sve uslove za objavljivanje.'}
      </strong>
      {course.sample ? (
        <p style={{ margin: '0.35rem 0 0' }}>
          Ovo je primer, pa ga spisak ne zaustavlja. Posetioci ga ne vide.
        </p>
      ) : null}
      {stopping.length ? list(stopping) : null}
      {warnings.length ? (
        <details style={{ marginTop: '0.75rem' }}>
          <summary>Upozorenja, ne sprečavaju objavljivanje: {warnings.length}</summary>
          {list(warnings)}
        </details>
      ) : null}
    </section>
  );
};

import type { UIFieldServerComponent } from 'payload';
import type { FieldLike } from '@/lib/content-sheet/fields';
import { readDoc } from '@/lib/content-sheet/rows';
import { englishState, marksOf } from '@/lib/english/marks';
import { STALE } from '@/lib/english/words';

/** Beside the document: which English sentences the Serbian has left behind. */
export const EnglishState: UIFieldServerComponent = async (props) => {
  const { payload } = props;
  const slug = (props as { collectionSlug?: string }).collectionSlug;
  const id = (props as { id?: number }).id ?? null;
  const global = (props as { globalSlug?: string }).globalSlug;
  const name = slug ?? global;
  if (!name || (slug && id === null)) return null;

  const config = slug
    ? payload.config.collections.find((one) => one.slug === slug)
    : payload.config.globals.find((one) => one.slug === global);
  if (!config) return null;
  const [serbian, english] = await Promise.all([
    readDoc(payload, name, id, 'sr'),
    readDoc(payload, name, id, 'en'),
  ]);
  if (!serbian || !english) return null;
  const { stale, missing } = englishState(
    name,
    config.fields as unknown as FieldLike[],
    serbian,
    english,
    marksOf(serbian),
  );
  if (!stale.length && !missing.length) return null;

  const list = (rows: typeof stale) => (
    <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1.1rem' }}>
      {rows.slice(0, 12).map((leaf) => (
        <li key={leaf.path}>
          {leaf.label}: „{leaf.text.slice(0, 70)}
          {leaf.text.length > 70 ? '…' : ''}”
        </li>
      ))}
      {rows.length > 12 ? <li>i još {rows.length - 12}</li> : null}
    </ul>
  );
  return (
    <div
      style={{
        border: '1px solid var(--theme-warning-400, var(--theme-elevation-250))',
        borderRadius: '0.25rem',
        padding: '0.6rem 0.75rem',
        marginBottom: '1rem',
        fontSize: '0.85rem',
      }}
    >
      {stale.length ? (
        <>
          <strong>
            {STALE}: {stale.length}
          </strong>
          {list(stale)}
        </>
      ) : null}
      {missing.length ? (
        <div style={{ marginTop: stale.length ? '0.6rem' : 0 }}>
          <strong>Srpski bez engleskog: {missing.length}</strong>
          {list(missing)}
        </div>
      ) : null}
    </div>
  );
};

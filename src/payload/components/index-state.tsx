import { indexable } from '@/lib/seo/indexable';

/** On the first screen: whether Google may have the site, said loudly. */
export function IndexState() {
  const open = indexable();
  return (
    <div
      role="status"
      style={{
        borderRadius: '0.25rem',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        color: '#ffffff',
        background: open ? '#1f6b3f' : '#9a3412',
      }}
    >
      <strong style={{ fontSize: '1.25rem' }}>
        {open ? 'Sajt je OTVOREN za pretraživače.' : 'Sajt je ZATVOREN za pretraživače.'}
      </strong>
      <p style={{ margin: '0.25rem 0 0' }}>
        {open
          ? 'Google i ostali smeju da ga čitaju i da ga prikazuju.'
          : 'Strane se normalno otvaraju, ali svaka kaže Google-u da je ne prikazuje. Otvara se na dan puštanja, na serveru: KONFIRS_INDEXABLE=true, pa ponovno pokretanje. Spisak je u docs/RUNBOOK.md, „Dan puštanja”.'}
      </p>
    </div>
  );
}

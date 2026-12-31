import type { ServerComponentProps } from 'payload';
import Link from 'next/link';
import { isEditor, type Role } from '@/lib/access';
import { addDays, today } from '@/lib/time/day';
import { formatDay } from '@/lib/i18n/format';
import { KIND_META } from '@/lib/todo/kinds';
import { todoList, visibleTo } from '@/lib/todo/list';
import { BAND_LABELS, bandOf, dueWords, type Band, type Item } from '@/lib/todo/rules';
import { TodoActions, type Person } from './todo-actions';

const BANDS: Band[] = ['late', 'today', 'week', 'later'];

/** The first thing on the admin's first screen: what waits, and for when. */
export async function Todo({ payload, user }: ServerComponentProps) {
  const viewer = (user ?? null) as { id: number; roles?: Role[] | null } | null;
  if (!isEditor(viewer)) return null;

  const now = new Date();
  const [{ items, broken }, staff] = await Promise.all([
    todoList(payload, now),
    payload.find({
      collection: 'users',
      where: { roles: { in: ['admin', 'editor'] } },
      sort: 'name',
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const people: Person[] = staff.docs.map((one) => ({ id: one.id, name: one.name ?? one.email }));
  const mine = visibleTo(items, viewer);
  const open = mine.filter((one) => !one.postponed);
  const postponed = mine.filter((one) => one.postponed);
  const names = new Map(people.map((one) => [one.id, one.name]));
  const day = today(now);
  const rows = (list: Item[]) => (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {list.map((one) => (
        <Row
          key={one.key}
          item={one}
          now={now}
          people={people}
          names={names}
          from={addDays(day, 1)}
        />
      ))}
    </ul>
  );

  return (
    <section
      aria-labelledby="za-uraditi"
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '0.5rem',
        padding: '1.25rem',
        marginBottom: '1.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem 1rem',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <h2 id="za-uraditi" style={{ margin: 0 }}>
          Za uraditi
        </h2>
        <span style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/admin/collections/tasks/create">Dodajte svoju obavezu</Link>
          <Link href="/admin/globals/todo">Podsetnici</Link>
        </span>
      </div>

      {broken.length ? (
        <p role="alert" style={{ color: 'var(--theme-error-500)' }}>
          Ovo trenutno ne može da se pročita, pa možda nešto nedostaje:{' '}
          {broken.map((kind) => KIND_META[kind].label).join(', ')}.
        </p>
      ) : null}
      {open.length === 0 ? <p style={{ marginBottom: 0 }}>Trenutno ništa ne čeka.</p> : null}

      {BANDS.map((band) => {
        const list = open.filter((one) => bandOf(one.due, now) === band);
        if (!list.length) return null;
        const heading = `${BAND_LABELS[band]} (${String(list.length)})`;
        if (band === 'later') {
          return (
            <details key={band} style={{ marginTop: '1.25rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{heading}</summary>
              {rows(list)}
            </details>
          );
        }
        return (
          <div key={band} style={{ marginTop: '1.25rem' }}>
            <h3
              style={{
                margin: 0,
                fontSize: '1rem',
                color: band === 'late' ? 'var(--theme-error-500)' : undefined,
              }}
            >
              {heading}
            </h3>
            {rows(list)}
          </div>
        );
      })}

      {postponed.length ? (
        <details style={{ marginTop: '1.25rem' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
            Odloženo ({postponed.length})
          </summary>
          {rows(postponed)}
        </details>
      ) : null}
    </section>
  );
}

function Row({
  item,
  now,
  people,
  names,
  from,
}: {
  item: Item;
  now: Date;
  people: Person[];
  names: Map<number, string>;
  from: string;
}) {
  const late = bandOf(item.due, now) === 'late';
  const given = item.owner === null ? null : names.get(item.owner);
  return (
    <li
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5rem 1rem',
        alignItems: 'center',
        padding: '0.75rem 0',
        borderTop: '1px solid var(--theme-elevation-100)',
      }}
    >
      <div style={{ flex: '1 1 18rem', minWidth: 0 }}>
        <div style={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{item.what}</div>
        <div style={{ color: 'var(--theme-elevation-650)', overflowWrap: 'anywhere' }}>
          {[item.who, given ? `radi: ${given}` : ''].filter(Boolean).join(' · ')}
        </div>
      </div>
      <div
        style={{
          flex: '0 0 9rem',
          color: late ? 'var(--theme-error-500)' : undefined,
          fontWeight: late ? 600 : undefined,
        }}
      >
        {item.postponed ? `Odloženo do ${formatDay(item.postponed)}` : dueWords(item.due, now)}
      </div>
      <TodoActions
        rowKey={item.key}
        what={item.what}
        href={item.href}
        button={item.button}
        closable={item.closable === true}
        postponed={item.postponed !== null}
        owner={item.owner}
        people={people}
        from={from}
      />
    </li>
  );
}

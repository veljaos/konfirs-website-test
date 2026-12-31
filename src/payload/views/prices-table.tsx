'use client';

import * as React from 'react';
import { Button, toast } from '@payloadcms/ui';
import type { PriceSheet, SheetItem, SheetRow } from '@/lib/prices/sheet';
import { readCell, readDay, writeCell } from '@/lib/prices/cells';
import { unusual } from '@/lib/prices/model';

/** One line on the screen: what is in the cells, as text, and what it came from. */
interface Line {
  key: string;
  id: number | null;
  item: SheetItem;
  regular: string;
  client: string;
  period: string;
  basis: string;
  from: string;
  upTo: string;
  plan: string;
  validFrom: string;
  validUntil: string;
  trial: boolean;
  removed: boolean;
  message: string | null;
}

type Column = 'regular' | 'client' | 'validFrom' | 'validUntil';
const COLUMNS: Column[] = ['regular', 'client', 'validFrom', 'validUntil'];

const PERIODS = [
  ['once', 'jednokratno'],
  ['month', 'mesečno'],
  ['year', 'godišnje'],
] as const;
const BASES = [
  ['each', 'po osobi ili komadu, od'],
  ['group', 'cela grupa, do'],
  ['onsite', 'obuka u firmi, do'],
] as const;

const dan = (value: string | null) => (value ? `${value.split('-').reverse().join('.')}.` : '');

function lineOf(row: SheetRow, item: SheetItem): Line {
  return {
    key: `p${String(row.id)}`,
    id: row.id,
    item,
    regular: writeCell({ kind: row.kind as never, amount: row.amount }),
    client: writeCell({
      kind: row.clientKind as never,
      amount: row.clientAmount,
      percent: row.clientPercent,
      free: row.clientFree,
    }),
    period: row.period,
    basis: row.basis,
    from: String(row.from),
    upTo: row.upTo === null ? '' : String(row.upTo),
    plan: row.plan === null ? '' : String(row.plan),
    validFrom: dan(row.validFrom),
    validUntil: dan(row.validUntil),
    trial: row.trial,
    removed: false,
    message: null,
  };
}

const content = (line: Line) => JSON.stringify({ ...line, key: '', id: 0, item: '', message: '' });

/** What a line says, for the server; or the reason it cannot be read. */
function valuesOf(line: Line): { values: Record<string, unknown> } | { wrong: string } {
  const regular = readCell(line.regular);
  if (!regular) return { wrong: `Redovna cena „${line.regular}” se ne razume.` };
  const client = readCell(line.client, true);
  if (!client) return { wrong: `Cena za klijente „${line.client}” se ne razume.` };
  const from = line.basis === 'each' ? Number(line.from || '1') : 1;
  if (!Number.isInteger(from) || from < 1)
    return { wrong: 'Broj „od koliko” je ceo broj, najmanje 1.' };
  const upTo = line.basis === 'each' || line.upTo === '' ? null : Number(line.upTo);
  if (upTo !== null && (!Number.isInteger(upTo) || upTo < 1)) {
    return { wrong: 'Broj „do koliko” je ceo broj, najmanje 1.' };
  }
  const days: Record<string, string | null> = {};
  for (const name of ['validFrom', 'validUntil'] as const) {
    const day = line[name].trim() === '' ? null : readDay(line[name]);
    if (line[name].trim() !== '' && !day)
      return { wrong: `Datum „${line[name]}” pišite kao 01.02.2027.` };
    days[name] = day ? `${day}T00:00:00.000Z` : null;
  }
  return {
    values: {
      kind: regular.kind,
      amount: regular.amount,
      period: line.period,
      clientKind: client.kind,
      clientAmount: client.amount,
      clientPercent: client.percent,
      clientFree: client.free,
      basis: line.basis,
      from,
      upTo,
      plan: line.plan === '' ? null : Number(line.plan),
      ...days,
      trial: line.trial,
    },
  };
}

const box: React.CSSProperties = {
  width: '100%',
  padding: '0.35rem 0.5rem',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: '0.2rem',
  background: 'var(--theme-input-bg)',
  color: 'var(--theme-text)',
  font: 'inherit',
};
const cell: React.CSSProperties = { padding: '0.25rem 0.35rem', verticalAlign: 'middle' };
const head: React.CSSProperties = {
  ...cell,
  textAlign: 'left',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  position: 'sticky',
  top: 0,
  background: 'var(--theme-bg)',
};

export function PriceSheetTable({
  sheet,
  only,
  canSave,
  open,
}: {
  sheet: PriceSheet;
  only: string | null;
  canSave: boolean;
  open: boolean;
}) {
  const start = React.useMemo(() => {
    const items = new Map(sheet.items.map((item) => [item.key, item]));
    return sheet.rows.flatMap((row) => {
      const item = items.get(`${row.item.relationTo}:${String(row.item.value)}`);
      return item ? [lineOf(row, item)] : [];
    });
  }, [sheet]);
  const [lines, setLines] = React.useState(start);
  const [saved, setSaved] = React.useState(
    () => new Map(start.map((line) => [line.key, content(line)])),
  );
  const [group, setGroup] = React.useState('');
  const [words, setWords] = React.useState('');
  const [item, setItem] = React.useState(only);
  const [busy, setBusy] = React.useState(false);
  const fresh = React.useRef(0);
  const table = React.useRef<HTMLTableElement>(null);

  const changed = lines.filter((line) => saved.get(line.key) !== content(line));

  React.useEffect(() => {
    if (changed.length === 0) return;
    const stay = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', stay);
    return () => {
      window.removeEventListener('beforeunload', stay);
    };
  }, [changed.length]);

  const asked = words.trim().toLocaleLowerCase('sr-Latn');
  const shown = sheet.items
    .filter(
      (one) =>
        (!item || one.key === item) &&
        (!group || one.group === group) &&
        (!asked || one.name.toLocaleLowerCase('sr-Latn').includes(asked)),
    )
    .map((one) => ({ item: one, lines: lines.filter((line) => line.item.key === one.key) }));
  const order = shown.flatMap((one) => one.lines.map((line) => line.key));

  const set = (key: string, part: Partial<Line>) => {
    setLines((all) =>
      all.map((line) => (line.key === key ? { ...line, message: null, ...part } : line)),
    );
  };

  const add = (one: SheetItem) => {
    fresh.current += 1;
    const first = lines.find((line) => line.item.key === one.key);
    setLines((all) => [
      ...all,
      {
        key: `n${String(fresh.current)}`,
        id: null,
        item: one,
        regular: '',
        client: '',
        period: first?.period ?? 'once',
        basis: 'each',
        from: '1',
        upTo: '',
        plan: '',
        validFrom: '',
        validUntil: '',
        trial: false,
        removed: false,
        message: null,
      },
    ]);
  };

  /** Enter and the arrows move down the column, as in a spreadsheet. */
  const move = (event: React.KeyboardEvent<HTMLInputElement>, key: string, column: Column) => {
    const step = event.key === 'ArrowUp' ? -1 : ['ArrowDown', 'Enter'].includes(event.key) ? 1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = order[order.indexOf(key) + step];
    if (!next) return;
    const input = table.current?.querySelector<HTMLInputElement>(`[data-cell="${next}-${column}"]`);
    input?.focus();
    input?.select();
  };

  /** A block copied from a spreadsheet lands on the rows below and the columns to the right. */
  const paste = (event: React.ClipboardEvent<HTMLInputElement>, key: string, column: Column) => {
    const text = event.clipboardData.getData('text/plain').replace(/\r/g, '').replace(/\n$/, '');
    if (!/[\n\t]/.test(text)) return;
    event.preventDefault();
    const at = order.indexOf(key);
    const first = COLUMNS.indexOf(column);
    const parts = new Map<string, Partial<Line>>();
    text.split('\n').forEach((row, down) => {
      const target = order[at + down];
      if (!target) return;
      const part: Partial<Line> = { message: null };
      row.split('\t').forEach((value, right) => {
        const name = COLUMNS[first + right];
        if (name) part[name] = value.trim();
      });
      parts.set(target, part);
    });
    setLines((all) =>
      all.map((line) => (parts.has(line.key) ? { ...line, ...parts.get(line.key) } : line)),
    );
  };

  const save = async () => {
    const wrong = new Map<string, string>();
    const send = [];
    for (const line of changed) {
      if (line.removed) {
        if (line.id !== null) send.push({ key: line.key, id: line.id, remove: true });
        continue;
      }
      const read = valuesOf(line);
      if ('wrong' in read) {
        wrong.set(line.key, read.wrong);
        continue;
      }
      const ask = unusual(read.values as never);
      if (ask && !window.confirm(`${line.item.name}: ${ask}\n\nDa li ste sigurni?`)) {
        wrong.set(line.key, `${ask} Nije sačuvano.`);
        continue;
      }
      send.push({
        key: line.key,
        ...(line.id === null
          ? { item: { relationTo: line.item.relationTo, value: line.item.id } }
          : { id: line.id }),
        values: read.values,
        sure: Boolean(ask),
      });
    }

    let answers: { key: string; state: string; id?: number; message?: string }[] = [];
    if (send.length > 0) {
      setBusy(true);
      const answer = await fetch('/api/cene', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rows: send }),
      }).catch(() => null);
      setBusy(false);
      const body = (await answer?.json().catch(() => null)) as {
        rows?: typeof answers;
        error?: string;
      } | null;
      if (!answer?.ok || !body?.rows) {
        toast.error(body?.error ?? 'Nije sačuvano. Pokušajte ponovo.');
        return;
      }
      answers = body.rows;
    }

    const by = new Map(answers.map((one) => [one.key, one]));
    const next = lines.flatMap((line) => {
      const said = by.get(line.key);
      if (line.removed && (line.id === null || said?.state === 'removed')) return [];
      const message = wrong.get(line.key) ?? (said?.state === 'saved' ? null : said?.message);
      return [{ ...line, id: said?.id ?? line.id, message: message ?? null }];
    });
    setLines(next);
    setSaved((old) => {
      const now = new Map(old);
      for (const line of next)
        if (by.get(line.key)?.state === 'saved') now.set(line.key, content(line));
      return now;
    });
    const good = answers.filter((one) => one.state === 'saved' || one.state === 'removed').length;
    const bad = wrong.size + answers.length - good;
    if (good > 0) toast.success(`Sačuvano redova: ${String(good)}`);
    if (bad > 0) toast.error(`Nije sačuvano redova: ${String(bad)}. Razlog piše ispod svakog.`);
  };

  const input = (line: Line, column: Column, label: string, hint: string) => (
    <input
      aria-label={`${label}, ${line.item.name}`}
      data-cell={`${line.key}-${column}`}
      style={box}
      value={line[column]}
      placeholder={hint}
      disabled={line.removed || !canSave}
      onChange={(event) => {
        set(line.key, { [column]: event.target.value });
      }}
      onKeyDown={(event) => {
        move(event, line.key, column);
      }}
      onPaste={(event) => {
        paste(event, line.key, column);
      }}
    />
  );

  return (
    <div>
      <p style={{ maxWidth: '46rem', marginBottom: '0.5rem' }}>
        Sve se piše bez PDV-a. U polje za cenu se upisuje broj, ili „od 25.000”, „uključeno”, „na
        upit” ili „/” kada ne postoji. Prazno piše „Na upit” i ne može da se kupi. Za klijente može
        i „10 %” i „besplatno do 1”, a prazno znači da je cena ista.
      </p>
      <p style={{ maxWidth: '46rem', marginBottom: '1rem', opacity: 0.8 }}>
        {open
          ? 'Sajt je otvoren, pa se probne cene ne vide: stoje kao da su prazne.'
          : 'Sajt je zatvoren za Google, pa se probne cene vide, sa oznakom „probna”.'}
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <label style={{ minWidth: '16rem' }}>
          Proizvod
          <select
            style={box}
            value={group}
            onChange={(event) => {
              setGroup(event.target.value);
              setItem(null);
            }}
          >
            <option value="">Svi</option>
            {sheet.groups.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label style={{ minWidth: '16rem' }}>
          Traži po nazivu
          <input
            style={box}
            value={words}
            onChange={(event) => {
              setWords(event.target.value);
              setItem(null);
            }}
          />
        </label>
        {item ? (
          <Button
            buttonStyle="secondary"
            onClick={() => {
              setItem(null);
            }}
          >
            Prikaži sve cene
          </Button>
        ) : null}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table ref={table} style={{ borderCollapse: 'collapse', width: '100%', minWidth: '72rem' }}>
          <thead>
            <tr>
              <th style={{ ...head, width: '20%' }}>Šta</th>
              <th style={{ ...head, width: '19%' }}>Za koliko</th>
              <th style={{ ...head, width: '12%' }}>Redovna cena</th>
              <th style={{ ...head, width: '12%' }}>Za klijente</th>
              <th style={{ ...head, width: '9%' }}>Plaća se</th>
              <th style={{ ...head, width: '9%' }}>Važi od</th>
              <th style={{ ...head, width: '9%' }}>Važi do</th>
              <th style={{ ...head, width: '4%' }}>Probna</th>
              <th style={head}>
                <span className="visually-hidden">Brisanje reda</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ item: one, lines: mine }, index) => (
              <React.Fragment key={one.key}>
                {one.group !== shown[index - 1]?.item.group ? (
                  <tr>
                    <th colSpan={9} style={{ ...cell, textAlign: 'left', paddingTop: '1.25rem' }}>
                      {one.group}
                    </th>
                  </tr>
                ) : null}
                {mine.map((line, at) => (
                  <React.Fragment key={line.key}>
                    <tr
                      data-item={one.key}
                      style={{
                        borderTop: at === 0 ? '1px solid var(--theme-elevation-100)' : undefined,
                        opacity: line.removed ? 0.45 : 1,
                        background:
                          saved.get(line.key) === content(line)
                            ? undefined
                            : 'var(--theme-warning-50)',
                      }}
                    >
                      <td style={cell}>
                        {at === 0 ? (
                          <>
                            <a href={`/admin/collections/${one.relationTo}/${String(one.id)}`}>
                              {one.name}
                            </a>
                            <br />
                            <small style={{ opacity: 0.7 }}>{one.sort}</small>
                          </>
                        ) : null}
                      </td>
                      <td style={cell}>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <select
                            aria-label={`Za šta važi, ${one.name}`}
                            style={box}
                            value={line.basis}
                            disabled={line.removed || !canSave}
                            onChange={(event) => {
                              set(line.key, { basis: event.target.value });
                            }}
                          >
                            {BASES.map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                          <input
                            aria-label={`Broj, ${one.name}`}
                            inputMode="numeric"
                            style={{ ...box, width: '4rem' }}
                            value={line.basis === 'each' ? line.from : line.upTo}
                            disabled={line.removed || !canSave}
                            onChange={(event) => {
                              set(
                                line.key,
                                line.basis === 'each'
                                  ? { from: event.target.value }
                                  : { upTo: event.target.value },
                              );
                            }}
                          />
                        </div>
                        {one.plans.length > 0 ? (
                          <select
                            aria-label={`Paket, ${one.name}`}
                            style={{ ...box, marginTop: '0.25rem' }}
                            value={line.plan}
                            disabled={line.removed || !canSave}
                            onChange={(event) => {
                              set(line.key, { plan: event.target.value });
                            }}
                          >
                            <option value="">u svim paketima</option>
                            {one.plans.map((plan) => (
                              <option key={plan.id} value={String(plan.id)}>
                                samo u paketu {plan.name}
                              </option>
                            ))}
                          </select>
                        ) : null}
                      </td>
                      <td style={cell}>{input(line, 'regular', 'Redovna cena', 'na upit')}</td>
                      <td style={cell}>{input(line, 'client', 'Cena za klijente', 'ista')}</td>
                      <td style={cell}>
                        <select
                          aria-label={`Plaća se, ${one.name}`}
                          style={box}
                          value={line.period}
                          disabled={line.removed || !canSave}
                          onChange={(event) => {
                            set(line.key, { period: event.target.value });
                          }}
                        >
                          {PERIODS.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={cell}>{input(line, 'validFrom', 'Važi od', 'oduvek')}</td>
                      <td style={cell}>{input(line, 'validUntil', 'Važi do', 'i dalje')}</td>
                      <td style={{ ...cell, textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          aria-label={`Probna, ${one.name}`}
                          checked={line.trial}
                          disabled={line.removed || !canSave}
                          onChange={(event) => {
                            set(line.key, { trial: event.target.checked });
                          }}
                        />
                      </td>
                      <td style={{ ...cell, whiteSpace: 'nowrap' }}>
                        {canSave ? (
                          <button
                            type="button"
                            style={{ ...box, width: 'auto', cursor: 'pointer' }}
                            aria-label={`${line.removed ? 'Vrati red' : 'Obriši red'}, ${one.name}`}
                            onClick={() => {
                              set(line.key, { removed: !line.removed });
                            }}
                          >
                            {line.removed ? 'Vrati' : 'Obriši'}
                          </button>
                        ) : null}
                      </td>
                    </tr>
                    {line.message ? (
                      <tr>
                        <td />
                        <td
                          colSpan={8}
                          role="alert"
                          style={{ ...cell, color: 'var(--theme-error-600)' }}
                        >
                          {line.message}
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                ))}
                {canSave ? (
                  <tr>
                    <td style={cell}>{mine.length === 0 ? one.name : null}</td>
                    <td colSpan={8} style={cell}>
                      <button
                        type="button"
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          color: 'inherit',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          opacity: 0.75,
                        }}
                        onClick={() => {
                          add(one);
                        }}
                      >
                        Dodaj cenu: {one.name}
                      </button>
                    </td>
                  </tr>
                ) : null}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {shown.length === 0 ? <p>Nema stavki za ovaj izbor.</p> : null}

      {canSave ? (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            padding: '0.75rem 0',
            background: 'var(--theme-bg)',
            borderTop: '1px solid var(--theme-elevation-100)',
          }}
        >
          <Button disabled={busy || changed.length === 0} onClick={() => void save()}>
            {busy ? 'Čuvamo...' : 'Sačuvajte cene'}
          </Button>
          <span aria-live="polite">
            {changed.length === 0
              ? 'Sve je sačuvano.'
              : `Nesačuvanih redova: ${String(changed.length)}`}
          </span>
        </div>
      ) : (
        <p>Cene menja samo administrator.</p>
      )}
    </div>
  );
}

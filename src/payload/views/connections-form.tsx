'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@payloadcms/ui';
import type { ConnectionField, ConnectionService } from '@/lib/connections/services';
import type { FieldState } from '@/lib/connections/store';

interface Answer {
  message?: string;
  ask?: string;
  ok?: boolean;
  confirm?: boolean;
  until?: number;
}

const SOURCE = {
  admin: 'Koristi se ono što je upisano ovde.',
  env: 'Koristi se ono što stoji u .env na serveru.',
  none: 'Nije podešeno.',
} as const;

const box: React.CSSProperties = {
  width: '100%',
  padding: '0.5rem 0.75rem',
  border: '1px solid var(--theme-elevation-250)',
  borderRadius: '4px',
  background: 'var(--theme-input-bg)',
  color: 'inherit',
  font: 'inherit',
};

/** A closed field looks closed. */
const shut = (disabled: boolean): React.CSSProperties =>
  disabled ? { background: 'var(--theme-elevation-100)', cursor: 'not-allowed', opacity: 0.7 } : {};

const card: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: '8px',
  padding: '1.5rem',
  marginTop: '1.5rem',
};

const muted: React.CSSProperties = { opacity: 0.75, margin: 0, fontSize: '0.875rem' };

/** Every service, one card each. The fields open after the code is confirmed. */
export function ConnectionsForm({
  services,
  state,
  sources,
  confirmedUntil,
  closed,
}: {
  services: ConnectionService[];
  state: Record<string, FieldState>;
  sources: Record<string, 'admin' | 'env' | 'none'>;
  confirmedUntil: number | null;
  closed: string | null;
}) {
  const router = useRouter();
  const [until, setUntil] = useState(confirmedUntil);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [said, setSaid] = useState<Record<string, { ok: boolean; text: string }>>({});

  // The fields close by themselves when the ten minutes are over.
  useEffect(() => {
    if (!until) return;
    const timer = setTimeout(() => setUntil(null), Math.max(0, until - Date.now()));
    return () => clearTimeout(timer);
  }, [until]);

  const tell = (where: string, ok: boolean, text: string) =>
    setSaid((now) => ({ ...now, [where]: { ok, text } }));

  const send = async (where: string, body: Record<string, unknown>): Promise<boolean> => {
    setBusy(true);
    try {
      const response = await fetch('/api/veze', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const answer = (await response.json().catch(() => ({}))) as Answer;
      if (answer.confirm) setUntil(null);
      if (answer.ask) {
        if (window.confirm(answer.ask)) return await send(where, { ...body, sure: true });
        tell(where, false, 'Ništa nije promenjeno.');
        return false;
      }
      if (answer.until) {
        setUntil(answer.until);
        setSaid({});
        return true;
      }
      const ok = response.ok && answer.ok !== false;
      tell(where, ok, answer.message ?? 'Nije uspelo.');
      if (response.ok) router.refresh();
      return ok;
    } catch {
      tell(where, false, 'Server ne odgovara. Pokušajte ponovo.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const open = Boolean(until) && !closed;

  return (
    <>
      {closed ? (
        <p role="alert" style={{ ...card, background: 'var(--theme-warning-100)' }}>
          {closed}
        </p>
      ) : null}

      {!open && !closed ? (
        <form
          style={card}
          onSubmit={(event) => {
            event.preventDefault();
            void send('confirm', { action: 'confirm', code }).then(() => setCode(''));
          }}
        >
          <label htmlFor="veze-kod" style={{ display: 'block', fontWeight: 600 }}>
            Potvrdite još jednom kodom iz aplikacije za prijavu
          </label>
          <p style={{ ...muted, margin: '0.25rem 0 0.75rem' }}>
            Polja su posle toga otvorena deset minuta.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input
              id="veze-kod"
              style={{ ...box, width: '10rem' }}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              required
            />
            <Button type="submit" disabled={busy} margin={false}>
              Potvrdite
            </Button>
          </div>
          <Said said={said.confirm} />
        </form>
      ) : null}

      {services.map((service) => (
        <section key={service.id} style={card} aria-labelledby={`veza-${service.id}`}>
          <h2 id={`veza-${service.id}`} style={{ margin: 0, fontSize: '1.25rem' }}>
            {service.title}
          </h2>
          <p style={{ ...muted, marginTop: '0.5rem' }}>{service.about}</p>
          {service.check ? (
            <p style={{ margin: '0.5rem 0 0' }}>
              <strong>{SOURCE[sources[service.id] ?? 'none']}</strong>
            </p>
          ) : null}

          {service.mode ? (
            <Mode
              key={state[service.mode.name]?.value ?? ''}
              service={service}
              value={state[service.mode.name]?.value ?? ''}
              disabled={!open || busy}
              onChoose={(value) =>
                send(
                  service.mode!.name,
                  value
                    ? { action: 'mode', service: service.id, value }
                    : { action: 'remove', name: service.mode!.name },
                )
              }
              said={said[service.mode.name]}
            />
          ) : null}

          {service.groups.map((group, index) => (
            <div key={group.title ?? index} style={{ marginTop: '1.25rem' }}>
              {group.title ? (
                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>{group.title}</h3>
              ) : null}
              {group.fields.map((field) => (
                <Field
                  key={`${field.name}-${state[field.name]?.enteredAt ?? ''}`}
                  field={field}
                  state={state[field.name]}
                  disabled={!open || busy}
                  said={said[field.name]}
                  onSave={(value) => send(field.name, { action: 'save', name: field.name, value })}
                  onRemove={() => send(field.name, { action: 'remove', name: field.name })}
                />
              ))}
            </div>
          ))}

          {service.check ? (
            <div style={{ marginTop: '1rem' }}>
              <Button
                buttonStyle="secondary"
                margin={false}
                disabled={!open || busy}
                onClick={() => void send(service.id, { action: 'check', service: service.id })}
              >
                Proverite vezu
              </Button>
              <Said said={said[service.id]} />
            </div>
          ) : null}
        </section>
      ))}
    </>
  );
}

function Said({ said }: { said?: { ok: boolean; text: string } }) {
  if (!said) return null;
  return (
    <p
      role="status"
      style={{
        margin: '0.5rem 0 0',
        color: said.ok ? 'var(--theme-success-600)' : 'var(--theme-error-600)',
      }}
    >
      {said.text}
    </p>
  );
}

function Mode({
  service,
  value,
  disabled,
  onChoose,
  said,
}: {
  service: ConnectionService;
  value: string;
  disabled: boolean;
  onChoose: (value: string) => Promise<boolean>;
  said?: { ok: boolean; text: string };
}) {
  const mode = service.mode!;
  // One way to do it is a sentence, not a choice.
  if (mode.options.length === 1) {
    return (
      <p style={{ margin: '0.75rem 0 0' }}>
        {mode.label}: <strong>{mode.options[0]!.label}</strong>
      </p>
    );
  }
  return (
    <div style={{ marginTop: '1rem' }}>
      <label htmlFor={mode.name} style={{ display: 'block', marginBottom: '0.25rem' }}>
        {mode.label}
      </label>
      <select
        id={mode.name}
        style={{ ...box, ...shut(disabled), width: 'auto', minWidth: '16rem' }}
        value={value}
        disabled={disabled}
        onChange={(event) => void onChoose(event.target.value)}
      >
        <option value="">Nije izabrano, važi .env na serveru</option>
        {mode.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Said said={said} />
    </div>
  );
}

function Field({
  field,
  state,
  disabled,
  said,
  onSave,
  onRemove,
}: {
  field: ConnectionField;
  state?: FieldState;
  disabled: boolean;
  said?: { ok: boolean; text: string };
  onSave: (value: string) => Promise<boolean>;
  onRemove: () => Promise<boolean>;
}) {
  const [value, setValue] = useState(field.secret ? '' : (state?.value ?? ''));
  const changed = field.secret ? value !== '' : value !== (state?.value ?? '');
  const shared = {
    id: field.name,
    value,
    disabled,
    // A password manager would offer to remember a key that must not leave.
    autoComplete: 'off',
    spellCheck: false,
    'aria-describedby': `${field.name}-stanje`,
  };

  const note = !state?.entered
    ? field.fallback
      ? `Prazno znači ${field.fallback}`
      : 'Nije upisano.'
    : state.unreadable
      ? 'Upisano je, ali ne može da se pročita, jer je ključ na serveru promenjen. Upišite ponovo.'
      : `${
          field.secret
            ? state.lastFour
              ? `Upisano je, završava se na ${state.lastFour}.`
              : 'Upisano je.'
            : 'Upisano je.'
        } ${state.byName ?? ''}, ${state.enteredAt ?? ''}`;

  return (
    <form
      style={{ marginBottom: '1rem' }}
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(value).then((ok) => {
          if (ok && field.secret) setValue('');
        });
      }}
    >
      <label htmlFor={field.name} style={{ display: 'block', marginBottom: '0.25rem' }}>
        {field.label}
      </label>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        {field.long ? (
          <textarea
            {...shared}
            rows={3}
            style={{ ...box, ...shut(disabled) }}
            onChange={(event) => setValue(event.target.value)}
          />
        ) : (
          <input
            {...shared}
            type={field.secret ? 'password' : 'text'}
            {...(field.secret ? { autoComplete: 'new-password' } : {})}
            placeholder={field.secret && state?.entered ? 'Upišite nov da zamenite postojeći' : ''}
            style={{ ...box, ...shut(disabled) }}
            onChange={(event) => setValue(event.target.value)}
          />
        )}
        <Button type="submit" size="medium" margin={false} disabled={disabled || !changed}>
          Sačuvajte
        </Button>
        {state?.entered ? (
          <Button
            buttonStyle="secondary"
            size="medium"
            margin={false}
            disabled={disabled}
            aria-label={`Obrišite: ${field.label}`}
            onClick={() => {
              if (window.confirm(`Da li da obrišem: ${field.label}?`)) void onRemove();
            }}
          >
            Obrišite
          </Button>
        ) : null}
      </div>
      <p id={`${field.name}-stanje`} style={{ ...muted, marginTop: '0.25rem' }}>
        {note}
      </p>
      <Said said={said} />
    </form>
  );
}

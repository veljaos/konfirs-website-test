'use client';

import * as React from 'react';
import { Download } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import type { DocumentField } from '@/lib/documents/envelope';
import { HEADER, HEADER_NAMES } from '@/lib/documents/header';
import { checkPib } from '@/lib/forms/pib';

/**
 * The form in front of a generated document.
 *
 * It posts to the route rather than to a server action, because what comes
 * back is a file: the browser is handed the bytes and saves them, and
 * nothing the visitor typed is kept on our side.
 *
 * A refusal is shown as one sentence. The engine's own words name fields
 * and codes that mean nothing to a reader, so they stay in the server log.
 *
 * The questions come in two groups: the head of the document, which is the
 * visitor's own company, and what this particular document says. The
 * document belongs to them, so it carries their letterhead and their number,
 * not ours.
 */
export function GenerateDocumentForm({
  action,
  fields,
  labels,
}: {
  action: string;
  fields: DocumentField[];
  labels: {
    submit: string;
    working: string;
    failed: string;
    unavailable: string;
    required: string;
    yourCompany: string;
    yourCompanyHint: string;
    theDocument: string;
    pibInvalid: string;
    mbInvalid: string;
  };
}) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  /*
   * The two numbers that can be wrong in a way the form can see.
   *
   * A PIB is nine digits with a check digit, so a typo in one of them is
   * caught here rather than on a printed document somebody has already
   * signed. A matični broj is eight digits and nothing else. Both are
   * checked when the field is left, not as the reader types: an error that
   * appears on the third digit of nine is an error about nothing.
   */
  const [invalid, setInvalid] = React.useState<Record<string, string>>({});

  const checkNumber = (name: string, value: string) => {
    const clean = value.trim();
    let message: string | null = null;
    if (clean) {
      if (name === HEADER.pib) {
        const verdict = checkPib(clean);
        if (!verdict.wellFormed || !verdict.checksumOk) message = labels.pibInvalid;
      } else if (name === HEADER.mb && !/^\d{8}$/.test(clean)) {
        message = labels.mbInvalid;
      }
    }
    setInvalid((was) => {
      const next = { ...was };
      if (message) next[name] = message;
      else delete next[name];
      return next;
    });
  };
  // The date field opens on today, because that is the answer nearly every
  // time. It is a plain default, so it can be typed over.
  const today = React.useMemo(
    () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Belgrade' }).format(new Date()),
    [],
  );

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    // The two numbers again, in case the reader never left the field.
    const data = new FormData(form);
    for (const name of [HEADER.pib, HEADER.mb]) {
      checkNumber(name, String(data.get(name) ?? ''));
    }
    const pib = String(data.get(HEADER.pib) ?? '').trim();
    const mb = String(data.get(HEADER.mb) ?? '').trim();
    const pibBad = pib ? !checkPib(pib).checksumOk : false;
    const mbBad = mb ? !/^\d{8}$/.test(mb) : false;
    if (pibBad || mbBad) {
      setError(pibBad ? labels.pibInvalid : labels.mbInvalid);
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const response = await fetch(action, { method: 'POST', body: new FormData(form) });
      if (!response.ok) {
        const reason = await response.text();
        setError(
          response.status === 503 || reason === 'engine-not-configured'
            ? labels.unavailable
            : response.status === 422
              ? labels.required
              : labels.failed,
        );
        return;
      }

      const blob = await response.blob();
      const name = /filename\*=UTF-8''([^;]+)/.exec(
        response.headers.get('content-disposition') ?? '',
      );
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = name?.[1] ? decodeURIComponent(name[1]) : 'dokument.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(href);
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(false);
    }
  };

  const one = (field: DocumentField) => {
    const checked = field.name === HEADER.pib || field.name === HEADER.mb;
    return (
      <Field
        key={field.name}
        id={`doc-${field.name}`}
        label={field.label}
        hint={field.hint}
        error={invalid[field.name]}
        required={field.required}
      >
        {(props) =>
          field.kind === 'textarea' ? (
            <Textarea {...props} name={field.name} rows={4} />
          ) : (
            <Input
              {...props}
              name={field.name}
              type={field.kind === 'date' ? 'date' : 'text'}
              inputMode={field.kind === 'number' || checked ? 'decimal' : undefined}
              defaultValue={field.name === 'dokument_datum' ? today : undefined}
              onBlur={
                checked
                  ? (event) => {
                      checkNumber(field.name, event.currentTarget.value);
                    }
                  : undefined
              }
            />
          )
        }
      </Field>
    );
  };

  // The head of the document and the document itself are two different
  // things to answer, so they are asked as two groups rather than as one
  // long column: the first is about the visitor's company, the second about
  // what this particular document says.
  const head = fields.filter((field) => HEADER_NAMES.includes(field.name));
  const rest = fields.filter((field) => !HEADER_NAMES.includes(field.name));

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-8" noValidate>
      {head.length ? (
        <fieldset className="flex flex-col gap-5 border-0 p-0">
          <legend className="text-fg text-lg font-medium">{labels.yourCompany}</legend>
          <p className="text-fg-muted -mt-2 max-w-[65ch] text-sm">{labels.yourCompanyHint}</p>
          {head.map(one)}
        </fieldset>
      ) : null}

      <fieldset className="flex flex-col gap-5 border-0 p-0">
        {head.length ? (
          <legend className="text-fg text-lg font-medium">{labels.theDocument}</legend>
        ) : null}
        {rest.map(one)}
      </fieldset>

      {error ? (
        <Alert tone="warning">
          <p>{error}</p>
        </Alert>
      ) : null}

      <div>
        <Button type="submit" size="hero" disabled={busy}>
          <Download aria-hidden />
          {busy ? labels.working : labels.submit}
        </Button>
      </div>
    </form>
  );
}

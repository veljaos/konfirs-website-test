'use client';

import * as React from 'react';
import { Download } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { DateInput } from '@/components/ui/date-input';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { DocumentPreview, type PreviewDocument } from '@/components/documents/document-preview';
import {
  asked,
  warnings,
  type Answers,
  type DocumentCheck,
  type DocumentField,
} from '@/lib/documents/compose';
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
  document: paper,
  checks,
  labels,
}: {
  action: string;
  fields: DocumentField[];
  /** The template, for the preview beside the form. */
  document: PreviewDocument;
  checks: DocumentCheck[];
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
    choose: string;
    optional: string;
    check: string;
    preview: string;
    previewNote: string;
    previewPage: string;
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

  /*
   * What has been answered so far. The inputs keep their own values and post
   * themselves; this is a copy, for what depends on an answer: which
   * questions are left, what looks like a mistake, and the preview.
   */
  const [answers, setAnswers] = React.useState<Answers>({ dokument_datum: today });
  const open = asked(fields, answers);
  const doubts = warnings(checks, answers);
  const heard = (event: React.FormEvent<HTMLFormElement>) => {
    const { name, value } = event.target as HTMLInputElement;
    if (name) setAnswers((was) => ({ ...was, [name]: value }));
  };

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
        warning={doubts[field.name]}
        required={field.required}
        optionalLabel={labels.optional}
      >
        {(props) =>
          field.kind === 'textarea' ? (
            <Textarea
              {...props}
              name={field.name}
              rows={3}
              defaultValue={answers[field.name] ?? ''}
            />
          ) : field.kind === 'select' ? (
            <Select {...props} name={field.name} defaultValue={answers[field.name] ?? ''}>
              <option value="">{labels.choose}</option>
              {(field.options ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          ) : field.kind === 'date' ? (
            <DateInput {...props} name={field.name} defaultValue={answers[field.name] ?? ''} />
          ) : (
            <Input
              {...props}
              name={field.name}
              inputMode={
                field.kind === 'number' || field.kind === 'amount' || checked
                  ? 'decimal'
                  : undefined
              }
              defaultValue={answers[field.name] ?? ''}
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
  // things to answer, so they are asked as separate groups rather than as
  // one long column: the first is about the visitor's company, the others
  // about what this particular document says, under the template's headings.
  const head = open.filter((field) => HEADER_NAMES.includes(field.name));
  const rest = open.filter((field) => !HEADER_NAMES.includes(field.name));
  const groups: { heading: string; fields: DocumentField[] }[] = [];
  for (const field of rest) {
    const heading = field.group ?? (head.length ? labels.theDocument : '');
    const same = groups.find((group) => group.heading === heading);
    if (same) same.fields.push(field);
    else groups.push({ heading, fields: [field] });
  }

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form
        onSubmit={submit}
        onInput={heard}
        onChange={heard}
        className="flex flex-col gap-8"
        noValidate
      >
        {head.length ? (
          <fieldset className="flex flex-col gap-5 border-0 p-0">
            <legend className="text-fg mb-3 text-lg font-medium">{labels.yourCompany}</legend>
            <p className="text-fg-muted max-w-[65ch] text-sm">{labels.yourCompanyHint}</p>
            {head.map(one)}
          </fieldset>
        ) : null}

        {groups.map((group) => (
          <fieldset key={group.heading} className="flex flex-col gap-5 border-0 p-0">
            {group.heading ? (
              <legend className="text-fg mb-3 text-lg font-medium">{group.heading}</legend>
            ) : null}
            {group.fields.map(one)}
          </fieldset>
        ))}

        {Object.keys(doubts).length ? (
          <Alert tone="warning">
            <p>{labels.check}</p>
            <ul className="mt-2 list-disc ps-5">
              {Object.entries(doubts).map(([name, message]) => (
                <li key={name}>{message}</li>
              ))}
            </ul>
          </Alert>
        ) : null}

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

      <section className="lg:sticky lg:top-24">
        <h3 className="text-fg m-0 text-lg font-medium">{labels.preview}</h3>
        <p className="text-fg-muted mt-1 mb-4 text-sm">{labels.previewNote}</p>
        <div
          className="lg:max-h-[calc(100vh-14rem)] lg:overflow-y-auto"
          tabIndex={0}
          role="group"
          aria-label={labels.preview}
        >
          <DocumentPreview
            document={paper}
            answers={answers}
            today={today}
            labels={{ page: labels.previewPage }}
          />
        </div>
      </section>
    </div>
  );
}

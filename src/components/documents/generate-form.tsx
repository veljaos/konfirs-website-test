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
  problemOf,
  problemsIn,
  problemWhileTyping,
  warnings,
  type Answers,
  type DocumentCheck,
  type DocumentField,
  type Problem,
} from '@/lib/documents/compose';
import { HEADER, HEADER_NAMES } from '@/lib/documents/header';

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
  holidays,
  labels,
}: {
  action: string;
  fields: DocumentField[];
  /** The template, for the preview beside the form. */
  document: PreviewDocument;
  checks: DocumentCheck[];
  /** The holidays of the calendar, for the working days of a leave. */
  holidays: string[];
  labels: {
    submit: string;
    working: string;
    failed: string;
    unavailable: string;
    required: string;
    yourCompany: string;
    yourCompanyHint: string;
    theDocument: string;
    spent: string;
    /** One sentence for each way an answer can be wrong. */
    problems: Record<Problem, string>;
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
   * What is wrong with an answer, under its field.
   *
   * Said at once where no further key can help, a letter in an amount or a
   * PIB that does not add up, and otherwise when the field is left: an error
   * on the third figure of nine is an error about nothing.
   */
  const [invalid, setInvalid] = React.useState<Partial<Record<string, Problem>>>({});
  const mark = (name: string, problem: Problem | null) => {
    setInvalid((was) => {
      if ((was[name] ?? null) === problem) return was;
      const next = { ...was };
      if (problem) next[name] = problem;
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
  const free = React.useMemo(() => new Set(holidays), [holidays]);
  const doubts = warnings(checks, answers, free);
  const heard = (event: React.FormEvent<HTMLFormElement>) => {
    const { name, value } = event.target as HTMLInputElement;
    if (!name) return;
    setAnswers((was) => ({ ...was, [name]: value }));
    const field = fields.find((one) => one.name === name);
    if (field) mark(name, problemWhileTyping(field, value));
  };
  const left = (event: React.FocusEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLElement).id.replace(/^doc-/, '');
    const field = open.find((one) => one.name === name);
    const typed = answers[name] ?? '';
    // An empty field that was only passed through is not a mistake yet.
    if (field && typed.trim()) mark(name, problemOf(field, typed));
  };

  /** Mark what is wrong, and put the reader on the first of it. */
  const refuse = (form: HTMLFormElement, wrong: Partial<Record<string, Problem>>) => {
    setInvalid(wrong);
    setError(labels.required);
    const first = [...form.querySelectorAll<HTMLElement>('[id^="doc-"]')].find(
      (one) => wrong[one.id.replace(/^doc-/, '')],
    );
    first?.focus();
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    const wrong = problemsIn(fields, answers);
    if (Object.keys(wrong).length) {
      refuse(form, wrong);
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const response = await fetch(action, { method: 'POST', body: new FormData(form) });
      if (!response.ok) {
        if (response.status === 422) {
          // The server read the answers by the same rule and still said no:
          // a page left open over a change of the document, for one.
          const told = (await response.json().catch(() => null)) as {
            fields?: Partial<Record<string, Problem>>;
          } | null;
          refuse(form, told?.fields ?? {});
          return;
        }
        setError(
          response.status === 503
            ? labels.unavailable
            : response.status === 402
              ? labels.spent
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
    const problem = invalid[field.name];
    return (
      <Field
        key={field.name}
        id={`doc-${field.name}`}
        label={field.label}
        hint={field.hint}
        error={problem ? labels.problems[problem] : undefined}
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
                checked || field.kind === 'year'
                  ? 'numeric'
                  : field.kind === 'number' || field.kind === 'amount'
                    ? 'decimal'
                    : undefined
              }
              defaultValue={answers[field.name] ?? ''}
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
        onBlur={left}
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

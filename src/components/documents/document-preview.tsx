import * as React from 'react';
import {
  compose,
  headOf,
  printable,
  readTable,
  type Answers,
  type DocumentBlock,
  type DocumentField,
  type WrittenBlock,
} from '@/lib/documents/compose';

export interface PreviewDocument {
  fields: DocumentField[];
  body: DocumentBlock[];
  letterhead: boolean;
  company?: boolean;
}

/** What stands where an answer is still missing. */
const BLANK = '\u2026\u2026\u2026';

/**
 * The document as it reads so far.
 *
 * The same composer writes the PDF, so the words are the ones that will be
 * printed; the pages, the typeface and the room for a signature are the
 * engine's and are not imitated here. It is made in the browser, so looking
 * at it sends nothing anywhere and uses up no free document.
 */
export function DocumentPreview({
  document,
  answers,
  today,
  labels,
}: {
  document: PreviewDocument;
  answers: Answers;
  today: string;
  labels: { page: string };
}) {
  const head = headOf(answers, today);
  const blocks = numbered(compose(document, answers, BLANK));

  return (
    <div
      lang="sr-Latn"
      // The document is printed in Latin whatever the page is read in, and
      // this is what it will look like.
      translate="no"
      className="border-border rounded-[var(--radius-sm)] border bg-white p-5 text-[0.8125rem] leading-relaxed text-neutral-900 sm:p-8"
    >
      {document.letterhead ? (
        <div className="mb-5 border-b border-neutral-300 pb-3">
          <p className="m-0 font-semibold">{head.name || BLANK}</p>
          {head.lines.map((line, at) => (
            <p key={at} className="m-0 text-neutral-600">
              {line}
            </p>
          ))}
          <p className="m-0 mt-2 text-neutral-600">
            {head.number ? `Broj: ${head.number}, ` : ''}
            {printable(head.date, 'date')}
          </p>
        </div>
      ) : null}
      {blocks.map((block, at) => (
        <Part key={at} block={block} page={labels.page} />
      ))}
    </div>
  );
}

interface Counted extends WrittenBlock {
  count: number;
}

/** The numbers the engine will put in front, counted the way it counts. */
function numbered(blocks: WrittenBlock[]): Counted[] {
  let article = 0;
  let point = 0;
  return blocks.map((block) => {
    if (block.kind === 'article') article += 1;
    if (block.kind === 'point') point += 1;
    if (block.kind === 'title' || block.kind === 'page') point = 0;
    return { ...block, count: block.kind === 'article' ? article : point };
  });
}

function Part({ block, page }: { block: Counted; page: string }) {
  const lines = block.text.split('\n').filter((line) => line.trim());
  switch (block.kind) {
    case 'page':
      return (
        <p className="my-6 border-t border-dashed border-neutral-400 pt-2 text-center text-neutral-600">
          {page}
        </p>
      );
    case 'title':
      return (
        <p className="my-5 text-center font-semibold">
          {lines.map((line, at) => (
            <span key={at} className="block">
              {line}
            </span>
          ))}
        </p>
      );
    case 'number':
      return <p className="my-3 text-center">{lines.join(' ')}</p>;
    case 'article':
      return (
        <p className="mt-4 mb-1 text-center font-semibold">
          {lines.join(' ')}
          <span className="block">Član {block.count}.</span>
        </p>
      );
    case 'subsection':
      return <p className="my-3 text-center font-semibold">{block.text}</p>;
    case 'point':
      return (
        <p className="my-2 whitespace-pre-line">
          {block.count}. {block.text}
        </p>
      );
    case 'numbered-sub':
      return (
        <ol className="my-1 list-none ps-6">
          {lines.map((line, at) => (
            <li key={at}>
              {at + 1}) {line}
            </li>
          ))}
        </ol>
      );
    case 'dash':
      return <p className="my-1 ps-6 whitespace-pre-line">- {block.text}</p>;
    case 'table': {
      const table = readTable(block.text);
      return (
        <div
          className="my-3 overflow-x-auto"
          tabIndex={0}
          role="group"
          aria-label={table.columns[0]?.label}
        >
          <table className="w-full border-collapse text-start">
            <thead>
              <tr className="border-b border-neutral-500">
                {table.columns.map((column, at) => (
                  <th key={at} className={cell(column.right)}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, at) => (
                <tr
                  key={at}
                  className={`border-b border-neutral-200 ${row.sum ? 'font-semibold' : ''}`}
                >
                  {row.cells.map((text, place) => (
                    <td key={place} className={cell(table.columns[place]?.right)}>
                      {text || '\u00a0'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case 'signature':
      return <Signature role={block.role ?? ''} lines={lines} />;
    case 'signature-row':
      return (
        <div className="grid gap-x-8 sm:grid-cols-2">
          {lines.map((line, at) => {
            const [role = '', ...names] = line.split('|').map((one) => one.trim());
            return <Signature key={at} role={role} lines={names.filter(Boolean)} />;
          })}
        </div>
      );
    default:
      return <p className="my-2 whitespace-pre-line">{block.text}</p>;
  }
}

const cell = (right?: boolean) =>
  `px-1 py-1 align-top font-[inherit] ${right ? 'text-end' : 'text-start'}`;

function Signature({ role, lines }: { role: string; lines: string[] }) {
  return (
    <div className="mt-6">
      <p className="m-0 font-semibold">{role}</p>
      {lines.map((line, at) => (
        <p key={at} className="m-0">
          {line}
        </p>
      ))}
      <div className="mt-8 w-48 max-w-full border-t border-neutral-500" />
    </div>
  );
}

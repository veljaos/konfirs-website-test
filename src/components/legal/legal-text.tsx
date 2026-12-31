import type * as React from 'react';
import { readLegal, spans } from '@/lib/legal/text';

function Words({ text }: { text: string }): React.ReactNode {
  return spans(text).map((span, at) =>
    span.href ? (
      <a key={at} href={span.href}>
        {span.text}
      </a>
    ) : (
      span.text
    ),
  );
}

/** One article of a legal text: paragraphs, lists and tables. */
export function LegalText({ text, label }: { text: string; label: string }) {
  return readLegal(text).map((block, at) => {
    if (block.kind === 'text') {
      return (
        <p key={at}>
          <Words text={block.text} />
        </p>
      );
    }
    if (block.kind === 'list') {
      return (
        <ul key={at} className="list-disc">
          {block.items.map((item, index) => (
            <li key={index}>
              <Words text={item} />
            </li>
          ))}
        </ul>
      );
    }
    return (
      // Scrolls in itself, so on a narrow screen the page does not.
      <div key={at} className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
        <table>
          <thead>
            <tr>
              {block.head.map((cell, index) => (
                <th key={index} scope="col" className="min-w-36 align-bottom">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) => (
                  <td key={column} className="align-top">
                    <Words text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  });
}

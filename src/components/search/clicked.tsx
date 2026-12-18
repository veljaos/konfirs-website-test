'use client';

import * as React from 'react';

/**
 * A result, with the fact that somebody opened it written down.
 *
 * It is written onto the row the search itself made, which holds no
 * identifier of any kind: a path, a position and what sort of thing it was.
 * What it is for is the admin page, where a question that finds plenty and
 * is never opened is the ranking getting it wrong.
 *
 * `sendBeacon` rather than `fetch`, because the page is navigating away as
 * this fires and a fetch would be cancelled with it. Where the browser does
 * not have it, nothing is recorded, and nothing is delayed either: a click
 * nobody counted is still a click.
 */
export function ClickedResult({
  searchId,
  path,
  position,
  kind,
  children,
}: {
  searchId: string | null;
  path: string;
  position: number;
  kind: string;
  children: React.ReactNode;
}) {
  if (!searchId) return <>{children}</>;

  return (
    <span
      onClick={() => {
        const body = JSON.stringify({ id: searchId, path, position, kind });
        navigator.sendBeacon?.(
          '/api/pretraga/klik',
          new Blob([body], { type: 'application/json' }),
        );
      }}
    >
      {children}
    </span>
  );
}

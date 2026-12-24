import { HONEYPOT_FIELD, STARTED_AT_FIELD } from '@/lib/forms/anti-spam';

/**
 * The two anti-spam fields. The honeypot is hidden from everyone, including a
 * screen reader, because it is not a field a person should ever meet; the
 * timestamp says when the form reached the browser.
 */
export function Honeypot({ startedAt }: { startedAt: number }) {
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label translate="no" htmlFor={HONEYPOT_FIELD}>
          Website
        </label>
        <input
          id={HONEYPOT_FIELD}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <input type="hidden" name={STARTED_AT_FIELD} value={startedAt} />
    </>
  );
}

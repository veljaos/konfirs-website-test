import { cn } from '@/lib/cn';

export function ConsentCheckbox({
  id,
  label,
  error,
  privacyHref,
  privacyLabel,
  defaultChecked,
  name = 'consent',
  required = true,
}: {
  id: string;
  label: string;
  error?: string;
  privacyHref?: string;
  privacyLabel?: string;
  defaultChecked?: boolean;
  name?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required={required}
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'mt-1 size-5 shrink-0 rounded-[4px] border border-border-control accent-[var(--accent)]',
            error && 'border-danger',
          )}
        />
        <label htmlFor={id} className="text-sm">
          {label}
          {privacyHref && privacyLabel ? (
            <>
              {' '}
              <a href={privacyHref} className="text-accent-text underline underline-offset-4">
                {privacyLabel}
              </a>
            </>
          ) : null}
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="ms-8 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

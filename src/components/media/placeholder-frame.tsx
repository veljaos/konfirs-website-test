import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Stands in for a picture that has not arrived, at exactly the size the
 * picture will be, so nothing on the page moves when the file drops in. It
 * says its own code, because that code is how the file is asked for.
 */
export function PlaceholderFrame({
  code,
  width,
  height,
  note,
  className,
}: {
  code: string;
  width: number;
  height: number;
  note?: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={note ? `${code}: ${note}` : code}
      data-placeholder={code}
      className={cn(
        'border-border-control text-ink-muted bg-surface-sunken flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-5 text-center',
        className,
      )}
      style={{ maxWidth: width, aspectRatio: `${width} / ${height}` }}
    >
      <ImageIcon aria-hidden strokeWidth={1.5} className="size-6" />
      <span className="text-caption font-medium">{code}</span>
      {note ? <span className="text-caption max-w-[28ch] leading-snug">{note}</span> : null}
    </div>
  );
}

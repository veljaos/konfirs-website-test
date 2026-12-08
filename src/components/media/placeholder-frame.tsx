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
  /** Fit inside a box of a fixed height, exactly as the picture itself will. */
  fit = false,
}: {
  code: string;
  width: number;
  height: number;
  note?: string;
  className?: string;
  fit?: boolean;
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
      style={{
        maxWidth: fit ? `min(${width}px, 100%)` : width,
        aspectRatio: `${width} / ${height}`,
        ...(fit ? { maxHeight: '100%' } : {}),
      }}
    >
      <ImageIcon aria-hidden strokeWidth={1.5} className="size-6" />
      <span className="text-caption font-medium">{code}</span>
      {note ? <span className="text-caption max-w-[28ch] leading-snug">{note}</span> : null}
    </div>
  );
}

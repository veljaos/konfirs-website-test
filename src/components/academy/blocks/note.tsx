import { Info, TriangleAlert, Lightbulb } from 'lucide-react';
import { Prose } from '@/components/content/prose';
import { cn } from '@/lib/cn';

/**
 * A note in the margin of a lesson, in three tones.
 *
 * The tone is carried by an icon and a word as well as by a colour, because a
 * reader who cannot tell the colours apart still has to know which of the
 * three this is.
 */
export function LessonNote({
  tone,
  title,
  body,
  labels,
}: {
  tone: 'info' | 'warning' | 'example';
  title: string | null;
  body: unknown;
  labels: { info: string; warning: string; example: string };
}) {
  const Icon = tone === 'warning' ? TriangleAlert : tone === 'example' ? Lightbulb : Info;
  const label =
    tone === 'warning' ? labels.warning : tone === 'example' ? labels.example : labels.info;

  return (
    <aside
      className={cn(
        'my-6 rounded-lg border p-5',
        tone === 'warning' && 'border-warning bg-warning-soft',
        tone === 'example' && 'border-accent bg-accent-soft',
        tone === 'info' && 'border-border-control bg-surface-sunken',
      )}
    >
      <p className="text-small flex items-center gap-2 font-medium">
        <Icon aria-hidden className="size-4" />
        {title ?? label}
      </p>
      <div className="mt-2">
        <Prose content={body as never} anchors={false} />
      </div>
    </aside>
  );
}

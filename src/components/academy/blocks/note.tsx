import {
  Bookmark,
  Info,
  Lightbulb,
  MessageCircleQuestion,
  Scale,
  ShieldX,
  TriangleAlert,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { Prose } from '@/components/content/prose';
import { cn } from '@/lib/cn';

/** Every tone, with its icon and the message that names it. */
export const NOTE_TONES = {
  info: { icon: Info, label: 'noteInfo', look: 'plain' },
  warning: { icon: TriangleAlert, label: 'noteWarning', look: 'warning' },
  example: { icon: Lightbulb, label: 'noteExample', look: 'accent' },
  situation: { icon: MessageCircleQuestion, label: 'noteSituation', look: 'plain' },
  counterexample: { icon: ShieldX, label: 'noteCounterexample', look: 'plain' },
  mistake: { icon: Undo2, label: 'noteMistake', look: 'warning' },
  takeaway: { icon: Bookmark, label: 'noteTakeaway', look: 'accent' },
  reflection: { icon: Scale, label: 'noteReflection', look: 'plain' },
} as const satisfies Record<
  string,
  { icon: LucideIcon; label: string; look: 'plain' | 'warning' | 'accent' }
>;

export type NoteTone = keyof typeof NOTE_TONES;

export const noteTone = (value: unknown): NoteTone =>
  typeof value === 'string' && value in NOTE_TONES ? (value as NoteTone) : 'info';

/**
 * A note in a lesson, in eight tones.
 *
 * The tone is carried by an icon and a word as well as by a colour, because a
 * reader who cannot tell the colours apart still has to know which of them
 * this is.
 */
export function LessonNote({
  tone,
  title,
  body,
  label,
}: {
  tone: NoteTone;
  title: string | null;
  body: unknown;
  label: string;
}) {
  const { icon: Icon, look } = NOTE_TONES[tone];
  return (
    <aside
      className={cn(
        'my-6 rounded-lg border p-5',
        look === 'warning' && 'border-warning bg-warning-soft',
        look === 'accent' && 'border-accent bg-accent-soft',
        look === 'plain' && 'border-border-control bg-surface-sunken',
      )}
    >
      <p className="text-small flex items-center gap-2 font-medium">
        <Icon aria-hidden className="size-4" />
        {title ? `${label}: ${title}` : label}
      </p>
      <div className="mt-2">
        <Prose content={body as never} anchors={false} />
      </div>
    </aside>
  );
}

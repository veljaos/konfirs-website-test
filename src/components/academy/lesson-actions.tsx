'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * "Označi kao završeno", for a lesson with nothing to watch.
 *
 * A lesson whose video counts marks itself when the video is watched to
 * ninety per cent, so this button is drawn only where it is the reader's own
 * decision. It refreshes the page afterwards, because the sidebar's tick and
 * the progress bar both come from the server.
 */
export function MarkLessonDone({
  lessonId,
  done,
  nextHref,
}: {
  lessonId: string;
  done: boolean;
  nextHref: string | null;
}) {
  const t = useTranslations('academy');
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [marked, setMarked] = React.useState(done);

  if (marked) {
    return (
      <p className="text-success flex items-center gap-2 font-medium">
        <Check aria-hidden className="size-4" />
        {t('markedDone')}
      </p>
    );
  }

  return (
    <Button
      type="button"
      disabled={saving}
      onClick={() => {
        setSaving(true);
        void fetch('/api/akademija/napredak', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ lesson: lessonId, done: true }),
        })
          .then(() => {
            setMarked(true);
            router.refresh();
            if (nextHref) router.push(nextHref);
          })
          .catch(() => undefined)
          .finally(() => setSaving(false));
      }}
    >
      {t('markDone')}
    </Button>
  );
}

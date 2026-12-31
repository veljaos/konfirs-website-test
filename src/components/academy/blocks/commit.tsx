'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { answered, QuestionField } from '@/components/academy/question-field';
import type { ShownQuestion } from '@/lib/academy/exam/attempt';
import { askAbout } from './check';

const keyOf = (blockId: string) => `konfirs-odgovoreno:${blockId}`;
const noSubscribe = () => () => undefined;

function remembered(blockId: string): boolean {
  try {
    return window.localStorage.getItem(keyOf(blockId)) === '1';
  } catch {
    return false;
  }
}

/**
 * A question that is answered before anything is explained.
 *
 * The rest of the lesson opens once there is an answer. What was answered is
 * not kept anywhere: only that it was, and only in this browser, so nobody
 * is made to do it twice.
 */
export function LessonCommit({
  lessonId,
  blockId,
  question,
  children,
}: {
  lessonId: string;
  blockId: string;
  question: ShownQuestion;
  children: React.ReactNode;
}) {
  const t = useTranslations('academy');
  const before = React.useSyncExternalStore(
    noSubscribe,
    () => remembered(blockId),
    () => false,
  );
  const [value, setValue] = React.useState<unknown>(undefined);
  const [consequence, setConsequence] = React.useState<string | null>(null);
  const [given, setGiven] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const open = before || given;

  const commit = async () => {
    setBusy(true);
    const said = await askAbout<{ consequence: string | null }>({
      lesson: Number(lessonId),
      block: blockId,
      answer: value,
    });
    setBusy(false);
    setConsequence(said?.consequence ?? null);
    setGiven(true);
    try {
      window.localStorage.setItem(keyOf(blockId), '1');
    } catch {
      // Without storage it is asked again next time, which does no harm.
    }
  };

  return (
    <>
      <div className="border-accent bg-surface my-6 rounded-lg border p-5">
        <QuestionField question={question} value={value} onChange={setValue} disabled={given} />
        {open ? null : (
          <>
            <Button
              type="button"
              className="mt-4"
              disabled={busy || !answered(question, value)}
              onClick={() => void commit()}
            >
              {t('commitAnswer')}
            </Button>
            <p className="text-small text-ink-body mt-3">{t('commitHint')}</p>
          </>
        )}
        <div role="status" aria-live="polite">
          {given ? (
            <p className="mt-4 whitespace-pre-line">{consequence ?? t('commitThanks')}</p>
          ) : null}
        </div>
      </div>
      <div hidden={!open}>{children}</div>
    </>
  );
}

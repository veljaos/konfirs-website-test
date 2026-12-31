'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { askAbout } from './check';

export interface CaseSolution {
  solution: string;
  reasoning: string;
  misleadingDetail: string | null;
}

/** The solution of a case, however it was reached. */
export function SolutionText({ solution }: { solution: CaseSolution }) {
  const t = useTranslations('academy');
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="font-medium">{t('caseSolution')}</p>
        <p className="mt-1 whitespace-pre-line">{solution.solution}</p>
      </div>
      <div>
        <p className="font-medium">{t('caseReasoning')}</p>
        <p className="mt-1 whitespace-pre-line">{solution.reasoning}</p>
      </div>
      {solution.misleadingDetail ? (
        <div>
          <p className="font-medium">{t('caseMisleading')}</p>
          <p className="mt-1 whitespace-pre-line">{solution.misleadingDetail}</p>
        </div>
      ) : null}
    </div>
  );
}

/** A case to be worked out first and compared afterwards. */
export function CaseWork({ lessonId, blockId }: { lessonId: string; blockId: string }) {
  const t = useTranslations('academy');
  const id = React.useId();
  const [value, setValue] = React.useState('');
  const [solution, setSolution] = React.useState<CaseSolution | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const compare = async () => {
    setBusy(true);
    setFailed(false);
    const said = await askAbout<CaseSolution>({
      lesson: Number(lessonId),
      block: blockId,
      answer: value,
    });
    setBusy(false);
    if (said) setSolution(said);
    else setFailed(true);
  };

  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-medium">
        {t('caseYourSolution')}
      </label>
      <textarea
        id={id}
        rows={4}
        maxLength={5000}
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
        className="border-border-control bg-surface text-ink mt-2 w-full rounded-[var(--radius-sm)] border p-3"
      />
      {solution ? null : (
        <Button
          type="button"
          size="sm"
          className="mt-3"
          disabled={busy || !value.trim()}
          onClick={() => void compare()}
        >
          {t('caseShow')}
        </Button>
      )}
      <div role="status" aria-live="polite" className={solution ? 'mt-5' : undefined}>
        {failed ? <p className="mt-3">{t('checkFailed')}</p> : null}
        {solution ? <SolutionText solution={solution} /> : null}
      </div>
    </div>
  );
}

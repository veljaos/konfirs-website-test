import dev from '../../../fixtures/search-eval.json';
import holdout from '../../../fixtures/search-eval-holdout.json';

/**
 * Every question the search is measured with, both sets.
 *
 * Kept apart from the guard so that the guard is plain arithmetic, and kept
 * on the server: the admin asks `/api/pretraga/pitanja` rather than reading
 * the test questions into a browser.
 */
export const EVAL_QUESTIONS: string[] = [
  ...(dev.questions as { ask: string }[]),
  ...(holdout.questions as { ask: string }[]),
].map((one) => one.ask);

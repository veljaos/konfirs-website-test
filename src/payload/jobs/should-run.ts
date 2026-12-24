/**
 * Off during a build and in tests: both start Payload, and neither should
 * open a connection to the bank or download sixty megabytes from APR.
 * `RUN_JOBS=false` also turns them off on a machine that is only a copy.
 */
export function shouldRun(): boolean {
  if (process.env.RUN_JOBS === 'false') return false;
  if (process.env.NEXT_PHASE === 'phase-production-build') return false;
  if (process.env.NODE_ENV === 'test') return false;
  return true;
}

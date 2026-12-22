import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { clashWith } from '@/lib/search/eval-guard';
import { EVAL_QUESTIONS } from '@/lib/search/eval-questions';

export const dynamic = 'force-dynamic';

const STAFF = ['admin', 'editor'];

/**
 * Which of these questions the search is already measured with.
 *
 * Answers with the editor's own questions and not with the test's: whoever
 * writes the control set must be able to look at a page without reading
 * what the other set asks.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  const roles = (user as { roles?: string[] } | null)?.roles ?? [];
  if (!roles.some((role) => STAFF.includes(role))) {
    return NextResponse.json({ error: 'Nije dozvoljeno.' }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { questions?: unknown } | null;
  const questions = (Array.isArray(body?.questions) ? body.questions : [])
    .filter((one): one is string => typeof one === 'string')
    .slice(0, 50)
    .map((one) => one.slice(0, 300));

  return NextResponse.json({
    close: questions.filter((one) => clashWith(one, EVAL_QUESTIONS) !== null),
  });
}

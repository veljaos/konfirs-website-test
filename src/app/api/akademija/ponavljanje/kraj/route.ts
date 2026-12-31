import { stopFollowUps } from '@/lib/academy/follow-up';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { requestContext } from '@/lib/request-context';

/**
 * One click and there are no more of them, from the link in the message, the
 * button on the page, or the mail program's own "unsubscribe".
 */
export const dynamic = 'force-dynamic';

async function toPage(): Promise<Response> {
  const { locale } = await requestContext();
  return new Response(null, {
    status: 303,
    headers: { Location: localePath('/ponavljanje/kraj', locale) },
  });
}

export async function GET(request: Request): Promise<Response> {
  await stopFollowUps(await payloadClient(), new URL(request.url).searchParams.get('t') ?? '');
  return toPage();
}

export async function POST(request: Request): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const token = new URL(request.url).searchParams.get('t') ?? String(form?.get('t') ?? '');
  const stopped = await stopFollowUps(await payloadClient(), token);
  if (form?.get('strana')) return toPage();
  return new Response(null, { status: stopped ? 204 : 400 });
}

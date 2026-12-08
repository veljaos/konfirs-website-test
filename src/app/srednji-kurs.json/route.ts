import { feedPreflight, serveFeed } from '@/lib/nbs/respond';

/** The middle-rate feed as json. Everything it does is in `respond.ts`. */
export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  return serveFeed(request, 'json');
}

export function OPTIONS(): Response {
  return feedPreflight();
}

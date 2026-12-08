import { feedPreflight, serveFeed } from '@/lib/nbs/respond';

/** The middle-rate feed as csv. Everything it does is in `respond.ts`. */
export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  return serveFeed(request, 'csv');
}

export function OPTIONS(): Response {
  return feedPreflight();
}

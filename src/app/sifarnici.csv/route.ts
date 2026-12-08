import { listsPreflight, serveLists } from '@/lib/codelists/respond';

/** The code lists as csv. Everything it does is in `respond.ts`. */
export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  return serveLists(request, 'csv');
}

export function OPTIONS(): Response {
  return listsPreflight();
}

import { listsPreflight, serveLists } from '@/lib/codelists/respond';

/** The code lists as json. Everything it does is in `respond.ts`. */
export const dynamic = 'force-dynamic';

export function GET(request: Request): Promise<Response> {
  return serveLists(request, 'json');
}

export function OPTIONS(): Response {
  return listsPreflight();
}

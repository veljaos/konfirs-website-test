/**
 * "Dodaj na LinkedIn".
 *
 * LinkedIn takes a certification straight into a profile through a URL with
 * its own parameter names. Nothing is sent to LinkedIn by us: the link is
 * built here, the learner clicks it, and their own browser carries it. The
 * organisation id is optional; without it LinkedIn asks the person to pick
 * the company by name, which still works.
 */
export function linkedInAddUrl(options: {
  name: string;
  number: string;
  issuedAt: string;
  verifyUrl: string;
  organisationId?: string | null;
}): string {
  const url = new URL('https://www.linkedin.com/profile/add');
  url.searchParams.set('startTask', 'CERTIFICATION_NAME');
  url.searchParams.set('name', options.name);
  url.searchParams.set('certId', options.number);
  url.searchParams.set('certUrl', options.verifyUrl);

  const issued = new Date(options.issuedAt);
  if (!Number.isNaN(issued.getTime())) {
    url.searchParams.set('issueYear', String(issued.getUTCFullYear()));
    url.searchParams.set('issueMonth', String(issued.getUTCMonth() + 1));
  }

  if (options.organisationId) {
    url.searchParams.set('organizationId', options.organisationId);
  } else {
    url.searchParams.set('organizationName', 'Konfirs');
  }

  return url.toString();
}

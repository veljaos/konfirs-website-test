/**
 * What must be true before the site answers anything.
 *
 * Next runs this once, as the server starts. The one thing checked here is
 * the cookie domain, because without it a person who signs in on konfirs.com
 * is nobody on akademija.konfirs.com: the session cookie belongs to one host
 * and the other hosts never see it. Everything then looks fine and every
 * learner path is broken, which is exactly how this was found.
 */
export function register(): void {
  if (process.env.NODE_ENV !== 'production') return;

  const domain = process.env.COOKIE_DOMAIN?.trim();
  if (!domain) {
    throw new Error(
      'COOKIE_DOMAIN is empty. The sites share one account, so the session cookie ' +
        'has to be written for the parent domain: set COOKIE_DOMAIN=.konfirs.com ' +
        '(with the leading dot). Without it a person signed in on konfirs.com is a ' +
        'stranger on akademija.konfirs.com.',
    );
  }
  if (!domain.startsWith('.')) {
    throw new Error(
      `COOKIE_DOMAIN is "${domain}". It has to start with a dot, as .konfirs.com, or ` +
        'only that one host sees the session.',
    );
  }
}

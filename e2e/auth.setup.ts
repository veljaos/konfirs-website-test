import { test as setup } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { SESSION_FILE } from '../playwright.config';
import { haveAccount, signIn } from './sign-in';

/**
 * Sign in once, for the whole suite.
 *
 * Once, because every account here carries a second factor and this
 * platform refuses an authenticator code the second time it is used: six
 * tests signing in at once would be six tests sharing one code, and five of
 * them would rightly be turned away.
 *
 * With no credentials in the environment it writes an empty session, and
 * the tests that need one skip themselves rather than fail. A contributor
 * without an account still gets the rest of the suite.
 */
setup('sign in', async ({ page }) => {
  mkdirSync(path.dirname(SESSION_FILE), { recursive: true });

  if (!haveAccount) {
    writeFileSync(SESSION_FILE, JSON.stringify({ cookies: [], origins: [] }));
    setup.skip(true, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
    return;
  }

  await signIn(page);
  await page.context().storageState({ path: SESSION_FILE });
});

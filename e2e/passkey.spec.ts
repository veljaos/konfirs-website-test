import { expect, test, type BrowserContext } from '@playwright/test';
import { haveAccount, signIn } from './sign-in';
import { url } from './pages';

/**
 * The whole passkey journey, with Chrome's virtual authenticator.
 *
 * Sign in the long way, add a passkey, sign out, sign in with the passkey
 * alone, and then use the same key on the Akademija to prove that one key
 * covers every host. The authenticator is virtual because a real one is a
 * fingerprint, and a fingerprint cannot be scripted; everything else is the
 * real path, including the signature the server checks.
 */

test.skip(!haveAccount, 'Set E2E_PASSWORD and E2E_TOTP_SECRET to run the signed-in tests.');
/** The session cookie, shared by all five sites. */
const session = async (context: BrowserContext) =>
  (await context.cookies()).find((cookie) => cookie.name === 'payload-token');

test.describe.configure({ mode: 'serial' });

test('a passkey is added, signs in on its own, and covers every host', async ({
  page,
  context,
}) => {
  // Signing in may wait half a minute for a code that was not used yet, and
  // that alone is half of what a test gets.
  test.slow();

  // A key that lives in the browser, verifies the person, and can be
  // discovered by the site without a username.
  const client = await context.newCDPSession(page);
  await client.send('WebAuthn.enable');
  const { authenticatorId } = await client.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });

  await signIn(page);

  // Adding one. The page says what a passkey is, and the sentence that
  // matters is on it.
  await page.goto(url({ site: 'www', path: '/nalog/bezbednost' }));
  await expect(page.getByText('Vaš otisak prsta i lice ostaju na Vašem uređaju')).toBeVisible();

  await page.fill('#passkey-name', 'Testni uređaj');
  await page.getByRole('button', { name: 'Dodajte pristupni ključ' }).click();
  await expect(page.getByText('Pristupni ključ je dodat.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Testni uređaj').first()).toBeVisible();

  const credentials = await client.send('WebAuthn.getCredentials', { authenticatorId });
  expect(credentials.credentials.length).toBe(1);

  // Out again, properly: the session is gone, and the header says so.
  await page.goto(url({ site: 'www', path: '/nalog' }));
  await page.getByRole('button', { name: /Odjav/i }).click();
  await expect(page.getByRole('link', { name: 'Prijava' }).first()).toBeVisible();
  await expect.poll(() => session(context)).toBeUndefined();

  // In with the key alone: no password, no code. Two things can happen on
  // this page and both are the feature: the browser offers the key by
  // itself, through conditional mediation, or the person presses the
  // button. Whichever it is, the next page is their account.
  // One answer from the key is enough, and the button is pressed at most
  // once: a click still waiting when the page moves on looks for a button
  // the next page does not have, and never comes back.
  const accepted = page.waitForResponse(
    (response) =>
      response.url().includes('/api/auth/passkey') &&
      (response.request().postData() ?? '').includes('"sign-in"') &&
      response.ok(),
    { timeout: 30_000 },
  );
  await page.goto(url({ site: 'www', path: '/nalog/prijava' }));
  const passkeyButton = page.getByRole('button', {
    name: 'Prijavite se otiskom prsta ili licem',
  });
  await expect(passkeyButton).toBeVisible();
  const byItself = await Promise.race([
    accepted.then(() => true),
    page.waitForTimeout(3000).then(() => false),
  ]);
  if (!byItself) await passkeyButton.click({ timeout: 5000 }).catch(() => undefined);
  await accepted;
  await expect(page).toHaveURL(/\/nalog$/, { timeout: 30_000 });

  expect(await session(context)).toBeTruthy();
  await page.goto(url({ site: 'www', path: '/nalog' }));
  await expect(page.getByRole('heading', { level: 1, name: 'Nalog' })).toBeVisible();

  // The same key on another host, because the relying party is the domain
  // both of them sit under.
  await page.goto(url({ site: 'akademija', path: '/kursevi' }));
  await expect(page.getByRole('link', { name: 'Moje obuke' }).first()).toBeVisible();

  // And away again. Removing it leaves the password and the code, which is
  // why it is allowed at all.
  await page.goto(url({ site: 'www', path: '/nalog/bezbednost' }));
  await page.getByRole('button', { name: 'Uklonite' }).first().click();
  await expect(page.getByText('Pristupni ključ je uklonjen.')).toBeVisible();

  await client.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
});

test('the password and the code still sign a person in afterwards', async ({ page }) => {
  // It can wait for the next code, which is half a minute.
  test.setTimeout(120_000);
  await signIn(page);
  await expect(page).toHaveURL(/\/nalog/);
});

test('signing out ends the session on every host, and a kept copy of the cookie too', async ({
  page,
  context,
}) => {
  test.setTimeout(120_000);
  await signIn(page);
  const kept = await session(context);
  expect(kept).toBeTruthy();

  await page.goto(url({ site: 'www', path: '/nalog' }));
  await page.getByRole('button', { name: /Odjav/i }).click();
  await expect.poll(() => session(context)).toBeUndefined();
  await page.goto(url({ site: 'akademija', path: '/nalog' }));
  await expect(page).toHaveURL(/prijava/);

  if (kept) await context.addCookies([kept]);
  await page.goto(url({ site: 'www', path: '/nalog' }));
  await expect(page).toHaveURL(/prijava/);
});

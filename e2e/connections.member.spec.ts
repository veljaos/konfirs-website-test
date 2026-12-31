import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { api } from './academy';
import { url } from './pages';
import { haveAccount, nextCode } from './sign-in';

/**
 * A key is typed once and is not seen again: not on the screen, not in the
 * page, not in the API, not in the history, not in the message about it.
 */
const KEY = `e2e-kljuc-${String(Date.now())}-kraj`;

test('a key is entered after the code, used, and never shown again', async ({ page }) => {
  test.skip(!haveAccount, 'needs the account from the seed');
  test.setTimeout(90_000);
  page.setDefaultTimeout(15_000);
  await page.goto(url({ site: 'akademija', path: '/admin/veze' }));
  test.skip(
    (await page.getByText('Polja su zatvorena').count()) > 0,
    'needs SETTINGS_ENCRYPTION_KEY on the server',
  );

  const key = page.getByLabel('API ključ probnog SEF-a', { exact: true });
  const sef = page.locator('section', { has: page.locator('#veza-sef') });
  await expect(key).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Proverite vezu' }).first()).toBeDisabled();

  // Without the code the endpoint refuses, whatever the screen allows.
  const refused = await page.evaluate(async () => {
    const answer = await fetch('/api/veze', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'save', name: 'sef.test.key', value: 'x'.repeat(20) }),
    });
    return answer.status;
  });
  expect(refused).toBe(401);

  await page.getByLabel(/Potvrdite još jednom kodom/).fill('000000');
  await page.getByRole('button', { name: 'Potvrdite' }).click();
  await expect(page.getByText('Kôd nije tačan.')).toBeVisible();
  await page.getByLabel(/Potvrdite još jednom kodom/).fill(nextCode());
  await page.getByRole('button', { name: 'Potvrdite' }).click();
  await expect(key).toBeEnabled();

  try {
    await key.fill(KEY);
    await sef.locator('form', { has: key }).getByRole('button', { name: 'Sačuvajte' }).click();
    await expect(sef.getByText('završava se na kraj', { exact: false })).toHaveCount(0);
    await expect(sef.getByText(`završava se na ${KEY.slice(-4)}.`, { exact: false })).toBeVisible();
    await expect(key).toHaveValue('');

    // To the test SEF without a word; to the real one only after a question.
    const which = page.getByLabel('Koji SEF se koristi');
    await which.selectOption('test');
    await expect(sef.getByText('Koristi se ono što je upisano ovde.')).toBeVisible();
    let asked = '';
    page.once('dialog', (dialog) => {
      asked = dialog.message();
      void dialog.dismiss();
    });
    await which.selectOption('production');
    await expect(sef.getByText('Ništa nije promenjeno.')).toBeVisible();
    expect(asked).toContain('svaka faktura prava');
    await expect(which).toHaveValue('test');

    await page.reload();
    expect(await page.content()).not.toContain(KEY);
    const log = await api(page, '/settingsChanges?limit=20&sort=-createdAt&depth=2');
    expect(JSON.stringify(log)).toContain('Veze i ključevi');
    expect(JSON.stringify(log)).not.toContain(KEY);
    await expect(api(page, '/connections')).rejects.toThrow(/403/);
    const mail = process.env.EMAIL_LOG_FILE;
    if (mail && existsSync(mail)) {
      const sent = readFileSync(mail, 'utf8');
      expect(sent).toContain('Izmena: SEF');
      expect(sent).not.toContain(KEY);
    }

    // A new address, and the key that was for the old one is gone.
    const address = page.getByLabel('Adresa probnog SEF-a');
    await address.fill('https://drugi-sef.example.com');
    await sef.locator('form', { has: address }).getByRole('button', { name: 'Sačuvajte' }).click();
    await expect(sef.getByText('Ključ je obrisan', { exact: false })).toBeVisible();
    await expect(sef.getByText('završava se na', { exact: false })).toHaveCount(0);
  } finally {
    // The rest of the suite goes to the stand-in from the environment.
    for (const name of ['sef.test.address', 'sef.test.key']) {
      await page.evaluate(
        (one) =>
          fetch('/api/veze', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'remove', name: one }),
          }),
        name,
      );
    }
    await page.evaluate(() =>
      fetch('/api/veze', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'remove', name: 'sef.mode' }),
      }),
    );
  }
});

import { expect, test } from '@playwright/test';
import { academy } from './academy';
import { haveAccount } from './sign-in';

test.skip(!haveAccount, 'Needs E2E_PASSWORD and E2E_TOTP_SECRET.');

/**
 * A recording from our own disk: it plays for the person the link was made
 * for, and for nobody else. The sample lesson is a draft, so the account
 * that walks it is staff; what is tested is the link and not the lesson.
 */
test('a recording plays for its viewer and answers 403 to everybody else', async ({
  page,
  browser,
}) => {
  await page.goto(academy('/kursevi'));
  const ask = <T>(address: string) =>
    page.evaluate(async (url) => (await fetch(url)).json() as Promise<T>, address);

  const { docs } = await ask<{
    docs: { id: number; body: { blockType: string; video?: { id: number } | number }[] }[];
  }>('/api/lessons?draft=true&limit=50&depth=0');
  const lesson = docs.find((row) => row.body.some((block) => block.blockType === 'lessonVideo'));
  expect(lesson, 'the seed has a lesson with a recording').toBeTruthy();
  const video = lesson!.body.find((block) => block.blockType === 'lessonVideo')!.video as number;

  const ticketAddress = `/api/akademija/video/${String(video)}?lekcija=${String(lesson!.id)}`;
  const ticket = await ask<{ url: string; captions: { language: string }[] }>(ticketAddress);
  expect(ticket.captions.map((caption) => caption.language)).toEqual(['sr', 'sr-cir']);

  const answer = (target: typeof page, address: string) =>
    target.evaluate(async (url) => {
      const response = await fetch(url, { headers: { range: 'bytes=100-199' } });
      const bytes = (await response.arrayBuffer()).byteLength;
      return { status: response.status, bytes: response.ok ? bytes : 0 };
    }, address);

  // The player asks for a part, and gets that part.
  expect(await answer(page, ticket.url)).toEqual({ status: 206, bytes: 100 });
  // A link that has run out, even one that was good.
  const expired = ticket.url.replace(/do=\d+/, 'do=1700000000');
  expect((await answer(page, expired)).status).toBe(403);
  // What was uploaded is never served.
  expect((await answer(page, ticket.url.replace('video.mp4', 'original.part'))).status).toBe(403);

  // The same link, sent to somebody without an enrolment.
  const stranger = await (
    await browser.newContext({ storageState: { cookies: [], origins: [] } })
  ).newPage();
  await stranger.goto(academy('/kursevi'));
  expect((await answer(stranger, ticket.url)).status).toBe(403);
  expect((await answer(stranger, ticketAddress)).status).toBe(403);
  await stranger.context().close();
});

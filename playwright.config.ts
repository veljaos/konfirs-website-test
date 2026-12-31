import { defineConfig, devices } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/*
 * The development machine's own `.env`, where the application reads it.
 *
 * Next loads it; Playwright does not, so a suite started with `pnpm e2e`
 * saw none of it and the SEF journey stood aside because `SEF_API_URL` was
 * "not set" while sitting in the file two directories up. Anything already
 * in the environment wins, which is what CI relies on.
 */
const ENV_FILE = path.join(process.cwd(), '.env');
if (fs.existsSync(ENV_FILE)) {
  const before = new Set(Object.keys(process.env));
  process.loadEnvFile(ENV_FILE);
  // loadEnvFile overwrites; put back anything the caller had set.
  for (const key of before) {
    const given = process.env[key];
    if (given !== undefined) process.env[key] = given;
  }
}

/**
 * The end-to-end suite.
 *
 * It runs against a server that is already up — `pnpm build && pnpm start`
 * or `pnpm dev` — rather than one Playwright starts, so the same suite can
 * be pointed at a staging host without changing anything.
 * `*.konfirs.localhost` resolves to 127.0.0.1 in a browser without anybody
 * editing /etc/hosts, which is why the development hosts are spelt that way
 * in lib/site.ts.
 *
 * Three projects, and the split matters. `setup` signs in once and saves the
 * session; `member` reuses it. Signing in per test would mean six logins
 * racing each other through a rate limit, and reusing one authenticator code
 * that this platform refuses the second time on purpose.
 *
 * One browser. These tests check that pages answer, that they are reachable
 * without a mouse and that the forms do what they say; none of that differs
 * between engines enough to pay for three runs of it.
 */
export const PORT = process.env.E2E_PORT ?? '3000';
export const SESSION_FILE = path.join(import.meta.dirname, 'e2e/.auth/member.json');

const browser = {
  ...devices['Desktop Chrome'],
  // The container has one browser, already installed, and it is not the one
  // `playwright install` would fetch.
  ...(process.env.CHROME_PATH
    ? { launchOptions: { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } }
    : { launchOptions: { args: ['--no-sandbox'] } }),
};

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['list']] : [['list']],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: { baseURL: `http://www.konfirs.localhost:${PORT}`, trace: 'off' },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, use: browser },
    {
      name: 'legal',
      testMatch: /legal\.setup\.ts/,
      dependencies: ['setup'],
      use: { ...browser, storageState: SESSION_FILE },
    },
    {
      name: 'public',
      testMatch: /\.spec\.ts$/,
      testIgnore: /\.member\.spec\.ts$/,
      use: browser,
    },
    /*
     * The member project runs one test at a time. `pnpm e2e` is two
     * commands for that reason, and CI runs the same two.
     *
     * These tests buy the same sample training as the same person, which
     * is what a reader does, and the Akademija reuses an unpaid pro forma
     * rather than making a second one. Run two at once and they race over
     * the one order: one sets two seats, the other one seat, and whichever
     * reads it second fails on a number the other wrote. Serial is not a
     * workaround here: a purchase is a sequence, and the alternative is a
     * third sample training that exists only to keep a test company.
     */
    {
      name: 'member',
      testMatch: /\.member\.spec\.ts$/,
      dependencies: ['legal'],
      fullyParallel: false,
      use: { ...browser, storageState: SESSION_FILE },
    },
  ],
});

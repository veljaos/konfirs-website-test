# End-to-end tests

They run against a server that is already up — `pnpm build && pnpm start`,
or `pnpm dev` — not one Playwright starts, so the same suite can be pointed
at a staging host without changing anything.

```bash
E2E_PORT=3000 pnpm e2e
```

`*.konfirs.localhost` resolves to 127.0.0.1 on its own; nothing has to be
added to `/etc/hosts`.

The signed-in tests need an account that already exists, passed in rather
than created, because every account on this platform has a second factor and
the suite must not be able to make one without it:

```bash
E2E_EMAIL=office@konfirs.com E2E_PASSWORD=... E2E_TOTP_SECRET=... pnpm e2e
```

Without those two variables the signed-in tests fail with a message saying
so; the rest of the suite runs.

`CHROME_PATH` points Playwright at a browser that is already installed, for
a machine where `playwright install` is not the right way to get one.

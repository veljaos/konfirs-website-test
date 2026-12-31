# End-to-end tests

They run against a server that is already up, not one Playwright starts, so
the same suite can be pointed at a staging host without changing anything.

```bash
E2E_PORT=3000 pnpm e2e
```

**Run the whole suite against a production build**, not against `pnpm dev`:

```bash
pnpm build && pnpm start
```

A few tests are enough to run against the dev server, but the whole suite is
not. The link crawl asks for every address on all five hosts, and the dev
server compiles each route the first time it is asked for and keeps what it
compiled; it passes four gigabytes somewhere in the middle and the machine
runs out of memory before the crawl is done. Against a built server nothing
is compiled and the suite finishes in a few minutes.

`pnpm e2e` is three commands, and so is the same run in CI:

```bash
playwright test --project=setup --project=public
```

```bash
playwright test --project=legal --no-deps
```

```bash
playwright test --project=member --workers=1 --no-deps
```

The one in the middle looks at what is closed while the legal texts are
drafts, and then confirms them with invented data, the way Veljko will. The
purchases and the watched exam that follow depend on it.

The signed-in tests run one at a time because they buy the same sample
training as the same person, and the Akademija reuses an unpaid pro forma
rather than making a second one: two at once race over one order.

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

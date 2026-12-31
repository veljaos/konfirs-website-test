# Runbook

What to do, in order, when something has to be done to the live platform.
Written for whoever is at the keyboard at the time, which may be in a year
and may not be the person who built it.

Everything here is run on the server, from the directory the repository is
checked out in. `docker compose` always takes the same two arguments, so it
is worth putting this in your shell first:

```bash
cd /srv/konfirs && alias dc='docker compose -f docker/docker-compose.yml --env-file .env'
```

## Is it up?

```bash
curl -s https://konfirs.com/api/health
```

`{"status":"ok","database":true,"search":"ok"}` is the answer you want.

- `database: false` is an outage. The container takes itself out of
  rotation; go to **The database will not come up**.
- `search: "empty"` is a database whose search was never filled. The search
  reads the content directly until then. `pnpm reindex` fills it.
- `search: "failing"` means the table is not there or cannot be read, which
  is a migration that did not run. Go to **Search is down**.

## Deploying

```bash
bash scripts/deploy.sh
```

It backs up, fetches, builds, migrates, starts, waits for health and
reindexes, in that order, and stops at the first thing that fails. While it
is building, the old container is still serving; nothing is stopped until
there is something to put in its place.

To go back to the version before:

```bash
git log --oneline -5          # find the one that worked
git checkout <commit>
bash scripts/deploy.sh
```

A migration is not undone by checking out an older commit. Payload
migrations here are additive — a column added, a table added — so older
code runs against a newer schema. If a migration has to be reversed, it has
a `down` and it is run by hand:

```bash
dc run --rm --no-deps web pnpm payload migrate:down
```

### Building and updating Liro Folio

The invoice engine's image is not published anywhere, so the server builds
it. Compose does not: it runs `konfirs/liro-folio:${LIRO_FOLIO_REF}` and
fails with a message saying to build it first if the image is not there.

Why a script and not `docker compose build`: liro-folio's `.dockerignore`
excludes `**/dist` but not `packages/*/tsconfig.tsbuildinfo`, so a working
copy somebody has built carries those files into the image. The build inside
then believes `packages/pack` is already built, skips it, and fails in
`packages/assets` with:

```
error TS2307: Cannot find module '@liro-folio/pack'
```

A clone that has never been built has no such file. So the script clones the
pinned ref into a temporary directory, builds there, and deletes it. Nothing
in the liro-folio repository changes, and nothing is copied out of it into
this one.

Build it:

```bash
scripts/build-liro-folio.sh
```

It reads `LIRO_FOLIO_REF` from `.env`, clones with the server's own git
credentials, and prints the image id and the commit it was built from. No
token is written into a URL, a file or the output.

Updating the engine is three steps:

```bash
sed -i 's/^LIRO_FOLIO_REF=.*/LIRO_FOLIO_REF=<new tag or commit>/' .env
```

```bash
scripts/build-liro-folio.sh
```

```bash
cd docker && docker compose up -d documents
```

The licence lives in the `folio` volume, not in the image, so a rebuild does
not need it activated again. Check it after an update:

```bash
cd docker && docker compose exec documents liro-folio license status
```

## Backups

A cron entry, at three in the morning, out of the way of everything:

```cron
0 3 * * * cd /srv/konfirs && bash scripts/backup.sh >> /var/log/konfirs-backup.log 2>&1
```

Each run writes a dated directory holding the database, the uploads and a
`MANIFEST` with checksums and a count of the tables read back out of the
dump. A dump that is too small to be real makes the script fail rather than
quietly keeping it. Fourteen days are kept.

The script also writes the time of the backup into the database. "Za uraditi"
in the admin reads it, and says so when more days have passed
without one than its settings allow. So the cron entry has to exist on the server: without it the
first thing on that page is that there is no backup.

**Copy them off the machine.** A backup on the same disk is not a backup.

To put one back:

```bash
CONFIRM=yes bash scripts/restore.sh /var/backups/konfirs/2027-01-02T030000Z
```

It stops the application, renames the current database to `konfirs_old`
rather than dropping it, restores, unpacks the uploads and starts up again.
Drop `konfirs_old` by hand once you believe the restore.

**Restore one on purpose, twice a year, into a scratch database.** The first
time you restore should never be the time you need to.

## Video

The recordings of the lessons are uploaded in the admin (**Akademija, Snimci
lekcija**) and live on a Docker volume of their own, `konfirs_video`. The web
container has it at `/data/snimci`, and the proxy reads it at `/srv/snimci`.
The proxy sends the files; the application only says whether a link is good.

**How much space it takes.** Measured on two minutes of each, at 720p:

| What is on the screen                          | An hour takes |
| ---------------------------------------------- | ------------- |
| Slides and a voice                             | about 0,1 GB  |
| A moving picture everywhere (an animated film) | about 1,2 GB  |

A person talking next to slides falls between the two. 1,2 GB is also the
ceiling the encoder keeps to, so ten hours need at most 12 GB. An upload is
refused when it would leave less than 15 % of the disk free.

An upload waits its turn, is made into one 720p file at the lowest priority,
and the original is deleted after that. An hour of slides takes about ten
minutes on four cores, an hour of film about an hour. If the server is
restarted in the middle, the work starts again by itself.

**Backup.** The volume is not in `scripts/backup.sh`, on purpose: it is large
and it hardly ever changes. Copy it apart, after something was uploaded:

```bash
docker run --rm -v konfirs_video:/v:ro -v /var/backups/konfirs:/b debian:bookworm-slim tar -C /v -cf /b/snimci.tar .
```

**Moving to Bunny Stream**, when there are more viewers than one server's
line carries (720p is about 1 to 2,5 Mbit/s for each of them):

1. Open the library, allow only our hosts in it, turn on token
   authentication, and put its four keys in `.env`.
2. Set `KONFIRS_VIDEO_PROVIDER=bunny` and restart `web`.
3. Upload each recording to the library, and paste its id into **Oznaka u
   Bunny biblioteci** on the same row in the admin. The lessons do not change:
   they point at the row. Until a row has an id, its lesson says that the
   video cannot be shown.

Going back is the same setting; our own files stay where they are.

## Search is down

The search runs inside the application and reads one table, `search.pages`.
Without it, search falls back to a plain database query, so this is not
urgent.

```bash
dc exec -T web pnpm migrate
dc exec -T web pnpm reindex
```

The table is derived from the content and is rebuilt in seconds.

If a page that was just published cannot be found, or one that was taken
down still can, the hook that keeps the search level failed quietly.
`pnpm reindex` puts it right, a restart does too, and
`dc logs web | grep 'Search index'` says why it happened.

## The database will not come up

```bash
dc ps db
dc logs --tail=100 db
df -h                     # out of disk is the usual cause
```

Out of disk is almost always it, and the two things that grow are backups
and the Docker image cache:

```bash
du -sh /var/backups/konfirs/*
docker system prune -af
```

If the data itself is damaged, stop, do not experiment on it, and restore
from the last backup into a **new** database first so you can see what it
holds before you decide.

## The certificates

Caddy obtains and renews them itself, for every host named in
`docker/Caddyfile`. Adding a host is one line there, one entry in
`src/lib/site.ts`, and a restart:

```bash
dc restart proxy
dc logs --tail=50 proxy
```

A new host needs its DNS record pointing here _before_ Caddy will get a
certificate for it.

## Somebody cannot sign in

Every account on this platform has a second factor and there is no way
around it, by design. The paths, in order of how often they are the answer:

1. **Wrong code, right password.** The authenticator's clock. Our window is
   one step either side; a phone more than a minute out will not get in.
2. **Lost the authenticator.** They use a recovery code. Each one works
   once.
3. **Lost both.** An administrator clears the second factor from the admin,
   on the user's record, and the next sign-in enrols a new one. Do this only
   for somebody you have identified some other way; it is the one door
   around the second factor and it should be used as rarely as that sounds.
4. **Locked out by attempts.** Five failures in an hour from one address.
   It clears by itself. To clear it now:
   `dc exec -T db psql -U konfirs -d konfirs -c "delete from auth_attempts where ..."`.

Nobody signs in through `/admin` directly: Payload's own login is closed and
answers 403 for everyone. The way in, for an administrator as much as for a
customer, is `/nalog/prijava`.

## Sending the newsletter

```bash
dc exec -T web env NEWSLETTER_ID=12 NEWSLETTER_DRY_RUN=1 pnpm newsletter   # see who would get it
dc exec -T web env NEWSLETTER_ID=12 pnpm newsletter                        # send it
```

With no id it lists what is waiting. The job remembers how far it got: if it
stops half way, run it again and it carries on rather than writing to the
first half twice.

## The Akademija's messages

The questions on days 2, 7 and 30 and word of a correction go out every hour
from eight in the morning. By hand, after the server was down:

```bash
pnpm academy:mail
```

On a test machine the clock can be moved, so a month need not be waited out:

```bash
ACADEMY_NOW=2027-03-03T10:00:00+01:00 pnpm academy:mail
```

An attempt nobody finished is closed by `pnpm exam:sweep` in the same way.

## Changing many texts at once

```bash
pnpm content:export
```

writes `content-export.xlsx`: one sheet per site and one for the prices, one
row per text, the text as it stands and an empty yellow cell beside it.
Write only in the yellow cells, then:

```bash
pnpm content:import content-export.xlsx
```

Add `--dry-run` to see what it would do without doing it. It says what it
changed and what it refused, with the reason, and exits with
1 when anything was refused. Running it twice changes nothing the second
time. A page that is a draft stays one. To take a change back, open the
page's **Versions** in the admin and restore the one before.

The file is not committed; `.gitignore` keeps it out.

## Dan puštanja

Until this day every answer of all five hosts says `noindex, nofollow`, and
the admin says so in red on its first screen. The pages open normally and
robots.txt allows reading them, because a crawler that may not read a page
never sees that it should not list it.

1. Go through `docs/DATA-NEEDED.md`. Nothing under "Must be there before the
   first visitor" may be left.
2. In `.env` on the server write `KONFIRS_INDEXABLE=true`, then
   `dc up -d web`. The first screen of the admin turns green.
3. Check it from outside. No line may come back:
   ```bash
   for h in "" liro. insights. intelligence. akademija.; do curl -sI "https://${h}konfirs.com/" | grep -i x-robots-tag; done
   ```
4. **Google Search Console** (Veljko): add a property of the type _Domain_,
   `konfirs.com`. Google gives one TXT record; put it in the DNS of the
   domain. That one property covers all five hosts.
5. In the same place, under Sitemaps, send all five:
   `https://konfirs.com/sitemap.xml`, and the same on `liro.`, `insights.`,
   `intelligence.` and `akademija.konfirs.com`.
6. **Bing Webmaster Tools** (Veljko): it can take everything over from
   Search Console with one button. If either of them wants a code in the
   page instead of a DNS record, it goes into Admin → Google i drugi
   pretraživači.
7. In the same place in the admin tick "Javi pretraživačima čim se nešto
   objavi". From then on Bing and the others that read IndexNow hear of every
   published, changed and withdrawn page. Google does not use it and reads
   the sitemap.
8. A week later look at Pages in Search Console. "Crawled, not indexed" is
   normal at first; "Not found (404)" and "Duplicate" are not.

To close the site again, empty the setting and start the container again.
Pages already in the results leave them over days, not at once.

To see which pages the rest of the site hardly mentions:

```bash
node scripts/links-report.mjs https://konfirs.com
```

## A legal text changes

A version that applies is never edited. In Admin → Pravni tekstovi open it,
choose "Dupliraj", change the copy, set the day from which it applies, and
publish. The page changes by itself on that day, within the hour, and the old
version stays readable under the new one. "Za uraditi" says when a figure in
the settings no longer matches what a confirmed text promises.

## Adding a host

1. `src/lib/site.ts`: one entry.
2. `src/lib/routes.ts`: which routes it serves.
3. `docker/Caddyfile`: one block.
4. DNS: an A record to this machine.
5. Deploy, then `dc restart proxy`.

## What is logged and what is not

The application logs to Docker. `dc logs --tail=200 web` is the whole of it;
there is no second place to look.

It never logs a password, a TOTP secret, a recovery code or the body of an
e-mail. A visitor's address is in the database because they typed it into a
form, not in the log.

Umami counts visits and sets no cookie. The only identifier it could carry
is in the database, on an account, belonging to somebody who ticked a box
saying so, and `/nalog/podaci` lets them untick it and take the record with
them.

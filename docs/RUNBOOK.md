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
- `search: "failing"` is not an outage. Search falls back to the database
  and is slower and stricter about spelling. Go to **Search is down**.
- `search: "off"` means no search service is configured for this
  deployment. That is a setting, not a fault.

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

### The Liro Folio image builds from a fresh clone

`docker compose build documents` builds the invoice engine from whatever
checkout `LIRO_FOLIO_PATH` points at. Point it at a clone that has never
been built in.

A working copy that has been built carries `packages/*/tsconfig.tsbuildinfo`,
and liro-folio's `.dockerignore` excludes `**/dist` but not those files. The
build inside the image then believes `packages/pack` is already built, skips
it, and fails in `packages/assets` with:

```
error TS2307: Cannot find module '@liro-folio/pack'
```

So on the server:

```bash
git clone <liro-folio> /srv/liro-folio
LIRO_FOLIO_PATH=/srv/liro-folio docker compose build documents
```

Nothing in this repository can fix it: the one line belongs in liro-folio's
own `.dockerignore`, and that is Veljko's call.

## Backups

A cron entry, at three in the morning, out of the way of everything:

```cron
0 3 * * * cd /srv/konfirs && bash scripts/backup.sh >> /var/log/konfirs-backup.log 2>&1
```

Each run writes a dated directory holding the database, the uploads and a
`MANIFEST` with checksums and a count of the tables read back out of the
dump. A dump that is too small to be real makes the script fail rather than
quietly keeping it. Fourteen days are kept.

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

## Search is down

Search falls back to a database query on its own, so this is not urgent.

```bash
dc ps search
dc logs --tail=50 search
dc restart search
dc exec -T web pnpm reindex
```

The index is a copy of the database and is rebuilt in seconds. There is
nothing in it worth recovering, which is why the backup does not take it.

If the index is there but a page that was just published cannot be found,
the hook that keeps it fresh failed quietly. `pnpm reindex` puts it right,
and `dc logs web | grep 'Search index'` says why it happened.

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

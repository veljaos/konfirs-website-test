# Konfirs web platform

Five hosts, one Next application, one database: the accounting practice
(`konfirs.com`), the product (`liro.konfirs.com`), the analysis service
(`intelligence.konfirs.com`), the reporting service (`insights.konfirs.com`)
and the courses (`akademija.konfirs.com`).

## Start here

You need Node 26, the line `.nvmrc` pins (22.18 or newer also works),
pnpm, and Docker Desktop (Windows) or Docker
(Linux). The database is a container, so nothing is installed on the machine
but Node.

Every command below is one line. Nothing wraps, nothing continues onto the
next line, and nothing needs a shell that is not the one you already have:
they paste into PowerShell and into bash exactly as they are.

**Windows, in PowerShell:**

```powershell
pnpm install
Copy-Item .env.example .env
docker run --name konfirs-db -e POSTGRES_USER=konfirs -e POSTGRES_PASSWORD=konfirs -e POSTGRES_DB=konfirs -p 5432:5432 -d pgvector/pgvector:pg16
```

```powershell
docker exec konfirs-db psql -U konfirs -d konfirs -c "CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_trgm; CREATE EXTENSION IF NOT EXISTS unaccent;"
```

```powershell
pnpm seed
pnpm dev
```

**Linux or macOS, in bash:**

```bash
pnpm install
cp .env.example .env
docker run --name konfirs-db -e POSTGRES_USER=konfirs -e POSTGRES_PASSWORD=konfirs -e POSTGRES_DB=konfirs -p 5432:5432 -d pgvector/pgvector:pg16
```

```bash
docker exec konfirs-db psql -U konfirs -d konfirs -c "CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_trgm; CREATE EXTENSION IF NOT EXISTS unaccent;"
```

```bash
pnpm seed
pnpm dev
```

The container keeps its data between restarts. After the first time, start it
again with `docker start konfirs-db`; `docker rm -f konfirs-db` throws the
database away and the steps above build it again from nothing.

Then open http://www.konfirs.localhost:3000 — every `*.localhost` name
resolves to 127.0.0.1 on its own, on Windows as on Linux, so the other four
hosts need no setup either. Use the host names rather than the number: a
page opened as `127.0.0.1:3000` is served by whichever host the proxy
settles on, and only the host names tell the five sites apart. The seed prints the administrator's e-mail, first
password and TOTP secret once; put the secret into an authenticator app
before the first login.

`.env.example` is written for a machine you work on: `COOKIE_DOMAIN` is empty,
which is what makes the local login work. It changes on the server, and the
file says where. Addresses need no setting: they are http on a development
machine and https on the real hosts.

## The documentation

| File                                       | What is in it                                                          |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| [docs/README.md](docs/README.md)           | How it is built and how to run it, host by host and command by command |
| [docs/DATA-NEEDED.md](docs/DATA-NEEDED.md) | Every figure, file and sentence still waiting, and where each one goes |
| [docs/DECISIONS.md](docs/DECISIONS.md)     | What was decided and why, including departures from the brief          |
| [docs/RUNBOOK.md](docs/RUNBOOK.md)         | Deploying, backups, restoring, and what to do when something is down   |
| [AGENTS.md](AGENTS.md)                     | The rules for anyone, or anything, writing code here                   |

Content is in Serbian, in both scripts. Everything technical — code,
identifiers, comments, commit messages, documentation — is in English.

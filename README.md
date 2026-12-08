# Konfirs web platform

Five hosts, one Next application, one database: the accounting practice
(`konfirs.com`), the product (`liro.konfirs.com`), the analysis service
(`intelligence.konfirs.com`), the reporting service (`insights.konfirs.com`)
and the courses (`akademija.konfirs.com`).

## Start here

```bash
pnpm install
cp .env.example .env
createdb -O konfirs konfirs
psql -d konfirs -c 'CREATE EXTENSION vector; CREATE EXTENSION pg_trgm; CREATE EXTENSION unaccent;'
pnpm seed
pnpm dev
```

Then open http://www.konfirs.localhost:3000 — every `*.localhost` name
resolves to 127.0.0.1 on its own, so the other four hosts need no setup
either. The seed prints the administrator's e-mail, first password and TOTP
secret once; put the secret into an authenticator app before the first
login.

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

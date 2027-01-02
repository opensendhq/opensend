# Contributing

Thanks for helping. This page says how the repository is laid out, how to run and check it on
your machine, and what a change needs before it can be merged. `AGENTS.md` is the full rulebook:
read the part for the area you touch, and a coding agent you use reads it by itself.

## What is where

| Path | What it is |
| --- | --- |
| `apps/api` | The API: REST under `/v1`, tRPC, the OpenAPI document and MCP, on Hono for Cloudflare Workers |
| `apps/dashboard` | The dashboard, a React Router 7 app |
| `apps/web` | The website. It serves the docs and the blog. Not open source (`LICENSING.md`), unlike the docs pages, which live in `packages/app` |
| `apps/server` | The whole product as one program for a server of your own, with its installers and its image |
| `apps/admin` | Our internal admin panel. Not open source (`LICENSING.md`) |
| `packages/app` | The product code the two web apps share: pages, components, the docs pages |
| `packages/ui` | The building blocks every screen uses. Look here before you write markup |
| `packages/client`, `packages/messages` | The request layer, and every string a person reads |
| `packages/opensend`, `packages/cli` | The TypeScript SDK and the command line, both on npm |
| `sdks/` | The SDKs in Python, Ruby, Go and PHP |
| `packages/sdk` | The Nextmail SDK the API sends through: a copy cut to what the API reaches, kept as Nextmail writes it |
| `envless/` | The example values `bun run env:setup` puts in your envless workspace |
| `docs/` | How each part works, for people changing it |
| `scripts/` | The dev, release, git-hook and check scripts |
| `lint/` | The oxlint plugin that checks the house rules |

## Before you start

Open an issue for anything larger than a fix, so we agree on the change before you write it.
Report a security problem privately, as `SECURITY.md` says, never in an issue.

## Run it

You need [Bun](https://bun.sh) 1.3 or newer and an [envless](https://www.npmjs.com/package/@goenvless/cli)
account. Every value the product reads comes from envless, so no value sits in a file of the
repository. Five commands take you from a fresh clone to the product in your browser:

```bash
bun install
bun run envless login
bun run envless passphrase set
bun run env:setup
bun run dev:contributor
```

- `bun run envless` is the copy of the envless command this repository pins. Use it rather than
  `bunx envless`, which can fetch an unrelated package of the same name.
- `bun run env:setup` makes the product `opensend` in your envless workspace, with three
  projects and their `local` environment: `server` for the API, `dashboard` for the app and `web`
  for the website. It gives each the values of its example in `envless/`, and a fresh
  `AUTH_SECRET`. It never changes a value you already have, so run it again at any time. With more
  than one workspace, name yours: `bun run env:setup --workspace <slug>`.
- `bun run dev:contributor` starts the API on http://localhost:2222 over a local database and
  local files, the dashboard on http://localhost:1111 and the website on http://localhost:5555.
  Sign in on the dashboard with any address: no mail is sent, and the page shows the code. A port
  that is taken can move to 8888 or 9999, the two that are free:
  `API_PORT=8888 DASHBOARD_PORT=9999 bun run dev:contributor`.
- `bun run dev` is the maintainers' own setup, on our production data, and does not start for you.

### Turn on a service

An empty value is a service that stays off, and the product says so wherever it would be used.
Give one a value in your workspace, which asks for it so it never lands in your shell history,
then start `dev:contributor` again:

```bash
bun run envless var set NEXTMAIL_API_KEY --workspace <slug> --product opensend --project server --env local
```

| Values in `server` | What they turn on |
| --- | --- |
| `NEXTMAIL_API_KEY` and `MAIL_FROM` | Sending, receiving and domains through Nextmail, and sign-in codes by email |
| `OPEN_ROUTER_API_KEY`, and `AI_CHAT_MODEL` to choose the model | The assistant |
| `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | Signing in with Google |
| `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` | Signing in with GitHub |
| `REVIEW_EMAIL` and `REVIEW_PASSWORD` | One account that signs in with a password, for whoever reviews a listing of the product |
| `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` | The bot check before a sign-in code and the contact form |
| `SUPPORT_EMAIL` | The address an answer to the product's own mail goes to |
| `STRIPE_SECRET_KEY` with `STRIPE_WEBHOOK_SECRET`, and `STRIPE_TAX` for the tax | Billing, through Stripe. Use the keys of a sandbox of your own |
| `NEXTMAIL_WEBHOOK_SECRET` | Hearing from Nextmail what became of the product's own mail |
| `IP2GEO_API_URL` and `IP2GEO_SECRET_KEY` | The place of a visit, looked up by its address |

`NEXTMAIL_API_URL`, `OPEN_ROUTER_API_URL` and `PLATFORM_TENANCY` are overrides and can stay empty.
The `dashboard` and `web` projects hold the address of the API and the IDs of analytics, which
stay empty on your machine.

### Without envless

The tests and the typechecks need no account and no value at all:

```bash
(cd apps/api && bun run test)
(cd apps/api && bun run typecheck)
(cd apps/server && bun run test)
(cd apps/web && bun run typecheck)
(cd scripts && bun test)
```

And the whole product runs the way a server of your own runs it, with a local database, after
one build of the dashboard. Open the address and follow the setup page:

```bash
export SERVER_URL=http://localhost:3000
export AUTH_SECRET="$(openssl rand -hex 32)"
bun run start
```

## The house rules, in short

The git hooks, which `bun install` sets up, check most of these on every commit:

- Reuse the components in `packages/ui` and the requests in `packages/client`.
- No comments and no semicolons at the end of statements.
- Types and constants live in the `types/` and `constants/` trees of their package, and nothing
  is written `as const`.
- No relative imports: each package has its own alias, such as `#api/` or `@repo/ui/`.
- Every string a person reads is a message key in `packages/messages/messages/en.json`, written
  without em dashes.
- Every path is a constant in one of the `*-paths.ts` registries.
- Every input shows a placeholder, an example of what goes in it. A password shows masked dots
  and is typed into `PasswordInput`.
- An API method is declared once and becomes its REST route, its MCP tool, its SDK method and its
  command. Never write one of those by hand beside it.

Check your files before you push:

```bash
bunx oxlint@1.97.0 --deny-warnings <your files>
bun scripts/comments/index.ts --check <your files>
```

## Commits and pull requests

Fork the repository and work on a branch of your fork. The one-branch rule of `AGENTS.md` applies
to our own copy only.

- **Subjects** are Conventional Commits: `type(scope): what changed`, such as
  `fix(dashboard): keep the filter after a reload`.
- **Docs ride with the code.** A change to how something works updates its page in `docs/`, and
  the public docs pages and the changelog when a customer sees it, in the same commit. A change that leaves every
  page true says why in a line of its message: `Docs: none, <the reason>`.
- **No AI credit lines.** Leave out `Co-Authored-By` lines for tools and "Generated with" footers.
  The hook refuses the ones it knows.
- **One change per pull request**, with its tests. Say what you checked.

## Licence

The product is open source under the MIT licence: the dashboard, the API and its MCP server, the
SDKs, the command line, the server you can host yourself and the copy of the Nextmail SDK the API
sends through. What you contribute to it is licensed the same way. The website, its content and
the admin panel are published so you can read them and propose changes, and are not open source:
`LICENSING.md` lists them exactly and holds the terms a change you propose to them comes under. The
name and the logo are covered by `TRADEMARKS.md`.

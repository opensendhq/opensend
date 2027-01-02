# Agent configuration

This repository is an open-source email platform: an API for sending and receiving, a dashboard and
a public site, built with a modern TypeScript stack in a monorepo setup on top of an email
infrastructure SDK. Its name is written in one place, `apps/api/src/constants/product-config.ts`,
and nowhere else (rule 13).

This file is `AGENTS.md`, the name every coding agent looks for. `CLAUDE.md` imports it, so Claude
Code loads it too. Do not rename either file: under any other name (it used to be `AGENT.md`) no
tool loads it, and every rule below goes unread.

This file holds the base of the project: the rules, the shape of the system and what must never
happen. How each part works (its files, tables, limits and tests) lives in `docs/`, listed in
[Where the details live](#where-the-details-live). Read the page for the area you touch before you
change it. When you change how a part works, update its page in `docs/`, not this file: a note
about one feature belongs here only when it is a rule every feature has to follow.

The repository started as a copy of a larger mail product. Everything the new product does not use
was removed on 2026-11-26: the old apps, their API, their scripts and their docs. If a name in an
old note or commit message is not in the tree, it is gone on purpose. Do not bring it back.

## Read this first: the house rules in one screen

Every rule is spelled out in [House rules](#house-rules) below, and most are enforced by a gate.

1. **Reuse the building blocks.** Search `packages/ui` before writing markup or a helper, and
   `packages/client` before writing a request (rule 1).
2. **No semicolons** at the end of statements (rule 2).
3. **No comments**, in any file type. A hook strips them after every edit (rule 3).
4. **No em dashes** in anything a person reads (rule 4).
5. **Types and constants live in the trees**, in every app and package: no `type`, `interface`,
   `enum`, inline object type or constant value outside `types/interfaces/<domain>.ts`,
   `types/types/<domain>.ts` and `constants/<domain>.ts` (rule 5). That includes the constants
   that hide inline: a default value (`{ size = 28 }`), a literal table (`['a', 'b'].includes(x)`)
   and a regex. Every constant has an explicit type and nothing is written `as const`: a set of
   strings is an interface, a keyed object typed with it, and a union derived from the interface.
6. **No relative imports.** Use the tree alias: `@/` in `packages/app`, `apps/web`,
   `apps/dashboard`, `apps/admin`, `apps/design-system`, `packages/sdk` and `scripts`, `#api/` in `apps/api`, `#server/`
   in `apps/server`, `#ui/` in `packages/ui`, `#client/` in `packages/client`, `#messages/` in
   `packages/messages`, `#opensend/` in `packages/opensend`, `#cli/` in `packages/cli`.
   An app reaches a package by its name, as `@repo/ui/components/button` (rule 6).
7. **Every user-facing string goes through paraglide**, as an English message key, in the same change
   (rule 7).
8. **Names follow one convention**: kebab-case files named after what they export, named exports,
   hooks in `hooks/use-<hook>.ts`, acronyms written as words (`AiChat`), no enums and no
   `I` prefixes, and set keys that spell their value (rule 8).
9. **Every toast has a description.** Import `toast` from `@repo/ui/lib/toast`, never from `sonner`, and
   pass a `description` on every call, including each outcome of `toast.promise` (rule 9).
10. **Enter submits every form.** A dialog or panel with inputs and a create or save button submits
    on Enter: `DialogContent onFormSubmit`, or a `<form onSubmit>`, with a `type="submit"` button (rule 10).
11. **Every path is a constant.** Routes, API endpoints, docs pages and third-party API
    paths live in `*-paths.ts` registries (`APP_PATHS`, `API_PATHS`, `DOCS_PATHS`,
    ...). Build params with `fillPath` and never write a path inline (rule 11).
12. **Everything a person can do, a program can do.** An API method is declared once, and that one
    declaration is its REST endpoint, its tRPC procedure, its OpenAPI operation, its MCP tool, its
    assistant tool, its SDK method and its CLI command. Nothing is dashboard-only (rule 12).
13. **The name comes from the config.** `PRODUCT_CONFIG` in
    `apps/api/src/constants/product-config.ts` holds it; code reads `PRODUCT_NAME` and what is built
    from it. No identifier contains the name, and no sentence needs a particular name to read right
    (rule 13).
14. **One branch, and commits have one format.** Everyone commits on `main` and pushes `main`, and
    no other branch, worktree or pull request is ever created, but for a branch the owner asks
    for by name (none now: the one so far, `openemail-integration`, was merged on 2026-12-13). A
    commit subject is a Conventional
    Commit, `type(scope): what changed` (`feat: add booking analytics`). The git hooks refuse a
    commit or a push on any other branch, any other subject, and a message that credits an AI tool:
    commits are the owner's alone (rule 14). A fork is somebody else's: its branches are free, and
    an outside change comes in as a pull request from it (`CONTRIBUTING.md`).
15. **Every dev port is one digit four times**, 1111 to 9999, set in `scripts/ports.sh` and shown in
    the process name in `mprocs.yaml`. Browsers refuse 6666, so nothing a browser opens sits there
    (rule 15).
16. **Every change is documented in the change that makes it.** The page of `docs/` for the part it
    touches, the public docs and the changelog when a customer sees it, and the privacy policy or
    the terms when what is kept, shared or promised changes. A change is not finished until its
    docs are, and the git hooks refuse code with no documentation and no stated reason (rule 16).

Check your own files before you finish. The same commands run in the git hooks:

```bash
bunx oxlint@1.97.0 --deny-warnings <files>
bun scripts/comments/index.ts --check <files>
```

## Where the details live

- `docs/dashboard.md` - the product: its homepage at `/` and the docs at `/docs` on the site, the
  dashboard at the root of the app on `app.`, and its API under `/v1`. Running it locally on
  production's data or a contributor's local database, the route groups, how a screen reads and
  writes, the sections of the homepage, the pricing page, the pages behind the menus (their kit, their registry and
  the rules a page follows) and where their copy lives, the free tools under `/tools` and the rules one
  follows, the Worker group, declaring a
  method once for REST, tRPC, OpenAPI and MCP, the store and its D1 database, sign-in, visits, the
  activity a person leaves, the platform link, sending and receiving, OpenEmail, Cloudflare Email and Amazon SES as the other services a server of one's own sends through, inboxes with their threads, labels, notes, drafts and the
  agent, webhooks, contacts with their audiences, topics and properties,
  broadcasts, automations and events, billing,
  the assistant, the SDK and the CLI, signing in a program, releasing the SDK and the CLI and
  the compatibility gate that holds them, the changelog, hosting, the move to the public repository
  (what was checked and what is the owner's), coming from Resend (its dialect,
  enrolled keys, the import and its webhook format), plan limits and roles, the blog and how a
  post is written, the guides to the DNS of each provider and the pages about bounce codes (The docs),
  the pages the build renders as HTML and what a host must serve for them, the
  checks, and what is not built or not connected yet
- `docs/design-system.md` - the look: its tokens and typeface, how it is scoped
  to a page, the `ds:` variant, the catalog (an app of its own that nobody outside sees) and its `uses` inventory, the shell components screens
  are built on, the anatomy of a dashboard page, the email editor, the rules for charts, the
  keyboard, motion, empty states, menus and dialogs, and the logo
- `docs/house-rules.md` - the history behind rule 5
- `docs/admin.md` - the admin: its two Workers, Cloudflare Access in front of them, its sign-in
  and who is an admin, its routes, what its API reads of the product and the rules a read
  follows, what it changes and the rules a change follows, the emails every workspace sent
  (Sends), the emails the platform sends for itself with their opens, clicks and letters (Platform
  mail), visits, a person's activity, a workspace's billing read from Stripe, the panel and its
  pages, how a page is added, running it
  locally, its values,
  the split and smoke checks, and what the owner connects once

## Project Structure

This is a Bun workspace monorepo:

- `apps/web/` - The site: a thin React Router 7 app (framework mode, on Vite, no server
  at run time: its public pages are rendered to HTML when it is built) with its own root. It holds the homepage and its config, and serves the marketing pages, the docs and the blog
  from `packages/app`, against the API Worker. It holds no page of the
  dashboard: an address of the app that reaches it is handed to `app.` (`docs/dashboard.md`, Two
  apps)
- `apps/dashboard/` - The app: a second thin React Router 7 app, the dashboard at its root (no
  `/dashboard` prefix since 2026-12-12) with its sign-in, setup and invitation pages and nothing of
  the site, from the same `packages/app`. It is what a
  server of one's own ships. Its static files come from `apps/web/public` at build time
  (`packages/app/scripts/shared-public.ts`)
- `apps/admin/` - The admin panel: a third thin React Router 7 app, static files served by its own
  Worker, against the admin API (`docs/admin.md`). Nothing outside it imports it
- `apps/design-system/` - The catalog of the shared components, for the people who build the product and
  nobody else: a React Router 7 app that runs on `http://localhost:7777` and nowhere else. It has no
  build, no Worker and no deploy, reads no value of envless and calls no API, and nothing a customer
  sees may link to it or name it (`docs/design-system.md`, The catalog)
- `apps/api/` - The API: Hono and tRPC, written for Cloudflare Workers. One Worker serves
  REST under `/v1`, tRPC, the OpenAPI document, MCP and sign-in, and runs the one-minute schedule.
  Every method is declared once under `src/lib/dashboard/`, and everything it stores sits behind a
  store interface with a memory implementation and a D1 one. Local dev runs the same Worker under
  `wrangler dev`. It has two hosts and no third: the Worker, which is our own cloud, and
  `apps/server`. It also builds the admin API, a Worker of its own (`wrangler.admin.jsonc`,
  `src/lib/admin/`, `docs/admin.md`)
- `apps/server/` - The same API on a server of one's own (`@repo/server`), for a team that hosts
  the product itself: one Bun process that hands the API's two handlers a SQLite file where the
  Worker has D1, a folder where it has R2 and a timer where it has the schedule, serves the built
  app (`apps/dashboard`) from the same address, and starts the sending engine underneath when
  its package is installed. It holds no product code and no route of its own (`docs/dashboard.md`,
  Hosting)
- `packages/app/` - The product code the site and the app run (`@repo/app`): the pages under
  `app/`, the components, hooks, helpers, constants and types, and the scripts that write route
  files, site files and pictures
- `packages/ui/` - The building blocks (`@repo/ui`): components, the hooks and helpers that make no
  request, their constants and types, and the styles. It never calls the API
- `packages/client/` - The request layer (`@repo/client`): the dashboard's tRPC client and its
  provider, sign-in, the errors a person is shown and the contact form's request
- `packages/messages/` - The message catalog and its compiler (`@repo/messages`): `messages/en.json`,
  `project.inlang` and the generated `paraglide` output
- `packages/opensend/` - The product's own SDK, on npm as `@open-send/sdk` since
  2026-12-06. Its method, input and type tables are generated from the API's method list
  (`docs/dashboard.md`, The SDK and the CLI)
- `packages/cli/` - The command line (`@open-send/cli`, the command `opensend`): one command for
  each MCP tool, built on the SDK's tables, with profiles, sign-in and an MCP bridge for agents.
  Its tests are `apps/api/test/cli.test.ts` (`docs/dashboard.md`, The command line). On npm
  since 2026-12-07, at a version of its own (`CLI_VERSION`)
- `packages/sdk/` - The email infrastructure SDK the API is built on (`@repo/sdk`). It is a copy of
  another project's source, trimmed to what the API reaches, and keeps that project's PascalCase
  file convention. Treat it as a dependency: do not restyle it and do not add product code to it.
  What the API reaches is found by following its imports with the TypeScript checker, not with
  knip, which misses the types the `export type *` barrels pass on and calls them unused
- `packages/tsconfig/` - Shared TypeScript configuration
- `sdks/` - The SDKs in other languages, outside the Bun workspaces: `sdks/python`,
  `sdks/ruby`, `sdks/go`, `sdks/php`, `sdks/java`, `sdks/dotnet` and `sdks/rust` today. Their
  generated part
  is written by `bun run sdk:methods` in `apps/api`, the same command as the TypeScript tables,
  and `bun run sdk:python`, `bun run sdk:ruby`, `bun run sdk:go`, `bun run sdk:php`,
  `bun run sdk:java`, `bun run sdk:dotnet` and `bun run sdk:rust` there run each one end to end
  (`docs/dashboard.md`, The SDKs in other languages). The Java SDK, the .NET SDK and the
  Rust SDK were built on 2026-12-13 and went out at 1.0.0: the package `OpenSend` on NuGet and
  the crate `opensend` on crates.io that day, and `sh.opensend:opensend` on Maven
  Central on 2026-12-14. The first four went out at 1.0.0
  on 2026-12-13:
  `opensend-sdk` on PyPI and on RubyGems, the Go module by its tag in
  `opensendhq/opensend-go`, and `opensend/sdk` on Packagist by its tag in
  `opensendhq/opensend-php`. `sdks/laravel` is not a fifth language: it is the Laravel package
  on top of the PHP SDK (`opensend/laravel`), written by hand, run end to end by
  `bun run sdk:laravel`, and on Packagist at 1.0.0 since that day too, by its tag in
  `opensendhq/opensend-laravel`. The version each registry serves now is the newest entry of
  its changelog that carries `published` (`site-changelog-<language>.ts`)
- `plugins/claude/` - The plugin for Claude: a manifest, the address of the MCP server, a README and
  the logo, written by hand (`docs/dashboard.md`, Claude's directory)
- `plugins/chatgpt/` - The plugin for ChatGPT and Codex: the listing, the address of the MCP server for
  ChatGPT, a skill and the logo, written by hand. `bun run chatgpt:plugin <folder>` in `apps/api`
  makes the ZIP to upload (`docs/dashboard.md`, ChatGPT's directory)
- `skills/` - What teaches a coding agent the API: one skill, `skills/opensend/SKILL.md`, written by
  hand, installed with `npx skills add opensendhq/opensend` and served by the site
  (`docs/dashboard.md`, Pages made at build time)
- `lint/house-rules.mjs` - The oxlint plugin behind the `house/` rules
- `scripts/` - The dev scripts (`dev-*.sh`, `ports.sh`), the envless wrapper and the contributor
  setup (`envless.sh`, `env-checks.sh`, `env-setup`), the comment stripper, the commit rules, the
  message check, the deploy checks (`workers-ci`, `worker-separation`, `admin-smoke`), the release
  check and publish of the SDKs and the CLI (`scripts/release`) and the Claude Code hooks
- `docs/` - How each part of the system works

## Frequently Used Commands

### Development

- `bun run dev` - Everything, in mprocs, one pane per process, as in the owner's `website`
  project: `dashboard 1111` (the app, Vite on `DASHBOARD_PORT`), `web 5555` (the site, Vite on
  `SITE_PORT`), `api 2222` (the API
  Worker, one local workerd under `wrangler dev`, on `API_PORT`), and the admin pair `admin 3333`
  and `admin-api 4444` (`docs/admin.md`), which is listed but does not start by itself
  (`autostart: false`, the owner's request of 2026-12-12): `s` on its pane starts it. Open
  `http://localhost:1111` for the dashboard and
  `http://localhost:5555` for the site: each sends an address of the other one over.
  The sixth pane, `design-system 7777`, is stopped until `s` starts it too: the catalog of components
  (`docs/design-system.md`, The catalog). `mprocs.yaml` lists those six panes and no other: the owner removed the run in memory on
  2026-12-06, and nothing offers it. Every pane has `autorestart: true`, so one that ends on its
  own starts again and `x` stops one for good. The ports are declared in
  `scripts/ports.sh` (rule 15, and 1111, 5555 and 7777 again as the message compiler's `WEB_DEV_PORTS`),
  and can be overridden per run:

  ```bash
  API_PORT=8888 DASHBOARD_PORT=9999 bun run dev
  ```

- `bun run dev:dashboard` starts the API and the app in one terminal with no panes, for a shell
  that cannot draw them. A dev server runs on production's data (below), so an agent starts one
  only when the owner asks for it, never to try something out: the tests, the stores in memory and
  in SQLite, and the in-memory previews are where an agent tries things. The one exception is
  `bun run dev:design-system`, which starts the catalog alone: it has sample data and calls no API, so
  an agent may start it to look at a component.
- `bun run dev` in `apps/dashboard` or `apps/web` and `bun run dev:dashboard` in `apps/api` start
  one side alone.
- `bun run dev:contributor` is for everyone else, since the repository is public: the API on a
  local database (the `contributor` environment of `wrangler.dashboard.jsonc`), the app and the
  site, with values from the contributor's own envless workspace, which `bun run env:setup` fills
  from `envless/*.env.example`. Its data stays local, but its services are whatever that
  workspace connects: on the owner's machine, with no `.envless-workspace`, it reads his `local`
  values, the real mail key and Stripe's live key included (`CONTRIBUTING.md`, `docs/dashboard.md`,
  Run it).
- The Cloudflare account also holds other products' databases: never name any database but
  `opensend` in a wrangler command.
- `bun run env:check` proves envless can be read from here.

**There is one environment.** `bun run dev` runs on production's data: the API binds the
production D1 database `opensend` and the R2 bucket `opensend-files` remotely, and the admin API
the same database (`remote: true` in `env.local` of `apps/api/wrangler.dashboard.jsonc` and
`wrangler.admin.jsonc`), and wrangler reaches them with the account token
`CLOUDFLARE_ADMIN_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, because the wrangler sign-in on this machine
belongs to another Cloudflare user. The owner decided it on 2026-12-12, in place of his decision of
2026-12-06 that nothing runs on the real database: "we share same db same everything so it runs
like in the prod, lets remove anything else for our running". So a sign-up, a send, an upload, a
click and a change made on `localhost` are real, for real people. Three things keep it from doing
more than production would: a dev start applies no migration (the deploy is the only thing that
does), the dev scripts force `AUTH_DEV_CODES` off so no local page hands out a sign-in code, and
the local values of envless carry production's `AUTH_SECRET` and `ADMIN_AUTH_SECRET`, so what is
sealed locally is what production can read. They carry production's Stripe values as well, since the
owner wants no sandbox ("no sandbox is needed, its fine, we only have prod one env both of dev and
prod use that", 2026-12-31): a plan bought on `localhost` is paid with real money, and an agent never
asks for a sandbox. A key of a Stripe sandbox is never the `local` value of
`STRIPE_SECRET_KEY`: a test payment would put a real workspace on a paid plan. Only the
addresses (`API_URL`, `APP_URL`, `COOKIE_DOMAIN` and the like) are local. Sign in with your own
address: the code comes by mail. `test/one-environment.test.ts` holds the bindings and the dev
scripts to this. A server of one's own (`apps/server`) keeps its own SQLite file: it is not our
environment. The values all come from envless (see Environment), so a dev start needs
`envless login` and `envless passphrase set` once.

A service the API talks to is switched on by giving its value in envless: `NEXTMAIL_API_KEY` with
`MAIL_FROM` for sending, receiving, domains and emailed sign-in codes, `SUPPORT_EMAIL` for the
address an answer to that mail goes to and the site's contact form writes to,
`STRIPE_SECRET_KEY` with `STRIPE_WEBHOOK_SECRET` for billing, `OPEN_ROUTER_API_KEY` for the assistant and everything else a
model does (the AI step of an automation, the agent of an inbox, `drafts.write`), the Google and GitHub
client ids and secrets for those sign-ins, and `TURNSTILE_SITE_KEY` with `TURNSTILE_SECRET_KEY`
for the bot check in front of the sign-in code and of the contact form. While a value is empty the product says that service is not
connected, and nothing is faked. The full list is the Ports table in `docs/dashboard.md`.

### Build & Deploy

- `bun run build` - Build the site, the app and the admin panel into `build/client` of `apps/web`,
  `apps/dashboard` and `apps/admin`, with the `prod` values of envless (uses Turbo)

Nothing deploys from a machine. That holds for people, and it is a hard rule for every coding
agent: never run `wrangler deploy`, `wrangler versions upload` or `versions deploy`,
`wrangler rollback`, `wrangler triggers deploy` or `wrangler pages deploy`, and never fake the
Workers Builds environment. A Worker's secrets are the one exception: they may be set or removed
from a machine with `wrangler secret put`, `bulk` or `delete`, which changes configuration and ships
no code. In Claude Code a `PreToolUse` hook (`scripts/deploy-guard.sh`) and deny rules in
`.claude/settings.json` refuse these commands.

The site and the API run on Cloudflare since 2026-12-06, on the pipeline of the owner's `website`
project, which he chose on 2026-12-05. Five Workers build from this repository:

- `opensend-api` (`apps/api/wrangler.dashboard.jsonc`), the API, on `api.`, and the MCP server, on
  `mcp.` since 2026-12-22 (`docs/dashboard.md`, The address of the MCP server).
- `opensend-web` (`apps/web/wrangler.jsonc`), the site and the docs as static files, on the apex.
  Its `worker.ts` hands an address of the app to `app.` and answers every other address that is
  not a file with the empty shell.
- `opensend-dashboard` (`apps/dashboard/wrangler.jsonc`), the dashboard alone, at the root of
  `app.opensend.sh` since 2026-12-12 (`docs/dashboard.md`, Two apps).
- `opensend-admin`, the admin panel (`apps/admin/wrangler.jsonc`), and `opensend-api-admin`, its
  API (`apps/api/wrangler.admin.jsonc`, `bun run deploy:admin`), both behind Cloudflare Access on
  `adm.` and `api-adm.` (`docs/admin.md`). Admin code and product code never share a Worker, and a
  Worker that throws when it starts never reaches a deploy: `bun run separation:check` builds
  every Worker, starts each one in workerd with no binding, and runs on every push and in every
  `deploy` script before any migration or upload (`docs/dashboard.md`, What ships it).
- Each has a `deploy` script in its `package.json`, and `scripts/workers-ci` makes it refuse
  anywhere but inside Workers Builds. Never run one, and never set the variable it looks for.
- The API's script applies the migrations, syncs the `prod` values of envless to the Worker
  (`bun run secrets:push`, at the root or in `apps/api`, the one part that may run from a
  machine: it sends what is set and removes what was emptied) and deploys. After changing a
  value in envless, run it to make the Worker hold the change at once.
  `WORKER_SECRETS` in `apps/api/src/constants/worker-secrets.ts` says which names are sent, and
  a new name in `DashboardEnv` does not typecheck until it is listed there. The admin API's
  `deploy:admin` does the same for `ADMIN_WORKER_SECRETS`, and `bun run secrets:push:admin` in
  `apps/api` runs that part alone.
- The domain is `opensend.sh`. The owner bought it on 2026-12-05 and asked for it everywhere.
  It is written once, as `DOMAIN` in `PRODUCT_CONFIG`, for what has to name our cloud whoever
  runs the code: the address the SDK and the CLI call when given none, and the examples of the
  docs (rule 13). What a running copy answers to still comes from its environment: `API_URL`,
  `APP_URL`, `COOKIE_DOMAIN` and `VITE_PUBLIC_BACKEND_URL`, which the `prod` environment of
  envless holds for `opensend.sh` and `api.opensend.sh` since that day, and a custom domain
  attached to each Worker.

The repository is `opensendhq/opensend` on GitHub (`origin`), public, with one branch, `main`. On
2026-12-12 the owner decided to move the whole tree there from the private `opensendhq/os`, which he
deleted on 2026-12-13. The five Workers Builds projects build from it with build watch paths, so a
push builds only the Workers it reaches (`docs/dashboard.md`, Hosting, What ships it and Open
source). `CLOUDFLARE_ADMIN_TOKEN` in envless is the Cloudflare token for what may run from a
machine, and `www.` redirects to `opensend.sh`. **A push to `main` ships the site, the app, the API
and the admin to their public addresses**: push only what is finished and has passed its checks
(`docs/dashboard.md`, Hosting, lists what exists and what is left).

The owner said on 2026-11-29 where it will run. Our own cloud is on Cloudflare, as the Worker.
Everyone else runs it on a server of their own, such as one at Hetzner, started by `apps/server`
with the engine underneath, and is to install, run and upgrade it with one command each. Our
cloud is live since 2026-12-06. A server of one's own comes from its image,
`ghcr.io/opensendhq/opensend` (`PRODUCT_IMAGE`), which the installer with Docker, Coolify and
every container platform pull: 0.1.0 is public since 2026-12-13, 0.2.0 since 2026-12-15 and
0.3.0 since 2026-12-17, 0.4.0 since 2026-12-23, 0.5.0 since 2026-12-29, 0.6.0 and 0.7.0 since 2027-01-01, and 0.8.0 since 2027-01-02 (`docs/dashboard.md`, Publishing the image). A new version is published with `bun run image:publish` in `apps/server` and nothing else, which
an agent runs since the owner's word of 2026-12-17 (`docs/dashboard.md`, Hosting, In containers). The engine, `@nextmail/engine`, is on npm since
2026-12-12 and in the image since 0.2.0. The server's own package, `@open-send/server`, is on
npm since 2026-12-13, at 0.8.0 since 2027-01-02, and the installer without Docker installs it from
there. On 2026-12-13 the owner decided two things about it. It started on npm at 0.1.0, the
number the image carried, and both went on to 0.2.0 from there ("incremental, no skipped
version"). He kept the engine out of both installers that day, and on 2026-12-15 he launched
it ("let's do those", on the list that named it): 0.2.0 carries `@nextmail/engine` 0.1.0 in
the image, 0.3.0 carries 0.2.0 and 0.6.0, 0.7.0 and 0.8.0 carry 0.3.0, and the installer without Docker installs
the engine at the range the server asks for unless `ENGINE_PACKAGE` is set empty.
The site said Soon until that version was published and switched by itself.
The server's package ships both installers, the two first-boot files and its README inside
it, so what they say is fixed with each version: bring them up to date before a release.

### Code Quality

- `bunx oxlint@1.97.0 --deny-warnings <files>` - The commit gate, on your files
- `bun scripts/comments/index.ts --check <files>` - The comment check, on your files
- `bun run typecheck` in `apps/api`, `apps/web`, `apps/dashboard`, `apps/admin`, `apps/design-system`,
  `apps/server`, `packages/opensend` or `packages/cli` - Typecheck that project with TypeScript 7.
  `apps/api` covers its tests and scripts, and `apps/web` covers `packages/app` and what it imports
- `bun run test` in `apps/api` - The API tests. They run against the memory store, a local SQLite
  file and stand-ins for the outside services, so they need nothing remote
- `bun run test` in `apps/admin` or `apps/server`, and `cd scripts && bun test <folder>` for a
  script - Their own tests
- `bun run lint` - oxlint over the whole tree, as `.husky/pre-commit` runs it. It changes no file
- `bun run format`, `bun run check`, `bun run check:format` - Prettier over the tree. Never run
  these (see Important restrictions)

### Database

The database is one Cloudflare D1 (SQLite) database, bound as `DB` in the API Worker. Product data
is one table, `dashboard_rows` (a collection, a workspace, an id, two timestamps, a search text and
the row as JSON), behind the `DashboardStore` interface, and sign-in has its own tables. Product
code never writes SQL outside the store: it calls the methods of that interface. The admin API
reads and edits the tables with SQL of its own (`ADMIN_SQL`, `docs/admin.md`).

- A migration is a numbered SQL file in `apps/api/src/db/dashboard-migrations`. The API's deploy
  applies it to the one database (`db:migrate:prod`), and nothing else does: not a dev start,
  since local development shares that database. Until the push that ships it, code that needs it
  does not run locally either. There is no generator: write the file by hand.
- A new field on a stored row ships with a migration that backfills the rows already there.
- A new collection gets an entry in `DASHBOARD_SEARCH_FIELDS`, or the D1 store throws when it
  builds the search text.
- An index changes the plan of every query on the table. The store test asserts the plans, so run
  it after adding one.

How the store works, what each migration added and how the database is switched on:
`docs/dashboard.md`.

### Environment

Every value lives in envless, in the product `opensend` (workspace `bfzli`), in four projects:
`server`, which holds what the API reads, `web`, which holds what the site's dev server and
build read (`VITE_PUBLIC_BACKEND_URL`, `APP_URL`, `VITE_PUBLIC_APP_URL`, the analytics IDs and the
other `VITE_PUBLIC_` names) and what the admin panel's read (`VITE_PUBLIC_ADMIN_BACKEND_URL`),
and `dashboard`, which holds what the app's dev server and build
read (`VITE_PUBLIC_BACKEND_URL`, `SITE_URL`, `VITE_PUBLIC_STATUS_URL` and the app's own
analytics IDs), and `sdk`, which holds the npm token the owner releases with. The owner gave the
app a project of its own on 2026-12-12, so that the site and the app never share a value. The
first three each have `local` and `prod`. `APP_URL` is in `server` and in `web`: in `web` it is
the site's address, and in `server` the app's (`https://app.opensend.sh` in `prod` since
2026-12-12, on the Worker since that day's deploy, `docs/dashboard.md`, Two apps). The owner made the product and its first projects on 2026-12-05, and the
values were copied there from the old product `resendless/server`, which no longer exists.
There is no pull step and no file to pull into: no `.env`, no `.dev.vars`, and no default in a
script. The commands read envless each time they start
(`scripts/envless.sh <project> <environment> <command>`, which is `envless run`), and they
refuse to start when a value they need is empty. The only way to change what a dev server reads
is to change it there:

```bash
envless var list --workspace bfzli --product opensend --project server --env local
envless var set NAME --workspace bfzli --product opensend --project server --env local
```

Passing the name on its own prompts for the value, which keeps it out of the process list and the
shell history. From a script, pipe it in with `--stdin`. Every name the Worker and the web build
read exists in both environments: the ones nobody has supplied yet are there with an empty value,
which the code treats as "not connected". A new name is added to both environments in the change
that starts reading it, to `DashboardEnv`, and to `envless/server.env.example` unless
`WORKER_SECRETS` marks it never (`cd scripts && bun test env-setup` checks it). Never commit a
value, never print one, and never
add a fallback for a missing one. What each name is for: `docs/dashboard.md`, Run it.

`apps/server` is the one program that does not read envless: whoever hosts the product on a
server of their own has none, so it reads plain environment variables and has defaults for what
is not a secret (`docs/dashboard.md`, Hosting). A name the Worker reads is passed on by it only
when `SERVER_PASSED_ENV` lists it, so a new name is added there too. Twelve names in `DashboardEnv`
are set by `apps/server` and by nothing else: `SELF_HOSTED`, `AUTH_PASSWORDS`, `AUTH_SIGN_UPS`,
`PLAN_LIMITS`, `OPENEMAIL_API_KEY` with `OPENEMAIL_API_URL`, `CLOUDFLARE_EMAIL_TOKEN` with
`CLOUDFLARE_EMAIL_API_URL`, and `AWS_SES_REGION`, `AWS_SES_ACCESS_KEY_ID` and
`AWS_SES_SECRET_ACCESS_KEY` with `AWS_SES_API_URL` (Tech Stack, Sending). Our cloud
leaves them empty, and they are in no project of envless. `AUTH_SIGN_UPS` and `PLAN_LIMITS` only
say what a new server starts with: once its owner changes them in the dashboard, the server's
settings hold them (`docs/dashboard.md`, Hosting).

## Tech Stack

- **Frontend**: React Router 7 (framework mode) on Vite, React 19, TypeScript, TailwindCSS, Shadcn UI
- **Backend**: Hono and tRPC on Cloudflare Workers, one Worker with a one-minute schedule. The
  same handlers run under Bun in `apps/server`, for a team that hosts the product itself
- **Database**: Cloudflare D1 (SQLite), bound as `DB`, behind a store interface with a memory twin
- **Authentication**: Better Auth with its own tables: a six-digit code sent by email, Google and
  GitHub. Our cloud has no passwords, apart from the one account that ends this list. No other
  sign-in is to be added without a decision recorded in this file. One is recorded: on a server of
  one's own, the account its owner makes at setup
  signs in with an email and a password, because a new server can send no code. The owner decided
  that on 2026-11-29. It is on only where `AUTH_PASSWORDS` says so, which only `apps/server` sets,
  nobody can sign up with a password, and such a server is closed to strangers unless its owner
  opens it. On 2026-11-30 he decided how teammates get in before such a server sends mail: the
  owner of the server copies an invitation's link, and the invited person chooses a password
  there (`docs/dashboard.md`, Signing in). On 2026-12-06 he chose a first-run setup screen for
  such a server: while it has no owner, its sign-in page sends every visitor to `/setup`, which
  makes the owner's account with a password. The page asks for a setup code, which the server
  printed or its installer was given: that part was not his words, he was told it would be
  built that way, and without it the first stranger to find the address would own the server.
  The page makes that one account, once, and lets nobody else in
  (`docs/dashboard.md`, On a server of one's own). On 2026-12-06 he asked for a browser sign-in for the
  command line and MCP clients: an OAuth 2.1 flow in the API (dynamic registration, PKCE) in
  which a signed-in person allows a program on `/authorize` in the app and the API makes an API
  key for it. It signs no person in: it hands a program a key (`docs/dashboard.md`, Signing in a
  program). On 2026-12-06 he asked for two-factor authentication: an authenticator app with
  backup codes, off until a person turns it on, which the owner of a workspace can require from
  everyone in it. It is a second step after any way in, never a way in of its own
  (`docs/dashboard.md`, Two-factor authentication). On 2026-12-07 he added that the command line
  and MCP ask for that code too, as something a person turns on, with access that then lasts one
  hour, and that turning it on or off takes a code. On 2026-12-23 he decided two more things.
  Nobody joins a workspace by signing in: an invited person joins or declines on the page of their
  invitations (`docs/dashboard.md`, People, workspaces and roles). And an account moves to another
  sign-in address only within 15 minutes of signing in, or with the two-factor code, and the move
  signs every other session out (`docs/dashboard.md`, Your account). The same day he was asked how
  the reviewer of a plugin directory signs in to our cloud, who is given an address and a password
  and can receive no code, and he chose what similar products do. That is one review account: its
  address and its password are two values of the Worker (`REVIEW_EMAIL`, `REVIEW_PASSWORD`), the
  sign-in page asks for the password once that address is typed, and while either value is empty
  there is no such sign-in. It is an ordinary account with no powers, and no other account of our
  cloud can have a password (`docs/dashboard.md`, The review account)
- **Sending, receiving and domains**: the email infrastructure SDK in `packages/sdk`, one platform
  link per workspace. Our cloud sends through the platform and through nothing else. A team that
  hosts the product chooses, and it had two ways to begin with: through the
  platform with its own key, or, later, through the engine behind the platform on a server of
  its own, so that it pays the platform nothing. That engine was written on 2026-11-28 in the
  platform's repository (`apps/engine` in `../nextmail`) and is reached with `NEXTMAIL_API_URL`
  and a key, with no code here. It is on npm since 2026-12-12 (`@nextmail/engine` 0.1.0) and first
  delivered real mail that day, and the server carries it since 0.2.0, which is out since
  2026-12-15 (`docs/dashboard.md`, The engine). On 2026-12-06 the owner decided that the owner
  of such a server chooses between the two in the dashboard, and on 2027-01-01 that the engine
  comes first and is the default wherever the ways to send are listed. It carries the product's
  name (`PRODUCT_ENGINE_NAME`) and the product's mark, and what describes it says that it is by
  the platform: never call it "your own engine", since every way runs on a server of one's own.
  How the choice was built was not his words and he was told of it: the
  platform's key is kept sealed in the server's settings, a choice saved there overrules
  `NEXTMAIL_API_KEY` in the settings file, and the way can change only while the server has no
  domain (`docs/dashboard.md`, On a server of one's own). There is no third, "local" way: running with no
  key is a development state, never something the site or the docs offer. No other service is a
  sending provider: the owner ruled Resend out and took Cloudflare Email Service off the site on
  2026-11-28 (`docs/dashboard.md`, What the page promises). No other provider is to be built or
  offered without a decision recorded in this file. Three are recorded, each for a server of one's
  own only. The first: on 2026-12-13 the owner
  decided that a server of one's own can also send through OpenEmail (`open.email`) with its
  owner's own API key, as a third choice beside the platform and the engine ("we want to allow
  people to bring their api key of open.email and basically use it as a provider instead of
  nextmail"). It is for a server of one's own only, never our cloud. It was built on the branch
  `openemail-integration`, which he asked for, and that branch was merged into `main` on
  2026-12-13 (rule 14). So the code ships with the API, where it stays off: only a server of
  one's own turns it on, from version 0.2.0 of the server, which is out since 2026-12-15. How it was
  built was not his words:
  OpenEmail is a mail host, so each domain gets one sender mailbox there and only sends until
  somebody turns receiving on, and its limits (100 emails a day for a domain on its Starter plan,
  500 on Pro) and its sandbox are passed on as they are
  (`docs/dashboard.md`, OpenEmail). The second: on 2026-12-30 he decided that it can also send and
  receive through Cloudflare's email service, with an API token of its owner's own Cloudflare
  account ("let's make sure we implement them all", then "same as we did with nextmail ...
  receiving, sending, all the same, same flow, same everything, documentation, feature mentioning
  everywhere"). It had been listed as coming soon since 2026-12-13, and since 2026-12-16 under the
  name the product shows, "Cloudflare Email" ("lets name this Cloudflare Email, dont do the service
  name"), with a page at `/providers/cloudflare`. It is in the server from version 0.6.0. How it was
  built was not his words: the server puts one small Worker and one queue into that account, which
  post to it what became of an email and what arrived; only the owner of the server adds a domain,
  because Cloudflare asks nobody for proof of one; and since Cloudflare's service takes
  transactional email only, a server that sends through it sends no broadcast and publishes no
  automation with marketing email (`docs/dashboard.md`, Cloudflare Email). The third: "them all" named
  Amazon SES too, to be built after it and the same way. So such a server can also send and receive
  through Amazon SES, broadcasts included, with an access key of its owner's own AWS account. It is in
  the server from version 0.6.0, with a page at `/providers/amazon-ses`. How it was built was not his
  words: the server makes a topic, a queue, a bucket and a configuration set in that account and fetches
  from there what became of an email and what arrived, so Amazon never has to reach it; each workspace has
  a tenant there, with a suppression list of its own; and a domain proves itself with its signing
  records, and one the account already holds is added by the owner of the server alone. On 2027-01-01
  he decided that Amazon's logo and Cloudflare's stand wherever the two are named as a way to send
  ("we need to show the amazon logo everywhere") (`docs/dashboard.md`, Amazon SES). On 2026-12-15 he
  asked for OpenEmail and the ways that are coming wherever the site lists the others
  ("include it everywhere how we include the others"). So the ways a server sends are one
  list, `SITE_SENDING_WAYS`, which the menu, the footer and the self-host page are drawn from:
  a new way is added there and nowhere else, and it carries Soon until a published version of
  the server has it, then New while that version is one of the three newest. The Self-host menu
  has two columns and no more, "We host it" and "You host it", at his word of 2027-01-01
  (`docs/dashboard.md`, The pages behind the menus). The same day he asked for a landing page for
  each way, in the colour of its service ("we want one opensend.sh/cloudflare ... in more not how
  to, but what it offers", "cloudflare orange color on cloudflare pages and similar"). So each way
  has two pages since 2027-01-02: the page of the way at the top of the site (`/engine`,
  `/cloudflare`, `/amazon-ses` and the like), which every menu leads to, and the page about setting
  it up under `/providers/`, which kept everything it had. Both are in the tone of the way, and a
  new way comes with both (`docs/dashboard.md`, A page for each way)
- **Billing**: Stripe, the owner's decision of 2026-12-30, for the plans by the month and by the year
  and for each extra email past a plan's number. Stripe is also the seller and deals with the sales tax
  (Managed Payments), which the owner set up on 2026-12-31 (`docs/dashboard.md`, Billing). **Assistant**, the AI
  step of an automation, the agent of an inbox and
  `drafts.write`: OpenRouter through the AI SDK
- **Package Manager**: Bun (v1.3+)
- **Build Tool**: Turbo
- **Linting**: Oxlint with the `house/` plugin in `lint/house-rules.mjs` (the commit gate), Prettier

## Code Style & Conventions

### Formatting

- 2-space indentation
- Single quotes
- 100 character line width
- No trailing semicolons (`.prettierrc` sets `semi: false`; see rule 2)
- No code comments (see rule 3)
- Build reusable components in `packages/ui/components` (see rule 1)
- Uses Prettier with sort-imports and Tailwind plugins

The House rules section below is the authority on code style. Everything above
it covers commands, environment and architecture.

### File Organization

- TypeScript strict mode enabled
- `bun add` pins the exact version (`bunfig.toml` sets `exact`)
- Monorepo managed with Bun workspaces. A package can import only what its own `package.json`
  declares, so add a dependency to the package that imports it

## Development Setup

1. Install dependencies: `bun install`
2. Start development: `bun run dev`
3. Open `http://localhost:1111` and sign in with your own address: it is production's data, and
   the code comes by mail

## Common Workflow

1. Before committing, run `bunx oxlint@1.97.0 --deny-warnings <files>` on the files you changed
2. After adding or changing an API method, run `bun run sdk:methods` in `apps/api`, which rewrites
   the SDK's method, input and type tables and the generated part of the SDKs in `sdks/`, and
   `bun run docs:reference`, which rewrites the
   reference the docs pages show. A test, or the typecheck, fails while either is stale. Since the
   SDK is on npm, a new method, field, tool or error code also raises `OPENSEND_VERSION` and
   `DASHBOARD_API_VERSION` to the next minor, and `CLI_VERSION` to its own next minor when the
   command line gains a command or a flag (a new tool is a new command), each with its changelog
   entry; removing or changing one is a major version: `test/surface.test.ts` refuses both
   otherwise (`docs/dashboard.md`, Releasing). The Python, Ruby, Go and PHP SDKs and the Laravel
   package are published too
   since 2026-12-13, and no registry takes a version twice: the first change to what one of them
   ships (a method `sdk:methods` writes into it, its hand-written core, its README) raises its
   own version (`SDK_PYTHON_VERSION`, `SDK_RUBY_VERSION`, `SDK_GO_VERSION`, `SDK_PHP_VERSION`,
   `SDK_LARAVEL_VERSION`, `SDK_JAVA_VERSION`, `SDK_DOTNET_VERSION` and
   `SDK_RUST_VERSION`) with a changelog entry that has no `published`,
   and later changes edit that entry until it is published. `test/sdk-published.test.ts`
   refuses a change to their published files otherwise, the README of a package included
3. After adding a route, run `bun run routes` in the app that serves it,
   `apps/dashboard` or `apps/web`. It writes the route files, and in `apps/web` the list of public
   pages the build renders (`prerender-routes.json`). After adding a blog
   post, a docs page or a share card, or marking a version published in a changelog,
   `bun run prerender:paths` there does the second alone, with the small files pages read in place
   of the changelogs, the cards and the posts. A blog post needs
   its cover first: with `bun run dev:design-system` running, `bun run blog:covers` there draws the
   picture of every post from the cover sheet of the local app (`docs/dashboard.md`, The blog)
4. After editing `packages/messages/messages/en.json`, compile it:
   `FORCE_COMPILE_MESSAGES=1 bun packages/messages/scripts/compile.ts`
5. After changing a price in `DASHBOARD_PLANS`, run `bun run billing:sync` in
   `apps/api`. It compares what Stripe holds with the object and changes nothing unless
   it is given `--apply`, a price only with `--prices` too, and makes the webhook, whose secret turns
   payments on, only with `--webhook` too
6. After changing a template starter or one of its looks, run `bun run site:templates` in
   `apps/api`, then `bun run templates:shots` and `bun run prerender:paths` in `apps/web`, and
   `bun run docs:reference` in `apps/api`, since the docs print a list of the starters.
   They rewrite what the public template pages show, the code to copy included (`docs/dashboard.md`,
   The template gallery). A test fails while any of it is stale. A new starter also needs notes of its
   own (`packages/app/constants/template-notes-<kind>.ts`), which another test asks for
7. After changing a letter of the product's own mail or the look of that mail, run
   `bun run mail:previews` in `apps/api`, which rewrites the previews the catalog shows. A
   test fails while they are stale. After changing the logo, run `bun run brand:assets` in
   `apps/web`, which draws the wordmark and the dot band that mail carries, copies its two
   typefaces, draws the site's icons and writes what the page of the command line's sign-in
   carries. `bun run cli:page` there does the last part alone, after a change to the pixels' code or
   to the colours of the mail or the blue tone, and a test fails while it is stale
8. After adding a public page, or changing the title or the first line of one, run
   `bun run share:pictures` in `apps/web` with `bun run dev:design-system` running. It draws the picture
   a shared link to that page shows, and the build fails while a page names one that is not
   there (`docs/dashboard.md`, Pages made at build time)
9. After adding a component to `packages/ui` or a card to the catalog, run `bun run inventory`
   in `apps/design-system`, which rewrites the inventory the catalog is built from (`docs/design-system.md`,
   The catalog)
10. After changing a file that a quickstart prints (`apps/api/test/docs/stacks`), or before raising the
   version its page names, run `STACKS=<id> bun run docs:stacks` in `apps/api`, which builds that app
   and runs the file in it, then `bun run docs:reference`. It downloads from the package registries,
   so no gate runs it. A file of a migration guide (`apps/api/test/docs/moves`) is run by the tests
   (`docs/dashboard.md`, The docs)

## Rules that hold in every feature

How each part works is in `docs/dashboard.md`. These hold everywhere:

- An API method is declared once, with `defineDashboardMethod`, and listed in
  `apps/api/src/lib/dashboard/methods.ts`. REST, tRPC, the OpenAPI document, MCP, the assistant's
  tools, the SDK and the CLI are all derived from that list (rule 12). Never hand-write a route, a
  tool or an SDK method beside it.
- A real screen shows no invented data. Every screen reads and writes through the API and has a
  loading state, an empty state and an error state. What has no backend yet is marked "Soon" or is
  disabled, and never looks as if it worked.
- A service that is not connected is a missing port, and the method says so with its own error.
  Never fake a result, a status or a delivery to make a screen look complete.
- The product comes in two versions and no third. We host it, and our cloud sends through the
  platform and through nothing else. Or a team hosts it on a server of its own, and only there does
  it choose how it sends: the engine, the platform or another provider. No page, menu, message,
  docs page or method offers another provider on our cloud or reads as if it did, and whatever names
  one says in the same place that it is for a server of one's own. The owner asked for it on
  2026-12-22, to be dropped everywhere and said clearly (`docs/dashboard.md`, What the page
  promises).
- The product's own mail always names the support address as the address to reply to. A sign-in
  code, an invitation and whatever system mail comes next leave from a no-reply sender, so
  `platformMail` puts `SUPPORT_EMAIL` on each as Reply-To, unless the mail names its own, as a
  message from the contact form does. The owner asked for that on 2026-12-05 and called it very
  important. So the product's own mail goes through `ports.mail` and never around it
  (`docs/dashboard.md`, The contact form).
- Every letter the product sends for itself is kept, with its secrets masked, and the platform tells
  us what became of it. `ports.mail` writes the record before the mail goes out and tags the mail
  with it, so a letter is built with `systemLetterBody` and handed over whole
  (`ports.mail({ to, ...letter })`), never field by field: the letter's id and its masked copy go
  with it, and a letter built by hand would not be recorded. A secret goes in a letter's code block
  or in a link parameter named like one, where the copy masks it, or its slot is named in the letter's
  `hidden`, as the address of an invoice is. The owner asked for it on
  2026-12-13 (`docs/dashboard.md`, The product's own mail; `docs/admin.md`, Platform mail).
- What happens to a payment is told by a letter of ours. Stripe's own emails to customers have been
  switched off since 2027-01-01, at the owner's word, so nobody else says that a payment failed, a card
  runs out or a plan ends (Link's receipts still go out, since no setting turns them off). A new kind of
  payment event comes with its letter in the same change (`docs/dashboard.md`, Emails about a plan and its
  limits).
- A service posts to us at `/webhooks/<service>` on the API, verified with a secret of its own:
  `/webhooks/stripe`, `/webhooks/nextmail`, `/webhooks/openemail` and `/webhooks/cloudflare` for a
  server of one's own, and every service that comes. The owner made it the rule
  on 2026-12-13 ("i would like to behave them like this in future where we add for each service"),
  and the address the platform had before still answers (`docs/dashboard.md`, Where
  services post to us).
- The product's own mail has one look, the platform's, and it is built once. A letter is data (a
  title, lines, a code or an action, notes) in `constants/dashboard-system-mail.ts`, or in
  `constants/dashboard-notices.ts` for the letters about a plan and its limits, and
  `systemLetterBody` draws every letter with the same blocks: the logo and the name, the
  typeface, the hard-edged card, and the colours of the light and the dark theme. The owner asked
  for that on 2026-12-05 ("our platform templates ... match our platform"). New mail the product
  sends for itself is a new letter, never markup of its own (`docs/dashboard.md`, The product's
  own mail).
- On a server of one's own, a feature works with every way of sending, each in its own way. The owner asked
  for it on 2027-01-01 ("all those providers, we support everything that we do on platform across them in
  their way"). So a change that rests on the sending service is built for all five in the same change: where
  a service has no call for something, the server does it by itself, as it counts opens and clicks, makes
  the statistics, writes the plain text and holds a scheduled email. Only what a service forbids, or what
  nobody but the service could do, stays off, and then the product says so. `ports` is where the
  five differ: a screen or a method asks the port, and only the settings in which a server's way is chosen
  go by the name of a service (`docs/dashboard.md`, Ports).
- A test email is the one delivery that is simulated, and it always says so. An email sent with
  a test key, or only to test addresses, never reaches the platform, carries `mode: test`
  wherever it is shown or reported, and counts in no metric and on no bill. The owner chose to
  have that sandbox built on 2026-12-05 (`docs/dashboard.md`, The sandbox). It is a way to test,
  never a way to send, and nothing else in the product is simulated.
- The plans, their prices by the month and by the year and their limits
  live in `DASHBOARD_PLANS` (`apps/api/src/constants/dashboard-plans.ts`), and nowhere else. A
  table, a page, a calculator or a sentence that needs one reads it from there, through the
  helpers in that file, and a workspace's limits are read from it by plan id on every request.
  Adding a plan or changing a number is the owner's decision, never a proposal. After a change,
  `bun run billing:sync` in `apps/api` says what Stripe still holds (`docs/dashboard.md`, Billing).
  Past the number of a paid plan sending goes on, and each email more is charged at the price the plan
  names for 1,000 (`extraEmailCents`), the owner's decision of 2026-12-30. Only the free plan stops at
  its limit, and a plan paid by the year while an invoice for its extra emails is open. A person switches
  a plan, never the product.
  One plan is not in that table: `self_hosted`, which a workspace gets on a server of one's own.
  It has the limits that server's owner set and none where he set none, and it is never sold
  (the owner's decision of 2026-11-29). Its limits are read from the server's settings each time
  a workspace is loaded, so a change holds for every workspace at once.
- A plan changes only when the payment provider's signed event says so, never because a browser
  came back from checkout.
- An automation runs what was published, never the copy that is being edited, and a step that
  sends or changes something is done once even when the schedule runs twice
  (`docs/dashboard.md`, Automations).
- The assistant never changes anything by itself. A change the model wants comes back as one
  proposal, and it runs only after the person confirms it. Secrets are removed from everything the
  model is shown.
- A secret is stored as a hash or sealed, shown once when it is made, and never returned again.
- An improvement never takes something away. A tool, a section, a text or a figure that is there stays,
  and a change made for speed or for search changes when and how it loads, or adds to it. If something
  has to go, the owner is asked first. He said so on 2027-01-01, when Hotjar and parts of two kinds of
  pages had been taken out to make the site faster and its pages less alike ("that isn ot an
  otmziaiton that is a reduction").
- No secret reaches the analytics. Google Analytics, Clarity and Hotjar record the address of
  every page of the site and the app, and session recordings of the app mask every text. So a new
  page whose address carries a token, a code or a program's request goes on
  `ANALYTICS_HELD_PATHS` (`packages/app/constants/analytics.ts`) in the same change: nothing
  loads there until the visitor moves on (`docs/dashboard.md`, Analytics).
- A click never tells the activity log the text of a mail. The admin sees what a person clicked, by the
  words on it, so whatever shows how an email, a thread or a draft begins inside something one can click,
  and the field a mail is written in, carries `data-private` (`ACTIVITY_PRIVATE`), and what is noted
  leaves it out. The privacy policy promises it (`docs/dashboard.md`, Activity).
- Every font, picture and file the product shows is ours, served from our own address. A font of
  the product is an npm package (`@fontsource`) that the build bundles into `/assets/`, or a copy
  under `/brand` that a letter links. A font of a design is one we host (`/fonts/`, files in
  `apps/web/public/fonts`), an upload, or a copy. A picture of a person or a workspace, an
  upload, the copy of an email's image or font and a file of received mail live in our storage
  (R2, or the files folder of a server of one's own) and are served from `/v1/files/` or a signed
  link of ours. A picture Google or
  GitHub hands over at sign-in is downloaded and copied there, never linked (`copiedPicture`),
  and `ownPictureOf` keeps any other address from being handed out. Never Google Fonts, Gravatar,
  a favicon or logo service, a placeholder or stock picture, or any other company's server, which
  learns the network address of everyone who opens the page or the mail. The owner asked for it
  on 2026-12-12 ("no google fonts or anything anywhere, even in the mails", then "we never show
  attachments from somewhere else besides our servers ... this is an in-code rule, agent rule and
  we apply it everywhere"), and the privacy policy promises it (`site.privacy.cookiesFiles`).
  `house/files-are-our-own` refuses such an address in code, and `test/files-our-own.test.ts` in
  `apps/api` holds every style sheet, page, letter and starter to it. A workspace's own designs
  follow it too, with no switch to turn it off: every image and font of a template or a broadcast
  is copied, the editor shows only the copies (`lib/dashboard-design-canvas-own.ts`), and an
  email links only the copies and leaves out a file that could not be copied. The one thing left
  as written is HTML a program sends itself with `emails.send`, which is never searched for files
  (`docs/dashboard.md`, The email API, Image hosting).
- A sign-in ends at the second step. For an account with two-factor authentication on, a session
  that has not passed its code is nobody: read the person behind a request with `auth.userOf`
  and nothing else, and a new way in needs no code of its own (`docs/dashboard.md`,
  Two-factor authentication).
- A workspace is closed only by its owner, signed in, by typing its name, and not while it is on a
  paid plan. Nothing else removes a whole workspace, apart from deleting an account: the person,
  signed in, types the address they sign in with (and a code, if two-factor authentication is on),
  and the workspaces on the free plan that only they are in go with the account. It is refused while
  they own one someone else works in or one on a paid plan, and to the owner of a server of one's
  own (`docs/dashboard.md`, Your account).
- A refused input says what is wrong and names the field.
- Every input shows a placeholder: an example of what goes in it, as a message key ("Ada
  Lovelace", "ada@example.com", "Welcome series"). A password shows masked dots
  (`common.forms.passwordPlaceholder`) and a key shows its prefix (`re_...`, the platform's
  `nm_live_...` from `APP_KEY_PREFIX`), and a password or a key is typed into `PasswordInput`,
  masked with a button that shows it. Only the fields a browser draws no placeholder in (date,
  time and the like) go without. `house/inputs-have-placeholders` refuses the rest; the shared
  examples are in `packages/app/constants/dashboard-placeholders.ts`. The owner made it a rule on
  2026-12-12 ("all the inputs everywhere should have placeholders ... this is a rule").
- An email address is checked by one rule, in a form and in the API alike: `EMAIL` in a form
  (`packages/ui/constants/lib.ts`) is `EMAIL_ADDRESS_SHAPE` (`apps/api/src/constants/email-address.ts`),
  the rule of zod's `.email()` that the API's schemas use, and `test/email-address.test.ts` holds the
  two equal. So a form never lets through an address the API refuses, such as `name@mail.co/`, which
  the looser check before 2026-12-12 did.
- The SDK and the command line follow semantic versioning, and once a version is on npm the API
  keeps everything it calls. A minor version adds a method, an optional field, a command, a flag
  or an error code. The SDK and `DASHBOARD_API_VERSION` move to it together, and the command line
  keeps a version of its own, which started at 1.0.0 and raises its minor when it gains a command
  or a flag (the owner's decision of 2026-12-07: "cli is not published at all, it doesn't follow
  the sdk"). A major version is the only one that removes or renames a method, a field, a command or a flag, makes
  a field required, narrows a type, changes a verb, a path, an error code or an exit code, or
  raises the lowest Node.js version. One path is the owner's exception: on 2026-12-22 he moved the
  MCP server from `/v1/mcp` to an address of its own and had the old one removed
  (`docs/dashboard.md`, The address of the MCP server). There are no patch versions: a fix or a rewording ships in
  the next minor too, as 1.1.0, then 1.2.0 (the owner's decision of 2026-12-06, "no need to go
  low"). From the first publication,
  `test/surface.test.ts` and `test/surface-types.ts` in `apps/api` hold the code to what was
  published: a failure there means a major version or a change that must not ship. Only what
  the release check built from a pushed commit is published, and only by
  `bun run release:publish` (with a package's name, such as `sdk`, `cli`, `server` or a
  language, or with nothing for every package that is ready): it runs `release:check`, then
  uploads each package to its registry with the tokens in envless (project `sdk`, environment
  `prod`) and tags the commit for each. Since 2026-12-17 an agent runs the releases, at the
  owner's word ("when we do releases you do that not me"), and the tokens stay the owner's: he
  makes each on its registry and sets it in envless, and `bun run release:tokens` says which are
  set, by name only. npm checks a new version for malware before anyone can install it, and
  gives a package that is new a public placeholder version, `0.0.0-stage`, of its own: nothing
  in the script causes or prevents either. The deploy guard lets `bun run release:publish` and
  `bun run release:tokens` through and refuses every other way to publish, the tokens' names and
  the `sdk` project to every agent (`docs/dashboard.md`, Releasing).
- Every new version of an SDK or the command line has its changelog entry, written in the
  change that raises the version: `packages/app/constants/site-changelog-sdk.ts`,
  `site-changelog-cli.ts` or one per language (`site-changelog-python.ts` and the like), newest
  first, with its date and each change marked new, improved, fixed or breaking, as the SDK's
  1.1.0 and the CLI's 1.0.0 have it. Its copy is message keys under `site.changelog` in
  `en.json`. `published` is set only once its registry serves the version to everyone
  (Releasing, step 5), and the release check refuses a version whose entry is missing.
  A change of the API that everyone sees goes into the platform changelog
  (`site-changelog-platform.ts`) on its day (`docs/dashboard.md`, The changelog).
- A webhook address is a public `https` host. The API refuses an IP literal, `localhost` and
  private names. Any other address somebody in a workspace may choose is fetched through the ports
  (`outboundFetch`) and never with a bare `fetch`: on a server of one's own there is a network
  behind it (`docs/dashboard.md`, Hosting, What the server reaches).
- Text that a stranger or a customer writes is read in time that grows with its length and no
  faster, because one server of one's own is one process. A new pattern or loop over such text gets
  a case in `test/hostile-input.test.ts` (`docs/dashboard.md`, The email API, Slow input).
- `put` is for a row that is new. A row that was read earlier is written back with `replace`, `amend`
  or `adjust`, and a change to a whole one goes through `changedRow`. Otherwise a member, a webhook, a
  domain or a contact that was removed meanwhile comes back, and what happened in between, such as an
  unsubscribe or a cancel, is undone (`docs/dashboard.md`, Storage).
- The schedule is everybody's minute. A job of it claims its rows with `claimDue`, works on them with
  `takeTurns` under a time limit, and never waits on a customer's own server outside of that, so the
  backlog or the slow endpoint of one workspace holds up nobody else (`docs/dashboard.md`, The
  schedule).
- Keep work out of module scope in Worker code: a cold isolate evaluates every module it imports
  before it answers.
- A request waits for the database as few times in a row as it can, since each wait is a trip to where
  the database lives. What does not depend on each other is asked at once (`Promise.all`, `begun`), many
  rows are one call (`getMany`, `insertMany`) and never a loop of reads, and what the caller does not
  wait for runs after the answer (`afterwards`). What the caller's next call builds on is done before
  it, and a limit that a kept row (`recent`) refuses is asked of the database once more. A new filter or
  order over a large collection comes with its index. `test/dashboard-round-trips.test.ts` counts the
  waits (`docs/dashboard.md`, Storage, Round trips).
- A page of the dashboard asks for its data before its code is there. What a new page or tab reads as
  it opens goes into `DASHBOARD_OPENINGS` (`packages/app/constants/dashboard-openings.ts`), and a part a
  person opens later, such as a dialog with an editor, is made with `lazyChunk`.
  `test/dashboard-openings.test.ts` and `test/web-separation.test.ts` refuse the rest
  (`docs/dashboard.md`, The web app). The owner asked on 2026-12-23 for everything that has to do with
  data to be as fast as it can be, and these two rules are how it stays so.
- The look is black, white and grey, in one typeface, with one flat colour for each feature (its
  tone), and it is the same on the site, the docs, the sign-in page, the dashboard and the
  catalog. A tone fills a tag's icon tile, a pixel pattern, the line of an open step and a band,
  and nothing else: buttons stay black and white, a status keeps its own colour, and the
  dashboard shows no tone at all. The pages about a way a server of one's own sends carry the
  colour of that service in place of a feature's (Cloudflare's orange, Amazon's orange, the
  platform's red), and nothing else does (`docs/design-system.md`, The colour of a service). A page title has no icon before it, and the icon tile of an
  empty state is grey on every surface. No gradient, no
  glow and no blurred layer, anywhere. The one exception is the fade at the top and the bottom
  edge of an area that scrolls, which is a mask and not a colour (`ScrollFade`,
  `docs/design-system.md`). The mark of another product is not our look: `OpenEmailMark` draws
  OpenEmail's from its own file, gradient and all (`docs/design-system.md`, The logo). A pattern is squares, dots or ticks with hard edges, drawn by
  `PixelField` and the three ground classes, and never a smooth fade. Tags, stickers, stages,
  numbered steps, strip cards and bands are shared components (`docs/design-system.md`, Tones and
  pixels): use them, and never draw a second one.
  A card paints with `bg-card`, and `bg-background` is the ground of a page only. A page
  description is seven words at most and an empty state five. A page is keyboard first: each
  action on it has a key, shown beside it (`docs/design-system.md`).
- The design system is for us. No page, menu, message, docs page, `robots.txt` or changelog links to it or
  names it, and no screen loads a file of its catalog. The owner decided it on 2027-01-01, and
  `apps/api/test/design-system-app.test.ts` holds the code to it (`docs/design-system.md`, The catalog).
- Every public page has a Markdown twin at its own address plus `.md`, and `llms.txt` lists
  them. The build writes them (`packages/app/scripts/site-markdown.ts`): a docs page and a blog
  post from their typed blocks, every other page from the HTML the build rendered. So a new
  public page needs nothing but good markup: text in headings, paragraphs, lists and tables, a
  closed answer still in the page, and a picture of the product inside `SiteWindow`, which the
  twin describes by its label (`docs/dashboard.md`, Pages made at build time).
- A public page keeps still. Search engines add up how far a page moves by itself while it is open. A
  figure whose code loads late is written into the page first (`SiteGate prerendered`), a figure that
  turns by itself keeps the height of its tallest one (`SiteSteps`), and one that grows while it plays
  reserves its last height. To check a page, scroll through it and rest on each section on a phone,
  since loading it shows none of this. And a file that fails to load never takes the page with it: a late
  figure is made with `lazyPart`, never `lazy` (`docs/dashboard.md`, Pages made at build time).
- A public page loads little. A file that every page reads, a constants file above all, never imports a
  changelog, the index of the docs, the templates or a screen of the dashboard: the one value it needs
  goes into a small file of its own. `test/web-separation.test.ts` refuses the rest.
- A tab switcher has an icon on every tab, underlined or not, in the dashboard, the admin, the site
  and the docs alike: the components require it (`PageTabItem`, `SegmentedTabItem` and a code
  tab's `mark`), and the owner repeated it on 2026-12-12 ("all tabs ... must have icons, this is a
  rule ... everywhere"). A switch
  between kinds of one list is a filter in the toolbar, never tabs. The views of a page or a
  studio are underlined tabs, `PageTabs`: on a page under the title (`ShellPage tabs`), as on
  Audiences, never a switch in the header. A list is drawn as a list: no grid of cards and no
  grid and list switch. The owner set both on 2026-12-06 (`docs/design-system.md`).
- The item you are on does nothing. The sidebar entry of the page shown, the open tab, the chosen
  option, the current workspace and the page itself among search results keep the default
  cursor, and a click on one changes nothing but closing the menu or dialog it sits in. A link to
  a page of the app is `PageLink`, never React Router's `Link`, in a menu, a sidebar, a header, a
  footer or a tab list, and code that navigates by itself asks `useCurrentPage` first. The owner
  called it a main rule on 2026-12-06 (`docs/design-system.md`, The item you are on).
- An ID is shown in a field of its own that nobody can type in, with a copy button:
  `CopyField variant="field"`, or `field: true` on an item of a `PropertyList`. Never bare text
  beside a label. The owner made it a rule on 2026-12-10 ("ids everywhere, this is a rule"), and
  the address a person signs in with is shown the same way (`docs/design-system.md`, IDs).
- Every view keeps its state in the address. A search, a filter, a time, a sort, a page, a page
  size and a tab that are not the default are in the URL, so the view can be linked, reloaded and
  gone back to; a default is not written, a change goes back to the first page, and leaving a tab
  drops what belonged to it. A dialog or a sheet keeps its own state. The owner made it a rule on
  2026-12-12 ("the non default filters, they have them in the url everywhere, this is a rule we
  do"), in the dashboard, the admin and the site alike (`docs/admin.md`, Adding a page).
- Every read polls. A screen asks again on a timer, shows its loader only before its first
  answer, and a poll replaces the data in place: the page of the table that is open, with its
  search and filters, and a form keeps what was typed. A poll that fails keeps what is shown. In
  the admin a read asks again every 15 seconds, or 60 if it counts every row or asks Stripe
  (`adminQueryClient`, `docs/admin.md`, Adding a page). In the dashboard each screen polls at its
  pace in `DASHBOARD_LIVE_MS`, templates, billing and the account included, and only a template
  open in the editor is left alone, so a poll never replaces a draft (`docs/dashboard.md`). The owner made it a rule on 2026-12-12 ("gets does polling ... this is a
  rule that must be like that").
- A number that changes counts to its new value, everywhere: `AnimatedNumber`
  (`packages/ui/components/animated-number.tsx`) takes the number, or the whole text it stands in.
  A tile, a meter, a legend, the paging and a `NUMBER` column of a table do it by themselves, and an
  item of a `PropertyList` that is an amount says `counted: true`. What is not an amount never
  counts: a date, a version, a port, the status of an answer, an id. The owner made it a rule on
  2026-12-22 ("a global function that does that switch please everywhere")
  (`docs/design-system.md`, Numbers that change).
- A toolbar starts with its search and ends with its filters. The `SearchField` comes first and
  takes `SEARCH_TOOLBAR_CLASS`, which pushes every other control to the end. The owner made it a
  rule on 2026-12-12 ("search is on the start and other filters on the end everywhere"), in the
  dashboard and the admin alike.
- Every page's title is "<Page> - " and the product's name, built by `productTitle`, on the site,
  the docs, the dashboard and the admin. The homepage alone has a title of its own. The sign-in
  page is "Auth" in the app and in the admin alike: the owner's rule of 2026-12-12, which holds
  everywhere but the homepage, "even for admin".
- Whatever a person can delete, cancel or revoke is reached the same way everywhere: from the
  three dots of its row in every list that shows it, and from the three dots in the header of its
  own page when it has one, as the last item and in the destructive look. It always asks first
  (`DashboardRemoveDialog` or `ConfirmDestructive`), and a row with nothing to do shows no three
  dots. A page may keep a Danger zone at its foot as well. The owner asked for it on 2026-12-16,
  when he looked for the three dots to delete a domain and found none ("make sure that is what
  happens everywhere"), and the action and its toasts live in one hook that the list and the page
  share (`docs/design-system.md`, Menus and dialogs).
- An empty state is one block, `EmptySlot`, with its icon, wherever something can be empty: a
  page, a card, a pane, a sheet, a menu. Its `size` fits it to the place. Never a bare line of
  grey text, however small the area (`docs/design-system.md`, Empty states).
- A table, an input, a dialog or a toolbar is one component with props. Never write a second copy
  for another screen (rule 1).
- A public page is rendered once at build time, with no browser, and the browser then takes over
  that markup. So nothing on the homepage, a site page, the docs or the blog reads `window`,
  `document` or `localStorage` while it renders, and what is drawn first depends on no clock, no
  random number and no screen size. Effects and handlers are free. Where the build wrote
  `__spa-fallback.html`, a host answers an address that is not a file with that one, never with
  `index.html`, which is then the homepage. The self-host package's build renders no page ahead
  of time, because it does not know the API's address (`docs/dashboard.md`, Pages made at build
  time).

## IMPORTANT RESTRICTIONS

- **NEVER run project-wide format commands** (`bun run check`, `bun run format`, `bun run check:format`)
- `format` rewrites every `.ts` and `.tsx` file in `apps/`, and the checks report on the whole tree
- Only use targeted linting/formatting on specific files when absolutely necessary
- Focus on the specific task at hand without touching unrelated files

---

# House rules

These override defaults and habits. Everything above is *how to run things* and what every
feature must do; everything below is *how to write things*.

## 1. Everything is a component

Nothing gets written inline that another screen could want. Before you write any
markup, **search for an existing component and use it**. Only when nothing fits
do you create one — in the shared tree, not next to the page that needed it.

### Where components live

Everything another app could want lives in a shared package, and an app keeps only
its own routes, screens and content. There are no barrel files outside `packages/sdk`, so nothing
is discoverable by autocomplete: you have to look.

```
packages/ui/components/          the building blocks. Look here FIRST.
packages/ui/hooks/               hooks that make no request
packages/ui/lib/                 helpers that make no request
packages/client/providers/       the API client the dashboard screens share
packages/client/lib/             the request layer: sign-in, shown errors, the contact form
packages/app/components/dashboard/       the dashboard's screens and their parts
packages/app/components/design-system/   the catalog pages
packages/app/components/homepage/        the homepage, the pricing page and the site's frame
packages/app/components/site/            the site's other pages and their parts
packages/app/components/docs/            the docs
packages/app/components/blog/            the blog
packages/app/components/templates/       the template gallery
packages/app/hooks/                  hooks for one product surface
packages/app/lib/                    helpers for one product surface
```

Two questions place a file. If it makes no request and names no product idea, it
goes in `packages/ui`. If it makes a request and every app would want it, it goes in
`packages/client`. Everything else stays in `packages/app`. `packages/ui` has no dependency
on `packages/client`, so a block cannot reach the API: give it a prop, or read a context the
app fills, as `UiSettingsContext` carries the person's settings to `useAnimations`. A
package never imports from an app.

`packages/app` is the product code of the site and the dashboard. `apps/web` and `apps/dashboard`
hold only their root, config and a few routes, and reach the rest as `@repo/app/...`. A
page in `packages/app/app/` gets a file at the same path in the app that re-exports it:
write those with `bun run routes` in the app, never by hand.

`apps/api` has no JSX.

### How to check before you build

```bash
ls packages/ui/components
grep -rn "ComponentName" packages/ui packages/app apps/admin --include='*.tsx' | head
grep -rn "the-class-string-you-were-about-to-paste" packages/ui packages/app apps/admin
```

That third one matters most. A repeated class string is a component you failed
to find.

### What already exists in `packages/ui/components`

The catalog (`bun run dev:design-system`) shows every component with its variants, and
`packages/app/constants/design-system-inventory.generated.ts` lists them all, with what each exports
and the catalog page that draws it. Look there before the folder listing (`docs/design-system.md`).

Radix-backed primitives — `avatar` `button` `checkbox`
`choice-chips` `collapsible` `dialog` `dropdown-menu` `hint` `label`
`navigation-menu` `page-tabs` `popover` `progress` `radio-group` `scroll-area`
`segmented-tabs` `segmented-toggle` `select` `separator` `sheet` `slider` `switch`
`tabs` `toggle` `toggle-group` `tooltip`.

Project composites, the ones most often reinvented — `data-table`
`empty-slot` `panel-title`
`entity-avatar` `kbd` `spinner` `copy-button` `search-field`
`filter-select` `filter-trigger-label` `confirm-destructive`
`date-time-fields` `row-menu` `more-menu` `page-link`.

A page header keeps its main action and its filters as buttons and puts everything else behind
one three-dots button (`MoreMenu header` in `components/more-menu.tsx`), which is always the last
control of the row. Every control in a header is 32px tall, and 40px on a touch screen, which the shared
controls do by themselves (`docs/design-system.md`, On a touch screen).
`SegmentedTabs` has a fixed height in every size (`SEGMENTED_TABS_LIST_CLASSES` and its
neighbours in `constants/ui.ts`), so never size one from a call site: a switch inside content
(code languages, a demo) takes `PANEL` and an icon each, a switch beside the inputs of a toolbar
takes `TOOLBAR`, and `COMPACT` is for a small switch inside a row. The views of a page, a studio
or a panel are `PageTabs`, underlined, and never segmented.
A dropdown is `Select`, or `SearchSelect` when the choices are an array of options. Both are one
component: from eight options it opens with a search field by itself, and with `custom` a person
may also type a value of their own (an event name, a property). Never a native `<select>`, a
`<datalist>` or an `<input list>`: `house/dropdowns-are-shared` refuses them. Keep each
`SelectItem` a direct child of `SelectContent` or `SelectGroup`, since the items are read from
there (`docs/design-system.md`, Dropdowns).
A copy button shows on hover, like a row's pencil: `CopyButton` carries `copy-reveal` (opt out with
`reveal={false}`), and `packages/ui/styles/globals.css` hides it inside a `group/setting` (every
row with `SETTINGS_ROW_CLASS`), a `group/row` (every `DataTable` row) or a `group/copy` container on a fine pointer
until that container is hovered or focused. Outside those groups it stays visible, so give a new
container `COPY_REVEAL_GROUP_CLASS` (`CodeFigure` and `PropertyList` have it).

Also: `calendar` `resizable` `input-otp`
`badge` `skeleton` `textarea` `input` `toaster` `virtual-grid` (a windowed card
grid inside a `ScrollArea`).

The shared folder holds only what a screen of the product uses. Everything else was removed on
2026-11-29, at the owner's request, with the catalog cards that showed it, so that no piece of the
old product is left to be seen. Do not keep a component for later: add it with the screen that
needs it.

The pieces of the look, which carry a feature's tone (`docs/design-system.md`, Tones and
pixels): `tone-tag` `sticker` `tone-tile` `pixel-field` `pixel-strip` `pixel-corner`
`figure-stage` `step-list` `figure-tabs` `figure-links` `strip-card` `tone-band`.

Radix is imported from the unified `radix-ui` package, never `@radix-ui/*`.

### Rules for the components you write

- One component per file, `kebab-case.tsx`, named `PascalCase` export. No
  default exports.
- Variants go through `class-variance-authority` in the component — not a
  conditional class string at the call site. See `packages/ui/components/button.tsx`.
- A shared class token is a constant (rule 5): it lives in `constants/<domain>.ts`
  and is imported, never pasted. `SETTINGS_CARD_CLASS` and `SETTINGS_ROW_CLASS`
  in `packages/ui/constants/settings.ts` are the canonical examples; every copy that used to
  be pasted now imports them.
- Import through the alias: `#ui/components/button` inside the package and
  `@repo/ui/components/button` from an app. Never `../ui/button`; see rule 6 for the
  alias every other tree uses and for the files that are exempt.
- Extending an existing component beats forking it. If two things nearly match,
  add a prop or a variant — do not create `thing-2.tsx`.
- Shared state logic goes in `packages/ui/hooks/` as `use-*.ts`, or in
  `packages/app/hooks/` when it makes a request, same rules.

---

## 2. No semicolons

Statements do not end in `;`. Write it plain:

```ts
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function SaveButton({ onSave }: SaveButtonProps) {
  return <Button onClick={onSave}>{m['common.actions.save']()}</Button>
}
```

Two things to know before you apply this:

- **`.prettierrc` sets `"semi": false`.** Formatting a single file converges it
  to the rule. Prettier runs in no hook, and there is no CI: the repository has
  no GitHub workflows, on purpose, because of the Actions minutes. The gates are
  the local git hooks in `.husky/`. Formatting is therefore always something you
  choose, never something that happens to you.
- **ASI hazards keep their leading semicolon.** A statement starting with `(`,
  `[`, or a template literal needs a `;` in front of it or it joins the previous
  line.

  ```ts
  ;[out[i], out[j]] = [out[j], out[i]]
  ```

**Do not do a repo-wide reformat.** A bulk `bun run format` would rewrite files
nobody is working on and collide with the other sessions live in
this checkout. The semicolons have converged, but plenty of files differ from
Prettier in other ways, so `prettier --check` reporting files is expected, not a
regression.

Everything else in `.prettierrc` stands: 2-space indent, single quotes, 100
columns, sorted imports, Tailwind class sorting. `packages/sdk` has its own
`.prettierrc`, with a 4-space indent and no trailing commas.

---

## 3. No comments

There are no comments in this repository. Not `//`, `/* */`, `{/* */}`, `#`,
`--` or `<!-- -->`, in any file type, and not in strings that are themselves
code either: CSS in a template literal, a script injected into an iframe, SQL
in a `sql` tag, a header written into a generated file. There is no exemption
for a clever reason, a TODO, a section divider or a "why". If a block needs a
paragraph to be understood, extract a well-named function or component.

```ts
const isAwaitingDkimPropagation = identity.dkimStatus === 'pending'
if (isAwaitingDkimPropagation) return holdForRetry(identity)
```

### It is enforced, not requested

`scripts/comments/` finds and removes comments in every format in the tree except a
`Dockerfile`, an `*.env.example` file and a `.jq` file, which it does not read. It
uses TypeScript's own parser for JS and TS, so a `//` in a URL, a regex or JSX
text is never mistaken for one, and it keeps the surrounding layout intact.
Three things run it:

- **A Claude Code hook.** `.claude/settings.json` runs it after every `Edit`,
  `MultiEdit` and `Write`. A comment you write is gone before your next step,
  and the hook tells you which lines it took. The file on disk then differs from
  what you wrote, so re-read it before editing it again.
- **`.husky/pre-commit`** checks the staged content of every staged file and
  refuses the commit.
- **`.husky/pre-push`** checks every file on disk, tracked or not, which also
  catches commits made with `--no-verify`.

The hook cannot see files written through Bash (`sed`, heredocs, `cat >`). The
git gates can. When one refuses:

```bash
bun scripts/comments/index.ts <files>
bun scripts/comments/index.ts --check <files>
bun scripts/comments/index.ts --all --check
```

The first strips, the second reports, the third reports on the whole tree.

Do not work around it. Do not widen the directive list to keep prose alive, and
do not move a comment into a string to hide it from the parser.

### What survives

Only what a tool reads. The list is `SCRIPT_DIRECTIVES` and its neighbours in
`scripts/comments/constants.ts`, and nowhere else:

- `oxlint-disable*` and `eslint-disable*`. Oxlint (pre-commit) reads them. The
  rule list stays, a `-- reason` suffix is removed.
- `@ts-expect-error` and `@ts-ignore`, bare. The reason after them is removed.
  A stale `@ts-expect-error` is itself a type error, so never delete one blind.
- Triple-slash references, `#__PURE__`, `@vite-ignore`, `prettier-ignore`, JSX
  pragmas, test and coverage pragmas, source-map comments, and JSDoc type tags
  in plain `.js` files, which `checkJs` reads.
- `--> statement-breakpoint` in migration SQL.
- Shebangs and anything inside a shell heredoc or a YAML block scalar, which is
  string content.
- In Go, the `//go:` directives such as `//go:build`, `//line`, the output an
  example checks, and the generated-code line (`// Code generated ... DO NOT EDIT.`),
  which every generated file of the Go SDK starts with.
- In PHP, nothing but a legal notice. An attribute (`#[...]`) is code, and the tool reads a
  PHP file with PHP's own tokenizer, so it checks one only on a machine that has PHP.
- In Rust, nothing but a legal notice. A doc comment (`///`, `//!`) is a comment and goes, and
  an attribute (`#[...]`, `#![...]`) is code.
- In Python, `type:`, `noqa`, `pragma:` and `fmt:` directives and the encoding
  line. In Ruby, the magic comments of a file's first lines, which the
  interpreter reads (every file of the Ruby SDK starts with
  `# frozen_string_literal: true`), and `rubocop:` and `:nocov:` directives.
- Legal notices (`/*!`, `@license`, `SPDX-License-Identifier`, `Copyright (c)`).
- Generated trees are skipped: `paraglide/`, `.react-router/`,
  `worker-configuration.d.ts`, `*.generated.ts`.

`biome-ignore` is not on the list, because nothing here runs Biome.

Not comments, and left alone: code samples shown to a reader (the API reference
and the catalog), text inside a prompt string, which the model reads, and
Markdown, which is documentation.

The database carries no comments either: no drizzle `.comment()`, no SQL
`COMMENT ON`. Column and table meaning lives in the name. The tool cannot see a
`.comment()` call, so this one is on you.

---

## 4. No em dashes in anything a person reads

The em dash is the tell. A product whose empty states, toasts and marketing copy
are stitched together with ` — ` reads as machine-written, however good the
sentences are, and readers who have never heard the word "em dash" still notice
that everything sounds the same.

So: **no `—` in user-facing copy.** UI labels, empty states, toast messages,
button text, page descriptions, error messages, docs prose, marketing pages,
email templates. Anywhere a person can read the words.

Rewrite rather than substitute. The dash is usually hiding one of three things,
and each has a plain form:

| Hiding | Before | After |
| --- | --- | --- |
| Two sentences, so split them | `Nothing is waiting on you — every inbox conversation ended with your reply.` | `Nothing is waiting on you. Every inbox conversation ended with your reply.` |
| An aside, so use commas or brackets, or drop it | `The request failed — not your preferences.` | `The request failed, not your preferences.` |
| A label glued to a value, so use a colon | `Delivered — 412 of 480` | `Delivered: 412 of 480` |

Do not swap one affectation for another. A semicolon where the dash was is the
same sentence wearing a different hat, and `--` is worse than either.

The same applies to the rest of the house style everyone recognises: no
"delve", no "it's not just X, it's Y", no three-item lists where two will do, no
sentence that opens by restating the question.

## 5. Types and constants live in one place

This is a must, and oxlint enforces it (see below) in `apps/web`, `apps/admin`, `apps/design-system`, `packages/app`,
`apps/api/src`, `apps/api/scripts`, `apps/server/src` and `apps/server/test`. Nothing checks it in
`apps/dashboard`. Outside
its three trees, an app declares no `type`, `interface` or `enum`, writes no
inline object type, and holds no constant value. That covers every file
(components, pages, hooks, providers, stores, lib, utils, config, scripts,
routes, services) at every depth: a `type` inside a function body counts, and so
does `const k = 1024` inside one. They live in three trees per app, one file per
domain, where the domain is the `components/` subfolder, route segment or `lib/`
area the thing belongs to (`dashboard`, `design-system`, `homepage`, `hooks`, `lib`)
and `generals` is for app-wide values:

```
packages/app/types/interfaces/<domain>.ts   interfaces
packages/app/types/types/<domain>.ts        type aliases and enums
packages/app/constants/<domain>.ts          constants, tables, palettes, copy blocks (.tsx if a value holds JSX)
```

`apps/api` has them under `src/` (`apps/api/src/constants/<domain>.ts`,
`apps/api/src/types/interfaces/<domain>.ts`, `apps/api/src/types/types/<domain>.ts`).
`apps/api/scripts` uses the `src/` trees, `apps/server` has them under `src/` too, and `apps/admin`
at its root. `packages/ui`, `packages/client`, `packages/messages`,
`packages/opensend` and `packages/cli` have the same three trees at their root. A domain can sit on both sides:
what the packages need is in the package's file, and what only the product needs stays in the app's
file of the same name. Import each name from where it lives, and add a new value to the side that
needs it.

The packages and tools are held to the same rule, each with the trees its own
layout already had (`LIBRARY_ROOTS` in `lint/constants.mjs`):

```
packages/sdk                               ts/<domain>/<Type>.ts (one type per file) and data/
scripts/                                   the constants.ts and types.ts of each folder
lint                                       lint/constants.mjs
```

A `*-paths.ts` registry (rule 11) counts as a tree there too.

```ts
import type { DashboardScreens } from '@/types/interfaces/dashboard'
import type { DashboardScreen } from '@/types/types/dashboard'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
```

Three shapes count, whatever they look like at the call site:

- **A named type.** `type Props = …` above a component, or inside it.
- **An inline object type.** `({ children }: { children: ReactNode })`,
  `useState<{ id: string } | null>`, `as { data: Uint8Array }` and
  `ComponentProps<'div'> & { inset?: boolean }` are all declarations; the
  braces are the type. Name it, move it to `types/interfaces/<domain>.ts`, and
  name a prop type after its component (`SheetContentProps`, not `Props`).
- **A constant value, in any casing.** `const LIMIT = 50` at the top of a page,
  `const settingsCardClass = '…'`, `const steps = [{ … }]` and `const k = 1024`
  inside a function are the same thing. It moves to `constants/<domain>.ts`
  under an UPPER_SNAKE name that says what it is (`BYTES_PER_KIBIBYTE`, not
  `K`). So is a constant that never got a name, which is where they hide:
  - a default value: `({ size = 28 })`, `(limit = 50)`,
    `const { history = 'replace' } = options`, `useState(25)`. Default to a
    named constant, or to the member of the set it belongs to
    (`folder = FOLDERS.INBOX`). A user-facing default is a paraglide message
    (rule 7), never an English literal.
  - a literal table used in place: `['png', 'jpg'].includes(ext)`,
    `for (const q of [0.85, 0.7])`, `new Set([...]).has(x)`,
    `({ ACCEPTED: 'Accepted' })[status]`, `git(['rev-parse', 'HEAD'])`. Use
    `[...NAME]` where the receiver changes the array.
  - a regex: `/^\d+$/.test(value)` becomes `DIGITS_ONLY.test(value)`. Reuse the
    constant that already holds the same regex.
  - a `let` that never changes, and a destructured constant
    (`const [a, b] = [1, 2]`).

A value that needs a private helper moves with the helper. A value that is really
computed at runtime is not a constant: give it a camelCase name and leave it where
it is. Names are unique across all three trees, so grep before you add one.

### The lint rules

`lint/house-rules.mjs` is an oxlint JS plugin, loaded by `.oxlintrc.json`, with
its tables in `lint/constants.mjs`. Its rule 5 rules cover the apps above
(`APP_ROOTS`) and every package or tool (`LIBRARY_ROOTS`). The rule used to live
only in prose and kept failing, and `docs/house-rules.md` says how:

- `house/types-live-in-types`: any `type`, `interface`, `enum`, `declare
  global` block, inline object type or inline mapped type outside the trees.
- `house/constants-live-in-constants`: any `UPPER_SNAKE` const outside the
  trees, and any const of any casing whose value is constant data (literals,
  arrays and objects of them, templates of constants, `new
  Set`/`Map`/`RegExp` of constants), at any depth; the same for a `let` or
  `var` that never changes and for a destructured declaration.
- `house/defaults-are-constants`: a parameter or destructuring default, or the
  initial value of `useState`, `useRef` or `useReducer`, written as a literal.
- `house/tables-are-constants`: an array, Set or Map holding literals, used in
  an expression rather than named, or an object literal looked up
  (`{...}[key]`) or iterated (`Object.entries({...})`) in place.
- `house/regexes-are-constants`: a regex literal, or a `new RegExp` of
  constants, written inline.
- `house/string-sets-are-named`: a hand-written string-literal union or an
  inline `z.enum([...])`, everywhere in the repo, the trees included.
- `house/constants-have-types`: a constant in a constants tree with no
  explicit type. A cast (`as T`) or `satisfies T` counts as one; a function or
  a thunk is typed by its signature and needs none.

`.husky/pre-commit` runs oxlint over the whole tree with `--deny-warnings`, so
one violation anywhere stops every commit, and `.husky/pre-push` lints the
whole tree again. Check your own work before you finish:

```bash
bunx oxlint@1.97.0 --deny-warnings <files>
```

Never switch a `house/` rule off, add an `ignorePatterns` entry, or put an
`oxlint-disable` on a line to get a commit through. Move the declaration. If
the rule is wrong about a case, fix `lint/house-rules.mjs` and prove it with a
probe file that must fail and one that must pass. `.oxlintrc.json` has no
`overrides` block and the tree is at zero, so a finding in your diff is yours.

What the plugin already leaves alone, so no directive is ever needed: generated
files and `.d.ts`; the root tool configs (`vite.config.ts`,
`react-router.config.ts`); react-router route-module
exports (`handle`, `links`, `meta`, `headers`, `config`); aliases (`const Sheet
= SheetPrimitive.Root`); empty accumulators (`const out: string[] = []`);
values the file mutates, and a `new Set` or `new Map` it hands to a function
that may fill it; a `g` or `y` regex inside a function, whose `lastIndex` must
not be shared; any value that references a function or component declared in
the same file; in the PascalCase packages, a value built from imported PascalCase modules (a
command set, a step list); the key union in `Omit` and `Pick`; a trivial
default or initial value (`true`, `false`, `0`, `1`, `-1`, `''`, `[]`, `{}`,
`null`); an array built only from named constants (`[LABELS.INBOX]`,
`[...A, ...B]`) or holding only trivial values (`[false, true]`); and an
array or object literal that is a property of a larger value (an option bag,
an OpenAPI or CLI spec), which belongs to that value.

### Every constant has a type, and nothing is `as const`

No `as const`, anywhere, in any file. A constant carries an explicit type
instead: a named interface or alias from the types trees, or a plain annotation
(`: number`, `: string[]`, `: CSSProperties`). A type inferred from a literal is
a type nobody wrote down, so nobody can find it, reuse it or check a value
against it.

Write down the type TypeScript would infer, named. An object's shape is an
interface in the types tree, an array of them is `Element[]`, and a property
that takes several members of a set uses the set's union alias. When the value
goes straight into a library or app slot, that slot's type is the type
(`Transition`, `Variants`, `CSSProperties`, `QueryMeta`).
An interface has no implicit index signature, which matters in two places: an
object that goes into a `Record<string, ...>` slot (a header record, a URL
filter schema, a Drizzle `columns` map) is a `type` alias of an object type
instead, because an interface cannot fill that slot (Drizzle silently selects
every column), and `Object.values` or `Object.entries` on an interface-typed
set returns `any`, so read a set's values with `valuesOf` from
`@repo/api/constants/sets` (`#api/constants/sets` in the API).

A set of string members is declared once, as an interface of its members. The
constant is typed with that interface, and the union comes from the interface.
A member is then referenced by name and never retyped as a literal:

```ts
export interface ChartTypes {
  AREA: 'area'
  BAR: 'bar'
  LINE: 'line'
}

export type ChartType = ChartTypes[keyof ChartTypes]

export const CHART_TYPES: ChartTypes = {
  AREA: 'area',
  BAR: 'bar',
  LINE: 'line',
}
```

The interface lives in `types/interfaces/<domain>.ts`, the union in
`types/types/<domain>.ts` and the object in `constants/<domain>.ts`. A typo in
either the interface or the object fails to compile, because the two must
agree. A discriminant names its member through the interface
(`{ type: ChartTypes['AREA'] }`), and code builds values through the
constant (`type: CHART_TYPES.AREA`).

Outside `apps/api/test` the tree holds no `as const`. A Claude Code hook (`scripts/house-lint`)
lints each edited file with oxlint and flags an added `as const`. The edit stays on disk, so fix
it at once.

Both older shapes are wrong. `export type ChartType = 'area' | 'bar'` gives
nothing to iterate and nothing to validate an incoming value against, and
`export const CHART_TYPES = ['area', 'bar'] as const` fixes that but still
leaves a single member nameless, which is how a renamed member survives as a
string and crashes a screen at render time. Keys are the UPPER_SNAKE of the
value (`'fade-in-blur'` is `FADE_IN_BLUR`, `'emails:send'` is `EMAILS_SEND`);
a value starting with a digit moves the digits to the end (`'2xl'` is `XL2`).

A few sets cannot spell their values in their keys (opaque codes, MIME sets, role-keyed sets); rule 8
lists them.

Consumers follow from the shape: `Object.values(X)` where a list is needed,
`z.nativeEnum(X)` rather than `z.enum(X)`, `X.MEMBER` rather than the string.
In `packages/sdk` the interface and the object sit together in `data/constants/<Domain>.ts`, and
the union is its own file under `ts/<domain>/`. In the apps and the other packages, the interface
and the union live in the types trees and the object in `constants/<domain>.ts`.

The rule has no shape exemptions. A union that mixes in other members keeps
them and names the literal part (`ChartTypes[keyof ChartTypes]
| null`). An inline field union (`role: 'system' |
'user'`) becomes a named set and a named type. An inline `z.enum([...])`
becomes a named set and `z.nativeEnum`. Name a set after what it holds
(`CHAT_ROLES`), not after the field that happens to use it.

A value sent over the wire is referenced through the set that *defines* the
contract, never through a client lookalike. A render theme is `'light' |
'dark'`; the user's theme preference also has `'system'`, so building one from
the other is a bug even when the strings match today. When the web app
needs a contract set, the set lives in `apps/api/src/constants/<domain>.ts` and
its type in `apps/api/src/types/types/<domain>.ts`, and the client imports them
as `@repo/api/constants/<domain>` and `@repo/api/types/types/<domain>`
(both are wildcard entries in `apps/api/package.json` `exports`). Runtime
helpers and zod schemas still come through their named `exports` entries
(`@repo/api/schemas` for wire shapes); never import a router file into the
client.

Literals stay literal only in generated files and in documentation samples.
Single-literal discriminants (`{ status: 'idle' }`), numeric arrays and arrays
of objects are not string sets.

Keep a domain file a leaf. A constant that needs a heavy runtime import (a
prompt table, a language list) gets its own file, so that a boot module
importing one small value does not drag 100KB in with it.

In `apps/api` this is a hard rule, because the web bundle imports
the server's constants files: from inside the app, a `constants/*.ts` file
value-imports only other `#api/constants/*` files, and imports everything else
with `import type`. A value import from `lib/`, `db/`, `routes/` or `trpc/`
makes an import cycle that can crash the server at boot with a
temporal-dead-zone error, and drags server code into the client. An external
package is allowed only when it is a small leaf that the client never reaches.
A value that needs anything else is computed at runtime: camelCase it and leave
it where it is.

Two carve-outs, both load-bearing:

- Everything `packages/app/scripts/` and the route table reach at runtime is
  executed by Bun, or by React Router's own loader, outside Vite. Today that is
  `app/route-groups.ts`, `constants/app-routes.ts`, `constants/scripts.ts`,
  `constants/system-paths.ts` and the `scripts` and `system-paths` files in the
  types trees. They must not import anything Vite-only or any React component
  module. Most scripts reach further, for example into the site map, the
  docs, the blog and the changelogs, which Bun can load and
  which must therefore stay free of anything Vite-only too (no CSS import, no
  `import.meta.glob`). They import through `@/` like everything else, because Bun reads
  tsconfig `paths` from the tsconfig nearest the importing file, whatever the
  working directory. `bunx react-router routes` in `apps/web` and `apps/dashboard`, and a run of
  the script you touched, are the checks.
- A registry of components is the one constant that value-imports components.
  A file holds one component, so each component sits in its own file and the
  registry, typed like any other constant, imports them. The registry holds
  references, never JSX, so its file stays `.ts`.

## 6. No relative imports

No import starts with `./` or `../`. Every tree has an alias, and
`house/imports-use-alias` in `lint/house-rules.mjs` fails the commit on one that
does not use it. The message names the alias form to write.

| Tree | Alias | Maps to |
| --- | --- | --- |
| `packages/app` | `@/*` | the package root, in `packages/app/tsconfig.json`. `apps/web` maps it there too, so its files compile inside the app |
| `apps/web` | `@/*` | the app's own tree first, which is its pages under `app/`. Everything else it reaches as `@repo/app/*` |
| `apps/admin` | `@/*` | its own tree first, as in `apps/web`. It reaches the product code as `@repo/app/*` |
| `apps/design-system` | `@/*` | as in `apps/web`. It reaches the catalog's screens as `@repo/app/*` |
| `apps/dashboard` | `@/*` | as in `apps/web`, in its tsconfig. No lint rule checks its imports |
| `apps/api` | `#api/*` | `./src/*.ts`, a package.json `"imports"` entry |
| `apps/server` | `#server/*` | `./src/*.ts`, the same kind of entry. It reaches the API as `@repo/api/...` |
| `packages/ui` | `#ui/*` | the package root, one extension per folder, in the `"imports"` of its package.json |
| `packages/client` | `#client/*` | the same, and it reaches the blocks as `@repo/ui/*` |
| `packages/messages` | `#messages/*` | the same |
| `packages/opensend` | `#opensend/*` | the package root, in the `"imports"` of its package.json |
| `packages/cli` | `#cli/*` | the same. It reaches the SDK as `@open-send/sdk/...` and the API's constants as `@repo/api/...` |
| `packages/sdk` | `@/*` | the package root |
| `scripts` | `@/*`, and `@api/*` for `apps/api/src` | `scripts/tsconfig.json` |

`#api/` is a Node subpath import, not a tsconfig path, so it resolves the
same in tsc, Bun and Vite from any working directory. Two things
follow from the pattern mapping to `./src/*.ts`: a directory module is imported
as `#api/trpc/dashboard/index`, not `#api/trpc/dashboard`, and a target that is not a `.ts` file
under `src` needs its own exact key.

**`apps/api` cannot use `@/`.** The web app's typecheck compiles server
sources, and TypeScript applies one `paths` map to every file in a program, so a
server file importing `@/constants/dashboard-ask` resolves to the product code's file of that
name, and it fails silently rather than loudly.

The web tsconfigs also map the SDK's own `@/` prefixes (`@/core`,
`@/data`, `@/helpers`, `@/prebuild`, `@/resources`, `@/ts`) to `packages/sdk`. A
longer prefix wins, so never give the app or `packages/app` a top-level folder by
one of those names. A package whose types reach the API's types (`packages/client`,
`packages/opensend`, `packages/cli`) maps `@/*` to `packages/sdk` for the same reason.

From `apps/web` and `packages/app`, server code is reached only through the `exports` map,
as `@repo/api/<subpath>`. Never a relative path into `apps/api`, and
never `@/../api/src/...`, which resolves but is a relative path wearing a
costume. A module the client needs gets an entry in `apps/api/package.json`
`exports`; if it lives under `routes/`, move it to `lib/` first.

No route module imports the generated `+types`. A page in `packages/app` compiles inside the app,
which generates types for its own route table only, so a route takes its argument types
from `react-router` (`ClientLoaderFunctionArgs`, `MetaArgs`, `LinksFunction`).

A package never imports from an app, and `house/imports-use-alias` refuses `@/` in the packages
with a `#` alias.
`#ui/`, `#client/`, `#messages/`, `#opensend/` and `#cli/` are Node subpath imports like `#api/`. A file
whose extension differs from its folder's needs an exact key in the `imports` of its package.json,
and in its `exports` too once another package imports it.

`apps/web` and `packages/app` reach a package by its name, as
`@repo/ui/components/button`, and `@/` in each of them means its own tree and nothing else. A `@/`
import of a file that lives in a package fails the lint with the path to write, in the app as well:
a page there imports the product code as `@repo/app/components/...`. A file that lives in a shared
package is never written again in `packages/app`: `house/shared-files-live-once` refuses it.

Eleven files are exempt and import only packages or relative files: `app/routes.ts`,
`react-router.config.ts` and `vite.config.ts` in `apps/web`, `apps/admin` and `apps/design-system`, and
`app/route-groups.ts` and `constants/app-routes.ts` in `packages/app`. `apps/dashboard` has the
same three files, and nothing checks them. `packages/app/vite.config.ts`, the build steps both apps
share, is loaded the same way and imports packages only. React Router loads the route table through its
own vite-node, and Vite loads its own config the same way: no plugins, no alias support. Anything they
import has to be relative or a package import, all the way down, and the lint
rule cannot see that far: it flags an `@/` import in the files themselves
and nothing else. The route files import only the
path registry, through the package (`@repo/api/constants/app-paths`, and
`admin-app-paths` in `apps/admin`), which vite-node resolves like any package. Keep it that way.
Nothing else catches a mistake here either, because tsc and oxlint both
pass and it fails only at `bun run dev` and at build. Run
`bunx react-router routes` in each app whose route table you touch (both `apps/web` and
`apps/dashboard` for the files in `packages/app`).

## 7. Every user-facing string goes through paraglide

If a person can read it, it is a message key. That covers button and menu
labels, headings, body copy, placeholders, `aria-label`, `alt`, `title`, toast
text, error and validation messages, empty states, and the `<title>` and meta
description of every public page. It does not cover log lines, code samples,
CSS class names or anything only a developer sees.

The product is written in English, on every surface, and paraglide runs with one
locale, `en`. Message keys keep copy in one checked place. Never add a locale, a
translation file, a language preference or a per-language branch.

Call it through `m` and never store the result:

```tsx
import { m } from '@repo/messages/paraglide/messages'

<Button aria-label={m['common.actions.close']()}>{m['common.actions.cancel']()}</Button>
```

Inside a constants file, store a thunk instead of the string, as every constants
file does, so copy is read when it renders:

```ts
export const DASHBOARD_LOGS_DESCRIPTION = (): string => m['dashboard.logs.description']()
```

Adding a string is one change, not two, and it happens WHEN THE TEXT IS
WRITTEN, not afterwards. Put the English in `packages/messages/messages/en.json` in the
same change as the code that reads it. Never land code that reads a key that
does not exist yet: paraglide exports one function per key, so `m['x']()` on a
missing key is `undefined()` and the screen throws for whoever opens it.
Placeholders such as `{count}` and `{when}` are code. Removing a feature means
removing its keys.

`bun scripts/messages/index.ts` checks message keys, and the push hook runs it: it
refuses a key in `en.json` that no code reads, which is copy nobody sees, and bare
English in the JSX of `packages/app/components/dashboard`. So a key lands in the
same push as the code that reads it, never before. The check does not look for a
key that code calls and `en.json` lacks, so that one is on you.

The prose of the docs pages and the blog posts, titles and descriptions included, is typed
constants too (`packages/app/constants/docs-pages-*.ts`, `docs-guides-*.ts`, `docs-dns-*.ts` and
`docs-bounce-*.ts`, with the titles in `docs-heads.ts` and the `docs-*-heads.ts` files, and
`blog-post-*.ts`), because it is built from the API's constants and the generated reference. Their
labels and table heads are message keys, under `docs` and `blog`. The notes that each template of the
public gallery has of its own are typed constants as well (`template-notes-*.ts`).

The dashboard's copy is in `en.json` too, under `dashboard`, each key named
after the code that reads it (`docs/dashboard.md`, The web app). The
homepage's copy is in `en.json`, under `homepage`. No script writes that group
any more, so its keys are edited like any other: read the file fresh, change only
your keys, keep its one-line format, then compile.

### What the server says is user-facing too

An error message the API returns and the dashboard renders is read by a person,
so it obeys this rule as well. An error whose only text is prose puts copy in
the API, outside `en.json`.

So a thrown error carries a KEY, and the client renders it:

```ts
throw refused(DASHBOARD_REFUSALS.DOMAIN_TAKEN)

toast.error(title, { description: shownMessage(error, fallback) })
```

Every refusal in `DASHBOARD_REFUSAL_DETAILS` names a `messageKey` under
`errors.dashboard`, with the English prose beside it for REST and logs:
developers read those, not end users. `shownMessage` from
`@repo/client/lib/shown-error` renders the keyed message first and the fallback
the screen owns second, and never the server's raw text.
`toast.error(error.message || ...)` is the WRONG shape: it prefers the server's
prose to the message the app owns. A new refusal adds its key to `en.json` in
the same change, or the person sees the fallback.

### Two things nothing checks

Only a person or a diff catches these:

- A string that never became a key at all, outside the dashboard's JSX, which the
  check above reads. Scan the source for bare English in JSX, `aria-label`,
  `title`, `placeholder` and copy fields in constants.
- A call that passes no arguments to a message that has a placeholder. Paraglide
  compiles `{name}` to a read of `inputs.name`, so `m['x']()` throws for whoever
  renders it. When a message gains a placeholder, grep every call to it.

`packages/messages/project.inlang/settings.json` lists the one locale, and paraglide
resolves every call to it (strategy `baseLocale`). `getLocale()` always answers
`en`, so `Intl` formatting that passes it reads English.

## 8. Names follow one convention

Every name says what the thing is, in the casing its kind uses:

| Kind | Form | Example |
| --- | --- | --- |
| Source file | kebab-case | `file-drop-zone.tsx`, `dashboard-domain-copy.ts` |
| Component | PascalCase, named after its file | `file-drop-zone.tsx` exports `FileDropZone` |
| Hook | `use` + PascalCase, in `hooks/use-<name>.ts` of its tree, named after it | `useCurrentPage` in `use-current-page.ts` |
| Function, variable, zod schema | camelCase | `convertJsonToHtml`, `methodListInput` |
| Type, interface | PascalCase, no `I`/`T` prefix | `DashboardMethodSpec`, not `IDashboardMethodSpec` |
| Prop type | the component's name + `Props` | `FileDropZoneProps` for `FileDropZone` |
| Constant | UPPER_SNAKE | `MAX_PASSWORD_LENGTH` |
| Copy thunk with no parameters | UPPER_SNAKE | `DASHBOARD_DNS_EMPTY_TITLE` |
| Helper that takes arguments | camelCase, even in a constants file | `dashboardAskFileUnread(name)` |
| Keyed set key | the UPPER_SNAKE of its value | `'sign-in'` is `SIGN_IN` |

Acronyms are written as words: `Ai`, `Api`, `Html`, `Json`, `Oauth`, `Url`, `Id` (`useObjectUrl`,
`DashboardOauthClient`). Upstream names we vendor keep their spelling (`InputOTP*` from shadcn).

There are no enums and no `as const`. A set of values is an interface, a constant typed with it and
a union derived from the interface (rule 5).

Only default-export where a framework demands it: React Router route modules under `app/` in
`apps/web`, `apps/dashboard`, `apps/admin`, `apps/design-system` and `packages/app`, and tool configs. Everything else
exports by name.

A few set keys cannot spell their value and are named for their role instead. Leave them as they
are: opaque codes (hex colours, ID prefixes like `'aud'`, durations like `'7d'`, SQLSTATE codes),
MIME sets whose keys drop the `image/` prefix, sets keyed by role (`LIST_NAV_KEYS`), the path
registries (rule 11), whose keys name the page or endpoint so a URL can change without renaming
its key, and a value that is empty.

Some names are deliberately left alone: `packages/sdk` uses PascalCase files by design, and each
file there has one default export that its folder's barrel re-exports by name. The `app` route
folders of the web app are route ids. tRPC procedure names and REST paths are API surface.

Two `house/` rules enforce the mechanical part: `house/file-names-are-kebab-case` and
`house/exports-are-named`. The rest is on you. Grep before you name something.

## 9. Every toast has a description

A toast is a title and a line that says what happened next or what to do about it. `20 marked as
read` on its own is half a notification. The wrapper in `packages/ui/lib/toast.ts` enforces it:
`ToastDetails` in `types/types/lib.ts` makes `description` a required, non-null `ReactNode`, and
`toast.promise` takes a `{ message, description }` object (or a function returning one) for both
`success` and `error`, so a bare string does not compile.

- Import `toast` from `@repo/ui/lib/toast`. Only that file, `packages/ui/components/toaster.tsx`
  and the toast types in `types/types/lib.ts` import `sonner`.
- Never widen the type back to optional, never pass `description: ''` or `undefined`, and never
  reach for `toast.custom` to dodge it. `toast.custom` is for toasts whose body is its own layout,
  which carries its own second line.
- The description is copy, so it is a paraglide key (rule 7) and follows rule 4.

## 10. Enter submits every form

Anything with an input and a create, save, add, rename or update button submits on Enter. That is
an accessibility rule, not a nicety: a keyboard user should never have to tab to the button.

- In a dialog, pass `onFormSubmit` to `DialogContent`. The frame becomes the `<form>`, the
  `frameActions` and any `DialogFooter` sit inside it, and the primary button is `type="submit"`
  with no `onClick`. Every other button in it stays `type="button"`.
- Anywhere else, wrap the fields in `<form onSubmit={...}>` with `event.preventDefault()` and make
  the action button `type="submit"`. Do not bind `onKeyDown` for Enter on each input.
- `Textarea` keeps Enter for new lines and submits its form on `mod+Enter` by itself.
- A disabled submit (empty required field, pending mutation) must also stop the Enter path, so
  guard the handler with the same condition that disables the button.
- The one exception is writing an email in an inbox: Enter in the subject moves on to the text, and
  only `mod+Enter` or the button sends, because an email that was sent cannot be taken back
  (`docs/dashboard.md`, Inboxes).

## 11. Every path is a constant

A path is written once, in a registry, and everything else refers to its key. Change a URL in its
registry and the router, every link, the API and the SDK follow.

| Registry | File in `apps/api/src/constants` | Holds |
| --- | --- | --- |
| `APP_PATHS` | `app-paths.ts` | every web route, the public pages included |
| `API_PATHS` | `api-paths.ts` | everything the Worker serves, as full Hono patterns, and the platform paths the SDK calls |
| `DOCS_PATHS` | `docs-paths.ts` | the docs pages that code links to |
| `GOOGLE_DNS_PATHS`, `GITHUB_API_PATHS` and the rest of the file | `vendor-paths.ts` | third-party paths |
| `ADMIN_APP_PATHS` | `admin-app-paths.ts` | the admin panel's routes |
| `ADMIN_API_PATHS` | `admin-api-paths.ts` | the admin API's routes |
| `SDK_PATHS` | `sdk-paths.ts` | the test server's control path for the SDKs in other languages |

They live in the API package because every package imports it: `#api/constants/app-paths` inside
the API, `@repo/api/constants/app-paths` everywhere else. A path that only one package uses and
that is not a URL, such as a build script's file-system path, goes in that package's own
`constants/<name>-paths.ts` (`SYSTEM_PATHS` in `packages/app`).

- Keys name the role, not the URL: `DASHBOARD_API_KEYS: '/api-keys'`. A URL can then change
  without renaming a key, as every address of the dashboard lost its `/dashboard` on 2026-12-12
  and no key changed. This is the one family of sets that does not spell its
  values (rule 8).
- Each registry is an interface of literal members in the matching
  `types/interfaces/<name>-paths.ts` and an object typed with it. Add a key to both.
- Params go through `fillPath(APP_PATHS.DASHBOARD_DOMAIN, { id })` from
  `apps/api/src/constants/paths.ts`. It checks the params against the pattern and encodes each
  value, so never encode a value first. Keep a query or a hash outside it.
- Docs and SDK manifests show `openApiPath(pattern)`, which reads `/domains/{id}`.
- The React Router table (`app/route-groups.ts`, `constants/app-routes.ts`) is built from
  `APP_PATHS`. `bunx react-router routes --json` must not change when you refactor around it.

`house/paths-are-constants` enforces it in the folders of `PATH_SCOPE_ROOTS`, outside the registry
files (any `*-paths.ts`). It flags a string that starts with `/` and a letter, a template that
starts with one, and path segments appended to a registry key (`${APP_PATHS.DASHBOARD}/${id}`).
Joining a file-system registry (`SYSTEM_PATHS` and the like) is allowed, and so are a trailing `/`
or `/*` for a prefix check, a regex built from a key, and prose after a key.

## 12. Everything a person can do, a program can do

The dashboard is one way to use the product. A program is another, with the same reach: anything a
person can do in the dashboard, a key can do over REST, a script can do through the SDK and the
CLI, and an agent can do over MCP and in the assistant. A capability is finished when it is on all
of them, documented, in the same change.

That costs nothing extra here, because a method is declared once. `defineDashboardMethod` takes its
namespace and call, its title, description and `ask` (a sentence a person could say to the
assistant to use it), its effect, the scope it needs, its HTTP verb and path, its input and output
schemas, a sample and the function that runs it. Listing it in
`apps/api/src/lib/dashboard/methods.ts` and adding its one line to
`apps/api/src/trpc/dashboard/index.ts` gives it every surface:

| Surface | Where it comes from |
| --- | --- |
| REST | `routes/dashboard/rest.ts` mounts every listed method at its verb and path under `/v1` |
| tRPC | the one line in `trpc/dashboard/index.ts`, which the dashboard calls |
| OpenAPI | the document at `/v1/openapi.json`, built from the list |
| MCP | one tool per method, named after its namespace and call |
| Assistant | the same tools: a read runs, and a change comes back as a proposal to confirm |
| SDK | `packages/opensend`, whose method, input and type tables `bun run sdk:methods` writes, leaving out the few methods only a signed-in person may call |
| SDKs in other languages | `sdks/python`, `sdks/ruby`, `sdks/go`, `sdks/php`, `sdks/java`, `sdks/dotnet` and `sdks/rust`, whose generated part the same command writes from the same list |
| CLI | `packages/cli`, one command for each MCP tool, read from those two tables |
| Reference | the API page in the dashboard, which reads the method catalog |
| Docs | the pages under `/docs`, whose reference `bun run docs:reference` writes with examples it ran |

So never build a capability beside the list: no hand-written route, no tRPC procedure with its own
logic, no dashboard-only request. If the dashboard needs it, it is a method.

The rules hold on every surface, because one function is behind them all: the scope the method
checks, the member's role, a key limited to one domain, the plan limits and whose data it is.

What is not a tool or a method, and why: signing in and its callbacks (a person does those), the
setup of a new server of one's own (a person does it once, with the code the server printed), the
link for a forgotten password on such a server (the person it is mailed to opens it), the
OAuth endpoints that sign a program in (a person allows it on the consent page), the
events the platform and the payment provider post to us (other systems call them), the unsubscribe
page (a recipient opens it), the copies of images under `/v1/files/` (a recipient's mail app opens
them), the downloads of received files under `/v1/downloads/` and their pictures under
`/v1/inline/` (whoever was handed the signed link that `inbound.attachments`, a thread or a draft
answers opens it, with no key, until it runs out after an hour or a little more), the picture and the
links under `/v1/opens/` and `/v1/links/` by which a server of one's own counts opens and clicks where the
service it sends through does not (a recipient's mail program and browser ask for them), the
contact form of the public site at `/v1/support` (a visitor with no account and no key
writes it, and it mails the team), the visit a browser sends at `/v1/visits` for each page it opens, the activity a signed-in person's browser sends at `/v1/activity` (what they clicked, sent and filtered), and the assistant's own chat methods, which are on REST and tRPC but
are not tools, because the assistant is not one of its own tools. `drafts.write`, which has a model
write the text of an email, is on REST and in every SDK and is no tool either, because the agent that
would call it writes a text by itself. Two methods are closed to
programs on purpose. `workspace.close` answers only its signed-in owner and is not a tool, so a
leaked key or a model's mistake cannot wipe a workspace. `server.update`, on a server of one's
own, answers only the signed-in owner of that server and is not a tool either: a key belongs to
one workspace, and the server's settings govern all of them. For the same reason only that owner
is given the link of an invitation (`invitationUrl`), which makes an account. The two-factor
rule of a workspace is closed the same way: `workspace.edit`, which makes a workspace let in only
people who have it on, answers only its signed-in owner, and `workspace.inspect`, which says who
has it on, answers a signed-in person, so that neither a leaked key nor a model can switch the rule
off or learn who has no second step. Two more answer a signed-in person because a key cannot be
what they need: `workspace.create` makes a workspace its caller owns, and a key belongs to one
workspace and owns none, and `account.update` changes a person's own name and picture, and a key
is not a person. The same holds for `account.inspect`, `account.join` and `account.decline`, with
which a person sees, accepts or turns down the invitations sent to them, since a key belongs to a
workspace and is invited to none, for `account.edit` and `account.verify`, which move the person to
another sign-in address, for `account.remove`, which deletes them, and for `members.inspect` and
`members.edit`, which read and change the emails about the plan a person gets from a workspace,
since a key gets none. `billing.inspect` and `billing.edit`, which say what a move to another plan
costs and make it, answer a signed-in person too: the card of the workspace is charged, and neither a
leaked key nor a model may spend, nor an admin whom a key made. So does `billing.update`, which sets the
ceiling a workspace gives its extra emails: a key or a model that could take it away could let the bill
grow, and every program reads it on `workspace.get`. `domains.claim` finishes a DNS connection with the code the provider sent the
person's browser back with, which no program has. `server.inspect`, which says how a server of one's own sends, answers
keys since 2026-12-15, with the minor version of every SDK that day (`docs/dashboard.md`, On a
server of one's own): only the owner of the server, signed in, is told how many domains it
holds. Anything else that
only the dashboard can do is a gap: close it in the change that finds it.

The gates are tests. `test/dashboard-sdk.test.ts` fails while the generated SDK tables differ from
the list, `test/dashboard-group.test.ts` checks REST, the OpenAPI document, the catalog and MCP
against it, and `test/dashboard-docs.test.ts` fails while the docs reference is stale, while a
parameter or a returned field has no description, or while a printed example does not give the
printed answer. It also sends every tool's example through the assistant, which is a client of the
MCP layer and has no tool list of its own (`docs/dashboard.md`, Ask anything).
`test/dashboard-coverage.test.ts` fails while a method has no screen in `packages/app`, apart from
the few for programs alone, or while a screen does something that is not also a tool, apart from
the few a person alone may do. So a method ships with a `.describe()` on every field, a `sample`
that runs and a screen (`docs/dashboard.md`, The docs).

```bash
cd apps/api && bun run sdk:methods && bun run docs:reference && bun run test
```

## 13. The product name lives in one config

The name is written once, in `apps/api/src/constants/product-config.ts`, and everything else reads
it:

- `PRODUCT_CONFIG` holds `NAME`, `DOMAIN`, `KEY_PREFIX` (the start of every API key), `PACKAGE_SCOPE` (the
  npm organisation the packages are published under, `open-send`), the repository's owner
  and name (`opensendhq/opensend`), `SOCIAL_HANDLE`, the one handle of its accounts on X and
  LinkedIn, and `SUPPORT_MAILBOX`, the mailbox of `PRODUCT_SUPPORT_EMAIL`.
  Below it, the same file derives the rest, among them `PRODUCT_NAME`, `PRODUCT_SLUG` (the name
  in lowercase letters and digits), `PRODUCT_CLASS` (the name as the SDK's class is spelled),
  `PRODUCT_ENV_PREFIX`, `PRODUCT_KEY_PREFIX`, `PRODUCT_PACKAGE` (the SDK's name on npm,
  `@open-send/sdk`), `PRODUCT_SERVER_PACKAGE` (`@open-send/server`), `PRODUCT_SERVER_COMMAND`
  (`opensend-server`), `PRODUCT_MCP_REGISTRY_NAME` (`sh.opensend/opensend`, the CLI's name in the
  MCP Registry),
  `PRODUCT_REPOSITORY_URL`, `PRODUCT_X_URL`, `PRODUCT_LINKEDIN_URL` and `productTitle(page)` for a page title. Import them as `#api/constants/product-config` in `apps/api` and as
  `@repo/api/constants/product-config` everywhere else. If you need a value it does not derive
  yet, add it there.
- The packages are named for what they are, under the scope that carries the name:
  `@open-send/sdk`, `@open-send/cli` and `@open-send/server`. The owner chose that
  on 2026-12-06 ("the lib is already opensend in the name"), so a rename never puts the name back
  into them.
- Renaming the product is a change to `NAME`. These follow the name by hand, because a tool
  outside the code reads them: the folder, the command and the import alias of
  the SDK (`packages/opensend`, with its entries in `lint/constants.mjs` and `.husky/pre-push`) and
  of the command line (`packages/cli`, the same entries, and the `bin` of its `package.json` and
  of `prebuild/package.json`, whose `README.md` names the command too), the SDK's
  `prebuild/package.json` and `README.md`, and `packages/cli/server.json`, the entry of the MCP
  Registry, whose name `test/cli.test.ts` holds to the domain, the skill for coding agents
  (`skills/<slug>/SKILL.md`, its folder included), which `test/agent-skill.test.ts` holds to the
  config, the plugin for Claude
  (`plugins/claude`: its manifest, its `.mcp.json` and its `README.md`), which
  `test/claude-plugin.test.ts` holds to the config, the one for ChatGPT (`plugins/chatgpt`: its
  `plugin.json`, its `mcp.json` and its skill), which `test/chatgpt-plugin.test.ts` holds to it, the
  folder of the Python package
  (`sdks/python/src/<slug>`), its `pyproject.toml` and `README.md` and its error class, and the
  Ruby gem's `<slug>-sdk.gemspec`, `README.md` and the `module` of its hand-written files
  (`sdks/ruby/lib/<slug>/`), and the Go module's `README.md`, the package clause of its
  hand-written files and the import path in its test program and in the docs' Go snippets
  (`go.mod` is generated from the config), and the PHP package's `composer.json` (its name, the
  namespace it loads and its links), `README.md`, the `namespace` of its hand-written files
  (`sdks/php/src`) and the class names in the docs' PHP snippets, which
  `test/sdk-languages.test.ts` holds to the config, and the Java SDK's `pom.xml` (its group, its
  artifact and its links), `README.md`, the folders of its package
  (`sdks/java/src/main/java/<reversed domain>`), the `package` and the class names of its
  hand-written files and the imports in the docs' Java snippets, which the same test holds,
  and the .NET SDK's project file (its package id, its namespace and its links), `README.md`,
  the folder of its sources (`sdks/dotnet/src/<class>`), the `namespace` and the class names of
  its hand-written files and the `using` line of the docs' C# snippets, which the same test
  holds, and the Rust SDK's `Cargo.toml` (its name and its links) with `Cargo.lock`,
  `README.md` and the `use` lines of the docs' Rust snippets, which the same test holds, and
  the files the quickstarts and the migration guides print (`apps/api/test/docs/stacks`,
  `apps/api/test/docs/moves` and the job in `cli-release.yml` beside them: the packages they import,
  the names those export and the names of their environment values), of which
  `test/docs-moves.test.ts` holds the second folder and `bun run docs:stacks` the first, and
  the Laravel package's `composer.json`,
  `README.md`, the `namespace` and the class names of its files (`sdks/laravel/src`), its config
  file (`config/<slug>.php`) with the names of its environment values, and the name of its
  mailer and of its webhook route, which the same test holds,
  the names its code exports and the names of its environment values, the Worker and database
  names in the `wrangler*.jsonc` of `apps/api`, `apps/web`, `apps/dashboard` and `apps/admin`,
  and the server's command with its install script (`bin` in
  `apps/server/prebuild/package.json`, `NAME` in `apps/server/deploy/install.sh`). A test in
  `apps/server` fails while the script and the config disagree, the package it installs included.
  The image's name and the files that carry it follow too: `NAME` and the image in
  `apps/server/deploy/install-docker.sh`, the image in `compose.yaml` and `coolify.yaml` beside
  it, and the paths in the `Dockerfile` and its start script, which tests in `apps/server` hold
  to the config (`PRODUCT_IMAGE`, `PRODUCT_SLUG` and the server's package).
  The scope is also written in the `name` of `packages/opensend/package.json`,
  `packages/cli/package.json`, their `prebuild/package.json` and
  `apps/server/prebuild/package.json`, in the dependencies of `apps/api` and `packages/cli`, and
  in every import of the SDK and the CLI there. The copyright lines of `LICENSE` and
  `LICENSING.md` name it too, and so do `TRADEMARKS.md`, `CONTRIBUTING.md`, `SECURITY.md`,
  `CODE_OF_CONDUCT.md` (its contact), `ACCESSIBILITY.md` and the issue forms in
  `.github/ISSUE_TEMPLATE` (their links and the package scope). The product
  is MIT, the owner's choice of 2026-12-06, `LICENSE` is that text and nothing else, and since 2026-12-12 what is published but
  not open source is listed, in `LICENSING.md` since 2027-01-01: the website, its content and the admin panel (`docs/dashboard.md`,
  Hosting, Open source). A new folder of either kind goes on that list in
  the change that adds it. So do `README.md` and its logo in `.github/`, drawn from the paths of
  `product-logo.ts`, which the public repository `opensendhq/opensend` shows too. The logo is the paths in
  `packages/ui/constants/product-logo.ts`.
- The product was called Resendless until 2026-12-05, when the owner had that word replaced
  everywhere. Nothing the product reads carries it any more: the values are in the envless product
  `opensend` (see Environment), production's D1 database is `opensend`, and `DASHBOARD_SEAL_SALT`
  is `opensend:platform`. The salt is fixed for good: every secret production stores is sealed
  with it, so never change it, whatever the product is called later. The old envless product
  is gone, and the old database `resendless`, which held its schema and no row, was deleted on
  2026-12-15 at the owner's word.
- The domain is in the config too: `DOMAIN`, with `PRODUCT_DOMAIN`, `PRODUCT_SITE_URL`,
  `PRODUCT_SUPPORT_EMAIL` and the `PRODUCT_*_HOST` and `PRODUCT_*_URL` of the API, the app and
  the status page derived from it (the site on the apex, the others on `api.`, `mcp.`, `app.` and
  `status.`). It names our cloud and nothing else: the default address of the SDK and the CLI, and
  the examples in the docs. A running copy takes its own addresses only from the
  environment (`API_URL`, `APP_URL`, `COOKIE_DOMAIN`), so the same build runs on any host, and
  a page that shows the address of the API it talks to prints `BACKEND_URL`, never the config.
  The address of the MCP server follows from the API's: `mcpAddressOf` answers `PRODUCT_MCP_URL`
  for our cloud and `/mcp` on any other address, so no environment holds it.
  One thing follows the domain by hand, because it is published on its own:
  `OPENSEND_DEFAULT_URL` in `packages/opensend/constants/client.ts`, which
  `test/dashboard-sdk.test.ts` holds equal to `PRODUCT_API_URL`.
- No sentence may need a particular name to read right: never put "a" or "an" directly before the
  name. Put a noun after it or rephrase.
- No identifier contains the name: a component is `AppMark`, a helper `productTitle`.
- Anything people typed or pasted somewhere outside the product (a key, a webhook signature
  header) follows the config and keeps working after a rename.

`apps/api/src/constants/app-config.ts` is a second, older config, and it is not the product's. It
holds the name and the hosts of the platform `packages/sdk` talks to. That SDK reads its origin
from it, and the homepage, the site's pages, the blog and the self-host server name the platform
with it. Do not add product values to it, and do not read it to name the product.

The gate: `house/names-come-from-config` (oxlint) refuses the name or the domain in
`app-config.ts` written inline in code. Nothing refuses the product's own name written inline yet,
so that part is on you.

Every workspace package but two is named `@repo/<folder>` (`@repo/api`, `@repo/ui`, `@repo/sdk`,
...), and code imports them by those names. The exceptions are `packages/opensend` and
`packages/cli`, which carry their npm names: `@open-send/sdk`, on npm since 2026-12-06, and
`@open-send/cli`, on npm since 2026-12-07. Keep the two SDKs apart: `@open-send/sdk` is the product's own, in
`packages/opensend`, and `@repo/sdk` is the email infrastructure SDK in `packages/sdk`.

## 14. One branch, and commits have one format

There is one branch, `main`. Everyone, people and agents alike, commits on `main` and pushes `main`,
and no other branch is ever created: not on this machine, not on GitHub, not for a worktree and not
for a pull request. Code ships by pushing to it.

One branch was the owner's exception, asked for by name on 2026-12-13: `openemail-integration`,
which held the work that lets a server of one's own send through OpenEmail (Tech Stack,
Sending). It was made in a worktree of its own beside the checkout, because other sessions were
at work on `main` in the checkout that day and a branch switched under them would have taken
their commits. It was merged into `main` that night (`57ba7235e`) and deleted with its
worktree, and on 2026-12-14 the owner confirmed that it stays merged, so there is one branch
again. `GIT_OWNER_BRANCHES` in `scripts/git-rules/constants.ts` is the list of branches the
hooks let through beside `main`. It is empty, and a name goes on it only when the owner asks
for a branch by that name: an agent still creates no branch of its own. What the merge brought
is in the changelogs since 2026-12-15: the platform's day 2026-12-13 has the idempotency key
after its day, with the broadcasts' smaller groups, and the server's 0.2.0, cut that day and
published on 2026-12-15, has OpenEmail and the three fixes of the shared key (a
domain for one workspace, the question a key is asked before it is kept, the webhook of a
closed workspace). The card of OpenEmail on the self-host page lost its Soon by itself when
that entry was marked published (`docs/dashboard.md`, What the page promises). Work in the one checkout, and because several
sessions share it, stage only the files you changed (`git add <file>`, never `git add -A` or
`git commit -a`).

That holds for the organisation's own repositories. Since the owner decided on 2026-12-12 to make
the whole repository public (docs/dashboard.md, Hosting, Open source), a stranger works in a fork,
which belongs to someone else: branches are free there, and the change comes in as a pull request
(`CONTRIBUTING.md`). The hooks tell the two apart by the owner of `origin`, and of the remote a
push goes to (`ownRepository` in `scripts/git-rules`). The subject, the docs and the AI-credit
checks hold for everyone.

Every commit subject is a Conventional Commit: a type, an optional lowercase scope in brackets, an
optional `!` for a breaking change, a colon and a space, then what changed.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and
  `revert`.
- Examples: `feat: add booking analytics`, `fix(mcp): give every tool parameter its own type`,
  `chore(workers): turn on invocation logs for every Worker`.
- The merge and revert subjects git writes itself (`Merge branch ...`, `Revert "..."`) pass as they
  are.

`scripts/git-rules/` enforces both, in every client that runs the hooks, GitKraken included:
`.husky/commit-msg` refuses a subject that breaks the format, `.husky/pre-commit` refuses a commit
on any branch but `main` and the ones `GIT_OWNER_BRANCHES` names (a detached HEAD, as in a
rebase, still commits), and `.husky/pre-push` refuses pushing any other branch and checks every
commit that is not on the remote yet, so a
commit made with `--no-verify` is caught before it leaves. Deleting a branch on the remote still
goes through, so an old one can be cleaned up. The tests are `bun test git-rules` in `scripts`.

Commits are the owner's alone. No commit message and no pull request credits an AI tool: no
`Co-Authored-By` line for Claude or Anthropic and no "Generated with Claude Code", whatever a tool
adds by itself. The owner asked for it on 2026-12-06 ("please only post as us"). `.husky/commit-msg`
refuses such a message, and `.husky/pre-push` refuses a commit carrying one that is not on the
remote yet.

The hooks are the gate for the format. GitHub itself refuses two things since 2026-12-23, at the
owner's word, in the product's repository and in those of the Go, PHP and Laravel packages:
deleting `main` or rewriting it with a forced push, and moving or deleting a tag, since a tag is a
released version (`docs/dashboard.md`, Open source).

## 15. Every dev port is one digit four times

A local dev server listens on a port from 1111 to 9999 with one digit repeated, so a number on
screen tells you what it is. `scripts/ports.sh` declares each one, and each process in `mprocs.yaml`
carries its port in its name.

| Port | What listens | Variable |
| --- | --- | --- |
| 1111 | The app, the dashboard (`bun run dev` in `apps/dashboard`) | `DASHBOARD_PORT` |
| 2222 | The API Worker (`bun run dev:dashboard` in `apps/api`) | `API_PORT` |
| 3333 | The admin panel (`bun run dev` in `apps/admin`) | `ADMIN_PORT` |
| 4444 | The admin API Worker (`bun run dev:admin` in `apps/api`) | `ADMIN_API_PORT` |
| 5555 | The site (`bun run dev` in `apps/web`) | `SITE_PORT` |
| 7777 | The design system (`bun run dev` in `apps/design-system`) | `DESIGN_SYSTEM_PORT` |

- 6666 is the one slot a browser cannot open. The Fetch standard lists it as a bad port, so Chrome
  answers `ERR_UNSAFE_PORT` whatever is listening, and Node's built-in `fetch` refuses it too. It
  stays empty, and only what no browser opens may ever sit there.
- 8888 and 9999 are free. A new dev server takes one of them and declares
  it in `scripts/ports.sh`, and never reaches for a number outside the set.
- A Worker's inspector is the one exception: `1` before its port (12222, `API_INSPECTOR_PORT`,
  and 14444, `ADMIN_API_INSPECTOR_PORT`), since only a debugger connects to it.
- The rule covers local dev servers and nothing else. The `localhost` samples in customer docs
  stay as they are.

## 16. Every change is documented in the change that makes it

The owner asked for this on 2026-12-12, after two commits of over a thousand files, and called it
very important: the docs must keep up with every change, and this file must both say so and make
it happen. Documentation is part of a change, written with it, never after it.

What a change updates, in the same commit:

| When the change | Update |
| --- | --- |
| changes how a part works: a route, a table, a limit, a rule, a screen, a script | the section of that part in `docs/` (`dashboard.md`, `admin.md`, `design-system.md`) |
| adds a part that has no section yet | a new section, and its line in [Where the details live](#where-the-details-live) |
| is something a customer uses or sees | the public docs pages (`packages/app/constants/docs-pages-*.ts`, and `docs-guides-*.ts`, `docs-dns-*.ts` and `docs-bounce-*.ts` for the guides) and, on its day, the changelog (`site-changelog-platform.ts`, or a package's own `site-changelog-*.ts` with a new version) |
| changes what is kept about a person, for how long, who else gets it, or what a cookie or a script does | the privacy policy (`site-privacy.ts`, its keys under `site.privacy`) and its in-force date in `site-legal.ts` |
| changes what a customer agrees to or is promised: signing up, plans, payment, closing, deleting, the licence | the terms (`site-terms.ts`, `site.terms`) and their in-force date |
| becomes a rule every feature has to follow | this file |

A page in `docs/` says what is true now, with the date of a decision and who made it when that
matters. It is not a diary of the work. Remove what a change makes false in the same commit: a
stale sentence is worse than a missing one.

The gate: `.husky/commit-msg` and `.husky/pre-push` run `scripts/git-rules`, which refuse a commit
whose files include code and no documentation. Code is a JavaScript or TypeScript file of any
extension, a `.sql`, `.py`, `.rb`, `.go`, `.php`, `.java`, `.cs` or `.rs` file or a Ruby build
file, outside test folders
(`test/`, `tests/`, `testing/`, `testdata/`, `__tests__/`) and test files (`*.test.*`,
`*.spec.*`, `*_test.go`), files with `.generated.` in their name, paraglide and `.d.ts`. A file
that `sdk:methods` writes for an SDK in another language has no such name, so it counts as code.
Documentation is anything in `docs/`, this file, `CLAUDE.md`, a
`README.md`, the public docs pages, the changelogs, the privacy policy and the terms. A change
that leaves every page true, such as a typo in a log line or a refactor nobody can see, says so in
a line of its message, with the reason:

```text
Docs: none, only the name of a private helper changed
```

Merge and revert commits git writes itself pass. The tests are `bun test git-rules` in `scripts`.
The gate cannot tell whether the documentation that came with the code is the right one: the rule
is on you, and the gate only stops a commit that forgot.

## Reminders

- Never run `bun run check`, `bun run format` or `bun run check:format`. They touch the whole
  tree. Target single files.
- Several Claude sessions work in this one checkout at once, all on `main`. Nobody creates a
  branch or a worktree: the one exception is a branch the owner asks for by name, and there is none now (rule 14). Claim files and migration numbers before editing them, and commit only the
  files you changed.
- Never deploy from this machine (see Build & Deploy). Setting a Worker secret with
  `wrangler secret put` or `bulk` is allowed.
- Report status in plain sentences, never as a checklist of `[ ]` and `[x]` boxes, in an answer
  or in a file. A checklist carried from one answer to the next goes stale: it keeps items that
  are done, dropped or no longer wanted, and it reads as a promise of work. Say what was done,
  what is left and whose it is, from what is true when you answer: look at the registry, the
  deploy or the code again instead of copying an earlier list. The owner asked for it on
  2026-12-16 ("not implement checkboxes like that because they are becoming out of date"). The
  checkboxes of a pull request template stay: a contributor ticks those.

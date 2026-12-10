# The admin

The admin is where the people who run opensend look after it. It is two Workers of its own, apart
from the product, behind one Cloudflare Access application, with a sign-in of its own behind that.
The owner asked for it on 2026-12-06: an admin panel with the same design system and helpers as the
product, two new Workers, one for the panel and one for its API, behind Cloudflare Access, and at
first only the sign-in page and one empty page, with the sign-in working. That is what exists.

## The two Workers

| Worker | Address | Built from | What it is |
| --- | --- | --- | --- |
| `opensend-admin` | `adm.opensend.sh` | `apps/admin` (`wrangler.jsonc`, `worker.ts`) | The panel: static files and an empty shell, like `opensend-web` |
| `opensend-api-admin` | `api-adm.opensend.sh` | `apps/api` (`wrangler.admin.jsonc`, `src/workers/admin.ts`) | The admin API: Hono, on the same D1 database `opensend` |

Neither has a `workers.dev` address or preview addresses. Neither config names its address: the
custom domains are attached through the Cloudflare API, as the product's are, and a deploy leaves
them alone.

Admin code and product code never share a Worker. The product Workers hold no admin file, and the
admin API holds none of the product's store, sign-in, schema or routers (Checks, The split check).
The admin API reads one product table, `auth_users`, and only three of its columns: `email`,
`email_verified` and `admin`.

## Cloudflare Access

One self-hosted Access application, "Opensend Admin", covers both addresses (id
`9561f170-afd4-4979-8452-48ef530a838a`). It uses the team `blog-5id-pages.cloudflareaccess.com`
and the reusable policy "Bfzli" of the owner's other products, a session of 168 hours, and lets
preflight requests (`OPTIONS`) through to the Worker so the panel can call the API. It was made on
2026-12-06, before either address existed, so neither address has ever answered without it.

Cloudflare stops anyone the policy does not allow before the request reaches us. The admin API does
not trust that alone: every request must carry `Cf-Access-Jwt-Assertion`, a token signed by the
team with RS256, whose audience is this application's tag and whose type is `app`
(`ADMIN_ACCESS_APPLICATION` in `apps/api/src/constants/admin-access.ts`). The keys come from the
team's certs address and are kept for an hour.

- A request without a good token gets 403 `ADMIN_ACCESS_REQUIRED`; when the keys cannot be read,
  503 `ADMIN_ACCESS_UNAVAILABLE`. Both carry `X-Admin-Access: refused`.
- Every answer past the check carries `X-Admin-Access: passed`, the not-found answer included.
- The panel reads the mark. Refused means the API is out of reach. An unmarked 401 is Cloudflare
  asking the browser to sign in at the API's own address, which the panel does once, through
  `GET /access/return?to=<path>`, at most once a minute. Anything else unmarked is out of reach.
- A change (anything but a read) also needs the panel's `Origin` and `X-Requested-With`, and CORS
  allows the panel's origin only.
- The check is skipped only for local development: when `ADMIN_APP_URL` is a plain http address on
  a loopback host and the request itself is addressed to a loopback host. No value of a secret can
  switch it off in production.

## Signing in

Behind Access the admin signs in with a six-digit code sent by email. There is no password and no
sign-up. The owner chose this on 2026-12-06.

Who is an admin: an account of the product whose `admin` flag is on. The owner decided on
2026-12-06 "just put an admin boolean field and we modify mine", in place of a list of addresses in
envless. The flag is the column `auth_users.admin` (migration `0030_admin_flag.sql`), off by
default. A trigger switches it off when the account's email changes, so the right never follows an
address change. The product's sign-in neither reads nor writes it, and no product answer shows it.
The owner's own account got it on 2026-12-07, the first and only admin.

The admin sign-in is its own: its own Better Auth instance with its own tables (`admin_auth_*`,
migration `0027_admin_auth.sql`), its own secret (`ADMIN_AUTH_SECRET`) and its own cookie
(`__Secure-opensend-admin.session_token`: HttpOnly, Secure, SameSite=Strict, no domain, 12 hours,
renewed after an hour of use). A product session never works on the admin API, nor the reverse.

- It asks whether the address is an admin before a code is sent, before a user or a session is
  made, and on every request. An account whose flag is switched off loses its admin sessions at its
  next request. A failed read is an error, never a yes and never a no.
- An address that is not an admin gets the same answer as one that is, at the same time, and no
  mail. The mail goes out after the answer; a failed send is logged as `code_unsent`.
- A code lasts 10 minutes and burns after 5 wrong guesses. Asking for a new one makes every earlier
  one useless, and a code signs in once, even when it is sent several times at once.
- Limits, counted in one atomic step each: in fixed 15-minute windows, 5 codes per address and 20
  per network, and 10 guesses per address and 30 per network; per UTC day, 20 codes and 30 guesses
  per address. A network is an IPv4 address or an IPv6 /64 (`adminNetworkOf`). The first request
  over a limit writes one error line to the Worker's log, which is the alert. With these limits a
  guesser has at most 30 tries a day at a six-digit code: about one chance in 33,000 a day, and each
  try needs a code that is mailed to the admin.
- An admin's code is made and mailed after the answer, so asking for a code costs every address the
  same work before it is answered.
- The API serves three of Better Auth's routes and no others: send a code, sign in with a code,
  sign out. Its answers are its own shapes, and the session token is never in a body.

To make someone an admin, in `apps/api`:

```sh
bun run admin:role list
bun run admin:role grant someone@example.com --apply
bun run admin:role revoke someone@example.com --apply
```

That works on the local database; `bun run admin:role:prod` does the same on production through
envless. Without `--apply` it only says what it would do. A grant needs an account with a verified
email, so the person signs up to the product first. A revoke also deletes that address's admin
sessions.

## The routes

| Method | Path | Answer |
| --- | --- | --- |
| GET | `/health` | `{ status }` |
| GET | `/access/return?to=` | 302 to a path of the panel, otherwise its root |
| GET | `/session` | 200 `{ email, name }`, or 401 `admin_signed_out` |
| GET | `/sign-in/options` | `{ signIn, devCodes }` |
| GET | `/sign-in/dev-code?email=` | the local code, or 404 (local development only) |
| POST | `/auth/email-otp/send-verification-otp` | `{ success: true }` for any address |
| POST | `/auth/sign-in/email-otp` | `{ email, name }` and the session cookie |
| POST | `/auth/sign-out` | `{ success: true }` |

Anything else answers 404 `admin_not_found`. An error is
`{ error: { type, code, message, messageKey, requestId } }`, with its text under `errors.admin.*` in
`packages/messages/messages/en.json`. The paths are `ADMIN_API_PATHS` and the panel's are
`ADMIN_APP_PATHS`; what the panel and the API share is in `apps/api/src/constants/admin-contract.ts`.

## The panel

`apps/admin` is a thin React Router 7 app with no server rendering, built like `apps/web` and from
the same parts: the sign-in frame and code input of the product's sign-in, its shell, `EmptySlot`
and the rest of `packages/ui` and `packages/app`, imported and never copied.

- `/auth` signs in: the address, then the code, with the product's wait before a new code. When
  the API says sign-in is off (no mail service and no local codes), the page says so.
- `/` is the frame later pages hang from: the shell, a sidebar with one entry, an empty page, and
  the admin's email with sign out in its menu. A signed-out visitor goes to `/auth`; a signed-in
  one at `/auth` goes to `/`.
- Every call goes through `adminFetch` (`apps/admin/lib/admin-fetch.ts`), which reads the mark
  described under Cloudflare Access.
- The Worker runs before the static files, so every answer, files included, says
  `X-Robots-Tag: noindex, nofollow`, carries the web Worker's security headers and forbids framing,
  and `robots.txt` disallows everything. The built page allows calls to itself and to the admin API
  address it was built with only.

## Running it locally

| Port | What | Command |
| --- | --- | --- |
| 3333 | The panel | `bun run dev` in `apps/admin` |
| 4444 | The admin API | `bun run dev:admin` in `apps/api` |

`mprocs` starts both with the product, and starts a pane again when it ends on its own
(`autorestart` in `mprocs.yaml`); `x` on a pane stops it for good. The admin API uses the product's
local database and never migrates it. It starts after the product API (`scripts/dev-admin-api.sh`):
while the API's dev script is running, it waits up to a minute for the API to answer on its port
and touches the database only then. Two `workerd` processes that open that SQLite file at the same
moment crash one of them ("database is locked"). The check it had before ran into exactly that: at
a start it read the applied migrations while the API was applying them, and one of the two lost.
Started alone, with no API running, it reads the applied migrations once and refuses to start when
one is missing. Make yourself an admin there with
`bun run admin:role grant <address> --apply` after signing up to the local product.

The `local` environment of envless holds a mail key, so a local admin sign-in sends a real code to
the address. With `NEXTMAIL_API_KEY` and `MAIL_FROM` empty and `AUTH_DEV_CODES` on, the panel shows
the code instead.

## Values

| Project | Name | `local` | `prod` |
| --- | --- | --- | --- |
| `server` | `ADMIN_APP_URL` | `http://localhost:3333` | `https://adm.opensend.sh` |
| `server` | `ADMIN_API_URL` | `http://localhost:4444` | `https://api-adm.opensend.sh` |
| `server` | `ADMIN_AUTH_SECRET` | its own | its own, never `AUTH_SECRET` |
| `web` | `VITE_PUBLIC_ADMIN_BACKEND_URL` | `http://localhost:4444` | `https://api-adm.opensend.sh` |

The admin API Worker also takes the product's mail values (`NEXTMAIL_API_KEY`, `NEXTMAIL_API_URL`,
`MAIL_FROM`, `SUPPORT_EMAIL`) and `APP_URL` for the look of the letter. `ADMIN_WORKER_SECRETS` in
`apps/api/src/constants/worker-secrets.ts` says which names it holds; the admin names never go to
the product Worker, and the product's other secrets never go to the admin one.
`bun run secrets:push:admin` in `apps/api` syncs them, and refuses an admin address that is not
https. The panel's Worker holds no secret.

## Checks

- **Tests.** The admin API's are `apps/api/test/admin-*.test.ts`; they include the whole Worker run
  inside workerd. The panel's are `apps/admin/test/`.
- **The split check**, `bun run separation:check`: it walks the imports of the five Workers
  (`opensend-api`, `opensend-api-admin`, `opensend-web`, `opensend-dashboard`, `opensend-admin`),
  then builds each one
  with wrangler as a dry run and compares the real bundle with the walk. It fails when a product
  Worker holds admin code, when an admin Worker holds product code beyond the list in
  `SEPARATION_SHARED_WITH_ADMIN` (`scripts/worker-separation/constants.ts`, each file with its
  reason), or when any Worker holds the admin role tool or a script. The build runs without the
  Cloudflare credentials and refuses to run without `--dry-run`.
- **The smoke check**, `bun run admin:smoke`: signed out, from outside, every admin address must
  answer only through Cloudflare Access for this application, forged tokens are stopped the same
  way, and the panel's preflight reaches the Worker with the headers the panel needs. While neither
  address has a DNS answer it says "NOTHING CHECKED", sends nothing and passes; once one resolves,
  both must, and every check must pass.
- **Where they run.** The push hook runs the split check on every push, the tests of both checks
  when they change, and the panel's typecheck and tests when the panel or what it imports changes.
  Every `deploy` script runs the split check before it ships, and the two admin ones run the smoke
  check after, because Workers Builds waits for neither the hook nor anything else.

## Hosting

Live since 2026-12-07. The owner created both Workers in the dashboard and connected them to the
repository, and both addresses were attached through the Cloudflare API that morning. The first
`bun run admin:smoke` from outside passed all 56 checks, and the owner signed in the same hour.
The panel's build was first connected to `opensendhq/opensend`, the public repository with only a
README, and failed with `cd: can't cd to apps/admin`: every build of this product comes from
`opensendhq/os`.

The settings, for a rebuild from nothing:

1. **Workers Builds for the admin API.** In Workers and Pages, create an application from the
   repository: `opensendhq/os`, branch `main`, name `opensend-api-admin`, root directory `/`, no
   build command, deploy command `cd apps/api && bun run deploy:admin`. Build variables
   `BUN_VERSION=1.3.14` and `HUSKY=0`, build secrets `ENVLESS_TOKEN` and `ENVLESS_KEY` (the pair the
   other two Workers use). Its deploy runs no migration: the product API's build applies them.
2. **Workers Builds for the panel**: the same, with the name `opensend-admin` and the deploy
   command `cd apps/admin && bun run deploy`. Its build reads only `VITE_PUBLIC_ADMIN_BACKEND_URL`
   from the `prod` environment of `web`.
3. **Build watch paths** (not set yet, so every push builds both), so a push builds only what it
   changes:
   - `opensend-api-admin` includes `apps/api/*`, `packages/sdk/*`, `packages/tsconfig/*`,
     `scripts/*`, `package.json`, `bun.lock` and `bunfig.toml`, and excludes `apps/api/test/*` and
     `*.md`.
   - `opensend-admin` includes `apps/admin/*`, `apps/api/src/*`, `packages/app/*`, `packages/ui/*`,
     `packages/messages/*`, `packages/tsconfig/*`, `scripts/*`, `package.json`, `bun.lock` and
     `bunfig.toml`, and excludes `apps/admin/test/*` and `*.md`.
4. **The addresses**, once both Workers exist: `adm.opensend.sh` on `opensend-admin` and
   `api-adm.opensend.sh` on `opensend-api-admin`, attached through the Cloudflare API, then
   `bun run admin:smoke` from a machine.

## Limits

- Someone past Cloudflare Access can keep an admin from signing in until the next UTC day, by using
  up the address's codes or guesses: any limit per address allows that. The rows are in
  `admin_auth_code_caps`; deleting that address's rows lifts it.
- The work done after an admin's code request runs in the same isolate, so a request sent right
  after it can be a few milliseconds slower than after anyone else's.
- A wrong guess for an admin's address costs the database one more write than for anyone else's,
  so with a slow database the time of a wrong-code answer can hint that an address is an admin. The
  attacker must be past Access to try.
- The split check goes by paths and names: admin logic copied into a file with a neutral name is not
  seen. It checks the code in each Worker, not which tables a Worker queries.
- The smoke check is one place at one moment, on a fixed set of paths.
- A rollback of the admin API to a version from before a change of its contract needs the panel
  rolled back too, and the reverse.

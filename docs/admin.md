# The admin

The admin is where the people who run opensend look after it. It is two Workers of its own, apart
from the product, behind one Cloudflare Access application, with a sign-in of its own behind that.
The owner asked for it on 2026-12-06: an admin panel with the same design system and helpers as the
product, two new Workers, one for the panel and one for its API, behind Cloudflare Access, and at
first only the sign-in page and one empty page, with the sign-in working.

On 2026-12-11 he asked for its first pages: users with filters and a search, workspaces with a
page for one workspace that later pages can follow, an overview with figures, and visits. Later
that day he asked for more on those two pages: a workspace's members, the emails it sent with
pages, a search and filters, its settings shown and changed, a person's workspaces, visits and
profile with the profile changed, "only role admin" to reach and do it, "all robustly". So the
panel changes a workspace's settings, a person's profile and their two-factor authentication (What
it changes), and
reads everything else. It never changes a plan. On 2026-12-12 he asked for the domains
workspaces added, a page for each with "the configurations and everything, the DNS setup", and
the mailboxes within them with a search and filters (Domains and mailboxes). Later that day he
asked for every detail of a visit (Visits), a person's activity, "every action the user does
... recorded with all its data", shown as a tab of the person with a paged table where an event
opens on its own (Activity), and a workspace's plan and "the billing it has done" (Billing).

## The two Workers

| Worker | Address | Built from | What it is |
| --- | --- | --- | --- |
| `opensend-admin` | `adm.opensend.sh` | `apps/admin` (`wrangler.jsonc`, `worker.ts`) | The panel: static files and an empty shell, like `opensend-web` |
| `opensend-api-admin` | `api-adm.opensend.sh` | `apps/api` (`wrangler.admin.jsonc`, `src/workers/admin.ts`) | The admin API: Hono, on the same D1 database `opensend` and the same R2 bucket `opensend-files` |

Neither has a `workers.dev` address or preview addresses. Neither config names its address: the
custom domains are attached through the Cloudflare API, as the product's are, and a deploy leaves
them alone.

Admin code and product code never share a Worker. The product Workers hold no admin file, and the
admin API holds none of the product's store, sign-in, schema or routers (Checks, The split check).
It reads the product's tables with SQL of its own (What it reads), and writes them only for the
three changes the panel makes (What it changes) and to note the letters it sends itself (Platform mail).

## Cloudflare Access

One self-hosted Access application, "Opensend Admin", covers both addresses (id
`9561f170-afd4-4979-8452-48ef530a838a`). It uses the team `blog-5id-pages.cloudflareaccess.com`
and the reusable policy "Bfzli" of the owner's other products, a session of 168 hours, and lets
preflight requests (`OPTIONS`) through to the Worker so the panel can call the API. It was made on
2026-12-06, before either address existed, so neither address has ever answered without it.

Cloudflare stops anyone the policy does not allow before the request reaches us. The admin API does
not trust that alone: every request must carry `Cf-Access-Jwt-Assertion`, a token signed by the
team with RS256, whose audience is this application's tag and whose type is `app`
(`ADMIN_ACCESS_APPLICATION` in `apps/api/src/constants/admin-access.ts`), and which names a person:
a non-empty `email` and no `common_name`. Access gives a service token, its credential for a
program, a token of type `app` too, with a `common_name` and no email, so that one is refused even
if a policy ever lets a service token through. The owner asked for it on 2026-12-12: "we dont want
directl progmaic usage on the api at all, we jsut want this layer of securrity". The keys come
from the team's certs address and are kept for an hour.

- A request without a good token gets 403 `ADMIN_ACCESS_REQUIRED`; when the keys cannot be read,
  503 `ADMIN_ACCESS_UNAVAILABLE`. Both carry `X-Admin-Access: refused`.
- Every answer past the check carries `X-Admin-Access: passed`, the not-found answer included.
- The panel reads the mark. Refused means the API is out of reach. An unmarked 401 is Cloudflare
  asking the browser to sign in at the API's own address, which the panel does once, through
  `GET /access/return?to=<path>`, at most once a minute. Anything else unmarked is out of reach.
- Every call also needs the panel's `Origin` and `X-Requested-With`, a read as much as a change,
  and CORS allows the panel's origin only (`fromPanel` in `routes/admin-group.ts`). Until
  2026-12-12 a read needed neither. Two requests are exempt by what they are: a preflight, which
  CORS answers before the check, and `GET /access/return`, the panel's one top-level navigation.
  The panel sends both on every call, and nothing of the panel loads from the API by navigation
  (no image, no download).
- The check is skipped only for local development: when `ADMIN_APP_URL` is a plain http address on
  a loopback host and the request itself is addressed to a loopback host. No value of a secret can
  switch it off in production.

The panel's Worker checks the same token since 2026-12-12 (`apps/admin/worker.ts`, through
`adminAccessRefusal`, which `@repo/api/lib/admin/access` exports). Its files run through the
Worker first (`run_worker_first`), so without a token it serves nothing, not the shell, a script or
`robots.txt`: 403, or 503 when the team's keys cannot be read. Only a request addressed to a
loopback host skips it, which is local development. The split check walks that Worker with the
verifier in it, and it holds no product code.

So the admin has no way in for a program. No API key, service token, bearer token, MCP tool, SDK
method or command reaches it: a call needs a person's Access token, the panel's origin and mark,
and an admin's own session from the code sign-in. What is left is a signed-in admin copying their
own cookies into a script, for as long as the Access session lasts. Cloudflare's settings narrow
that, and the owner sets them on the application (none is in code): no rule with the action
"Service Auth" or "Bypass", only "Allow" for his identity, a shorter session than 168 hours, and
the binding cookie on, which ties `CF_Authorization` to the browser that signed in.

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
renewed after an hour of use). A product session never works on the admin API, nor the reverse. The
session and its person are read in one query since 2026-12-23 (`adminAuthJoined`,
`src/db/admin-auth-schema.ts`), which every request of the panel waits for.

- It asks whether the address is an admin before a code is sent, before a user or a session is
  made, and on every request. An account whose flag is switched off loses its admin sessions at its
  next request. A failed read is an error, never a yes and never a no.
- An address that is not an admin gets the same answer as one that is, at the same time, and no
  mail. The mail goes out after the answer; a failed send is logged as `sign_in_code_unsent`.
- Text that is not an email address at all (`name@mail.co/`, `ada@`, two `@`) is refused before
  anything else, by the panel (`admin.signIn.badEmail`) and by the admin API (`admin_bad_request`,
  on both steps), with no code, no wait and no count against the limits: no admin can have such an
  address, so the refusal tells nobody anything. Both check `EMAIL_ADDRESS_SHAPE`
  (`apps/api/src/constants/email-address.ts`), the one rule every form uses (AGENTS.md, Rules that hold in
  every feature). The owner found the panel letting a slash through on
  2026-12-12.
- A code lasts 10 minutes and burns after 5 wrong guesses. Asking for a new one makes every earlier
  one useless, and a code signs in once, even when it is sent several times at once: the library
  takes its row in one statement since 1.7.30, which replaced a wrapper of ours around its store.
- Limits, counted in one atomic step each: in fixed 15-minute windows, 5 codes per address and 20
  per network, and 10 guesses per address and 30 per network; per UTC day, 20 codes and 30 guesses
  per address. A network is an IPv4 address or an IPv6 /64 (`clientNetworkOf` in
  `lib/client-network.ts`, which the product's own limits use too). The first request
  over a limit writes one error line to the Worker's log, which is the alert. With these limits a
  guesser has at most 30 tries a day at a six-digit code: about one chance in 33,000 a day, and each
  try needs a code that is mailed to the admin.
- An admin's code is made and mailed after the answer, so asking for a code costs every address the
  same work before it is answered.
- The API serves three of Better Auth's routes and no others: send a code, sign in with a code,
  sign out. Its answers are its own shapes, and the session token is never in a body. Signing out
  with no session answers `admin_signed_out`: the admin API looks for the session itself, since
  the library answers 200 to that from 1.7.
- Beside the limits above, the library counts for each client address: 5 asks and 10 code entries
  a minute, in `admin_auth_rate_limits`, whose `key` is unique since migration 0055.

To make someone an admin, in `apps/api`:

```sh
bun run admin:role list
bun run admin:role grant someone@example.com --apply
bun run admin:role revoke someone@example.com --apply
```

It works on the one database, which local development shares with production since 2026-12-12
(AGENTS.md, Development), through the prod values of envless and the account token. Without
`--apply` it only says what it would do. A grant needs an account with a verified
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
| GET | `/overview` | the figures of a time: people, workspaces, mail, visits, one row a day |
| GET | `/users` | a page of people, newest first |
| GET | `/users/:id` | one person, their workspaces, their sessions and the changes made to them |
| GET | `/users/:id/visits` | a page of that person's visits |
| GET | `/users/:id/activity` | a page of that person's activity, newest first |
| GET | `/activity/:id` | one event of activity whole, with what the same person did around it |
| GET | `/workspaces` | a page of workspaces, newest first |
| GET | `/workspaces/:id` | one workspace: plan, usage, members, domains, thirty days of sending, its settings and their changes |
| GET | `/workspaces/:id/billing` | its plan and price, its reports of extra emails, and from Stripe its customer, subscriptions, invoices and totals |
| POST | `/workspaces/:id/settings` | changes its settings, and answers it as `GET /workspaces/:id` does |
| POST | `/users/:id/profile` | changes a person's name or sign-in address, and answers as `GET /users/:id` does |
| POST | `/users/:id/two-factor/off` | turns a person's two-factor authentication off, given the address they sign in with, and answers as `GET /users/:id` does |
| GET | `/domains` | a page of domains, newest first, with their workspace |
| GET | `/domains/:id` | one domain: its setup, DNS records, events, owner, keys, thirty days of sending and what it received |
| GET | `/domains/:id/mailboxes` | a page of the addresses of the domain that received mail, the latest first |
| GET | `/domains/:id/mailboxes/:address` | one of those addresses, with how much it received |
| GET | `/domains/:id/received` | a page of the mail the domain received, newest first, `mailbox` narrowing it to one address |
| GET | `/emails` | a page of the emails every workspace sent, newest first, or one workspace's with `workspace` |
| GET | `/emails/summary` | what every workspace sent in a time and what became of it, by day, with the time before and the ten workspaces that sent the most |
| GET | `/emails/:id` | one sent email whole: its content, every address, headers, tags, files' names and the platform's events |
| GET | `/system-mails` | a page of the platform's own mail, newest first, narrowed by a search, `letter`, `happened`, `recipient`, `workspace` and a time |
| GET | `/system-mails/summary` | what was sent, delivered, opened, clicked and went wrong in a time, by day and by letter, the clicked links, the mail apps, and how many letters wait |
| GET | `/system-mails/events` | a page of everything that happened to that mail, newest first, each with its email |
| GET | `/system-mails/waiting` | a page of the letters that go out later, the next one first, or of those that were settled |
| GET | `/system-mails/letters/:id` | one letter: its subject, HTML and text with example values, and its figures in a time |
| GET | `/system-mails/:id` | one email: the copy that was kept, its workspace, its counts, every event and each link with its clicks |
| GET | `/visits` | a page of visits in a time, people unless `kind` says otherwise |
| GET | `/visits/summary` | visits, visitors, people and bots in a time, by day, page, source, part, country, city, browser, system and device |
| GET | `/visits/:id` | one visit with all it holds, its network's count, and the accounts seen on that network |

Anything else answers 404 `admin_not_found`. An error is
`{ error: { type, code, message, messageKey, requestId } }`, with its text under `errors.admin.*` in
`packages/messages/messages/en.json`. The paths are `ADMIN_API_PATHS` and the panel's are
`ADMIN_APP_PATHS`; what the panel and the API share is in `apps/api/src/constants/admin-contract.ts`.

The data routes and the three changes answer a signed-in admin only: anyone else gets 401
`admin_signed_out`, and every other verb on them finds nothing (404). There is one role, the
admin flag (Signing in), so "only role admin" is every admin and nobody else. What they take:

| Name | Where | What |
| --- | --- | --- |
| `limit`, `offset` | every list | 25 rows unless said, 100 at most, an offset up to 1,000,000 |
| `q` | users, workspaces, visits, emails, domains, mailboxes, received, activity | up to 120 characters, matched as text; for visits the page, the address, the city, the source and the person; for emails the subject, the sender, the recipients and the id; for domains the name, the id and the workspace's name or id; for mailboxes the address; for received mail the subject, the sender, the address it went to and the id; for platform mail the address, the subject, the id and the platform's id; for what happened to it the address, the subject, the link and the id of the email; for the letters that go out later the workspace's name or id and the address; for activity the name, the page, the query, the label of the element, and the id of the event or of what it was done to |
| `method`, `verified`, `twoFactor` | users | `code`, `google`, `github` or `password`; `yes` or `no` |
| `plan` | workspaces | a plan id, such as `free`, `starter`, `pro`, `max` or `none` |
| `country`, `browser`, `system`, `device` | visits | one value each, or `unknown` |
| `kind` | visits | `people` (when absent), `bots` or `all` |
| `kind` | activity | `page`, `query`, `click`, `submit` or `action`; every kind when absent |
| `signed` | visits | `yes` or `no`: signed in or not |
| `surface` | visits | `site`, `docs`, `blog`, `sign-in` or `dashboard` |
| `network` | visits | one network address, exactly |
| `status` | emails, domains, letters that go out later | one state of an email, such as `delivered` or `bounced`; of a domain, `pending`, `verified` or `failed`; of a letter, `waiting` (when absent), `sent`, `passed` or `given_up` |
| `mode` | emails | `live` or `test` |
| `origin` | emails | `api`, `broadcast` or `automation`: who sent it |
| `letter`, `happened`, `recipient` | platform mail | the letter's id; what became of it, such as `opened` or `bounced`, which its events take too; one address, exactly |
| `region` | domains | `us-east-1`, `eu-west-1` or `ap-northeast-1` |
| `receiving` | domains | `yes` or `no`: whether the domain has its inbound route |
| `workspace` | emails, domains, platform mail, letters that go out later | one workspace id, exactly |
| `spam` | mailboxes, received | `yes` or `no`; for mailboxes, whether the address got any spam |
| `files` | received | `yes` or `no` |
| `mailbox` | received | one address of the domain; another domain's address is 404 `admin_missing` |
| `range`, `from`, `to` | the figures and every list but a person's visits | a time, see below |

A value that is not one answers 400 `admin_bad_request` and names the parameter in `error.field`.
`from` or `to` without `range=custom` is refused the same way, naming `range`, so a time nobody
asked for is never answered as if it were. `plan=unknown` lists the workspaces whose row names no
plan, and `unknown` does the same for the country, browser, system and device of a visit.
An id nothing has answers 404 `admin_missing`, which is not `admin_not_found`: the panel shows
"No such user" for the first and "out of reach" for the second, so an API that lacks a route is
never mistaken for a user that is gone.

**Time.** Days are UTC days. Figures (`/overview`, `/visits`, `/visits/summary`, `/emails/summary`,
`/system-mails/summary`, `/system-mails/letters/:id`) cover the last
30 days unless `range` says `today`, `week`, `month`, `year`, `all`, or `custom` with `from` and
`to` as `YYYY-MM-DD`, 3660 days at most. `all` runs from 2026-12-05, the day production's database
was made (`ADMIN_ALL_TIME_FROM_DAY`), so its earlier figures are all zero. The panel always names
the time it asks for, `all` included. A list (`/users`, `/workspaces`, `/emails`, `/system-mails` and its events, `/domains`, a domain's mailboxes and
received mail, a person's activity) takes
the same times and is not narrowed by time unless `range` says so. The time filter shows no note
under its choices and greys none of them out: the owner asked on 2026-12-12 for Today and All time
on the overview and for no "one year at most" line. A time ends now, never later, and a browser
whose day is already tomorrow gets today. Every figure of a time comes with the same figure for
the same days one time earlier, up to the same hour: the last 7 days at noon are held against the
7 days before them up to noon of their last day, so a Monday is held against a Monday and half a
day against half a day (`adminPresetWindow`, `adminCustomWindow` in `lib/admin/window.ts`). Mail is
counted by the day, so its earlier figure counts that last day whole, and reads a little high
until today is over.

## What it reads

The admin API reads what the product stores. The code is `apps/api/src/lib/admin/` (`people.ts`,
`workspaces.ts`, `domains.ts`, `mailboxes.ts`, `sends.ts`, `sends-summary.ts`, `system-mails.ts` with its neighbours
`system-mail-summary.ts`, `-feed.ts`, `-waiting.ts` and `-letter.ts`, `visits.ts`,
`activity.ts`, `billing.ts`, `overview.ts`), every statement is a constant
in `ADMIN_SQL` (`constants/admin-data.ts`), and every value is bound: no text an admin types is
ever part of a statement, and a filter that names a field picks it from a fixed table
(`ADMIN_VISIT_FIELDS`).

| Table | What is read |
| --- | --- |
| `auth_users` | id, name, address, whether it was proved, two-factor on or off, the admin flag, both dates |
| `auth_accounts` | which provider is linked, and nothing else of the row |
| `auth_sessions` | id, the three dates, the network address and the browser's name |
| `dashboard_rows` | `workspaces`, `members`, `visits` and `activity` whole, with any field of an event's details named like a secret hidden once more; the name, state and region of `domains`; of `emails`, in a list, the sender, the first three addresses it was sent to with how many there were in all, the subject, the state, the mode, the domain, its workspace, whether a broadcast or an automation sent it and when it was set to go, and on the page of one email the email whole: its HTML and text, every address it went to (copies and blind copies included), the reply-to address, its headers and tags, the name, type and size of each file, the platform's id and every event the platform reported; `metric_days`; how many rows six other collections hold |
| `dashboard_rows`, the platform's own mail | `system_mails` and `system_mail_events` whole, and of `notices` the letter, its workspace, the address, when it is due, how often it was tried and what became of it |
| `admin_changes` | every change made in the panel (What it changes) |
| Stripe, not a table | a workspace's customer, subscriptions, invoices and charges, read with the product's Stripe key by the customer on its row (Billing) |
| `dashboard_rows`, `domains` and `inbound` | a domain whole: its name, state, region, tracking, the platform's ids, DNS records and events; of received mail the sender and its name, the address it went to, the subject, whether it is spam, its size, whether it was cut short, how many files it carried and its domain |

What no answer holds: a session token, a provider's tokens, a password hash, an API key or its
hash, a webhook's secret, the content of a file of any mail (of what was sent the product keeps one only while an email with a topic waits for its time, and the files of drafts and answers written in an inbox), the text,
HTML and files of received mail and their links, an inbox with its threads, notes and drafts, a
contact, a template, a chat, as rows of their own. Two pages hold such things all the same. The page of
one sent email holds that email, which for a forward from an inbox is the received email it sent on, and
the page of one event of activity (`GET /activity/:id`) holds the values a person gave when they did
something: a contact they added, a template they saved, a draft or a note they wrote in an inbox, an
email they sent, with its body, each text cut at 2,000 characters and every value named like a secret
hidden (`docs/dashboard.md`, Activity).
Outside those two no answer holds a mail's body, headers, tags or the addresses it was copied or
blind-copied to. `test/admin-data.test.ts` plants each of those in the database and reads
every route for them, and `test/admin-edits.test.ts` does the same for the list of emails. The
list shows a mail's subject and first readers, as the owner asked on 2026-12-11, and the page of
one sent email shows all of it, as he asked on 2026-12-12 ("see the content, the statuses, who sent
and everything that nextmail sends us"); every read is logged with the admin who made it. The page of
one of the platform's own emails holds its body too: the copy the product kept, with every code
and link token masked before it was stored, so no read of it shows a secret (Platform mail). A
picture
is never sent either: the panel's content policy loads no image from elsewhere, and an email's
HTML is drawn locked (`EmailBodyFrame`): no script runs, no image from elsewhere loads, so its open
tracking never fires, and a link is only shown, never followed, so no click is counted and nothing
a link would do happens. The one exception is the logo and the pattern that the platform's own letters
carry: the policy names the folder they are served from (`ADMIN_BRAND_PICTURES`, `/brand/` of the app),
and only the previews of those letters draw them.

The rules a read follows:

- **It answers a signed-in admin, at every request.** `reading` in `routes/admin-group.ts` asks
  `adminOf` first, so an account whose flag is switched off reads nothing at its next request.
- **It is written down.** Each read writes one line to the Worker's log, `data_read`, with the
  admin's address, the route and the id asked for. A refused read writes none.
- **A row with the wrong shape is shown blank.** Rows are JSON the product wrote, so every field
  is read with a check (`adminField`, `adminText`, `adminNumber`) and a missing one is empty, zero
  or `unknown`. A statement takes a field out of a row only when it is text (`textAt` in
  `constants/admin-data.ts`), so a number or a list where a name belongs is nothing, and it counts
  once under `unknown` in a share, in a filter and in the list alike. A date no calendar holds is
  shown as the start of time. The database itself refuses a row that is not JSON.
- **Search reads what a row holds now.** A workspace is found by its name, its slug, its billing
  address or its id, read from the row, never from the store's `search` column: a rename goes
  through `adjust`, which leaves that column as it was. SQLite lowers only the letters of ASCII,
  so a search also tries the text as typed, in capitals and with each word capitalised
  (`adminSpellings`): "émile", "ÉMILE" and "Émile" all find Émile.
- **Usage follows the month.** The product starts a workspace's next month when the workspace is
  next used, so a row that has not been back still holds last month's counters. The admin reads a
  month that has ended as nothing used (`monthIsOver` in `lib/admin/workspaces.ts`, the same test
  as `periodOf` in the product), and writes nothing.
- **Last active is the product's stamp.** A member row carries `lastActiveAt`, which the product
  sets when the row is made and again when the person uses the workspace, every five minutes at
  most. The date beside a member is when the row was added: for someone invited, the day of the
  invitation.
- **A plan's name and limits come from `DASHBOARD_PLANS`** by the plan id on the row, as the
  product reads them, and from the row itself for a plan that is not sold.
- **Counts that would walk a large collection are not made.** Mail is counted from `metric_days`,
  contacts from the workspace's own counter, and only six small collections are counted by row
  (`ADMIN_COUNTED`).
- **Reads follow indexes, and a test holds each plan.** Migration `0035_admin_reads.sql` adds
  `dashboard_rows_span` (workspaces and daily figures by age) and `auth_users_created`. The
  statements that use the first one repeat its condition word for word
  (`collection IN ('workspaces', 'metric_days')`), which is what lets SQLite choose it. Migration
  `0048_admin_sends.sql` adds `dashboard_rows_sends_age` and `dashboard_rows_sends_id`, both
  `(collection, …) WHERE collection = 'emails'`, for the emails of every workspace by age and one
  email by its id; with `collection` first SQLite prefers them to the other indexes on emails. A lookup
  by person compares with `+u.id`, not `u.id`: without the plus SQLite gives the comparison text
  affinity, cannot use the index on `$.userId` and walks every member row for every person.
  "how the admin reads are planned" in the test file fails when a plan changes.
- **The admin API runs no migration.** It may be deployed before the product API has applied
  one. Until then a read is slower, never wrong, and visits are empty.

## What it changes

Three routes change the product's data, and nothing else in the admin does, apart from the note its
Worker makes of each letter it sends (Platform mail). The code is
`lib/admin/workspace-settings.ts`, `lib/admin/user-profile.ts`, `lib/admin/user-two-factor.ts`
and what they share in
`lib/admin/edits.ts` and `lib/admin/changes.ts`; the statements are in `ADMIN_SQL` like the reads.

| Route | What it may change | What it leaves alone |
| --- | --- | --- |
| `POST /workspaces/:id/settings` | the name (which also marks it named), the billing email (told to Stripe first, Billing), the reply-to address, whether the workspace requires two-factor authentication | the plan, image hosting, the picture, the unsubscribe page, the slug, the usage |
| `POST /users/:id/profile` | the name, in the account and in every member row of the person, and the sign-in address, in the account and in every member row. A new address also ends every session of the product and drops the Google and GitHub links | the picture, passwords, two-factor authentication, the admin flag |
| `POST /users/:id/two-factor/off` | two-factor authentication, off: the flag, the sealed key and backup codes (`two_factors`), the flag on every member row, every session of the product and the Google and GitHub links | turning it on, which only the person can do |

None of the three deletes, cancels or revokes something a list shows, so the admin has no three
dots of that kind (AGENTS.md, the rule of 2026-12-16). The one that takes something away, turning
a person's two-factor authentication off, asks first and wants their address typed. Since 2026-12-23
that address goes with the request, and the API refuses one that is not the person's
(`namesPerson` in `lib/admin/user-two-factor.ts`), so a wrong id in an address or a script takes
nobody's second step away.

The rules a change follows:

- **It answers a signed-in admin, at every request**, as a read does, and it needs the panel's
  `Origin` and `X-Requested-With` (Cloudflare Access). The body is read first, no further than its
  8 KB (`editBody` in `routes/admin-group.ts`), and the admin is asked for after it, so a change
  that is held half-sent does not outlast the rights of whoever began it.
- **It says what it saw.** The body is `{ before, after }`, both whole: every field of the form,
  nothing else. A field that is not one, a side that is missing, a body that is not JSON or is
  over 8 KB is 400 `admin_bad_request` naming it. `after` is checked as the product checks the
  same field: a name is trimmed and 1 to 120 characters long, a billing or sign-in address is
  trimmed, lowercased and has the shape of an address, a reply-to address is an address or empty.
  The panel shows its own sentence for such a field (`ADMIN_FIELD_PROBLEMS`) under the field.
- **It changes only what was changed, and only if nobody else did.** A field whose `after` is the
  same as its `before` is not touched. A changed field whose value in the database is no longer
  its `before` answers 409 `admin_conflict` naming it, and the panel loads the page again. The same
  test is part of the statement that writes (`adminFieldGuard`), so a change made between the read
  and the write is never overwritten. Mail sent meanwhile is no conflict: the test reads the fields
  that change, not the row's date.
- **It is recorded with the change, or not made.** One statement writes the row of
  `admin_changes` (migration `0041_admin_changes.sql`: who, when, which workspace or person, each
  field from what to what) and the next makes the change, in one transaction, with the same test.
  The page of the workspace or the person lists the last 25 under Changes, and the Worker's log
  gets `data_changed` with the admin, the route, the id and the names of the fields. Before the
  migration is applied a change fails and the pages show no changes.
- **A workspace requires two-factor authentication only while its owner has it**, as in the
  product: otherwise 409 `admin_owner_two_factor`. Turning the rule off needs nothing.
- **A sign-in address moves only to an address no other account has**: 409 `admin_taken`, tested
  first and again in the statement. The old address gets a letter of the product's look
  (`DASHBOARD_EMAIL_MOVED_LETTER`) after the answer, and a letter that cannot be sent is logged as
  `change_notice_unsent`, never a reason to undo the change. Nobody proves the new address with a
  code: that is the admin's to check with the person, and the panel says so beside the field.
  Moving an admin takes the admin flag, by the trigger described under Signing in. Since 2026-12-23
  the person is signed out of the product everywhere and the links to Google and GitHub go, as when
  they move the address themselves (`USER_SESSIONS_DROP`, `USER_PROVIDERS_DROP`; `docs/dashboard.md`,
  Signing in): an address is moved for somebody who lost the old one, and whoever has it now must not
  keep a way in. A new name ends nothing.
- **The team list finds the person by what was written.** The two statements that write the member
  rows write their search text with them (since 2026-12-23, `MEMBER_NAMES` and `MEMBER_EMAILS`). The
  search text of a workspace's own row is left as it was, since nothing searches by it.
- **Two-factor authentication goes off only for someone who lost both their app and their backup
  codes**, once the admin knows it is them: the same steps as `resetInstanceTwoFactor` on a
  server of one's own, in one transaction with its record, which the panel asks for by typing the
  person's address. The person gets `DASHBOARD_TWO_FACTOR_RESET_LETTER` and is signed out
  everywhere. For someone without it, nothing changes and nothing is recorded.

## Domains and mailboxes

A domain is a row of `domains` in its workspace. Every domain catches all the mail for its
addresses (`docs/dashboard.md`, Receiving), so it has no list of mailboxes of its own: a mailbox is
an address of the domain that received mail, read from `inbound` by grouping on the recipient in
lower case. An address that never received mail has no mailbox, and its page says it received
nothing; an address of another domain is 404.

- `/domains` lists every domain with its workspace, its state, how many of its records are
  verified, whether it receives and its region, with a search and filters for the state, the
  region, receiving and the time it was added. `workspace` narrows it to one workspace, shown as a
  chip that clears it, and the Domains tab of a workspace leads to the page of each domain.
- `/domains/:id` has the domain's facts (its id and name, the workspace and its owner, the
  plan, the region, open and click tracking, the inbound route, the platform's id, the keys that
  may send only from it, what it received) in its Overview tab and five more: DNS records (type, name, value with a
  copy button, priority, TTL, state), Mailboxes, Received, Sending (thirty days of its own
  `metric_days`, with the same six figures and the same chart as Sends) and Events (the platform's timeline, newest first).
- `/domains/:id/mailboxes/:address` is one address: its facts and the mail it received, with the
  same search and filters as the Received tab. The address is a path segment, encoded.
- Received mail is never opened in the panel: a row is who sent it, to which address, the subject,
  the time, its size, whether it is spam or was cut short and how many files it carried.
- Mailboxes and received mail are read along `dashboard_rows_recent` (the workspace's rows by
  age), so the cost grows with the workspace's mail, not with everyone's.

## Sends

Every email a workspace sent, from every workspace, in one list: the owner asked for it on
2026-12-12 ("emails that are sent list from all workspaces in a page, on activity before visits
... click in, see the content, the statuses, who sent and everything that nextmail sends us").
Since 2027-01-01 the figures of all that mail stand before the list, with what was opened and clicked.

- `/sends` is the first entry of the Activity group of the sidebar. It has two tabs, Overview first
  and All emails (`tab=list`) after it.
- **Overview** (`GET /emails/summary`, `AdminSendsOverview`) has six figures for the time chosen in its
  header, each beside the time before: what was sent, delivered, opened, clicked and bounced, and the
  complaints. Below them a chart a day of what was sent, opened and clicked (left out for a single
  day), and the ten workspaces that sent the most, with their rates. It asks again every minute.
- **What counts as opened.** These figures are the product's own counts by the day (`metric_days`),
  the ones a customer reads on the Metrics page, and both take the share of opened and clicked from what was
  delivered. An email counts as opened once for each person it went to, on the day of the first time
  (`docs/dashboard.md`, Statistics). Platform mail puts an email that was opened on the day it was
  sent instead.
- **All emails** is `AdminEmailList`: the search first (subject in any case, an address, the sender, an id), one
  Filters menu (status, mode, and Sent by: the API, a broadcast or an automation), the time it was
  sent at the end, and a table of the subject, the workspace, the first readers, the sender, the
  status with a Test badge for the sandbox, who sent it and when. `workspace` in the address
  narrows it to one workspace, shown as a chip that clears it. Every row leads to the email.
- The Emails tab of a workspace is the same `AdminEmailList`, given the workspace: the same search,
  filters and table, without the workspace column, and its rows lead to the same page. Both read
  `GET /emails`, with `workspace` for the tab. The tab asks again every 15 seconds, the list of
  everyone's every 60 (Limits).
- `/sends/:id` is the page of one email (`GET /emails/:id`), with the tabs Overview (its id, the
  workspace and its owner as links, the plan, the sender, every address it went to, the reply-to
  address, the status, the mode, who sent it with the broadcast's or the automation's id, the
  domain, the platform's id, the template, the topic, when it was made, when it was set to go and
  its last change), Preview (the HTML, locked: What it reads), Plain text, Events (every event the
  platform reported, newest first, with its detail: a bounce's diagnostic, an error, the SMTP
  answer, the link clicked), Details (its headers, its tags, and the name, type and size of each
  file, whose content the panel never shows) and JSON (the answer whole). The page asks again every 15
  seconds, so a status the platform reports shows by itself.
- **Who sent it.** A sent email holds its sender address, its workspace, and the broadcast or the
  automation behind it, and the page shows those with the workspace's owner. It does not hold the
  key or the person that called the API: a person's sends from the dashboard or with a key a
  program got by signing in are in that person's Activity tab, and a key's own sends are not
  recorded by person at all.
- The answer holds the content of a customer's email, so it is the one read that does, and every
  read of it is logged with the admin who made it, as every read is. Since 2027-01-01 the HTML and
  the text of an email can lie in the file store (`docs/dashboard.md`, The texts of emails), which is
  the one thing this API reads there. When it cannot be read the answer is an error, never an email that
  looks empty. The privacy policy says the
  team can see sent emails whole.

## Platform mail

Every email the platform sent for itself: sign-in codes, invitations, and the letters about an
account, its plan and its limits. The owner asked for it on 2026-12-13 ("a system that lists email
sends that are of the platform under activity, so an email we send to the users so we see the body
what they see and of course all events, if he clicked how many times and what nextmail gives to
us"). How they are kept and how their events come back is in `docs/dashboard.md`, The product's own
mail.

On 2027-01-01, with the letters that took the place of Stripe's emails (`docs/dashboard.md`, Emails about a
plan and its limits), he asked for more: "on admin we want to show sent emails and clicks and everything for
the email system that we have". The page had been one list until then. What it is made of was not his words.

`/platform-mail` is the second entry of the Activity group, after Sends and before Visits
(`AdminSystemMails`). It has five tabs, and the time in its header holds for the first and the fourth:

| Tab | What it shows | Reads |
| --- | --- | --- |
| Overview | How many emails were sent, delivered, opened and clicked and how many had a problem (bounced, refused, held back or marked as spam), each as a share of what was sent and beside the time before, and how many go out later. A chart by the day an email was sent, left out for a single day. The most sent letters, the mail apps they were opened in, the problems by kind with a button that lists the emails behind them, and every clicked link with the words that were clicked most, its letter and its clicks | `/system-mails/summary` |
| Emails | The list: the search first (the address, the subject, an id or the platform's id), one Filters menu (the letter, by its name, and what happened: delivered, opened, clicked, delayed, bounced, complained, suppressed or failed, where failed takes in the letters the platform refused, and Any problem for the last four at once), the time it was sent, and a table of the address, the letter, the subject, the status, the opens, the clicks and the time | `/system-mails` |
| Events | Everything that happened to any of them, newest first: what, to whom, which letter, the link or the reason, the mail app with the device, and when. A row leads to its email. It has a search, a filter by what happened, and a time | `/system-mails/events` |
| Letters | Every letter the platform can send, with when it goes out and what came of it in the time: sent, opened, clicked, problems and when last. So a letter nobody was ever sent is seen too. The search runs in the browser | `/system-mails/summary` |
| Scheduled | The outbox of the letters about plans, payments and limits: the workspace, the letter, to whom, how often it was tried and when it is due. Shown are the ones that wait, and with the filter the ones that were sent, that had nothing left to say, or that were given up. To whom a reminder goes is decided when it is due, and the row says so. A look at a card is left out, since it writes to nobody, and so is a reminder among the ones that were sent: its letters are there. A row leads to its workspace, and one that was given up to the emails that failed | `/system-mails/waiting` |

- `recipient` and `workspace` in the address narrow Emails to one person or one workspace, and `workspace`
  Scheduled, each shown as a chip that clears it.
- The figures count an email under the day it was sent, whatever happened to it later, so the shares of a
  time are of the same emails. An open or a click counts once for each email there, and every one of them in
  Events and under Clicked links. An email the platform did not take is a problem and not one that was sent,
  and an email with two problems is one.
- The status is read from what happened, not from one stored word: complained, bounced, failed,
  suppressed, clicked, opened, delivered, delayed, sent, refused or sending, the first that holds.
  Refused comes late because an answer that never reached us looks like a refusal: once an event
  tells of the email, it was taken. So two events that arrive together never leave it wrong (`statusOf` in
  `lib/admin/system-mails.ts`).
- `/platform-mail/letters/:id` is one letter: when it goes out and its figures in the time, Preview and
  Plain text, drawn by the code that sends it and filled in with example values, and Emails, the list of
  those that were sent. Its samples, names and the sentence that says when it goes out are
  `DASHBOARD_SYSTEM_LETTER_SAMPLES`, `ADMIN_LETTER_LABELS` and `ADMIN_LETTER_MOMENTS`, and
  `test/admin-labels.test.ts` fails while a letter has no name or no sentence.
- `/platform-mail/:id` is one email: Overview (its id, the letter and the workspace it is about as links, the
  address, the reply-to, the
  status, why it was refused, its opens and clicks, the platform's id, when it was sent and the
  last event), Preview (the kept HTML, locked as in Sends, with our own logo and pattern), Plain text, Events (every event with its
  link or detail, the mail app and device, the place and network address), Clicks (each link with
  how many times it was clicked and when last) and JSON. Codes, link tokens, the address of an invoice and
  the digits of a card read ••••••: that is
  what was kept, and the panel has nothing else to show.
- The Emails list is also the tab Platform mail of a person's page, given the address the account signs in
  with now. Mail to an address it had before is found by searching for that address. The tab of the same
  name on a workspace's page shows what goes out next to that workspace and everything it was sent. An
  email sent before 2027-01-01 names no workspace, and is found by the person.
- The page of one email asks again every 15 seconds, and so does the list of one person or one workspace.
  The five tabs, and the figures and the list of one letter, which count many rows, ask every 60.
- **The admin's own letters are in it** since 2027-01-01: its sign-in code, an address it moved, a
  two-factor it reset. Its Worker notes them with the same code as the product (`mailKeptBy`), and writes
  the row with SQL of its own (`SYSTEM_MAIL_KEEP`, `SYSTEM_MAIL_SETTLE`).
- Not here: the farewell of a deleted account, whose row among Letters says that no copy is kept, and the
  contact form's message.
- Reads: by letter and by time the list walks `dashboard_rows_age`, for which each statement repeats the
  condition of that index (`DASHBOARD_SQL_AGED_ROWS`), and a workspace's emails
  `dashboard_rows_mail_about` (migration 0063). A test holds the plans.

`test/admin-system-mails.test.ts` in `apps/api` covers the lists, their filters, the figures, the pages, the
index each read walks and that only a signed-in admin gets an answer, `test/admin-mail.test.ts` the admin's
own letters, and `test/admin-system-mails.test.ts` in `apps/admin` what the panel makes of the answers.

## Visits

A visit is one page of the product opened in a browser, on the site, the docs, the blog, the
sign-in pages or the dashboard, signed in or not. The product API records it (`docs/dashboard.md`,
Visits): the page, the source and campaign, the network address and its place from ip2geo, the
device in full, the signed-in account, and whether it is a bot. The panel shows them four ways:
`/visits` in two tabs, Overview (figures, a chart and shares) and All visits (the list with its
search and Filters menu), the page of one visit at `/visits/:id`, and the visits of one person on
their page, with a count on the overview. The time in the header holds for both tabs and stays
when the tab changes (`useAdminTab` keeps `range`, `from` and `to`), while the list's search,
filters and page are dropped on leaving it.

- **People and bots.** Every figure and share counts people only. A bot is listed when the list
  is asked for bots (`kind=bots`) or for both (`kind=all`), and the figures count bots apart.
- **Visitors** are network addresses: the figures count the addresses of a time, the way the
  owner's `website` counted visitors.
- **A known network.** A visit of nobody in particular from an address where an account was seen
  signed in says so (`known`), and the page of that visit lists those accounts, with their visits
  from it and when they were last seen. That is how a visit is related to an account it was not
  signed in to: it says the address was used by them, never that it was them.
- **A visit whose account is gone** is listed as "Removed account" and leads nowhere.
- The page of one visit has its facts (id, address, time, page, part, visitor, place, device, bot)
  in its Overview tab and four more: Place, Device, Source, and Network, which lists the accounts seen on
  the address and its visits of the last year, with a link to all of them in the list.
- Since 2026-12-12 Device also shows every signal the browser sends: all its languages and the
  `Accept-Language` it asks with, the clock's offset, colour depth, orientation, touch points,
  processor cores, memory, colour scheme, reduced motion, whether it runs installed, cookies, Do
  Not Track, Global Privacy Control, whether it is online, the connection's kind, bandwidth and
  round trip, data saver, the client hints (brands, mobile, platform, model, architecture), and
  Cloudflare's data centre, HTTP and TLS versions and round trip. Source shows the query with its
  secrets hidden, the title, the host, how the page was opened, the protocol, the three load
  timings, the length of the tab's history, and the page view and tab ids. A visit kept before
  that day shows them as unknown.

Visits are kept for 365 days. The privacy page says what a visit holds and that ip2geo gets the
address.

## Activity

A person's activity is what they did while signed in (`docs/dashboard.md`, Activity): pages, the
changes of a list's query, clicks, forms sent, and every change they made in the dashboard or
through a program they allowed. The panel shows it on the page of the person, as the tab
Activity, and each event on a page of its own at `/activity/:id`.

- **The tab** is a list, newest first, with a search (the name, the page, the query, the label of
  the element, or an id), a filter by kind and a time, all in the address, and pages. A row shows
  what happened, its kind, where (the page with its query, or the way in for an action), the
  outcome of an action, the place and the time, and leads to the event.
- **The page of an event** has its facts on top (id, time, person, kind, where, workspace, place,
  device, with the person and the workspace as links) and five parts: what happened (the name,
  the way in, the outcome, what it was done to, and the element that was clicked or sent), its
  details as JSON with a copy button, where it happened (the page, the query, the title, the
  part, the page view and tab ids, the order in the tab and the browser's time, with a link to
  the visit of the page), the device and network, and what the same person did in the half hour
  before and after it, up to fifteen each way (`ADMIN_ACTIVITY_AROUND_MS`,
  `ADMIN_ACTIVITY_AROUND_MAX`).
- **Mail.** What a person clicked is named by the label it shows, and the text of an email, a thread or a
  draft is left out of it (`data-private`, `docs/dashboard.md`, Activity). The subject and the people of
  the row they opened are there.
- **Secrets.** The product hides a value named like a secret before an event is written, and the
  admin hides any such field of an action's input once more when it reads one (`hiddenIn` in
  `lib/admin/activity.ts`), so an event written by an older version shows none either. The
  product's own fields of the details, such as `errorCode`, are left as they are.
- **Reads.** `ACTIVITY_USER` with `ACTIVITY_ORDER` walks `dashboard_rows_activity_user` and sorts
  nothing; the half hour around an event reads the same index both ways. A test holds the plans.

`test/admin-activity.test.ts` covers the list, its filters, the page of an event and the plans.

## Billing

The page of a workspace has the tab Billing, between Sending and Settings, which shows its plan
and, from Stripe, what it has paid. The owner asked for it on 2026-12-12 ("the plan, and the
billing it has done, and all the other details"). Until then the admin showed no money.

- **The plan**, from the workspace row and `DASHBOARD_PLANS`: the plan, its price for the month or
  the year it is billed by, what every 1,000 extra emails cost on it, the month's extra emails so far
  and what they cost, the ceiling the workspace set for them (a number a month, zero, or none, as it is stored: it does not hold while the plan is on hold or an invoice is open, which the state beside it says), its state (paying, paying with the plan it moves to and the day, cancelled with
  the day it ends, paying with extra emails unpaid, waiting for a payment, not paying, or not paying
  with extra emails unpaid), paid until, the end of its usage month, and the billing email. A plan
  agreed by hand (Enterprise) shows the name and the limits of its own row, and the panel cannot set
  one.
- **The reports of extra emails**, the newest 100 rows of `usage_reports`
  (`ADMIN_USAGE_REPORTS_MAX`): when, how many, and whether Stripe has it, it waits, or it was given
  up (`ADMIN_USAGE_STATES`). They are read from our own table, so they show while Stripe is away.
- **From Stripe** (`adminStripeOf` and `adminWorkspaceBilling` in `lib/admin/billing.ts`), read on
  each visit of the tab and again every minute while it is open (`ADMIN_SLOW_POLL_MS`), with the
  customer kept on the workspace's row (`customerId`): the customer (its id,
  email, name, country and since when), the subscriptions (product, amount and interval, state,
  start, end of the period, and when it ends or ended), the newest 100 invoices (product, amount with
  its tax, state, what it was for, refunded, number, date) and, from those that were paid, what was paid
  and refunded in each currency. What was refunded is on the charges, so those are read too. Four
  calls at once with the product's own library, 8 seconds each and no second try
  (`ADMIN_BILLING_ASK`). A workspace that never opened a checkout has no customer, and nothing is
  asked. The tab only reads: it never opens a checkout, a billing page or a refund. What the admin shares
  with the product is one file, `lib/dashboard/stripe-read.ts`, which makes the client and reads
  Stripe's answers and stands in `SEPARATION_SHARED_WITH_ADMIN` (Checks). The code that opens a
  checkout, moves a plan or reports an email is not in the admin Worker.
- **A new billing email** is the one thing the admin changes at Stripe (`adminBillingMailed`). The
  customer there gets it before the row does, so that the next receipt goes to the address the page
  shows. While Stripe cannot be asked nothing is saved, and the answer is 503
  `admin_billing_unreachable`, under the field.
- **Without Stripe** (no `STRIPE_SECRET_KEY` on the admin Worker) the tab says Stripe is not
  connected. When Stripe does not answer, it says so with a retry, writes `billing_unreachable` to
  the log, and the plan still shows.

`test/admin-activity.test.ts` covers the three states, the shapes Stripe answers with, the calls
the reader makes, the month's extra emails with their ceiling and a new billing email.

## The panel

`apps/admin` is a thin React Router 7 app with no server rendering, built like `apps/web` and from
the same parts: the sign-in frame and code input of the product's sign-in, its shell, `DataTable`,
`PageTabs`, `PropertyList`, the chart kit, `EmptySlot` and the rest of `packages/ui` and
`packages/app`, imported and never copied.

- `/auth` signs in: the address, then the code, with the product's wait before a new code. When
  the API says sign-in is off (no mail service and no local codes), the page says so.
- `/` is the overview: six figures, with how many emails were opened and clicked under Deliverability, a chart a day for new users, new workspaces, mail and visits,
  the workspaces on each plan and the ten workspaces that sent the most, with their bounce and
  complaint rates.
- `/users` and `/workspaces` are lists, and `/users/:id` and `/workspaces/:id` the page of one
  (Adding a page). `/sends` has the figures of everybody's emails and the list of them, and `/sends/:id` is one of them
  (Sends). `/platform-mail` has the emails the platform sends for itself in five tabs, `/platform-mail/:id`
  is one of them and `/platform-mail/letters/:id` one letter (Platform mail); the pages of a person and of a
  workspace have theirs as the tab Platform mail.
  `/visits` has the tabs Overview, its figures, and All visits, the list, each
  row leading to `/visits/:id`.
- The page of a workspace has the tabs Overview, Usage, Members, Emails (the list of Sends, given
  the workspace), Platform mail, Domains, Sending, Billing (Billing) and Settings, a form with
  Save and Discard that submits on Enter, followed by its changes. The page of a person has
  Overview, Workspaces, split into those they own and those of other owners, Profile, the same
  kind of form, Sessions, Visits and Activity (Activity), whose events open at `/activity/:id`.
  The list of users marks an admin with a badge beside the address, not in a column of its own. A change is
  confirmed with a toast; a field the API refuses shows its sentence under the field.
- The frame is the shell, a sidebar in three groups, and the admin's email with sign out in its
  menu. A signed-out visitor goes to `/auth`; a signed-in one at `/auth` goes to `/`. A read that
  answers `admin_signed_out` ends the session in the panel too (`adminQueryClient`), which sends
  whatever page is open to `/auth`.
- Every call goes through `adminFetch` (`apps/admin/lib/admin-fetch.ts`), which reads the mark
  described under Cloudflare Access. A read is `adminDataOf(adminUsersRead(query))`: the body, or
  one of three failures a page tells apart (`AdminSignedOut`, `AdminMissing`, `AdminOutOfReach`).
- The Worker answers the shell for every pattern in `ADMIN_APP_PATHS`, an id included
  (`adminIsRoute`), and a 404 for anything deeper.
- The Worker runs before the static files, so every answer, files included, says
  `X-Robots-Tag: noindex, nofollow`, carries the web Worker's security headers and forbids framing,
  and `robots.txt` disallows everything. The built page allows calls to itself and to the admin API
  address it was built with only.

## Adding a page

The two lists and the two pages of one thing are the pattern. A new page copies it.

**A list** (`admin-users.tsx`, `admin-workspaces.tsx`):

1. A title, a description of seven words at most, and a toolbar that is always there: the search
   first, with `SEARCH_TOOLBAR_CLASS`, which pushes everything after it to the end, then one
   Filters menu (`AdminFilterMenu`), then the time filter. The menu holds a section for each
   filter, each with its reset, and its button counts the filters chosen; its sections are listed
   in `constants/admin-filters.ts` (`ADMIN_USER_FILTER_SECTIONS` and the like). The owner set both
   on 2026-12-12 ("search is on the start and other filters on the end everywhere", "merged
   filters within a dropdown"), and `test/admin-toolbars.test.ts` fails on a search field without
   the class or a separate dropdown. A page that has figures and a list keeps the list in a tab of
   its own, as `/visits` does (Overview, All visits): his words of the same day, "the list tables
   always stay in another tab". Every tab has an icon.
2. Its state lives in the address, so a page can be linked, reloaded and gone back to: the
   owner's rule of 2026-12-12 for every view (AGENTS.md). `useAdminList` keeps `q`, `page` and
   `size` and each filter under its API name, and `useAdminTime` keeps `range`, `from` and `to`.
   Typing a search replaces the address after a short wait and returns to the first page. A
   filter left open, the first page and the first tab keep nothing in the address, and leaving a
   tab drops what belonged to it (`useAdminTab`).
3. One `useQuery` whose key holds the whole query, with `keepPreviousData`, so a page does not
   blank while the next one loads. Every read of the panel asks again on its own, every
   `ADMIN_POLL_MS` (15 seconds), set once in `adminQueryClient`. The figures of the overview, of
   `/visits` and of `/platform-mail`, which count across every row of a time, and a workspace's billing ask every
   `ADMIN_SLOW_POLL_MS` (60), to spare D1 and Stripe. The loader shows only before the first answer: a
   poll replaces the rows of the page and the filters shown, in place, and stops while the tab is
   hidden. A poll that fails keeps what is shown, because a page draws its failure only while it
   has nothing (`isError && !data`; `DataTable` does the same). So that what is shown is never
   taken for live when it is not, the frame watches its own poll of the session: while that
   fails, a notice above every page says the panel could not refresh, why (an expired Cloudflare
   Access sign-in included), and offers a retry (`AdminFrame`, `AdminShell notice`). The owner
   made it a rule on 2026-12-12 ("gets does polling ... on next poll just updates the data or the
   table page that is currently in").
4. A `DataTable` with a row that leads to the page of the thing, two empty states (nothing yet,
   nothing matches) and `AdminPager`, which goes to the last page when the address names one
   past the end.

**The page of one thing** (`admin-user.tsx`, `admin-workspace.tsx`) is `AdminEntityPage`:

1. The way back above the title: the shell reads `ADMIN_CRUMBS` and shows the list the page
   belongs to, and the sidebar keeps that list current (`adminIsUnder`).
2. The title, with badges for a state worth seeing at once (the plan, an admin, a held payment).
3. Underlined tabs for the parts, kept in the address as `tab` (`useAdminTab`). The first is
   Overview, the default: the facts in a card (`AdminFacts`, built in `lib/admin-facts.ts`),
   which `AdminEntityPage` draws for the tab named in its `overview` prop. A page without tabs,
   as a visit's event or a mailbox, draws the facts above its content. An id and an address are
   fields with a copy button. A part that has a list of its own pages it itself, as the visits of
   a user do. A tab has one purpose and no heading that repeats its name (the owner's words of
   2026-12-12, "one tab one purpose no need of double titles").
4. Two other states, each its own component: `AdminEntityMissing` for `admin_missing`, with a
   way back, and `AdminEntityFailed` with a retry for everything else.

What a new page adds, in this order: its route in `ADMIN_API_PATHS` (typed in
`types/interfaces/admin-api-paths.ts`), its statement in `ADMIN_SQL`, and its read in `lib/admin/`
with its input in `lib/admin/query.ts`, mounted with `reading` in `routes/admin-group.ts`, with a
test of the answer and of the plan; its shapes in `types/interfaces/admin-contract.ts`; its call
in `apps/admin/lib/admin-api.ts`; its path in `ADMIN_APP_PATHS`, its file under `apps/admin/app/`
and its line in `apps/admin/app/routes.ts`; its entry in `ADMIN_NAV` for a list, or in
`ADMIN_CRUMBS` for the page of one thing; its probes in `scripts/admin-smoke/constants.ts`; its copy
under `admin.*` in `en.json`; then the components. Columns are dumb: a mapper in `lib/admin-rows.ts` turns an API row into the
words a table prints, and `constants/admin-columns.tsx` only places them. A label for a value
the API can answer goes in `constants/admin-labels.ts`, and a test fails while one is missing.

## Running it locally

| Port | What | Command |
| --- | --- | --- |
| 3333 | The panel | `bun run dev` in `apps/admin` |
| 4444 | The admin API | `bun run dev:admin` in `apps/api` |

`bun run dev` lists both beside the product but starts neither (`autostart: false` in
`mprocs.yaml`, the owner's request of 2026-12-12): `s` on a pane starts it. Once started, a pane
starts again when it ends on its own (`autorestart`), and `x` stops it for good. The admin API runs
on production's database, as the product API does (AGENTS.md, Development: there is one
environment), so the admins are production's admins and the panel shows real data. It binds the
database and the file store remotely (`remote: true` in `env.local` of `wrangler.admin.jsonc`), with the account token,
never migrates it and needs no other process first (`scripts/dev-admin-api.sh`). The code of a
local admin sign-in comes by mail, as it does in production: the dev script forces `AUTH_DEV_CODES`
off. Until 2026-12-12 it had a SQLite file of its own, shared with the product's local run, and
the owner found that his address was no admin there.

## Values

| Project | Name | `local` | `prod` |
| --- | --- | --- | --- |
| `server` | `ADMIN_APP_URL` | `http://localhost:3333` | `https://adm.opensend.sh` |
| `server` | `ADMIN_API_URL` | `http://localhost:4444` | `https://api-adm.opensend.sh` |
| `server` | `ADMIN_AUTH_SECRET` | its own | its own, never `AUTH_SECRET` |
| `web` | `VITE_PUBLIC_ADMIN_BACKEND_URL` | `http://localhost:4444` | `https://api-adm.opensend.sh` |

The four are not in `envless/server.env.example` or `envless/web.env.example`, since a
contributor runs no admin: they are added to envless by hand.

The admin API Worker also takes the product's mail values (`NEXTMAIL_API_KEY`, `NEXTMAIL_API_URL`,
`MAIL_FROM`, `SUPPORT_EMAIL`) and `APP_URL` for the look of the letter, and the
product's `STRIPE_SECRET_KEY`, to read a workspace's billing and to give its customer a new billing
email (Billing). That key can also charge and refund, which the admin's code never does. A restricted
key that may read customers, subscriptions, invoices and charges and write customers would be
narrower, and needs a name of its own in envless. `ADMIN_WORKER_SECRETS` in
`apps/api/src/constants/worker-secrets.ts` says which names it holds; the admin names never go to
the product Worker, and the product's other secrets never go to the admin one. The deploy
of the admin API (`deploy:admin`) pushes all of them, Stripe's key included, before it ships.
`bun run secrets:push:admin` in `apps/api` syncs them, and refuses an admin address that is not
https. The panel's Worker holds no secret.

## Checks

- **Tests.** The admin API's are `apps/api/test/admin-*.test.ts`; they include the whole Worker run
  inside workerd. `admin-data.test.ts` is the one for the data routes: who may read, every list,
  filter and page, the pages of one person, one workspace and one visit, the figures, what no answer
  may hold, and the plan of each statement. `admin-edits.test.ts` is the one for the emails and the
  three changes: the list in a
  workspace and across all of them, every filter and refusal, the page of one email with what it
  holds and what it never holds, a missing one, the log of each read and the plan of each
  statement; then who may change, every refusal naming its field, a conflict before and during the write, the record,
  the owner's two-factor rule, a taken address, the letter to the old address and the member rows,
  and turning off two-factor authentication: the keys, the sessions, the record and the letter.
  `admin-domains.test.ts` is the one for domains, mailboxes and received mail: the lists, every
  filter, the page of one domain, a domain with the wrong shape, an address of another domain,
  what received mail never shows, and the plans. `admin-activity.test.ts` covers activity and
  billing, and `admin-system-mails.test.ts` the platform's own mail. The others are
  `admin-auth.test.ts` (the sign-in, who is an admin, its limits), `admin-access-token.test.ts`,
  `admin-access-keys.test.ts`, `admin-access-return.test.ts` and `admin-access-workerd.test.ts` (the
  Access check), `admin-network.test.ts` (the network a caller counts under), `admin-mail.test.ts`
  (the code letter, and that the admin's own letters are kept), `admin-role.test.ts` (`admin:role`) and `admin-worker-secrets.test.ts` (the
  values each Worker is sent).
  The route walk in `admin-access.test.ts` covers every mounted route by itself,
  so a new one is behind Access on every verb without a line added there. The panel's are
  `apps/admin/test/`: the Worker, the request layer and what each refusal becomes, the state read
  from an address, the sign-in, the pages with the sidebar and the crumbs, the words a row prints, and
  `admin-labels.test.ts`, which fails while the
  panel reads a message that is not in the catalog, the catalog holds one under `admin` that the
  panel does not read, or a value the API can answer has no label.
- **The split check**, `bun run separation:check`: it walks the imports of the five Workers
  (`opensend-api`, `opensend-api-admin`, `opensend-web`, `opensend-dashboard`, `opensend-admin`),
  then builds each one
  with wrangler as a dry run and compares the real bundle with the walk, then starts each bundle in
  workerd with no binding. It fails when a product
  Worker holds admin code, when an admin Worker holds product code beyond the list in
  `SEPARATION_SHARED_WITH_ADMIN` (`scripts/worker-separation/constants.ts`, each file with its
  reason), when any Worker holds the admin role tool or a script, or when a Worker throws when it
  starts or cannot be started (`docs/dashboard.md`, What ships it). The build runs without the
  Cloudflare credentials and refuses to run without `--dry-run`.
- **The smoke check**, `bun run admin:smoke`: signed out, from outside, every admin address must
  answer only through Cloudflare Access for this application, forged tokens are stopped the same
  way, and the panel's preflight reaches the Worker with the headers the panel needs. While neither
  address has a DNS answer it says "NOTHING CHECKED", sends nothing and passes; once one resolves,
  both must, and every check must pass. Its 100 probes (`SMOKE_PROBE_COUNT`) include every data
  route, the three changes and twelve of the panel's pages (home, sign-in, users, a user, a visit,
  sends and one email, platform mail with one of it and one letter, domains, a mailbox), signed out, and `/users`
  with forged tokens and without Access.
- **Where they run.** The push hook runs the split check on every push, the tests of both checks
  when they change, and the panel's typecheck and tests when the panel or what it imports changes.
  Every `deploy` script runs the split check before it ships, and the two admin ones run the smoke
  check after, because Workers Builds waits for neither the hook nor anything else.

## Hosting

The admin API runs beside the database since 2026-12-23 (`placement` in `wrangler.admin.jsonc`), as the
product's API does, and its bundle is made small with its source maps kept for the logs. Its limits and
its record of who signed in read the network address of the request, so look at both after the first
deploy (`docs/dashboard.md`, Where the API runs).

Live since 2026-12-07. The owner created both Workers in the dashboard and connected them to the
repository, and both addresses were attached through the Cloudflare API that morning. The first
`bun run admin:smoke` from outside passed all 56 checks, and the owner signed in the same hour.
Both build from `opensendhq/opensend`, since 2026-12-13.

The settings, for a rebuild from nothing:

1. **Workers Builds for the admin API.** In Workers and Pages, create an application from the
   repository: `opensendhq/opensend`, branch `main`, name `opensend-api-admin`, root directory `/`, no
   build command, deploy command `cd apps/api && bun run deploy:admin`. Build variables
   `BUN_VERSION=1.4.5` and `HUSKY=0`, build secrets `ENVLESS_TOKEN` and `ENVLESS_KEY` (the pair the
   other three Workers use). Its deploy runs no migration: the product API's build applies them.
2. **Workers Builds for the panel**: the same, with the name `opensend-admin` and the deploy
   command `cd apps/admin && bun run deploy`. Its build reads only `VITE_PUBLIC_ADMIN_BACKEND_URL`
   from the `prod` environment of `web`.
3. **Build watch paths**, set on 2026-12-13 through the Builds API, so a push builds only what it
   changes:
   - `opensend-api-admin` has the list of `opensend-api`, since both build from `apps/api`:
     `apps/api/*`, `packages/sdk/*`, `packages/opensend/*`, `packages/cli/*`,
     `packages/tsconfig/*`, `scripts/*`, `package.json`, `bun.lock`, `bunfig.toml` and `.nvmrc`,
     excluding `apps/api/test/*` and `*.md`.
   - `opensend-admin` includes `apps/admin/*`, `apps/api/*`, `packages/*` (through `@repo/app` the
     panel reaches the client, the SDK and the infrastructure SDK as well as the blocks and the
     messages), `scripts/*`, `package.json`, `bun.lock`, `bunfig.toml` and `.nvmrc`, and excludes
     `apps/admin/test/*`, `apps/api/test/*` and `*.md`.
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
- The panel changes a workspace's settings, a person's profile and their two-factor
  authentication, and nothing else. Making
  someone an admin is still the role tool, and a plan still changes only through the payment
  provider.
- Searching emails reads them newest first until a page is full, so a rare word among millions of
  emails is slow. One workspace's emails are read along `dashboard_rows_recent`, everyone's along
  `dashboard_rows_sends_age`. The total of the list across workspaces counts every email its
  filters match, so that list asks again every minute and not every 15 seconds.
- A total is counted, not kept: a list counts every row its filters match, and the overview
  counts every account. That is one pass over `auth_users` or over the workspaces for each
  request, which is fine for tens of thousands and is the first thing to change beyond that.
- "Last seen" is the latest `lastActiveAt` of a person's memberships, which the product stamps
  every five minutes at most. A person in no workspace was never seen.
- The page of a workspace shows its first 200 members and its newest 200 domains, and the page
  of a user their latest 50 sessions and their first 100 workspaces.
- The page of an email shows its newest 200 events, one of the platform's own its newest 500, and
  the page of a domain its newest 100.
- Days are UTC days on every page. The time filter carries no note: the daily chart of visits and
  a workspace's Sending tab say UTC.
- Money is shown on the page of a workspace only, read from Stripe on each visit of its Billing
  tab, the newest 100 invoices at most; the totals then say they cover those. The overview counts
  workspaces on a paid plan and adds no money up.
- A person's activity is counted, not kept as a total: the tab counts that person's events at
  each read, along their own index.

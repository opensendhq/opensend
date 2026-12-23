# The dashboard and its API

The product is a web app, the dashboard at the root of its own host (`app.opensend.sh`), a public
site with its homepage at `/` on the apex, and an API under `/v1`. This page says how they are put
together, how to run them, how to add a method and how the database is switched on.

## Run it

```bash
bun run dev                # the app, the site and the API, each in its own pane, on production's database and files; the admin pair is listed, stopped
bun run dev:dashboard      # the app and the API in one terminal, with no panes
bun run dev:contributor    # for a contributor: the API on a local database, the app and the site, values from their own envless
```

`bun run dev` opens mprocs (`bunx mprocs@0.9.6`, the version the owner's `website` project
pins), and `mprocs.yaml` lists its five panes, each named with its port (rule 15): `dashboard 1111`,
`web 5555` and `api 2222` for the product (Two apps, under Hosting, says why there are two web
apps), `admin 3333` and `admin-api 4444` for the admin panel
(`docs/admin.md`). The owner removed the run with its data in memory on 2026-12-06. Since
2026-12-12 the one run is on the real database, at his request ("we share same db same everything
so it runs like in the prod"): AGENTS.md, Development, says what that means and what guards it. A pane is
restarted alone, which one terminal cannot do. Every pane has `autorestart: true`: one that ends on
its own is started again, and `x` on a pane stops it for good (`s` starts it). Since 2026-12-12 the
admin pair does not start with the rest (`autostart: false` on both panes, the owner's words:
"when i run bun run dev i dont want admin and api to be autostarted"): `s` on `admin 3333` or
`admin-api 4444` starts it, and from then on it restarts like the others. The command has opened
panes since 2026-12-05, when the owner asked why it did not open the apps the way `website` does.
`bun run dev:dashboard` is the runner it replaced (`scripts/dev-dashboard.sh`): both processes
in one terminal, for a shell that cannot draw panes.

Open `http://localhost:1111` and sign in with your own address: the account, its workspaces and
everything done there are production's, and the code comes by email, because the dev script forces
`AUTH_DEV_CODES` off. A new address gets a new, empty workspace, a real one. There is no demo data.

The app listens on `DASHBOARD_PORT` (1111), the site on `SITE_PORT` (5555) and the API on
`API_PORT` (2222), all from `scripts/ports.sh`. To start one side alone: `bun run dev` in
`apps/dashboard` or `apps/web`, and `bun run dev:dashboard` in `apps/api`.

They read the `local` values of envless, and the dev scripts set `API_URL`, `APP_URL`, `SITE_URL`,
`VITE_PUBLIC_BACKEND_URL` and `VITE_PUBLIC_APP_URL` from the ports. The platform does not take a
webhook at a local address (`webhook_url_not_public`), so a workspace linked from a local run gets
no delivery events.

**For a contributor.** Since the owner decided on 2026-12-12 to make the repository public, he
asked for envless examples and an easy start for anyone else ("lets make the envless examples
too ... and show how to use it ... lets make for them easy"). A stranger has no access to our
envless values or our Cloudflare account, so `bun run dev` cannot start for them, and they run
this instead (`CONTRIBUTING.md` says it to them):

1. `bun run envless login` and `bun run envless passphrase set`, with the envless command the
   repository pins (`@goenvless/cli`). `bunx envless` is not used, because an unrelated package
   on npm is named `envless`.
2. `bun run env:setup` (`scripts/env-setup`) makes the product `opensend` in their workspace with
   the projects `server`, `dashboard` and `web` and their `local` environment, and sets every name
   of `envless/<project>.env.example` that the project lacks: local addresses and empty values,
   and a fresh `AUTH_SECRET` passed on standard input, so it never shows in the process list. A
   value already there is never changed, so a second run changes nothing. It writes the workspace
   into `.envless-workspace` at the root, which git ignores and `scripts/envless.sh` reads, or
   `OPENSEND_ENVLESS_WORKSPACE` overrides (`OPENSEND_ENVLESS_PRODUCT` for the product). Without
   either, the scripts read `bfzli`, as before. It sets values with `envless var set` because
   `envless push` asks for a verification code in a terminal.
3. `bun run dev:contributor` (`scripts/dev-contributor.sh`) starts the API with
   `scripts/dev-contributor-api.sh`, the app and the site in one terminal. That API runs the
   `contributor` environment of `wrangler.dashboard.jsonc`: one local D1 database named
   `opensend` with a placeholder id and the migrations folder, and one local R2 bucket, all under
   `apps/api/.wrangler`. It applies the missing migrations with `--local` at every start, needs no
   Cloudflare login, and turns `AUTH_DEV_CODES` on, so the sign-in page shows the code.

`envless/server.env.example` holds every name the Worker reads (`WORKER_SECRETS` minus the ones
marked never), and `cd scripts && bun test env-setup` holds it to that list and the examples to
local addresses and empty values. On 2026-12-12 the setup ran against envless itself, into a
throwaway product of the owner's workspace (twice, the second adding nothing), and the contributor
API started on it, applied the migrations, offered the code and signed in. The owner's own runs
are unchanged, and `test/one-environment.test.ts` still holds them to production.

### Where the values come from

Every value is in envless: workspace `bfzli`, product `opensend`, in three projects with the
environments `local` and `prod` each, plus `sdk`, whose `prod` holds the npm token that releases the
SDK and the CLI (The SDK and the CLI, Releasing). `server` holds what the API reads (31 names on
2026-12-05), `web` what the site's dev server and build read (`APP_URL`,
`VITE_PUBLIC_BACKEND_URL`, `VITE_PUBLIC_STATUS_URL`, `VITE_PUBLIC_APP_URL` and the site's three
analytics IDs), and `dashboard` what the app's dev server and build read
(`VITE_PUBLIC_BACKEND_URL`, `SITE_URL`, `VITE_PUBLIC_STATUS_URL` and the app's three analytics
IDs). On 2026-12-12 the
owner asked for the site and the app to have projects of their own, "not use one shared so is
more structured": until then the app's build read `web`, and the address it calls `SITE_URL`
was `APP_URL` there. `APP_URL` is in `server` and `web`, because the site's build writes its own
address from it. The owner made the product and the projects `server` and `web` on 2026-12-05, as
his other products have them, and the values were copied from `resendless/server`, which no
longer exists.
There is no `.env` file, no `.dev.vars` and no default in a script.
`scripts/envless.sh <project> <environment> <command>` runs a command with the values of one
environment of one project (`envless run`), and every dev and build command goes through it:
the API's commands name `server`, the site's `web` and the app's `dashboard`. It needs `envless login` and
`envless passphrase set` once on a machine, and `bun run env:check` proves it can read.

| Name | `local` | `prod` | What it is |
| --- | --- | --- | --- |
| `AUTH_SECRET` | production's, since 2026-12-12 | generated | Signs sessions and seals what the database stores. Never changes once there is data. The local value is production's because local development shares production's database (AGENTS.md, Development) |
| `AUTH_DEV_CODES` | `on`, but forced off | `off` | Shows the sign-in code on the page, on a local address and only while no mail service is set. The dev scripts force it off since 2026-12-12: on production's data no page hands out a code |
| `API_URL`, `APP_URL`, `COOKIE_DOMAIN` | the local addresses | `https://api.opensend.sh` and `opensend.sh`, since 2026-12-05, and `https://app.opensend.sh`, since 2026-12-12 | Where the API and the app are, and the domain the site and the app share, which the signed-in marker is set for (Signing in). In `web`, `APP_URL` is the site's own address (`https://opensend.sh`), which the site's build writes into canonical links, share previews, the sitemap and the feed (The blog) |
| `VITE_PUBLIC_BACKEND_URL` | the local address of the API | `https://api.opensend.sh`, since 2026-12-05 | The address of the API for the browser bundle. The bundle takes its own address from the page it was opened on |
| `VITE_PUBLIC_APP_URL` (`web`) | not needed: the dev script sets it from the port of the app | `https://app.opensend.sh`, since 2026-12-12 | Where the site's links into the app lead (Two apps). The site's build stops without it |
| `VITE_PUBLIC_STATUS_URL` (`web` and `dashboard`) | empty | `https://status.opensend.sh`, since 2026-12-12 | The address of the status page, on incident.io (The status page, below). Every Status link opens it, and the status light reads its widget API. While it is empty they open the config's status page (`PRODUCT_STATUS_URL`) and the light only checks the API |
| `SITE_URL` (`server` and `dashboard`) | not needed: the dev scripts set it from the port of the site | `https://opensend.sh`, since 2026-12-12 | Where the app sends an address that is not its own, and the site its logo leads to. A portable build takes none. The API trusts it as a second origin beside `APP_URL` and links to the docs on it (Two apps) |
| `VITE_PUBLIC_GOOGLE_ANALYTICS_ID`, `VITE_PUBLIC_CLARITY_ID`, `VITE_PUBLIC_HOTJAR_ID` (`web` and `dashboard`) | empty | the site's IDs in `web`, the app's in `dashboard` | Google Analytics, Microsoft Clarity and Hotjar (Analytics, below). An empty one is a tool that is not loaded |
| `CLOUDFLARE_ACCOUNT_ID` | set | set | The account wrangler talks to |
| `CLOUDFLARE_ADMIN_TOKEN` | set | set | The account token the dev scripts, `secrets:push` and `admin:role` hand wrangler as `CLOUDFLARE_API_TOKEN` (Hosting) |
| `NEXTMAIL_API_KEY`, `MAIL_FROM` | set | set | The platform: sending, receiving, domains, and sign-in codes and invitations by email |
| `SUPPORT_EMAIL` | the support address | the support address | Where an answer to the product's own mail goes, as its Reply-To, and where the contact form of the site sends a message (The contact form, below). Nothing is sent to it until the two values above are set |
| `SMTP_HOST` | empty | empty | The name of our cloud's SMTP relay, such as `smtp.opensend.sh`, once one runs (Hosting, SMTP, Relay only). Set, `server.inspect` answers it as `smtp` on port 465 and the Integrations tab says On; empty, it says Soon. A server of one's own ignores it |
| `NEXTMAIL_API_URL`, `PLATFORM_TENANCY` | empty | empty | Optional: another platform address, and `shared` for one key for every workspace |
| `NEXTMAIL_WEBHOOK_SECRET` | set | set | The signing secret of the platform's webhook at `/webhooks/nextmail`, which hears what became of the product's own mail (The product's own mail). Empty refuses every event |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | empty | set | The two sign-in providers |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | empty | set | Cloudflare Turnstile in front of the sign-in code. The check is on only while both have a value (Signing in, below) |
| `IP2GEO_API_URL`, `IP2GEO_SECRET_KEY` | empty | set | ip2geo, which places the network address of a visit (Visits, below). While either is empty the place comes from Cloudflare |
| `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET` | production's | set | Billing |
| `POLAR_STARTER_PRODUCT_ID`, `POLAR_STARTER_YEARLY_PRODUCT_ID`, `POLAR_PRO_PRODUCT_ID`, `POLAR_PRO_YEARLY_PRODUCT_ID`, `POLAR_BUSINESS_PRODUCT_ID`, `POLAR_BUSINESS_YEARLY_PRODUCT_ID` | empty | set | The product in Polar behind each paid plan, by the month and by the year. A plan with no product cannot be bought, so none can on `localhost` (Billing, Keeping Polar in step) |
| `POLAR_SERVER` | production's, since 2026-12-12 | `production` | Which Polar the token belongs to |
| `OPEN_ROUTER_API_KEY` | empty | set | The assistant |
| `OPEN_ROUTER_API_URL`, `AI_CHAT_MODEL` | empty | empty | Optional: another model address, another model |
| `SELF_HOSTED`, `AUTH_PASSWORDS`, `AUTH_SIGN_UPS`, `PLAN_LIMITS` | empty | empty | For a server of one's own: `apps/server` sets them there, and our cloud leaves them empty (Hosting, On a server of one's own) |

The admin pair reads `ADMIN_APP_URL`, `ADMIN_API_URL` and `ADMIN_AUTH_SECRET` from `server` and
`VITE_PUBLIC_ADMIN_BACKEND_URL` from `web` (`docs/admin.md`, Values).

An empty value means "not connected": the code reads it as absent and the product says so. The
scripts check what they cannot start without (`scripts/env-checks.sh`): that they were started
through envless with the right environment, that `AUTH_SECRET` and the addresses have values, and
that a dev server's addresses are local, so `local` can never be pointed at the real product by a
wrong value. They then set the addresses from `scripts/ports.sh`, so a port given for one run
still works. Each app's `vite.config.ts` throws when `VITE_PUBLIC_BACKEND_URL` is empty, in dev
and in a build, so a bundle is never built against a guessed API, and the site's throws too when
`VITE_PUBLIC_APP_URL` is, since every way into the app is a link to that address. The one
exception is the app's build for a server of one's own (`bun run build:portable` in
`apps/dashboard`), which builds no address in on purpose: that bundle uses the address the page
was opened from.

`bun run build` in `apps/web` uses `prod`, and `ENVLESS_ENV=local bun run build` the local
values. `prod` holds the address of the API since 2026-12-05 (`https://api.opensend.sh`). With
an empty one the build stops and says that it is empty.

The ten scopes the platform key needs, and why, are under The platform.

`DASHBOARD_DEMO` is not in envless and must never be: it is for tests.

`wrangler dev` reads `wrangler.dashboard.jsonc` again when the file changes and reloads. It has
also been seen to stop with an empty error instead, so check that it still answers after editing
that file, and start it again if it does not.

`scripts/dev-dashboard-api.sh` starts the Worker on production's database and bucket, bound
remotely (one environment, AGENTS.md, Development). It applies no migration: the deploy does that,
for the one database. It hands wrangler the account token (`CLOUDFLARE_ADMIN_TOKEN` as
`CLOUDFLARE_API_TOKEN`, with `CLOUDFLARE_ACCOUNT_ID`), because the wrangler sign-in of this
machine belongs to a Cloudflare user with other accounts, whose remote session Cloudflare refuses
(code 10000). It forces `AUTH_DEV_CODES` off, and hands the environment envless built to the Worker
with `CLOUDFLARE_INCLUDE_PROCESS_ENV`, so no secret is written to a file or put on a command line. It also removes bun's `node` stand-in from
`PATH`, because wrangler started through `bun run` otherwise runs under bun and never answers a
request. `scripts/dev-dashboard-web.sh` starts the app (`apps/dashboard`, after copying the shared
public files) and `scripts/dev-site-web.sh` the site (`apps/web`), each with `react-router dev` on
its own port.

## The web app

`apps/web` (the site) and `apps/dashboard` (the app) are thin React Router apps (`ssr: false`),
each with its own root and its own route table, and the site renders every public page at build
time (Pages made at build time). Their routes come from the group helpers in
`packages/app/app/route-groups.ts`:

- `dashboardRoutes`, the app's whole table but its not-found page: the sign-in, invitation, setup,
  password reset and authorize pages, and the layout with the dashboard's root
  (`dashboard/index.tsx`) and one route per screen, built from `DASHBOARD_PAGE_ROUTES` in
  `packages/app/constants/app-routes.ts`. The paths are `APP_PATHS.DASHBOARD*`.
- `productSiteRoutes` (the pages `site.tsx` draws), `blogRoutes`, `templateRoutes`, `shareRoutes`,
  `docsRoutes` and `designSystemRoutes` (the catalog, `docs/design-system.md`): the site's table,
  after its homepage and pricing routes.

The site's own files are the root, the two entries, the homepage route at `/` (`app/home.tsx`, see
The homepage), `pricing.tsx`, `site.tsx` and the not-found page, and the app's are the root, the
two entries and the not-found page. Every other file under either app's `app/` is a stub of a few
lines that re-exports the shared module in `packages/app/app`, written by `bun run routes`.

The screens are in `packages/app/components/dashboard/`. A row of a list opens the page for one
item wherever there is one: an email, a received email, a broadcast, an audience, a template, an
automation, a domain and a log entry. Those pages share `DashboardMissing` for an item that cannot
be loaded, `DashboardMessageTabs` for a message (preview, plain text and the JSON the API returns)
and `DASHBOARD_PAGE_STACK_CLASS` for their layout. A screen reads and writes like this:

```tsx
const api = useDashboard()
const rows = useDashboardList()
const list = useQuery(
  api.domains.list.queryOptions(
    { q: rows.search, ...rows.window },
    { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
  ),
)
const create = useMutation(
  api.domains.create.mutationOptions({
    onSuccess: () => void queryClient.invalidateQueries(api.domains.pathFilter()),
    onError: dashboardFailed(m['dashboard.domains.domainNotAdded']()),
  }),
)
```

- `useDashboard` and the tRPC client are in `packages/client/providers/dashboard-provider.tsx`.
  The types of every input and output come from the API's router (`DashboardInputs`,
  `DashboardOutputs`), named once in `packages/app/types/types/dashboard-api.ts`.
- A row the API returns is turned into the row a table draws by a function in
  `packages/app/lib/dashboard-rows.ts`. Dates and counts are formatted there, never in a column.
- Every list is searched, filtered and paged by the API, never in the browser.
  `useDashboardList()` (`hooks/use-dashboard-list.ts`) holds the search text, the page and the
  page size, and gives `rows.search` and `rows.window` (`limit` and `offset`) for the query. Wrap
  a filter's setter in `rows.first(...)` so a new filter starts on page one.
- A list keeps its state in the address, the owner's rule of 2026-12-12 (AGENTS.md): the search
  is `q`, the page `page`, the size `size`, and a filter is `useDashboardFilter(name, default,
  choices)` and a time `useDashboardTime(default)` (`range`, `from`, `to`), with the names in
  `DASHBOARD_LIST_PARAMS` and `DASHBOARD_TIME_NAMES`. A default writes nothing, a value that is not
  one of the choices reads as the default, and every change goes back to page one. Two changes in
  the same moment are merged (`useDashboardParams`), because React Router's own setter would keep
  only the second. A dialog keeps its own state with `useDashboardDialogList()`. A page with tabs
  drops the old tab's list when the tab changes: the settings and the audiences change tab by a
  link, the automation editor by `useDashboardAutomationTab`, which clears the names of both. Under
  the table goes
  `<DashboardPager list={rows} total={list.data?.total} failed={list.isError} noun={m['dashboard.domains.domains']()} />`,
  which draws the paging, hides itself while the list is empty or has failed, and steps back when
  the page it is on no longer exists. The team list is the one exception: it loads up to
  `DASHBOARD_LIST_LIMIT` (100) members in one call and searches them in the browser.
- A list can be saved as a file. `useDashboardExport(name, page)` (`hooks/use-dashboard-export.ts`)
  takes a function that fetches one page with the screen's own filters, walks the pages by offset
  or by cursor up to `DASHBOARD_EXPORT_MAX_ROWS`, and saves a CSV whose columns are the fields
  the API returned (`saveCsv` in `packages/ui/lib/csv.ts`, which quotes what needs it and puts an
  apostrophe before a cell a spreadsheet would run as a formula). `DashboardExportMenu` is the
  three-dots button that holds it, with any other menu item of the header as its children. Every
  list has it. An export calls the same `list` method the table calls, so it is something a
  program can do too.
- Contacts come in from a CSV file (`DashboardContactsImport`, on the Contacts tab and on an
  audience). `parseCsv` reads the file in the browser, `contactsImportPlan`
  (`lib/dashboard-contacts-import.ts`) finds the column of addresses, the name columns and the
  columns named after a contact property, and leaves out a row with no valid address or an
  address listed twice. The person sees what was read before anything is added. Then
  `useDashboardContactsImport` calls `contacts.create` once for each contact, four at a time,
  puts an address that is already a contact into the chosen audience with `audiences.join`, and
  stops when the plan's contact limit refuses one. The result says how many were added, how many
  were already contacts and how many were left out, and the rows left out can be saved with
  their reasons. There is no bulk method yet: a large file is one request a contact.
- A screen whose data changes without the person doing anything asks again on a timer, with
  `refetchInterval` set to one of `DASHBOARD_LIVE_MS` (`constants/dashboard-live.ts`): `FAST`
  5 seconds, `STEADY` 15, `SLOW` 60. Emails, received mail, logs and webhook deliveries use
  `STEADY`. An email's own page, a broadcast and the broadcast list go `FAST` while something is
  on its way and `SLOW` otherwise (`lib/dashboard-live.ts`), and `SLOW` for a broadcast that waits
  at the limit too. Domains go `STEADY` while one is pending. Suppressions, audiences, contacts, API keys, webhooks, members, metrics, usage and the
  workspace use `SLOW`, and so do automations. Events and the runs of one automation use `STEADY`.
  The template list, the billing tab (plans and invoices) and the account use `SLOW` too, since
  a program can change a template, a payment changes the plan and a person changes the account
  from another tab. The account is read by the sidebar, so it is asked again on every page. A
  template open in the editor is not polled, so nothing replaces a draft while it is being
  edited. The timer stops while the tab is hidden, and every query older than
  thirty seconds is asked again when the tab gets the focus back. A form keeps what was typed
  through a poll, because it only starts over when the row's id, status or saved time changes.
- `dashboardFailed(title)` shows the server's own sentence for a refusal. The API sends a message
  key with every error and the app renders that key (`errors.dashboard.*`), so the wording lives in
  `en.json`.
- Every string a person reads in the dashboard is a message key under `dashboard` in
  `packages/messages/messages/en.json` (AGENTS.md, rule 7). The owner asked for the move on
  2026-12-11, and the text moved word for word. A key is named from the code that reads it, so
  either leads to the other: `dashboard.<area>.<name>`. The area is the stem of the constants
  file without `dashboard-`, in camelCase (`dashboard-api-key-copy.ts` is `apiKeyCopy`, and
  `dashboard.tsx` is `main`). A hook `use-dashboard-x.ts` takes `x`, and a string written in a
  component takes the component's stem. The name is the constant's name without `DASHBOARD_` and
  the area, in camelCase, with its path inside a table after it: an item of a list is named by its
  id, or by its place when it has none (`DASHBOARD_STATISTICS_TILES` gives
  `dashboard.statistics.tiles.sent.label`). A string written in a component is named by its first
  four words (`dashboard.webhooks.webhookNotAdded`), with 2, 3 after a name already taken, and the
  strings of one helper are `name`, `name2` in order. A `common.actions.*` message that says the same
  word for word is reused. Two equal texts are otherwise two keys, because they are two decisions.
  A placeholder is named after its value (`{count}`, `{name}`, and `{product}` for the product's
  name).
- A constants file keeps no copy, only a thunk that reads it when it renders:
  `export const DASHBOARD_LOGS_DESCRIPTION = (): string => m['dashboard.logs.description']()`. A
  table the app types keeps its shape with thunk fields (`label: () => string`), a table typed by
  `packages/ui` is a thunk that returns the table, held in a `useMemo` where it is handed to a
  component, and a helper that takes arguments reads its message when it is called. Nothing reads
  a message when its module loads: a docs page that quotes dashboard copy uses `docsTextOf`,
  `docsTableOf` or a getter. What is not copy stays a literal: ids, keys, set
  members, paths, formats, class strings, code samples (the HTML of a sample email among them),
  and the sample dates and times of a picture, which a real screen formats.
  `bun scripts/messages/index.ts` refuses a key that no code reads and bare English in the JSX text
  and the copy props of `packages/app/components/dashboard` (Checks).
- The frame waits for `workspace.get` before it draws anything of the product. A 401 sends the
  visitor to `/auth?next=<the page they asked for>`, and after signing in they land on that
  page. A refusal that asks for two-factor draws `DashboardTwoFactorGate`, and any other failure
  draws the offline page (`SiteOffline`, with Try again and a link to the status page) in place of
  the shell. Requests the server refused (400, 401, 403, 404, 409, 422: `DASHBOARD_SETTLED_CODES`)
  are not retried, and any other is retried once (`DASHBOARD_QUERY_RETRIES`).
- The blank fallback is only for the time before the first answer. Once `workspace.get` has
  failed and there is no workspace, the frame keeps the offline page up while it tries
  again (`unreachable` in `dashboard-frame.tsx`). Do not go back to "pending means blank": a
  query with no data returns to pending on every retry, the shell unmounts, mounts and retries
  again, and the page flickers for ever without showing the offline page.
- What a screen draws for each state is the shared component's job, so a new screen gets it by
  passing the query along. A list passes `isLoading`, `isError` and `onRetry` to `DataTable`
  (ghost rows, then "Could not load" with a retry, or the empty state). A detail page returns
  `DashboardMissing` with a retry and a way back. A write passes `onError: dashboardFailed(...)`
  and the dialog stays open. Paging is hidden while its list has failed.
- The profile page (`/profile`, G then P, also in the account menu) holds the account, two-factor
  authentication, the password, Letters, three preferences and deleting the account. The account
  (`dashboard-profile-account.tsx`) is the person's picture,
  their name with a Save button, and their address in a field nobody can type in, with a copy
  button and a Change button for a new address to sign in with (`account.edit`, then
  `account.verify`, Your account). The name and the picture go through `account.update` (People,
  workspaces and roles). The preferences are the theme, animations and
  keystrokes. All three live in the browser, not in the account, and `DASHBOARD_PREPAINT` applies
  them before the first paint. `docs/design-system.md` says how a component follows them. Letters
  (`dashboard-profile-letters.tsx`) holds two switches for the open workspace, Close to a limit
  and Plan updates, read with `members.inspect` and saved with `members.edit` on each change
  (Billing, Emails about a plan and its limits). A key sees no such section.
- The sign-in page is `components/dashboard/dashboard-sign-in.tsx` with its state in
  `hooks/use-dashboard-sign-in.ts`, on the auth client in
  `packages/client/lib/dashboard-auth.ts`. Signing out clears the cached data and the chosen
  workspace.

The production build is `bun run build` in `apps/web`, and its output is static files in
`build/client`: every public page as HTML of its own, and one empty shell for everything else
(Pages made at build time). `apps/dashboard` builds the same way into its own `build/client`,
where the one page is the shell (`index.html`) (Two apps). `vite.config.ts` there keeps only the `errors.dashboard.*` messages
for keyed errors, so the build does not carry the whole catalog for the sake of one lookup.

**Pages load before the click.** Since 2026-12-06 (the owner: "on hover prefetch the pages ... but
not at once all") the site's root layout (`SiteRootLayout`) mounts `LinkPrefetch`
(`packages/ui/components/link-prefetch.tsx`). It watches the whole document, so no link has to opt
in:

- On hover (80ms), keyboard focus or a press of any router link (`a[data-discover]`, which React
  Router writes on every relative `Link`), it renders React Router's own `PrefetchPageLinks` for
  that page: the route's module and everything it imports are preloaded, so the click finds them
  loaded. A site page also has its body warmed, because those bodies are lazy chunks of their own
  behind the one `site.tsx` route: `warmSitePage` calls the page's loader in
  `SITE_PAGE_LOADERS` (`constants/site-pages.ts`), and the page is drawn from the promise of that
  same call (`sitePageLoading`), so nothing is fetched twice.
- A second after a page opens, the links inside its `<nav>` elements that are on screen are
  preloaded one at a time in idle time, 200ms apart, at most eight per page view and never twice
  in a session.
- Pointing, focus and a press preload whenever the browser is online and does not ask to save
  data (Save-Data). The pass over the links on screen also skips 2G and `prefers-reduced-data`.
  The build-time render draws nothing for either.

Data is not prefetched, and the app (`apps/dashboard`) preloads no page: its root layout
(`DashboardRootLayout`) mounts no `LinkPrefetch`.

## The homepage

`/` is the product's public page, and the public site around it (the header menus, the footer and
a page behind every link) is built from the same files. It is a product page, feature by feature:
a hero in the product's own words, one section for each thing the product does, each showing that
thing working, then the price, the questions and the footer. It was written to compare the
product with nothing. That was the owner's choice (2026-11-27), after a version written as a diff
against Resend and a purple one were both sent back. On 2026-12-05 he asked for one comparison,
of price, on the pricing page and on the homepage (The price comparison, below). Nothing else on
the page compares. On 2026-12-12 he asked for the hero's tag to name Resend: it reads "Open
source Resend alternative", with Resend's mark before the name. On
2026-11-28 he asked for the look of chatwoot.com's site to be worked into it, and chose pixel
patterns, tags and stickers, numbered steps, strip cards and colour bands, one flat colour for
each feature, and sections that differ in shape. The pieces are shared ones and are described in
`docs/design-system.md` (Tones and pixels). Their ideas are borrowed, the page is not: the copy,
the figures and the order are ours.

On 2026-12-05 the owner sent lists of points with screenshots of other sites, and the page was
rebuilt around them into the sections below. These rules from them still hold. The hero offers a
prompt to paste into a coding agent. Send says one call sends any kind of email, and names the
SDK before the API, the CLI and MCP. The page shows no tests ("we dont have tests as per now so
lets drop that everywhere"). Pricing comes straight after Features in the header. Under the
product's logo stand "by" and the platform's logo ("this is very important"). The page says open
source and privacy first "so users feel stable". The footer bar carries the status as a square
dot whose state shows on hover, and "All rights reserved". The theme control sits at the top
right. Tables "match our theme", the docs have a menu behind Copy page ("this is very
important"), and every public page has a Markdown file.

On 2026-12-06 he sent screenshots of opensend.cc, another open-source Resend alternative that turned out
to use the same name (he had not known it existed), and asked for three of its ideas: a strip of the parts
the product is built on, a grid that tells everything the product does ("also put test mode"), and its
self-hosting block, what you end up with and how you get there, matched to ours with "no duplicates". He
said to borrow the ideas and remake them better. The Stack strip, the grid of fifteen and the two cards in
the Hosting band are that, in this site's look and words, with nothing listed that the product does not
have.

`apps/web/app/home.tsx` is the route, and everything it draws is in
`packages/app/components/homepage/`, with its data in `constants/homepage.ts` and one
`constants/homepage-*` file for each part (`homepage-site.ts`, `homepage-stack.ts`,
`homepage-send.ts`, `homepage-hosting.ts` and the rest),
its helpers in `lib/homepage-*.ts`, its hooks in `hooks/use-homepage-*.ts` and its types in the
files of the same names under `types/interfaces` and `types/types`.

`HomepagePage` places the sections, top to bottom:

| Section | Component | Tone | Shape |
| --- | --- | --- | --- |
| Hero | `HomepageHero` | blue | A pixel field as wide as the window (`docs/design-system.md`, Tones and pixels) behind the tag "Open source Resend alternative" (`HomepageSourceTag`), a link to the repository with GitHub's mark in its tile, Resend's mark in the colour of the words before the name (the owner placed both on 2026-12-22) and the star count, the headline "Email for developers, agents and marketing teams", a description of the product in two paragraphs of one line each (`homepage.hero.lede` and `homepage.hero.ledeHost`: what it is, then how far it goes and where it runs; the owner asked for two on 2026-12-22, and one of about 85 characters stays on its line from 820 pixels up) and one row: Get started as a split button (`HomepageGetStarted`), whose second half opens a hard-edged menu, "Set it up from your agent": the sentence to paste, a Copy row, four coding agents as links to their pages and "6 more agents". That half shows three agent marks beside its arrow, and they turn through every agent that has a mark (`HomepageMarkTicker`, `HOMEPAGE_START_MARKS`), so that the button says what the menu holds: the owner asked for that when he saw a bare arrow. Beside it Self-host (`HomepageInstall`), one button in the outline look, whose own marks are those of Docker, Hetzner, DigitalOcean and Coolify. No line divides either button, the owner's word of 2026-12-22: both halves of Get started light up together under the pointer, and the arrow or the caret that moves says which one a click will reach. Self-host opens a panel under itself with every way to run the server (The Self-host button, below). The owner asked for it on 2026-12-22, and it took the place of the words "or self-host on" with a row of host marks that led to the self-hosting page. The hero has no "Star on GitHub" button: the star count is in the tag, where he asked for it. The two paragraphs are general on purpose: on 2026-12-22 he asked for a description of the product there, and not an explanation of its details. Then the console in a window that rises from the foot of the section, with `FigureTabs` over it (Emails, Templates, Automations, Metrics, Domains; he asked for the second and the third on 2026-12-22) and two stickers on its top edge: the MCP server with the number of its tools (`HOMEPAGE_AI_TOOLS`), the larger one since the owner said on 2026-12-22 that MCP is the main one there, and the SDK with the number of its languages (`DESIGN_SYSTEM_API_SDK_LANGUAGES`). Both numbers are counted from the lists, and no sticker repeats the star count of the tag |
| Stack | `HomepageWorksOn` | | One strip. On the left "Open source stack. Your server or ours.", a link to the self-hosting page. On the right the parts it is made of and the places it runs, each a mark in a tile (`HomepageStackMark`), moving slowly in a loop (`HOMEPAGE_STACK_PARTS` in `constants/homepage-stack.ts`: Bun, Hono, React Router, SQLite, Better Auth, Cloudflare Workers, the platform, then the hosts of `HOMEPAGE_INSTALL_HOSTS`: Hetzner, DigitalOcean and Fly.io). The list is drawn twice and moved by `animate-marquee-x` (`packages/ui/styles/globals.css`); the second copy is hidden from screen readers, the strip stops under the pointer, and it stands still for a reader who asked for less motion. It replaced, on 2026-12-06, the two rows that named the platform, "Your server" and the one-click hosts |
| Send | `HomepageSend` | blue | `StepList` of the four ways to call (`HOMEPAGE_DOOR_STEPS`: SDK, API, CLI, MCP) beside a `FigureStage` with tabs for the kind of email (`HOMEPAGE_SEND_KIND_ENTRIES`: transactional, marketing, template, scheduled), the call being typed and the email landing, then four facts in a strip (`HomepageFacts`) |
| Templates | `HomepageTemplates` | amber | A stage with six ready-made templates, each drawn by the API in another of its looks (`HomepageTemplateGallery`, `SITE_STARTERS`), beside four facts as a list with icon tiles (`HomepageFactList`) |
| AI | `HomepageAi` | violet | "AI first.": the tag, one sentence and a link to the assistant's page beside four facts as a list (`HOMEPAGE_AI_FACTS`). Then one wide stage (`HomepageAiBuild`): the assistant's own panel pieces (`AskMessage`, `AskActionCard`, `AskComposer` with the page-context chip) running a request for a welcome email, two reads with their real tool names and the proposal "Create the template Welcome", beside the design it proposes (`HomepageAiCanvas`), whose five blocks turn from dotted bars into the email one after another. Confirm works, and marks the design Created. Then four strip cards on where the AI is (`HOMEPAGE_AI_PLACES`), with the number of tools counted from the generated method index |
| MCP | `HomepageAgents` | violet | A `ToneBand` with the heading, "Connect your agent", the address of the MCP server with a copy button, the ten clients as links and the MCP file. Then one wide stage (`HomepageMcpRun`): an agent's window where a request is typed and a tool is called, joined to the console's window, which shows what the call did. Then four `StripCard`s (`HomepageFactCards`) |
| Developers | `HomepageDevelopers` | neutral | Two stages side by side: a webhook delivery being retried until the endpoint answers (`SiteWebhooksAttempts`, the figure of the webhooks page) and the sandbox, a table of emails to test addresses that each end the way their name says (`HomepageSandbox`). Then four facts in a strip |
| Console | `HomepageShowcase` | the open tab's | `FigureTabs` over one wide stage: Editor, Automations, Broadcasts, Metrics and Assistant (`HOMEPAGE_PRODUCT_ENTRIES`). The section takes the tone of the open tab |
| Features | `HomepageFeatures` | neutral | Every feature, fifteen of them, in a grid of three, each a cell with its icon in a tile of its family's colour, its name and one sentence, linked to its page (`HOMEPAGE_FEATURE_IDS`, read from the site map, coloured by `siteFeaturesTone`): the email API, migrating from Resend, templates, webhooks, inbound mail, test mode, broadcasts, audiences, automations, domains, suppressions, SMTP, API keys, metrics and logs. Test mode is the sandbox, whose page is titled Sandbox, so `HOMEPAGE_FEATURE_TITLES` names its cell. A page marked `soon` in the site map shows the Soon badge, and none is marked. Pointing at a cell lifts the tile on a hard shadow, wiggles the icon once and shows a pixel corner in the same colour (`docs/design-system.md`, Tones and pixels) |
| Price | `HomepagePrice` | neutral | A heading whose percentage is worked out ("Up to 80% less than Resend." with the plans of 2026-12-22), then one cell for each of the four plans, full: what it costs against Resend, and three bars, here, Resend and Mailgun, drawn to the largest of the three (`HomepagePriceBar`). Under them the basis of the numbers, the first plan at which Resend costs less for the emails alone, the day they were read and a link to each provider's own pricing page (The price comparison, below) |
| Open source | `HomepageOpenSource` | neutral | "Yours to change.", a button to the repository and a link to the About page, three numbered cells (`HOMEPAGE_SHAPE_STEPS`: add a method, remove one, keep it small) and four facts in a strip (`HOMEPAGE_TRUST_FACTS`: nothing held back, privacy first, secrets sealed, same code). Each sentence is one the About page or this file also makes |
| Hosting | `HomepageSelfHost` | neutral | The dark band. "Two ways to run it." with "Use our cloud" and "Host it yourself", beside one card, "Who hosts it", with the two ways as numbered rows that are links (`HOMEPAGE_HOSTING_WAYS`: we host it, which says that our cloud sends through the platform, and you host it, which names the ways a server of one's own can send). Until 2026-12-23 there were three rows, two of them for a server of one's own (Two versions and no third, below). Below them two cards of the same kind (`HomepageHostingCard`), which both say in their title that they are about hosting it: "What you own when you host it" (`HOMEPAGE_OWNED_PARTS`: Bun, SQLite, a folder, Better Auth and the platform, each with what it is for) and "How you start when you host it" (`HOMEPAGE_START_STEPS`: run it, make the owner account, connect sending, send the first email), whose footer links to the self-hosting page. The two cards replaced, on 2026-12-06, the typed terminal and the line about one-command installs; `/self-host` leads with that one line since 2026-12-13. Below `lg` every card stacks |
| Questions | `HomepageQuestionGroups` | neutral | Thirty-six questions in six groups of six, each group a cell with a tile in its colour, its name as a stamp and its own `FaqList` (`HOMEPAGE_QUESTION_GROUP_MARKS`, `homepageQuestionGroups` in `lib/homepage-questions.ts`). Most answers are the sentences a site page already gives, read from the same message key, so a fact is written once. `HomepageQuestions`, with one list beside the intro, stays the questions block of every other page |
| Closing | `HomepageClosing` | blue | A band as wide as the window with the hero's pixel field, one sentence and the two buttons |

A `HomepageDivider`, a strip of grey squares as wide as the window, sits after Works on, after
Templates, before the Hosting band, so that its tilted tag lies over the strip and not over the
text of the section above, and after the Hosting band. The MCP band follows AI with no strip
between them.

**No plans on the homepage.** The homepage had a plans section until 2026-12-05, Self-hosted
beside the plans. The owner took it off: `/pricing` is a page of its own, the header links to it,
and the Hosting band links to it from its card. The Price section he asked for later that day is
a comparison and draws no plan card.

**The price comparison.** The owner asked for two things on 2026-12-05: on the pricing page,
how much cheaper the product is than Resend "and similar services", and on the
homepage a section that says "75% cheaper than the whole market". That sentence is not printed,
because the numbers do not carry it: Amazon SES is cheaper than every plan here, and against
Resend the gap depends on the size and on what is counted. What is printed is worked out, each
time a page is drawn, from two tables:

- `DASHBOARD_PLANS`, for what a volume costs here: the price of the smallest plan that holds it
  (`dashboardPlanFor`), and no figure for a volume past the largest.
- `constants/homepage-compare.ts`, for what it costs elsewhere: each provider's plans as its own
  pricing page listed them on `HOMEPAGE_COMPARE_READ_ON`, with the address of that page. Resend's
  table is whole: its plans for emails, its rate for extra emails and its marketing plans by
  contacts. Mailgun's holds the lowest price of each plan and its rate for extra emails, so its
  figures are marked `floor` and printed with "from" or "starts at". On 2026-12-06 the owner
  asked for send.io and "similar services" too, so the file also holds send.io (credits that
  cover every email, contacts included), SendGrid (its Email API plans and its Marketing
  Campaigns plan by contacts) and Postmark, read that day. A rate for extra emails that a page
  does not publish is `null`, and a volume that would need it is not priced. On 2026-12-17 the
  five pages were read again, for the check the owner asked for that day ("fix what is not
  truth"), and `HOMEPAGE_COMPARE_READ_ON` moved to it. Every price held. Three things were
  added: Mailgun's Foundation plan has a 100,000 tier at $75, Mailgun's mailing lists come with
  every plan (`contactsIncluded`, so its row no longer says "no contact lists"), and SendGrid's
  price for contacts is on its Marketing Campaigns page, which the table now links as well
  (`listsSource`).

`homepageComparedOn(rival, plan, emails)` (`lib/homepage-compare.ts`) gives both prices and the
saving for a plan and a volume, and `homepageComparedAt(rival, sizes)` does it for a list of
volumes, each on the plan that holds it, leaving out what is past the largest plan. Against Resend
the headline figure is the whole bill: its plan for the emails plus its marketing plan for the
contacts, since one plan here covers both kinds of email. The contacts are the ones the volume
reaches with four marketing emails a month to each (`HOMEPAGE_COMPARE_SENDS`), and never more than
the plan holds. Until 2026-12-22 they were every contact the plan allows. That stopped being fair
to Resend with the plans of that day, whose contacts go far past what their emails reach: Starter
holds 50,000 contacts and sends 20,000 marketing emails a month. The figure for the emails alone is
printed as well, because it is smaller and at some sizes not in our favour: at 100,000 emails a
month Resend's plan is $35 and ours $60. The homepage says that in a sentence of its own, worked
out like the rest (`homepagePriceNote` in `lib/homepage-price.ts`).
A sentence that would be untrue is never chosen. When the price is
the same the block says so, and when it is higher it says by how much. No percentage and no price
of another provider is typed into a message: they are parameters.

The pricing page draws it as `HomepagePricingRivals`, a section of its own after "In every plan",
which the owner asked for on 2026-12-06: lower on the page, simpler, and with each
provider's logo. It is one table, `ResponsiveTable`, with our row first and one row for each of
`HOMEPAGE_COMPARE_TABLE` (Resend, send.io, SendGrid, Mailgun, Postmark), in two columns: 10,000
emails a month, and 50,000 emails a month to 15,000 contacts (`HOMEPAGE_COMPARE_CONTACTS`). With
the plans of 2026-12-22 ours are $20 and $60, so in both columns some of the five cost less, and
the table shows it. A provider that keeps no contact
lists shows its price for the emails with "no contact lists". The links to the five pricing
pages sit under it, with SendGrid's page for contacts after them. Every row shows its provider's logo, through `LanguageMark`. Resend's
and Mailgun's come from `simple-icons`. The set has none for SendGrid, Postmark or send.io
(SendGrid's was taken out of it, as Amazon's was), so those three rows showed the name alone
until 2026-12-17, when the owner asked for them ("why those logos missing, lets add these
everywhere"). They are kept from each company's own files in
`packages/ui/constants/brand-art.ts` (`docs/design-system.md`, The logo). Showing the mark of
a company that had it withdrawn from the icon set is his decision. Amazon SES is left out: it is a sending service with no product around it, and its
icons may only be used in architecture diagrams. The homepage's Price section draws Resend and
Mailgun (`HOMEPAGE_COMPARE_RIVALS`) at the allowance of each plan (`lib/homepage-price.ts`),
and its heading takes the largest saving among the paid plans. The blog reads the same tables
in three posts (the announcement, the comparison of alternatives and the one on what Resend
costs). To bring the numbers up to date, read the five pricing pages
again, change the tables and the date, and look at each of those places. A change to
`DASHBOARD_PLANS` moves every figure by itself.

**The agent prompt.** The sentence is one message (`homepage.hero.agentPrompt`) filled with the
product's name, the address of this installation's MCP server
(`mcpAddressOf(BACKEND_URL)`) and the header an agent sends (`HOMEPAGE_AGENT_HEADER`, which names
the key's environment variable and never a key). It says everything an agent needs to
connect and send a first email. It is shown in the
menu of the Get started button (`HomepageGetStarted`), which has the hard edge of a tag in the
hero's tone: a stamp, the sentence, a row that copies it and stays open to say Copied, then the
agents as links to their pages. The menu lines up with the left edge of the button, whose width
it reads when it opens, and hangs below it as the Self-host panel does. The agents in the menu are
`HOMEPAGE_PROMPT_AGENT_IDS`, four coding agents with a mark (`BRANDS` in
`packages/ui/constants/docs.ts`, drawn by `LanguageMark`): Claude Code, Grok Build (the id
`cursor`, with the mark `grok-build`), GitHub Copilot and Gemini CLI. The other six are behind
"6 more agents", which opens the page of all ten. The MCP band shows the same marks before the names it has them
for. A mark takes the colour the icon set gives it, with two exceptions. Fly.io's is drawn in the
purple of its own logo file (`BRAND_FLY_PURPLE`), which the owner asked for, since the set's
colour for it is a navy that reads as black. Better Auth's, white in the set, is drawn black
(`BRAND_BETTER_AUTH_BLACK`).

**The Self-host button.** It opens a dropdown (`HomepageInstallMenu`), which the owner asked for on
2026-12-22 in place of a dialog. The panel has the edge of a tag in the hero's tone, as the menu of
Get started has, and always hangs below the button, so it never covers the headline: the page moves
up by what does not fit (`useMenuBelow`, `docs/design-system.md`, Menus and dialogs). The ways are
one list, `HOMEPAGE_INSTALL_WAYS` (`constants/homepage-install.ts`), drawn by `FigureTabs rail`: one
under the other beside the way that is open, and in two columns above it on a phone. A Linux server
is open first, with the one line that installs the image, as the owner asked, and Docker, Hetzner,
DigitalOcean, Coolify, Fly.io, any platform and no Docker follow. A way has a title, a sentence, the
commands to copy, the file of `apps/server/deploy` it uses, linked on GitHub
(`GITHUB_WEB_PATHS.DEPLOY_FILE`), and the section of the hosting guide that explains it. The
commands are the constants the guide prints, so the two cannot disagree, and the long ones are
broken before each flag (`homepageInstallFlags`). Coolify has no command, because its file is
pasted. A way with no `recipe` is marked Soon and cannot be chosen, which is Fly.io until its file
has run there (Hosting, In containers): giving it a `recipe` is all that turns it on.
`test/site-installer.test.ts` in `apps/api` holds the first command to the installer the site
serves, and every file and section to one that exists.

**The templates.** `bun run docs:reference` in `apps/api` draws six ready-made templates with the
function behind `templates.starter` (`starterDrawn`), one in each look, and writes them with the
number of templates and of looks into `packages/app/constants/site-starters.generated.ts`
(`DASHBOARD_DOCS_STARTER_PICKS` in the API says which). The gallery shows them with the
dashboard's own `ThumbCard` and `EmailThumb`, loaded when the section is reached. A test fails
while the file is stale, and while a picked template would load an image from elsewhere.

**One call, four kinds.** A kind of email is an operation of its own
(`constants/homepage-send.ts`): `emails.send` with a body, `broadcasts.send` with the id of a
broadcast, `emails.send` with a template and its variables, and `emails.send` with `scheduledAt`,
which is tomorrow at nine whenever the page is opened (`homepageSendTomorrow`). Each is printed
for the four ways to call by `homepageDoorSample`, with the function behind the dashboard's API
panel, which takes a nested value since then (`lib/design-system-api.ts`: an object literal in
the SDK, a JSON flag on the command line). The four steps and the four kinds turn together, one
pair at a time, until either is picked.

**The console tour.** Each tab draws a real part of the product, loaded when it is first shown
(`HOMEPAGE_PRODUCT_FIGURES` in `constants/homepage-figures.ts`, behind `SiteGate`), so none of
it is in the first load of the page. The link beside a tab says what it leads to ("Learn more about
automations", `more` in `HOMEPAGE_PRODUCT_ENTRIES`), because a link that only says "Learn more" tells
a search engine and a screen reader nothing:

| Tab | Figure | What it is |
| --- | --- | --- |
| Editor | `HomepageEditor` | The block editor a template has: `DashboardDesignRail`, `DashboardDesignCanvas` and `DashboardDesignInspector` on one sample design (`HOMEPAGE_EDITOR_BODY`), with the switch between desktop and phone. A visitor can drag a block in, edit text in place and change a style. The HTML it paints is made in the browser by the catalog's small renderer (`designSystemEditorCanvasHtml`), because the real one compiles on the server |
| Automations | `HomepageProductAutomations` | The canvas of the Welcome starter and one run walking it, the two figures of the automations page |
| Broadcasts | `HomepageProductBroadcasts` | One broadcast going from scheduled to sent, in groups of twenty-five contacts (`DASHBOARD_BROADCAST_CHUNK`), and the copies it makes |
| Metrics | `HomepageProductMetrics` | The tiles and the chart of the console's Metrics page |
| Assistant | `HomepageProductAssistant` | The assistant doing three reads and stopping at the change |

A section's tag is drawn by `HomepageIntro` from `HOMEPAGE_SECTION_MARKS`, which gives each id of
`HOMEPAGE_SECTION_IDS` its tone, its icon and its name. `HomepageSection` takes the tone and puts
it on the section as `data-tone`, so the tag, the stage, the steps and the fact tiles inside take
the colour with no prop of their own. Adding a section is an id, an entry in that table and a
line in `HomepagePage`.

### The grid

The page has a visible structure, and every block sits in it:

- `HomepageFrame` draws the header, the `<main>` between two rails (`HOMEPAGE_RAILS_CLASS`: 1200
  pixels wide with a border on each side) and the footer between the same rails. The homepage and
  every other site page share it.
- Only a pattern goes past the rails: the pixel field of a hero (`HomepageHeroSection`) and of the
  closing band, the strips between sections and the ends of a band reach both edges of the
  window. What a visitor reads or clicks stays between the rails. The owner asked for both
  halves of that on 2026-12-22.
- `HomepageSection` is one band across the rails with a border under it and no padding of its own.
  What sits in it takes `HOMEPAGE_INSET_CLASS`.
- Cells are divided by lines, never by cards floating in space. A row of cells is a grid with a
  one pixel gap on a ground in the line colour (`bg-border grid gap-px`), and each cell paints its
  own background, so two borders never meet and double.
- No two neighbouring sections have the same shape. The shapes are the ones in the table above:
  steps beside a stage, one wide stage over cards, a stage beside a fact list, a band. The three
  ways to show facts (`HomepageFacts`, `HomepageFactCards`, `HomepageFactList`) take the same
  list (`HOMEPAGE_SEND_FACTS` and its neighbours), and every fact has an icon.
- A heading is two parts: `lead` is the headline, short and in the text colour, and `rest` is the
  paragraph under it, muted (`HomepageHeading`). They are two message keys. A figure inside a
  stage has a caption of the same two parts in one line (`HOMEPAGE_FIGURE_TITLE_CLASS`).
- A band (`ToneBand`) sets the colour of the text on it, and `HomepageInvertedContext` tells the
  heading inside to inherit it. A figure on a band stays a card in the page's own colours and
  sets `text-foreground` for itself. A band's tag is `tilted` and sits on its top edge
  (`HOMEPAGE_BAND_TAG_CLASS`). Nothing on a band is see-through, because the band's grid lines
  would run through it: a cell or a chip takes a solid fill mixed from the band's own two colours
  (`HOMEPAGE_BAND_CELL_CLASS`, and `HOMEPAGE_BAND_LINK_CLASS` for the MCP band's client links).
  The owner asked why the first version of the Self-host facts had no ground (2026-11-28).
- `HomepagePanel` is the solid blue surface with a pixel cloud over it. It is used twice: under
  the banner above the header, and behind the live card on the sign-in page. Until 2026-12-05 it
  also closed the footer, behind the name drawn large.

### The look of the site

The site, the docs, the sign-in page, the dashboard and the catalog share one look. It was drawn
for the homepage first, and on 2026-11-27 the owner asked for everything else to match it ("the
font, the design system, the everything"), so its tokens moved out of a site-only scope into the
design system itself (`packages/ui/styles/design-system.css`, `docs/design-system.md`). There is
no `data-site` attribute any more, and `apps/web/app/app.css` holds only the `@source` lines.

- **No gradient, no glow, no blurred layer and no floating header.** The owner sent back a version
  that had them as machine-made, with no structure (2026-11-27). Life comes from the product
  moving inside the grid, never from decoration behind it. The catalog's overview and the sign-in
  page had a glow of their own, and both are gone.
- **Colour is one flat tone per feature**, the owner's choice on 2026-11-28, in place of the one
  blue accent the site had (`--site-accent`, which is gone). A tone fills a tag's icon tile, a
  pixel pattern, the line of an open step and a band, and nothing else. Change a tone in
  `design-system.css`, in one place for each theme. The sign-in page shows `HomepagePanel` with
  the live emails card (`HomepageHeroCard`) and two stickers on it, one for the MCP server and one
  for GitHub.
- **Buttons are black and white**: the design system's primary and outline buttons. Their soft
  shadows are part of `Button` inside the scope, so no page adds one.
- **The typeface** is Geist, with headings in medium weight and tight tracking
  (`HOMEPAGE_DISPLAY_CLASS`, `HOMEPAGE_HEADING_CLASS`, and the page title of `ShellPage`).
- **The theme follows the visitor's system**, the owner's choice. In light the ground is off white
  (`--background`) and a card is white (`--card`), so a card-like surface paints with `bg-card`
  and `bg-background` is the ground only. Dark is black with cards one step up.
- **The header** is a solid bar 56 pixels high with a line under it. Its content sits between
  the same rails as the page and takes the same inset, so the logo stands over the text of every
  section.
- **The banner** (`HomepageBanner`) is one line above the header on every page of the site: the
  product is open source, "Star us on GitHub", the star count and an arrow, all one link to the
  repository. The owner asked for it on 2026-12-05 to promote the repository. It is drawn on
  `HomepagePanel`, the solid blue surface, scrolls away with the page while the header stays,
  and on a phone it drops the sentence that the product is open source. It cannot be closed, and
  the docs and the dashboard do not show it.

Which feature has which tone was picked by the agent that built the page, and the owner had not
seen the mapping when this was written, so treat it as open. Geist was picked the same way, and
the owner then asked for it everywhere.

The page moves, and each movement is the feature at work:

- The hero's console turns its own pages (`HOMEPAGE_CONSOLE_CYCLE_MS`) until a tab is picked, and
  the clouds of its pixel field drift slowly behind it.
- Send types its call when it is reached (`HomepageSendCode`, `useTypedCount`), then the answer
  arrives and the email lands (`HomepageSendDelivery`: waiting, queued, delivered, or scheduled
  for the kind that is sent later). It moves on to the next way to call and the next kind of
  email by itself (`useCycle`, `HOMEPAGE_SEND_CYCLE_MS`) until a step or a kind is picked, and
  the line under the open step fills over the same time.
- AI plays its request once when it is reached: the two reads one step at a time
  (`HOMEPAGE_AGENT_STEP_MS`), then the proposal, and the five blocks of the design turn into the
  email one after another (`HOMEPAGE_AI_BLOCK_STAGGER_MS`).
- MCP runs three requests in a loop (`HOMEPAGE_MCP_SCRIPTS`, `HOMEPAGE_MCP_MOMENTS`): the request
  is typed, the tool is called, the console's window shows what it did (a new email that turns
  delivered, the list cut down to what bounced, the records of a new domain) and the agent
  answers.
- Developers tries one webhook delivery until the endpoint answers, and its test emails go from
  queued to sent to what their address stands for, then start again.
- The console tour turns its tabs (`HOMEPAGE_PRODUCT_CYCLE_MS`) until one is picked or a visitor
  touches the figure. Inside it the automation's run walks its steps, the broadcast goes from
  scheduled to sent `HOMEPAGE_BROADCAST_BATCH` contacts a step (`homepageBroadcastRun`), and the
  assistant does its steps one at a time and stops at the card that asks.
- On the sign-in page the emails card takes a new email every `HOMEPAGE_HERO_ROW_MS`. It arrives
  "Queued" and then shows its status.

Everything that plays reads `useStillMotion`, so with animations off in the product or in the
system the page shows the finished state at once, and nothing loops. A figure plays only while it
is on screen (`useAliveValue`).

Entrance animations (`Reveal`) only run while the root carries `data-js`: a rule in `globals.css`
shows every `[data-reveal]` element at once without it, for a visitor with no scripts.
`DASHBOARD_PREPAINT` sets the attribute (`DASHBOARD_SCRIPT_ATTRIBUTE`). Without it every reveal in
this app is forced to its end state, on the catalog's Site page as well.

What the page shows is taken from the product, so a change there reaches the page:

- The console in the hero is the real `ShellSidebar`, `ShellNav`, `ShellPage`, `StatTile`,
  `EntityStack` and `DataTable` with sample rows, inside an `inert` frame, and its page title has
  the same tone tile the dashboard gives that page. The rows of Templates and Automations are in
  `homepage-console-lists.ts`. An automation there takes its name and its sentence from the starter
  a customer can begin with (`dashboardAutomationStarter`), and its table keeps four of the
  dashboard's columns (`HOMEPAGE_AUTOMATION_COLUMNS`), because the window is narrower than the app.
- The calls of Send are printed by `designSystemApiSections`, the function behind the
  dashboard's own API panel, for the SDK, cURL, the CLI and an agent (`homepageDoorSample`), so
  the page never shows a call the product would not print.
- The sample email is written once, as `HOMEPAGE_SEND_SENDER`, `HOMEPAGE_SEND_RECIPIENT`,
  `HOMEPAGE_SEND_SUBJECT` and `HOMEPAGE_SEND_TEXT`. `HOMEPAGE_SEND_PARAMS` builds the call from
  them, and the email card reads the same four. The template kind and the editor's sample design
  share their subject, their template alias and their two variables.
- The MCP section's address and file are this installation's own (`HOMEPAGE_AGENT_ADDRESS`), its
  tool names are built from the API's namespaces and calls (`homepageAgentTool`), which is how
  `/mcp` names them, and its console window is the `DataTable` of the hero with the same rows.
- The webhook figure reads its waits and its limit from the API's constants. The sandbox figure
  is the dashboard's own table of emails with its Test badge (`DESIGN_SYSTEM_EMAIL_COLUMNS`),
  and its rows are built from the API's constants: the addresses from `dashboardSandboxAddress`,
  and the statuses each one passes through from `DASHBOARD_SANDBOX_STEPS`, so the figure cannot
  show an address or an ending the API does not have (`constants/homepage-sandbox.ts`).
- The templates of the gallery are drawn by the API itself (The templates, above), and the fifteen
  features are links of the site map with the sentences their own pages have.
- The editor of the tour is the dashboard's rail, canvas and inspector, the automation is drawn
  with the dashboard's nodes on `FlowCanvas`, and the assistant's run is `AskMessage`,
  `AskActionCard` and `AskComposer`. The run follows the product's rule: the steps it does by
  itself are reads, and the one change comes back as a card to confirm.
- The plans, their prices and their limits are read from `DASHBOARD_PLANS` and
  `DASHBOARD_PLAN_ORDER`. No number is written on the page.

The copy is message keys under `homepage.*` in `packages/messages/messages/en.json` (rule 7), one
group per section, with `{product}` for the name. This app has no plugin that recompiles the
catalog, and its dev script compiles only when the output is missing, so after changing a key run
`FORCE_COMPILE_MESSAGES=1 bun packages/messages/scripts/compile.ts` and restart the dev server.
The compiler rewrites every file under `packages/messages/paraglide`.

The repository the page links to is `REPOSITORY_OWNER` and `REPOSITORY_NAME` in `PRODUCT_CONFIG`
(`apps/api/src/constants/product-config.ts`). These places show its stars: the banner above the
header, the `HomepageGithubButton` in the closing band, the tag above the hero's
headline (not under 350 pixels, where it has no room), the "Source on GitHub" row of the Self-host
menu and the card of the Company menu (`HomepageStars`, `useHomepageStars`), and since 2026-12-05
the docs' top bar and the phone menu too. The footer's links and the Open source section's button
show none. The count is asked from GitHub's public API in the visitor's browser (`lib/homepage-stars.ts`), and it is always a number. The owner asked that day
why the header showed none ("everywhere we need to show the stars ... if 0 stars, the repo I
have, or not found, we show 0"): GitHub answers 60 requests an hour from one address, and any
failure used to hide the number. Now the last count that arrived is kept in the browser
(`HOMEPAGE_STARS_STORAGE_KEY`, by repository) and GitHub is asked at most every ten minutes
(`HOMEPAGE_STARS_KEEP_MS`). A repository GitHub does not know is 0, and that answer is not kept,
so the count shows on the first load after the repository appears. GitHub also answers "not
found" for a private repository, which is why a private one with stars still reads 0. A request
that fails shows the kept count, and with none kept it shows 0. The first paint is 0 too, since the page is made
at build time, and the kept count takes its place once the browser has taken over:
`useHomepageStars` holds it back until `useHydrated` says so. Before 2026-12-13 a place that
was taken over late drew the kept count at once, which is not the 0 of the page, so React
threw the page's markup away and drew it again (its error 418) for anyone who came back
within ten minutes.

### The header, the footer and the pages behind them

`HOMEPAGE_SITE_MENUS` in `constants/homepage-site.ts` is the site map, and it is written once. A
menu has groups of links and, beside them, cards. A link has a title, one sentence (`lede`), an icon
and either a path of ours (`to`) or an address elsewhere (`href`), and a shorter sentence for the
menus (`menuLine`) when the first is longer than one line there. It may also have a `name`, the short
form a column of names shows ("Python", where the title is "Send email with Python"), and a `parent`,
the link it stands under. A menu may also have a `strip`: one
row under its groups, a stamp and bare names. The Features menu has the only one, "Built for",
with the four pages for who the product is for (`HOMEPAGE_BUILT_FOR_LINKS`: Developers, Agents,
Marketing teams, Product teams). Three things are drawn from the map:

- **The header** (`HomepageHeader`). From `lg` up `HomepageNav` draws one menu per entry with the
  shared `NavigationMenu` of `packages/ui`, and `HomepageNavPanel` fills it: rows with an icon and
  one line (`ListItem`), bare names (the agents), the cards and, under the groups, the strip
  as one row of names with their icons. Every description in a menu is one line, which the owner
  asked for on 2026-12-22 in front of a picture of two that wrapped. `homepageMenuLine` gives the
  `menuLine` of a link, or its `lede` when that is short enough, and the grids of pages, the related
  cards and the share pictures keep the whole sentence. `test/site-search.test.ts` in `apps/api`
  refuses a row over 46 characters and a card over 36, the longest that fit today. A narrow
  column holds less, so look at the menu at 1024 pixels after changing a line. From `lg` to `xl` the
  seven entries need the room, so they stand closer there (`HOMEPAGE_NAV_TRIGGER_CLASS`) and the star
  button is left out: the strip above the page has the same link. A panel has the hard
  edge of a tag and is divided into cells by hairlines, with the name of each group as a stamp
  (`docs/design-system.md`, Menus and dialogs). Below `lg` `HomepageMobileNav` opens the same map in
  a sheet, one section per menu, with a column of names as two columns of marks and names
  (`HomepageMobileNames`). Pricing is a plain link, and it comes straight after the Features
  menu in both (`HOMEPAGE_NAV_PRICING_AFTER`), where the owner asked for it on 2026-12-05. The logo
  (`HomepageHomeLink`) has a second line under the name, "by" (`homepage.nav.by`) and the platform's
  logo (`AppLogo` of `packages/ui`, labelled with `APP_NAME`), wherever it is drawn: the header, the
  footer's bar, the docs top bar and the sign-in page. He asked for it the same day and called it
  very important. `AppLogo` draws the mark and the name as outlines, worked out from the glyph table
  of the platform's own repository, so no font is loaded for it (`docs/design-system.md`, The logo).
  **Two menus have a column of marks.** On 2026-12-22 the owner sent pictures of Resend's Docs menu,
  with its grid of languages and frameworks, and of its page of migration guides, and asked for
  ours to have both. So the Docs menu has nineteen languages, frameworks and platforms beside its
  other links, and the Help menu the six services people come from. Each is a group of the kind
  `NAMES`, as the agents in the AI menu are: a mark and a name on one line (`HomepageLinkMark`), in
  as many columns as its `listClassName` says. Resend shows the marks alone. Ours carry their names,
  because not everybody knows a language by its mark. The nineteen are
  `HOMEPAGE_QUICKSTART_HEADS` (`constants/homepage-quickstart-links.ts`), a choice of the 38 guides
  in the order the column shows them, and the twentieth place leads to all of them, with their number
  counted. The six are `SITE_MIGRATE_LINKS` (`constants/site-migrate-links.ts`). Every mark leads to
  a guide that was run (The docs, Quickstarts), so none stands for something we do not have. The two
  panels are the widest there are, 48rem and 42rem, and both were measured at 1024 and 1280 pixels:
  inside the window, and every row on one line. After adding a name, look at 1024 again.
  The Self-host menu carries the owner's message: run your own email platform. Since 2026-12-16 it
  sets the two ways of running the product side by side, which he asked for that day in front of a
  picture of it ("we should separate it, you run on our cloud or run on your own on top of ...
  services that we are allowing"). Its line says both (`homepage.menu.selfHostNote`: use our cloud,
  or run your own email platform on a server of yours), and it has three groups that read as two
  blocks. "We host it" holds
  Our cloud, which leads to sign-in in the same tab and says that it sends through the platform, and
  Cloud or self-host, the page that says when
  each fits (The pages behind the menus, below). Our cloud is a link with an `href` and `sameTab`:
  the app is another address, a link of the map with a `to` is rendered as a page of the site, and
  an `href` alone opens a new tab. "You host it" holds Self-hosting and the repository. "And
  choose how it sends" goes on from it, with no line between the two (`HOMEPAGE_NAV_JOINED_CLASS`),
  and lists the four ways a server of one's own sends: the platform, the engine, OpenEmail and
  Cloudflare Email (`HOMEPAGE_PROVIDER_LINKS`, built from `SITE_SENDING_WAYS`, which the
  `/self-host` page draws its cards from too). A way that no published version of the server carries
  has the Soon badge. Each has a page of its own since 2026-12-22, the engine last, and one without
  would lead to `/self-host`, where its card is. Until 2026-12-15 the column held the platform alone.
  That day the
  owner sent a picture of it and asked for the rest: "doesn't show here open email or the coming
  soon ones ... include it everywhere how we include the others". Until 2026-12-22 that group was
  a column like the other two, titled "It sends through", and the owner read it as a third version
  that does not exist: our cloud, sending through another provider (Two versions and no third,
  below). So the ways to send never stand apart from "You host it". The trigger still reads
  "Self-host": he asked for the panel to be separated, not for another word in the header. The phone
  menu lists the same links, and in this menu alone it keeps the titles of the groups (`apart` on
  the menu, `homepageRowGroups`), so that nobody reads the providers as part of our cloud there.
- **The footer** (`HomepageFooter`) is the site map, one bar and a rule, as compact as the owner
  asked for on 2026-12-05. On 2026-12-22 he asked for Pricing, the legal pages and the status among
  the links and not in the bar:
  - The site map, every link of it, in four cells divided by lines like the plan cells.
    `HOMEPAGE_FOOTER_CELLS` holds the columns of each cell and the groups that stand under each
    other in a column: Features, AI with Migrate from under it, Docs beside Help with Legal under
    it, and Company beside
    Self-host, which has "Self-host with" under it. A group is a `HomepageFooterGroup`, a stamp
    (`STRIP_LABEL_CLASS`) over its links. Two
    things are in no menu of the header and are added here: Legal is a group of the footer alone
    (`HOMEPAGE_FOOTER_LEGAL`: Terms, Privacy and Accessibility), and Pricing is the first link of
    Company (`HOMEPAGE_FOOTER_FIRST`). Our cloud comes after it, out of the Self-host group, and the
    four ways a server of one's own sends are a group of their own, "Self-host with"
    (`HOMEPAGE_FOOTER_SENDING`), so that the footer keeps the two versions apart as the menu does.
    `homepageFooterLinks` leaves out a link that has such a place of its own, and it drops a card or
    a strip link whose page a menu already lists, so no link is there twice: Agents stays in the AI cell, and the Features
    cell ends with Developers, Marketing teams and Product teams. It drops a link with a `parent`
    too, so the nineteen guides of the Docs menu are one link here, Quickstarts, and the six services
    are a group of their own (`HOMEPAGE_FOOTER_MIGRATE`) in place of six more links under Help.
    A cell with one group sets its links in two
    columns. The first cell starts on the inset of the page and the last one ends on it. From `sm`
    to `xl` the cells are two by two, and on a phone one under the other.
  - One bar: the logo at the header's place and size (`HomepageHomeLink`, which the header and the
    docs top bar use too), the line "© year, the product's name. All rights reserved." beside it,
    and the social links at its far end, as the owner asked on 2026-12-22. Since 2026-12-05 it has
    no star count and no theme control, at his word. On a phone the rights line goes under the other
    two.
  - A `HomepageDivider`, the rule the page uses between its parts, as the last line of the page.

  It has no sentence about the product, no trademark notice and no large name any more.
- **The theme control is in the header, top right.** It is the shared one-click `ThemeSwitch`,
  the same control as in the docs top bar and the dashboard, so the product has one theme
  control. Until 2026-12-05 it sat in the footer, because the owner did not want it in the
  header. That day he asked for it at the top right. Below `sm` the header has no room for it,
  so it is beside the close button of the phone menu.
- **The order on the right of the header** is the one the owner gave later that day: the theme
  control, Sign in as an outline button, then Get started. The repository with its star count stood
  between the first two until 2026-12-22, when he had it taken out: the banner right above says the
  same. The phone menu ends with Get started, Sign in and the repository with its count.
- **The status** (`HomepageStatus`) is the answer of this installation's own API: it asks
  `GET /v1/health` once a minute (`useHomepageStatus`) and says "API online", "API unreachable"
  or, before the first answer, "Checking the API". Since 2026-12-12 it also reads what the
  status page reports (The status page, below): while the API answers, an incident there turns
  it into an outage or a slowdown named after the incident, and maintenance in progress into
  maintenance, each with a card line that sends the reader to the status page. What the
  browser saw comes first: an API that does not answer is an outage whatever the status page
  says. It links to the status page (`statusPageHref`). In the footer it is `plain`: a square
  dot in the state's colour and the one word "Status", which is what the owner asked for on
  2026-12-05. It is a link of the Help group there since 2026-12-22: the group draws a link that has
  `status: true` (`constants/homepage-site.ts`) as this component. Pointing at it or focusing it opens a hard-edged card (`Tooltip` in its `edge`
  look) with the state as a stamp, the sentence above and one line on where it comes from
  (`HOMEPAGE_STATUS_NOTES`, or the note a reported state carries). On the support page it is a
  pill.
- **A page for every link.** `apps/web/app/site.tsx` serves every path in
  `PRODUCT_SITE_ROUTES` (`constants/app-routes.ts`, routed by `productSiteRoutes` in
  `app/route-groups.ts`), and `HomepageSitePage` finds the link whose path was asked for
  (`homepageSitePage`). The changelog's pages are drawn by the same component from a route file of
  their own, `changelog.tsx`, so that the text of every release is loaded there and on no other
  page. It asks first which menu has the page as its overview, so `/agents` keeps
  the AI menu although the Features strip lists it too. A path that is in no menu draws the not-found page (below). The docs links lead
  to real pages (The docs, below), which have a frame of their own (`DocsFrame`).

**The pages for when something is wrong.** On 2026-12-05 the owner asked for the 404 and the
500 page, "and all the similar pages", to carry the header and the site's illustrated look.
`SiteState` (`components/site/site-state.tsx`) is that page: the site's frame, a hero with a tag,
a headline, one sentence and two actions over a pixel field, the code drawn in pixels
(`PixelGlyphs`) on a hard-edged plate, and four cells to the homepage, the docs, the status page
and support. Three pages are built from it: `SiteNotFound` for an address that leads nowhere
(the catch-all route, an unknown site page, an unknown blog post or author, a 404 thrown by a
route), `SiteError` for an error no screen caught (the root's error boundary, with a button
that reloads), and `SiteOffline` for a dashboard whose API does not answer (with Try again). An
unknown docs page keeps the docs' own frame and shows the same pixel code (`DocsMissing`).

`/pricing` has a route module of its own (The pricing page, below). Every other page behind the
menus is written since 2026-11-28 (The pages behind the menus, below). To add a page, add a link
to the map, write its component and add its loader to `SITE_PAGE_LOADERS`, and add a line to
`PRODUCT_SITE_ROUTES` only when its path is of a new kind: `/features/:feature`,
`/providers/:provider`, `/agents/:client` and `/migrate/:provider` already take any slug the map
names. A page that stands under another one, as each migration page under `/migrate`, names it in the
`parent` of its link: the breadcrumb goes through it, and `homepageSiteSiblings` lists such a page
beside its own kind and nowhere else. A link in the map with no entry in `SITE_PAGE_LOADERS` still gets
a page: the header, a tag
with the menu's name, the link's title and sentence, a note that it is not written yet and the
other pages of its menu.

### The pages behind the menus

`SITE_PAGE_LOADERS` (`constants/site-pages.ts`) maps a path to the loader of the component that draws
it. `HomepageSitePage` puts that component inside the site's frame, hands it
its link and its menu through `SitePageContext`, and shows `SiteLoading` while its code arrives after
a click. A page that is opened by its address never shows it (Pages made at build time, Nothing is
taken away while the scripts load).
The components are in `components/site/pages/`, one file per page (`site-<slug>.tsx`) with its
figures beside it, its values in `constants/site-<slug>.ts` and its copy under `site.<page>` in
`en.json`. The ten client pages under `/agents/:client` are one component, `SiteAgentClient`,
fed by `SITE_AGENT_CLIENTS`.

A page is built from the kit in `components/site/`:

| Piece | What it is |
| --- | --- |
| `SitePage` | Sets the page's tone and adds the other pages of the menu (`SiteRelated`) and the closing band. The related pages stand in rows of three, four or two, whichever leaves the fewest cells empty (`homepageSiblingColumns`), and a cell that is left over takes the colour of the page |
| `SiteHero` | The pixel field, a tag, the headline, the two buttons and a figure beside or under them. The tag names the menu, or, on a page about one product, that product with its mark in its own colours: the `mark` of the page's link in the site map, or `brand` or `plain` in the hero's `tag`. The first button is "Get started", which leads to our cloud. A page about something only a server of one's own has, which is the page of each provider, of the engine and of SMTP, passes `ownServer`, and its first button is "Host it yourself" |
| `SiteIntro` | The head of a section: a tag, a headline and a paragraph |
| `SiteSteps` | Numbered steps that switch a figure, and turn by themselves until one is picked. The stage keeps its height while they turn, and a list whose tallest step is not the first says which one it is with `tallest` (`docs/design-system.md`, A figure that turns by itself keeps its height) |
| `SiteFigure`, `SiteWindow`, `SiteCard` | A pixel-framed stage, a still window for a table, and a card with a titled bar a visitor can use. The card has the hard edge of a tag (`EDGE_SURFACE_CLASS`), and its bar (`SiteCardHead`) is on dots |
| `SiteRowsCard` | The same card for values to copy or facts to read, one row each (`PropertyList` in rows, `docs/design-system.md`). Its head joins the mark of the other product to ours (`SiteMarkPair`) beside a title and a sentence, and its foot holds the links |
| `SiteSnippet` | A code card with a copy button. A long line scrolls inside the card and never widens the column it stands in |
| `SiteSamples` | The tested example of one method (cURL, each SDK, CLI, MCP) with its answer, from the generated reference. With `answer={false}` the calls stand alone |
| `SiteMethods` | A section with the table of a feature's methods: REST path, MCP tool, CLI command, each linked to the reference |
| `SiteBand` | A colour band with fact cells and a figure |
| `SiteGate` | Holds the code of a heavy figure back until it scrolls near, which is how `SiteSamples` and `SiteMethods` keep the reference out of the first load. With `prerendered`, as those two have it, the figure itself is in the page from the start (below) |
| `SiteSignposts` | A grid of strip cards that each lead to a page of the site or of the docs (`siteDocsSignpost` makes one from a docs page). It is in `components/site/pages/` |
| `SiteStepCells` | Three or four numbered cells in a row, each a tile, a number, a title and one sentence. The homepage's Open source section and the short path on `/self-host` are both drawn with it |
| `SiteBuiltFor` | The switch between the four pages for who the product is for, as tabs that are links (`FigureLinks`). The page shown is not a link |
| `SiteStacks` | The languages, frameworks and platforms of the Docs menu as a grid of marks and names, with all guides last. On `/developers`, `/features/email-api` and `/transactional` |
| `SiteLetters` | Finished emails of the template gallery as pictures, each with its name, when to use it and a link to it, and the way into the gallery under them (Emails that are ready, below) |
| `SiteTextCard` | A card with a text to copy into a message or a file, as the letter to a host on `/providers/engine` |
| `SiteEndStrip` | One line of small text with one or two links, over the full width: where a page has its facts from and the day they were read, or where to read on |
| `TerminalFigure` | A terminal of `packages/ui`: the commands and what they print, from the sessions the docs generator recorded (`docs/design-system.md`) |

The rules a page follows, and that a new one has to follow:

- **It shows the product, not a drawing of it.** A figure is the dashboard's own table with its
  own column constants and sample rows, a shared block of `packages/ui`, or an example the docs
  generator ran. Nothing is a picture.
- **A figure whose code comes late is in the page first.** A block behind `SiteGate` was a grey slot of
  one height, which the real thing then outgrew: a sample with its answer is 1,060 pixels tall and
  its slot was 352. So the page jumped under whoever scrolled, on `/features/inbound` by almost ten
  times what a search engine accepts, and a crawler read nothing there. Since 2026-12-23 a gate with
  `prerendered` has its figure written into the page when the site is built. The browser shows that
  markup, loads the code when a reader comes within 240 pixels of it, and puts the live figure in its
  place once the code is there, so nothing moves and nothing flashes. An empty
  `dangerouslySetInnerHTML` with `suppressHydrationWarning` is what makes React leave the markup
  alone until then. After a click inside the site there is no such markup, so the gate shows its slot
  and loads from 1,600 pixels away. A view that was shown once is there at once the next time
  (`lib/site-gate.ts`), so a step that turns to a second sample never shows the slot. Use
  `prerendered` for every figure whose height is not fixed: the samples, the tables of methods, the
  homepage's gallery and the flow on `/marketing` have it. The editor, the sandbox and the attempts
  of a webhook have a fixed height and stay out of the HTML.
- **It says only what is built.** What is planned carries "Soon" (sending through Cloudflare
  Email) or is named in the answer about what is not built yet
  (`site.features.soonAEngine`), and
  has no host name, port or date. A planned thing may have a page that says what is planned
  and no more, as Cloudflare Email has since 2026-12-16. A question that would need a fact we
  do not have is answered with what a visitor can check instead.
- **No limit or count of the API is typed into a sentence.** A limit comes from the API's constant
  and a count from `DOCS_INDEX`, through a placeholder. So the pages follow the API: a new method or
  a changed limit shows up by itself. The note under the installers on `/self-host` names the
  version that is out by itself too (`installNoteOut`, `siteServerOut`).
- **A table about another service comes from the docs.** `/migrate/resend` draws the blocks of the docs
  page `resend`, read from `DOCS_PAGE_RESEND`, the other five migration pages those of their guides,
  and the pages of the engine and of OpenEmail those of the hosting guide (`docsSectionBlocks` in
  `lib/docs-sections.ts`), so the site and the docs cannot say two things.
- **Tailwind has to be told where they are.** `apps/web/app/app.css` names
  `components/site` and `constants/site*` as sources. A class written anywhere else for these
  pages is not generated.

What the groups hold:

- **Features** (`/features` and the pages under it). `/features` is the map of all of them,
  built from the site map, with the counts of methods, tools and events read from the index.
  Suppressions, domains, API keys, metrics and logs have a page of their own, which the products
  we compare with do not have.
  **The command line** (`/features/cli`, `SiteCli`, since 2026-12-22). The owner asked that day to
  hold our pages against Resend's and to add what is good, and theirs had a page for the command
  line where ours had a guide in the docs alone. Every output on it was
  printed by the real command (The command line, below): nobody typed one. Top to bottom:
  two commands in the hero, the three commands to a first email, the same list as a table and as
  JSON with the exit codes, a release job for GitHub Actions, profiles, the MCP bridge with the
  clients it signs in, every group of commands with their number, and the questions. It is honest
  about what is missing: Resend's has a `doctor` and listens for webhooks on one's own machine,
  ours does neither, and the page claims neither.
- **Emails that are ready.** Since 2026-12-22 four pages show finished templates of the gallery, as
  small pictures with a name, a line on when to use each and a link to it: `/transactional` (nine a
  product sends), `/marketing` (nine for the reasons a team writes, which Resend lists in words),
  `/features/broadcasts` (the first six of those) and `/features/templates` (one from six kinds,
  because that page had no way into the gallery). It is one component, `SiteLetters`, with its lists
  in `constants/site-letters.ts`, which names templates by id. The pictures are the gallery's own
  thumbnails, and `lib/template-addresses.ts` gives their addresses without loading the gallery's
  146 KB of data. `test/dashboard-site-templates.test.ts` fails when a list names a template that is
  gone, one that has no picture or the same one twice.
- **Built for** (`/developers`, `/agents`, `/marketing`, `/transactional`). The owner asked for the
  first three on 2026-12-06:
  a page for each of the three readers the headline names, that shows how the product is used
  by that reader. `/agents` was there already and leads the AI menu. The other two are new
  (`SiteDevelopers`, `SiteMarketing`), and they are tours: every figure on them is one a feature
  page or the homepage already draws, in an order that follows that reader's work, and each
  section links to the page that goes deeper. For a developer that is a first email in the SDK,
  the four ways to call a method (`HOMEPAGE_DOOR_STEPS`), the sandbox beside one log entry,
  webhooks, what a real send needs (a key, a domain, a call that is safe to repeat, errors by
  code) and the docs. For a marketing team it is the editor, a contact with its audiences,
  topics and properties, a broadcast and its report, the welcome flow with one run, the metrics,
  and the six feature pages. Most of their questions are the ones a feature page already
  answers, read from the same keys.
  `/transactional` (`SiteTransactional`, since 2026-12-22) is the fourth, for the team that builds a
  product and whose email is the codes, receipts and notices it sends by itself. It is called
  Product teams in the strip, and it came from the same comparison: Resend's Features menu leads to
  one page for marketing email and one for transactional email, and we had the first alone. It has
  the nine emails nearly every product sends, the two ways to send one (a call in the code for what
  just happened, an automation for what follows from a date), four places to look when somebody
  says an email never came, what sets the two kinds of email apart and the questions. Its two
  code samples are files of the docs (`test/docs/send-receipt.ts` and `trial-ending.ts`) that the
  tests run, and what it says about one-click unsubscribe is Google's own rule for senders, linked
  there. All four carry `SiteBuiltFor` under the hero.
  `/developers`, `/marketing` and `/transactional` show no other pages of a menu
  (`related={false}`), and `/agents`
  shows the rest of the AI menu. They are linked from the strip of
  the Features menu, from the footer and from each other, and their share pictures follow every
  other card of `shareCards()` except those of `SHARE_CARD_APPENDED_PATHS`, which come last. A card
  added at the end moves no other card to another colour, since the colour follows the place.
- **AI** (`/agents`, ten clients, `/features/ask-anything`). A client page gives the exact entry
  for that client: a command, a file or the steps in its app, with the address of this
  installation's own MCP server filled in (`mcpAddressOf(BACKEND_URL)`). Every
  step of another company's product was taken from that company's own documentation on the day
  in `SITE_AGENT_CHECKED`, the page says so and links to it, and where that documentation is
  silent the page says that instead of guessing (how Bolt sends a key, whether Gemini CLI fills
  a variable in a header). A client that calls from its own cloud is told that it needs a public
  https address. Since 2026-12-17 each client is shown with its own mark, at the owner's word
  that day ("i would love here to have the ai icons"): beside its name in the AI menu, on its
  card on `/agents`, on the "More in AI" cards, and in one colour on the homepage's MCP band.
  A client's link names its mark (`mark` on `HomepageSiteLink`, set by `client()` in the site
  map). Since 2026-12-22 the tag of its page says its name with the mark in its own colours,
  where it said AI with the mark in white, and the card on `/agents` has the mark in a tile
  beside the name. Codex is shown with OpenAI's mark, and so is ChatGPT in the copy menu of a
  docs page.
  The hero of a client page holds what to paste (`SiteAgentClientValues`, a `SiteRowsCard`): the
  address of the MCP server, the header and its value, each with a button that copies it, and
  the key marked as the part to replace. The owner found the first version too plain that day
  ("no copy ... they should be better, highlighted in colour"). It follows the client's own
  steps, so it gives the key alone, with no header and no word Bearer, to the four that take it
  that way (`keyAlone`: Claude, v0, Bolt and Lovable).
  The ten pages were read against each company's documentation again on 2026-12-17
  (`SITE_AGENT_CHECKED`). Claude's dialog now asks for a sign-in method and adds the word
  Bearer itself, so its steps say to paste the key alone, with a note for the other form of
  the dialog. Gemini CLI fills a variable in every string of its settings, so its entry holds
  no key, and its command writes to the person's own settings (`--scope user`). Bolt turns a
  connector on in each project. Codex and Copilot had loose sentences. Cursor became Grok
  Build on 2026-11-30, and on 2026-12-17 the owner had the site say so everywhere ("can we fix
  everything and everywhere"): the menu, the homepage's prompt, ticker and band, the blog and
  the page itself name Grok Build, with the mark from Grok's own file (`BRAND_GROK`), and the
  page has a note that it was Cursor. Its address stays `/agents/cursor`, so every link to it
  still works: a link of the site map names a mark of another id in `mark`.
- **Self-host** (`/self-host`, `/cloud-or-self-host`, `/providers/<platform>`,
  `/providers/engine`, `/providers/openemail`, `/providers/cloudflare`). A server of
  one's own, as `apps/server`
  runs it (Hosting, On a server of one's own): one program on one address, one folder, closed by
  default and one secret. Since 2026-12-13, when the owner said that people do not clone the
  repository, "it's like coolify where they do the bash install thing", the hero's terminal prints
  the one line that installs the image (`DOCS_HOSTING_ONE_LINE`, which asks for the name; the docs
  give it with the name, `DOCS_HOSTING_DOCKER_INSTALL`), and the clone moved to
  `/contribute`. Since 2026-12-06, when the owner asked for "how to do it" in short
  steps with the docs behind them, the whole path comes next as four numbered cells
  (`SITE_SELF_HOST_PATH_STEPS`: install it on a server, create the owner account, connect
  sending, send the first email), with a link to the guide. The first cell names the line and
  the file, and the other three are the homepage's own sentences. Then the three ways to install: one line on any Linux server, one file at
  the first boot of a new cloud server, and our compose file for Coolify or another platform that
  runs containers, with a link to `/contribute` for running it from the source, under a note
  that names the version that is out (`siteServerOut`) and how it sends: with its own engine,
  through the platform or through OpenEmail, since 0.2.0 is out (`installNoteOut`). Next, what
  the line sets
  up (`SITE_SELF_HOST_SETUP_FACTS`: Docker when the server has none, Caddy for https, the mail
  ports, and the server's own command), the four ways to send (`SiteSendingWays`, below), what
  a server needs with the values it reads (`SERVER_URL`,
  `AUTH_SECRET`, `SERVER_DATA_DIR` and the ones that switch a service on), and the list of
  services a new server reports, drawn with the dashboard's own labels and states. After that
  list, "How we run it" sets our cloud beside a server of one's own: one Worker with D1, R2 and
  a schedule, and one Bun program with a SQLite file, a folder and a timer. Until
  2026-12-05 the page described a copy on one's own Cloudflare account, with a Worker and a D1
  database, which is not how anybody else hosts the product. The platform page lists the scopes
  its key needs from `DASHBOARD_PLATFORM_OWNER_SCOPES`.
  **The ways to send are one list.** `SITE_SENDING_WAYS` (`constants/site-sending.ts`) names
  the four ways a server of one's own sends, in one order: the platform, the engine, OpenEmail
  and Cloudflare Email. Each has its name, its mark, its sentences, the version of the
  server that carries it (`since`, and none for Cloudflare Email, which is not built)
  and its page, if it has one. `siteSendingWayOut` says whether a published version carries a
  way (`siteServerHas`), and `siteSendingWayLabel` words that: "First" for the platform, "Since
  0.2.0" for a way that is out, "Soon" for the rest. The rows under "And choose how it sends" in the
  Self-host menu and the cards of `/self-host` (`SiteSendingWays`) are drawn from it, so a way
  is added, renamed or released in one place and the two cannot disagree. A card carries the
  mark of its way, and its link reads "How it works with ..." for a way that is out and "What
  we plan with ..." for one that is not (`siteSendingWayLink`), unless the way brings words of
  its own in `link`, as the engine does, which is no company one works with. `SiteSendingWays`
  takes the
  ways to draw, and the Cloudflare page gives it the three that are out. The footer and the
  phone menu read the same site map and list all four, with Soon beside the one that is not out.
  **`/providers/engine`** (`SiteEngine`, since 2026-12-22) is the engine's page, and our answer to
  Resend's page for dedicated addresses: we sell no such address on our cloud, and a server of
  one's own that sends with the engine has one. It shows a real delivery in its hero: the
  conversation was recorded on 2026-12-22 from the engine 0.2.0, which handed one email to a mail
  server started for that on the same machine, over TLS 1.3, and it is typed into
  `constants/site-engine.ts` line by line, since nothing records it again. Then come what each answer of
  another server leads to, from how many emails a month sending services recommend an address of
  one's own (the numbers of `/cloud-or-self-host`, with their day), the four things a server needs
  before its first email with the records and a letter to the host, what runs inside, and a
  section that says what is proven, what is not and what is not built, in that order: how much of
  its own mail lands in the inbox is unproven, and it warms no address up. Its tables come from
  the engine's section of the hosting guide. When a version of the engine changes one of these,
  change that section and the page together.
  `/providers/openemail`
  (`SiteOpenEmail`, since 2026-12-15) is OpenEmail's page, as `/providers/<platform>` is the
  platform's: what it is, the table that sets it beside the platform and the steps with their
  records, both read from the hosting page of the docs (`DOCS_PAGE_HOSTING`), so the site and
  the docs cannot say two things, then six differences to know before choosing and four
  questions. Its hero carried Soon until 0.2.0 was published, on 2026-12-15. Both provider pages
  show the settings a server reads with one card, `SiteSettingValues` (a `SiteRowsCard`): a row
  for each line of the settings file, its name and its value in the colours of code, the part to
  replace marked, and a button that copies the line. The engine's section on the
  platform's page names the version that carries it. Its table of scopes names
  `profiles:write`, which the link has used since 2026-12-13, and the page says that the link
  makes a profile for each workspace inside the key's workspace, which a server of one's own
  does only outside shared mode. The card of a new server's services shows sending, receiving
  and image hosting as connected, since a server of 0.2.0 starts its engine when nothing else
  is chosen and always holds its files folder.
  **The name and the mark of a way.** Since 2026-12-16 the fourth way is shown as "Cloudflare
  Email" (`DASHBOARD_SERVER_CLOUDFLARE_NAME`), at the owner's word that day ("lets name this
  Cloudflare Email, dont do the service name"): on the site, in the dashboard's greyed row and
  in the docs. Cloudflare's own product is still called Cloudflare Email Service, and a page of
  `docs/` that records a decision about it keeps that name. OpenEmail is shown with its own
  mark wherever it has one (`HomepageMarkOpenEmail`, and on the grey tile of its page's tag).
  He asked for it the same day ("we should use their logo everywhere"). OpenEmail is his own project, and the
  mark is the file its own site serves (`docs/design-system.md`, The logo).
  **`/providers/cloudflare`** (`SiteCloudflare`, since 2026-12-16) is the page of the way that
  is not built. He asked for it with the name: "even the soon has a page, we mentioned there
  what we want to do, so soon is clickable". Its hero carries Soon while `siteCloudflareSoon`
  says so, and shows the dashboard's own list of ways (`DashboardServerSendingChoices` in a
  `SiteWindow`), with the row greyed out. Then four facts, the plan in three cells (a token of
  one's own account, a domain held there, the server sends), what Cloudflare's service asks of
  a sender today, the ways that are out and five questions. The plan names no date, no host
  and no port. The six rules are Cloudflare's own: transactional email only (its FAQ answers
  "Can I use Email Service for marketing emails?" with "No.", and its terms say the same), the
  domain on Cloudflare's DNS, a paid Workers plan to reach an address that is not verified, a
  beta whose daily limit starts low, events of six kinds that name neither opens nor clicks,
  and a preview of each sent message that Cloudflare stores for about seven days unless it is
  switched off for the domain. They were read in Cloudflare's documentation on 2026-12-16 and
  again, page by page, on 2026-12-17 (`SITE_CLOUDFLARE_CHECKED`, which the page prints beside
  a button to `SITE_CLOUDFLARE_SOURCE`). The second read was the owner's ("fix what is not
  truth ... do a deep check"). It found the rules as written but for two things: the page had
  named three kinds of event where Cloudflare publishes six, and it had not said that
  Cloudflare keeps previews. Since that day every line of the site, the docs and the dashboard
  that names the way says it is for transactional email, because Cloudflare takes nothing
  else. Read the rules again before that day is changed and before the way is built: as they
  stand, a server that sends broadcasts could not send them through it.
  **`/cloud-or-self-host`** (`SiteHostingChoice`, `APP_PATHS.HOSTING_CHOICE`, since 2026-12-16)
  says when our cloud fits and when a server of one's own does. The owner asked for it that
  day: "a page where we tell them when they should self host and not, for example using us is
  better because we have IP reputation, they would need to build that, but is more expensive,
  and similar cases, but do a research on that". Top to bottom: the two side by side in the
  hero, what is the same on both, nine cases with what fits each and why, how it sends, side
  by side (our cloud, a server that sends through a service, a server with its own
  engine, because hosting the app is not hosting the delivery, under a line that says that only a
  server of one's own has a choice), what its own engine asks of a
  server (port 25, reverse DNS, a warm-up, steady volume, the address's past, watching it
  oneself), what an address of one's own gives in return, what each costs, how to move from
  one to the other, the sources and eight questions, one of them whether our cloud can send
  through another provider, which is answered with no. What keeps it true:
  - Every number of ours is read, none is typed. The cloud's price at each volume comes from
    `DASHBOARD_PLANS` through `dashboardPlanFor` (`siteHostingChoiceCostRows`, which says
    Enterprise and no price for a volume past the largest plan), the free plan's emails from the
    plan, and the size of a server from `SITE_SERVER_SIZES`.
  - What it says of mailbox providers, hosts and sending services is theirs. Each such
    sentence has its page in `SITE_HOSTING_CHOICE_SOURCES`, which the Sources table prints with
    the day the pages were read (`SITE_HOSTING_CHOICE_CHECKED`, 2026-12-17). Their numbers are
    constants beside it: 5,000 emails a day, from which Gmail and Outlook ask more of a sender
    (`SITE_HOSTING_CHOICE_BULK_SENDER`), the volume each service names for an address of one's
    own (`SITE_HOSTING_CHOICE_DEDICATED_FLOORS`: Twilio SendGrid 50,000 emails a month, Resend
    90,000, Mailgun 100,000, Postmark 300,000, of which the page prints the lowest and the
    highest), the 50 to 100 emails the published warm-up schedules start at, and the 30 quiet
    days after which an address is warmed up again. A sentence about them with no page behind
    it does not belong there. Microsoft's own pages disagree on whether Outlook rejects or
    files as junk what fails its rule, so the page says only what Outlook asks.
  - It was checked twice. On 2026-12-17 the owner asked for a deep check ("fix what is not
    truth"), and every sentence was set against its page again, read that day. Most held.
    These were stated more strongly than their pages and were rewritten: the 50,000 a month
    bar is one service's and not "the services'", and Amazon names no number at all. Gmail
    asks bulk senders for both SPF and DKIM, not only for DMARC. A domain's standing does not
    simply move with it: a new address inherits some of it and is still warmed up. The warm-up
    is not done once: thirty quiet days undo it. A host does not always open port 25 when
    asked: Hetzner asks for a month and a paid invoice first, Google lifts the block by its
    own judgment and DigitalOcean names no way. The rules are not "the same for everyone":
    they go by volume. No page says that mail filed as spam "sends nothing back", so the page
    says what is known, that only a rejection is answered with an error. And of ours: a list
    exports up to 10,000 rows as a file (`DASHBOARD_EXPORT_MAX_ROWS`), and what a way of
    sending does not report is missing on a server that sends through it.
  - Of our cloud it says that it sends through the platform, from addresses that mailbox
    providers already know. That is the owner's reason for the page. Nothing on it measures or
    promises where mail lands.
  - It is fair to a server of one's own: a section says what an address of one's own gives
    (the rules are public and ask for no sending service, it is judged by what its owner
    sends, a domain has a standing of its own, the warm-up ends). Keep it when the page
    changes.
  It is linked from the menu, the footer, the "How we run it" section of `/self-host` and the
  hosting page of the docs (`hostingChoice` in `DOCS_LINKS`).
  **What a release leaves behind.** A feature that ships can leave a sentence that still says
  it is missing. The check of 2026-12-17 found four on these pages and corrected them: the
  webhooks page answered "Not yet" to sending a delivery again by hand, which Redeliver does
  since 2026-12-15; the features page and the migration page still called an inline image by
  content id unbuilt or refused, which the API takes since 2026-12-16; and the step "Connect
  sending" of the home page and of `/self-host` named the platform's key alone, where a server
  chooses among three ways since its 0.2.0. Six blog posts were stale in the same way (The
  blog). After a release, search `en.json` and the posts for "not yet", "not built" and "later
  version".
  **A second check, the same day.** The owner then asked for the same check over the whole
  site ("do one similar check to update everything"). Ten checkers each read one part (the
  homepage and general pages, the feature pages, the self-hosting pages, the docs guides, the
  reference, the legal pages, the blog, the client pages, other companies' prices) and set
  every sentence against the code or the outside page. What changed besides the posts and the
  client pages: "every method is a tool" became "nearly every method" (136 of 153 are tools);
  the CLI has `ask` since 1.3.0; finishing a DNS connection joined the lists of what only a
  signed-in person may do; our cloud's customers pay the platform nothing; a server of one's
  own pays a sending service only when it sends through one; webhook deliveries keep their
  count of tries, not every attempt; a failed domain is the platform's verdict, read in its
  history; a request refused with 429 is not logged; the platform statistics cut their days in
  one's own time zone; a batch's malformed field refuses it even when permissive; an email with
  a topic and a time keeps its files until it goes; received files past fifty are not listed;
  the 4% bounce line is sending services' and not mailbox providers'; a second Resend import
  updates the contacts already here, and the dialect takes two things in part; a test run of an
  automation is counted; an export stops at 10,000 rows; the console imports contacts from a
  CSV file; the assistant reads PDFs and spreadsheets, 6 MB a question; `own` tenancy makes
  profiles; a 0.2.0 image carries the engine; the DNS refusal says "not available on this
  server". Questions that are the owner's to answer were put to him and left as they are.
- **About** (`/about`, `SiteAbout`). The owner asked on 2026-12-05 for it to be about the people
  and the reasons, and gave its four points himself: we built the product to contribute to open
  source, it promotes the platform as our API-first email infrastructure, and we are committed to
  privacy, to open source and to more people having access to email. The page says who makes it
  (the team behind the platform, with no name of a person or a company), why (a section with the
  repository card and three facts), what it runs on (a band with what the platform does, a
  button to the platform's own site, `APP_ORIGIN`, and one to its page here), three commitments
  as cards that each lead to where it can be checked, then the rules the code holds itself to,
  and four questions. Every claim on it is one the site already made or the code keeps: say
  nothing there about a team, a place, a date or a number that the owner has not given.
- **Contribute** (`/contribute`, `SiteContribute`, since 2026-12-13, in the Company menu). The
  owner asked for it when the clone left `/self-host`. Its buttons lead to the repository and to
  `CONTRIBUTING.md` on GitHub, and its terminal prints a contributor's commands from a fresh clone
  to `bun run dev:contributor` (`SITE_CONTRIBUTE_CLONE`), never `bun run dev`, which runs on our
  own values. Then the licence, the one branch, the docs in the same change and the checks in
  the hooks; running it in four numbered cells; what a pull request needs; and three cards for
  the guide, the issue forms and the code of conduct, with the security policy linked beside
  them. The links to files and pages on GitHub are built from `GITHUB_WEB_PATHS`
  (`vendor-paths.ts`). Every sentence repeats what `CONTRIBUTING.md` says, so a change to one
  changes the other.
- **Migration** (`/migrate` and `/migrate/<service>`, in the Help menu). Until 2026-12-22 there was
  one page, for Resend. That day the owner sent a picture of Resend's own page of migration guides
  and asked for a main page of ours, a page for each service it names and Resend beside them, with
  the details in the docs. So `/migrate` (`SiteMoves`) is the hub, and under it stand Resend,
  SendGrid, Mailgun, Postmark, Mailchimp and Customer.io.
  - **The hub** has a card for each service, the four steps every move has, a table of what comes
    along from each and how (an import, a script, a file, by hand), a prompt for a coding agent and
    the script for any other service that can export a CSV file.
  - **A service's page** (`SiteMovePage`, fed by a `SiteMove` in `constants/site-move-<slug>.ts`) shows
    the same email sent before and after, the four steps, the tables of what comes along, of the
    fields and of the events, how the switch goes, what has no counterpart here and the questions.
    The page for Resend is an older one of its own (`SiteMigrate`), because a team that comes from
    Resend changes one address and no code.
  - **The guides in the docs hold the facts** (The docs, Coming from another service). A page takes
    its tables, its samples and its scripts from the guide by section, so it can say nothing the guide
    does not. What a page adds is the order, the pictures and the questions.
  - **It tells people what they lose.** Each page has a section on what has no counterpart, and says
    that the other service is the better place for whoever lives by one of those. Each says too that
    the other name is a trademark and that we are not connected with its owner. Keep both.
  - `test/site-moves.test.ts` holds the parts together: a page of the site and a guide for each
    service, samples and scripts that exist and that the guide prints, a prompt that names the
    guide's Markdown, no other service named on a page, and a hub table that agrees with each guide.

  To add a service: its guide first (The docs), then its `SiteMove`, its component and its loader in
  `constants/site-pages.ts`, its line in `SITE_MIGRATE_LEDES`, its column in `SITE_MOVES_ROWS`, its
  meta in `constants/site-meta-copy.ts` and its two addresses at the end of
  `SHARE_CARD_APPENDED_PATHS`.
- **Company and help** (`/contact`, `/security`, `/support`). None of them names a person or a company, because the code holds none. Since
  2026-12-05 the first channel is the contact form (The contact form, below), which sits in the
  hero of `/support` and of `/contact`. The others are the repository, the docs, the status page
  and the assistant. The one email address a page shows is the one the API reports, never one
  written in the code. The status is not a page of the site: its menu and `/status` open the status
  page (The status page). The blog is not one of these pages any more: it has routes, authors and a section of
  its own (The blog).
- **Docs** (`/docs`, `/templates`, `/react-email`, `/changelog` and a page for each of its tracks).
  The docs and the template gallery have routes of their own, and `/react-email` and the
  changelog's pages are in `SITE_PAGE_LOADERS` (The docs, The changelog, The template gallery and
  the React Email page).
- **Legal** (`/terms`, `/privacy`). The terms and the privacy page are in force since
  2026-12-17 (`SITE_LEGAL_IN_FORCE` and `SITE_PRIVACY_IN_FORCE` in
  `constants/site-legal.ts`, each shown as a dated line at the top of its page). That day's
  check (The pages behind the menus, A second check) corrected both: the terms say what the MIT
  licence leaves out and that a copy you host sends with its own engine or a service, and the
  privacy page names the fifth cookie, incident.io for the status page, Resend's enrolled keys,
  the search in an address and the rest of what a visit holds. The same day it began to say
  what a person's activity keeps (Activity) and that a broadcast has switches of its own for
  opens and clicks. Move the dates to the day the change ships. The terms moved
  to 2026-12-13 for one sentence: the code they put under the MIT licence is published on
  GitHub since the night before, where they still said it was not. Written from what
  the code does, and from the owner's three answers of 2026-12-06: the business is {product} (the
  name from the config), the service is offered in every country with no country's law and no
  court chosen, and he accepts no responsibility, so the software, the service and the site come
  as they are, with no warranty and no liability as far as the law allows. The privacy page names
  every service that receives data, the cookies, how long each thing is kept, the grounds and the
  rights a person has, and has a section on signing in with Google or GitHub: the scopes asked for
  (`openid`, `email`, `profile`; `read:user`, `user:email`), that the access tokens are stored
  encrypted and used for nothing else, the Limited Use statement Google asks for, and how to take
  the access back. It also says that every font and picture of the site, the dashboard and the
  mail we send is a file of our own, none coming from Google Fonts or another company's server,
  that a sign-in picture is copied into our storage, and that the images and fonts of a
  workspace's templates and broadcasts are copied too and shown in the editor only as copies
  (`site.privacy.cookiesFiles`, `accountPerson`, `othersSignIn` and `workspaceImages`, since
  2026-12-12).
  Requests go through the contact form, so it has to deliver. Change the date when the text
  changes.
- **Accessibility** (`/accessibility`, since 2026-12-16). The statement of `ACCESSIBILITY.md` as
  a page of the site, last of the footer's legal links (`HOMEPAGE_LEGAL_LINKS`): what the product
  does for people who need it, where it runs, its known limits and how to report a barrier. It is
  drawn by `SiteLegal` like the terms, with the day it was last reviewed in place of a day in force
  (`SITE_ACCESSIBILITY_REVIEWED`, through the `sinceLabel` of `SiteLegal`), and its copy is under
  `site.accessibility`. When the text changes, change that day and `ACCESSIBILITY.md` with it.
  Reviewed again on 2026-12-17: the keyboard line now says that the main action of each page
  has a key, which is what the dashboard does.
- **In the dashboard** (Settings, Documents, since 2026-12-12). The tab lists the terms, the
  privacy page and `/security`, and nothing else (`DASHBOARD_SETTINGS_DOCUMENT_GROUPS` in
  `constants/dashboard-settings-pages.tsx`). Each row opens its page in a new tab and offers the
  page's Markdown twin (Pages made at build time) as a download, both on the site's address
  (`dashboardSettingsDocument` in `lib/dashboard-settings-documents.ts`, with
  `SITE_SURFACE_ORIGIN`), and shows the day the page came into force, read from the same
  constant the page prints (`SITE_LEGAL_IN_FORCE`, `SITE_PRIVACY_IN_FORCE`). The security page
  has no date, so its row shows none. A twin on another host than the app's is opened rather than
  saved, since a browser downloads only what comes from its own address, and `bun run dev` has
  no twin to give, because the build writes them. The tab used to list made-up files with sizes
  and a Soon badge, among them an audit report and a penetration test summary that do not exist.
  A server of one's own does not show the tab. `test/dashboard-settings-documents.test.ts` holds
  the list to pages the build renders, their links in both shapes and their dates.

**The pricing page.** `/pricing` has a route module of its own (`apps/web/app/pricing.tsx`)
and is drawn by `HomepagePricingPage` from the `homepage-pricing-*.tsx` files. Every number of ours
on it is read from `DASHBOARD_PLANS` through the helpers beside it (Billing, below), and every
other service's price from `constants/homepage-compare.ts`. Its copy is `homepage.pricing.*` with
the numbers passed in as parameters, so no price or limit is typed into a sentence. Top to bottom:

- The head, with the switch between paying by the month and by the year. The label says how many
  months a year saves, worked out from the object.
- The calculator in the same band as the plans: a slider over `HOMEPAGE_PRICING_VOLUMES` (arrow
  keys, Home and End move it), a line that names the plan that fits and what it costs, and the
  cards: the four plans in a row, and under them two wide ones, Enterprise and Self-hosted. Each
  plan's card says whether it covers the chosen volume or where it stops. The card
  `dashboardPlanFor` picks carries a small "Best fit" tag (`ToneTag`) and the black button. Past
  the largest plan that is Enterprise, whose button leads to the contact page with the topic Sales
  (`HOMEPAGE_ENTERPRISE_PATH`), as the link beside the line does at any volume.
- Nothing on the page moves while the slider is dragged, which the owner asked for on
  2026-12-05. Every text that changes with the volume sits in a `SteadyText`
  (`docs/design-system.md`, Motion): the number, the line under the slider and each card's
  estimate. The "Best fit" tag is drawn on every card and hidden on all but one, so the card that
  fits is no taller than the others and the names of two cards side by side stay on one line.
  Measured on 2026-12-22 at six widths from 360 to 1440: one layout at all fourteen positions of
  the slider. On a phone the number starts at the left edge, with its unit under it.
- "Every limit, side by side", a `ResponsiveTable` that stays a table on a phone (`stacked={false}`)
  and is `flush`: it runs from rail to rail with its first column on the page's inset. Its rows are
  the two prices, `HOMEPAGE_PRICING_TABLE_LIMITS`, every limit
  the plans have (storage joined on 2026-12-12, last, written by the formatter of the Usage tab,
  `dashboardStorageValue`: bytes below a gigabyte, then gigabytes), and three that say what the
  owner decided on 2026-12-22: no daily limit, sending stops at the limit, and which plan to switch
  to for more email. A limit of a million or more is written as a word ("10 million"), which breaks
  into two lines in a narrow column where the digits would run off a phone.
  The blog post that explains the product (`blog-post-what-it-is.ts`) prints the same table.
  `test/dashboard-plans.test.ts` holds every row to `DASHBOARD_PLANS`.
- "In every plan", twelve things every plan has, each with a tile in the colour of its
  feature's family and the same hover as the homepage's feature cells. Add one only when the
  product has it.
- The comparison (`HomepagePricingRivals`): our row and five other services at two fixed
  volumes, not the slider's, with a link to each pricing page (The homepage, The price comparison).
- The questions, whose numbers are filled from the object, and the closing band of the homepage.

It promises what the code does: sending stops at the limit of every plan, nothing is charged past
the price, no plan changes by itself, mail that
arrives is never turned away, counts turn with the calendar month. The cloud it prices is live,
and a paid plan cannot be bought until Polar approves the account (Billing, below).

The menus hold only what there is something behind. The Docs menu had no language marks while one
SDK page held every SDK. It has them since each language, framework and platform has a guide that was
run (2026-12-22). Careers, customers, a handbook and dedicated IPs on our cloud are left out of
Company and Help for the same reason: there are none.

### What the page promises

Where the page could say more than the product does, this is what holds:

- **Two versions and no third.** On 2026-12-22 the owner sent a picture of the Self-host menu and
  said what there is. We host the product for a team, and then it sends through the platform and
  through nothing else. Or a team hosts it on its own infrastructure, and only then can it use
  another provider. Nobody is hosted by us and sends through another provider, and he asked for
  anything that suggests it to go, everywhere. So wherever the site, the docs, the blog, the
  README or the app names another provider or the engine, it says in the same place that this is a server
  of one's own. A page about one of them leads to `/self-host` and not to our cloud (`SiteHero`,
  `ownServer`), its title starts with "Self-host" or its description names the server you host,
  and a list of the ways to send stands under "You host it". The API holds to it as well: on our
  cloud `server.update` is refused and the dashboard has no Server tab, so there is nothing to
  choose.
- **What it sends through is decided, and one part of that is not offered.** Sending reaches the
  outside world through `context.ports` (Ports, below), and the only thing that fills those ports
  is the platform key. On 2026-11-28 the owner decided how the product is hosted and what it
  sends through. A team uses our cloud or hosts the product itself, and hosting it has two ways
  and no third. With the platform (Nextmail, in his words): the team's copy sends through it and
  the team pays it for what it sends. With the engine behind the platform, on a server of its
  own: the team then pays the platform nothing. That engine exists since 2026-11-28, in the
  platform's repository (The platform, below), and this product ran against it that day. It is
  on npm since 2026-12-12 (`@nextmail/engine` 0.1.0, the fonts session's release with the owner)
  and first delivered to a real mailbox that day (Google Workspace took its message, into Spam),
  and the owner said it ships on 2026-12-15 ("let's do those", on a list that named it): server
  0.2.0, cut that day and published on 2026-12-15, carries it in the image and its installer (The
  engine is a build argument, below). Until 0.2.0 was published the page said "Soon", and it
  switched by itself when the entry of that version got its day.
  No other service is named as a provider. He ruled
  Resend out in so many words, and took Cloudflare Email Service off the page when asked the
  same day, so neither is built without a new decision from him. On 2026-12-13 he made two such
  decisions, both built on the branch `openemail-integration`, which was merged into `main`
  that night. A server of
  one's own can also send through OpenEmail with its owner's key (OpenEmail, below). And
  Cloudflare Email Service is listed as coming soon, in his words "we want in this branch to
  include as coming soon cloudflare emails": a listing and nothing built. So the
  self-host page of the site shows four ways to send, the platform as the one that is out and
  the engine, OpenEmail and Cloudflare Email Service each marked Soon (OpenEmail is in the
  source and in no version of the server that is out, which is what Soon means for the engine
  too), the two answers
  that said no other service is ever sent through say "not yet", and the hosting page of the
  docs sets the platform and OpenEmail side by side (`Choose how it sends`). Until 2026-12-15
  the home page and the header were as they had been. That day the owner asked for OpenEmail
  and the ways that are coming wherever the others are ("include it everywhere how we include
  the others"): so the same four are the rows of one column in the Self-host menu ("Works on"
  then, "It sends through" from 2026-12-16 and "And choose how it sends" since 2026-12-23), OpenEmail
  has a page of its own (`/providers/openemail`), and the second row of the home page's Hosting
  band names OpenEmail: as coming until 0.2.0 was published, and beside the platform since.
  Nothing
  may show Cloudflare Email working: it is a row and a card marked Soon. Until 2026-12-16 both
  led to `/self-host`. Since that day they lead to a page of its own, `/providers/cloudflare`,
  which the owner asked for with the shorter name: it says what is planned and what
  Cloudflare's own service asks of a sender, and it promises no date (The pages behind the
  menus, above). Since 2026-12-17 every line that names the way says it is for transactional
  email, which is all Cloudflare's service takes. OpenEmail joins the server in
  0.2.0 (`SITE_SERVER_OPEN_EMAIL_VERSION`), whose entry in the server's changelog
  (`site-changelog-server.ts`) was cut and published on 2026-12-15. The site and the docs
  switched by themselves when that entry got its `published` day: every sentence about the ways
  to send had a form for before and a form for after. The forms for before were removed the
  same evening, once both registries served the version, with their message keys, at the
  owner's word ("clean anything old"). What is left is general: a way of `SITE_SENDING_WAYS`
  carries Soon until a published version of the server has it (`siteServerHas`), which is what
  keeps Cloudflare Email marked, and `siteServerOut` makes the docs name the newest
  published version rather than the one in the code. A way that ships in a later version gets
  its Soon from that list, and a sentence that names it needs a form for before only until the
  version is out. The question about keeping
  Resend is answered with the move (Coming from Resend, below).
- **There is no "Local" way.** The page used to name "Local" beside the platform: no provider,
  mail stored on the machine and never sent. The owner took it off on 2026-11-28. "Or locally"
  in his first message meant the second way above, a server of one's own, and it had been read
  as a mode with no provider. With no key the API still stores mail and sends nothing (Ports,
  below). That is how a developer runs it, and never something the page, the docs or the
  dashboard offer as a way to use the product.
- **Our cloud is live, and its source is public.** Since 2026-12-06 the site and the API
  run on `opensend.sh` and `api.opensend.sh`, and since 2026-12-12 the app runs on
  `app.opensend.sh`, where anyone can sign in with an emailed code, Google or GitHub, behind
  Turnstile (Hosting, below). A paid plan cannot be bought until Polar
  has approved the account (Billing, below). Since 2026-12-12 the public repository holds the same
  `main` that ships, so "what we run is what you clone" holds (Hosting, Open source).
  The numbers on the plans are whatever `DASHBOARD_PLANS` holds, and those are the owner's to set.
  Since 2026-12-05 the Hosting band says it twice more, at the owner's request ("that they can
  self host, and that we host for them in case they want"): the button "Use our cloud", which
  leads to sign-in, and the first row, "We host it", which leads there too, with "See the plans"
  under the rows.
- **The sandbox is real, and the page says so.** The owner asked on 2026-12-05 for a developer
  section that says "we have webhooks, test mode", beside a screenshot of another product's test
  addresses. The product had neither then, only four methods that try one thing
  (`webhooks.test`, `templates.test`, `broadcasts.test`, `automations.test`, three of which send
  a real email), and the first version of the section showed those. He wrote "we dont have tests
  as per now so lets drop that everywhere", and then "we dont have test sandbox environment like
  resend do". Asked what he wanted, he chose to have both built: test keys and test addresses
  (The sandbox, below). So the section shows webhooks beside the sandbox, the Docs menu has a
  Sandbox link, and the docs have a guide (`/docs/sandbox`). The four `test` methods are still
  in the API, in the dashboard's Send test buttons and on the feature pages, and they still send
  a real email unless a test key or a test address makes it a test.
- **"One call" for a marketing email means sending it.** The Send section says, in the owner's
  words, "Send transactional, marketing or any email with one call", and its marketing tab
  prints `broadcasts.send` with the id of a broadcast. That broadcast was written before, in the
  editor or with `broadcasts.create`.
- **The agent prompt ends with a first email.** A workspace with no verified domain cannot send
  one: the agent is then told so by the API, which is the honest answer.
- **The repository holds the whole source.** Every GitHub link points at the owner and name in
  `PRODUCT_CONFIG`, `opensendhq/opensend`, which holds `main` since 2026-12-12 (Hosting, Open
  source), and the star count shows its real number. A clone is for changing the code, and
  `/contribute` gives a contributor's commands. A server of one's own comes from the one line on
  `/self-host`, which installs the image. The image is public since 2026-12-13.
  `@open-send/server` is on npm since 2026-12-13, at 0.3.0 since 2026-12-17, so the hosting docs
  give the
  installer without Docker and `cloud-init.sh` too.
- **The licence answers follow `LICENSE`.** The product is under MIT, and the website, its
  content and the admin panel are published under `LICENSE-PROPRIETARY` and are not open source
  (Hosting, Open source). `homepage.questions.sourceA`, `site.about.licenceA` and
  `site.contribute.factLicenceLine` say so, and a change to `LICENSE` changes them too.
- **The SDK and the CLI are on npm.** `@open-send/sdk` since 2026-12-06 and `@open-send/cli`
  (the `opensend` command) since 2026-12-07. The docs, the Integrations settings and `llms.txt`
  give both install lines, because both changelog entries have `published` (The SDK and the
  CLI, below).
- **The other SDKs say whether they are published.** The Python and Ruby SDKs (`opensend-sdk`
  1.0.0, on PyPI and RubyGems) and the Go module (`v1.0.0`) are out since 2026-12-13, and their
  changelog entries have `published`. So is the PHP SDK (`opensend/sdk` 1.0.0 on Packagist),
  since the same day. The answer about the SDKs ends with a note such as
  `homepage.questions.phpSoon` only for a track whose entry has no `published`
  (`siteLanguagesNoted`), which is none of the four today.
- **SMTP runs on a server of one's own, not on our cloud.** It was built on 2026-12-12 in
  `apps/server` (Hosting, SMTP). The menu no longer marks it Soon. Its page, its line in the
  menu, the homepage's question, the self-host page and the answer about what is not built say
  that it ships with the server a team hosts and that our cloud does not run it yet, because that
  needs a host, a certificate and a DNS name only the owner can set up. The dashboard's
  Integrations tab says On or Off on a server of one's own, and on our cloud On once `SMTP_HOST`
  names a running relay, Soon until then.
- One question on the homepage and one on the Migrate from Resend page say that Resend is a
  trademark of its owner and that the product is independent of it. Keep both: the site still
  names Resend as where a team can come from. The footer said the same in a line of its own until
  2026-12-05, when the owner had that line removed. The migration pages of the other five services
  have the same question about theirs. The site shows the marks of other sending services in two
  places: the pricing page's comparison table (The homepage, The price comparison) and, since
  2026-12-22, where a team can say where it comes from, which is the Help menu, the footer,
  `/migrate` with its pages and the
  Migrate row of the docs. The marks of languages, frameworks and platforms stand beside their
  guides alone: the Docs menu, the Quickstarts of the docs and the grid of `SiteStacks`.
  Cloudflare's is shown as Cloudflare Workers in the homepage's stack strip and in those lists, and
  beside Cloudflare Email
  where that is listed as coming: the Self-host menu, its card on `/self-host`, its own page and
  the greyed row of the dashboard. OpenEmail's own mark stands wherever OpenEmail is shown with
  one, since the owner's word of 2026-12-16: the menu, its card, the tag of its page and the
  dashboard's list of ways.

Automations run since 2026-11-27 (Automations, below), so the Automations link leads to a feature
that works.

Checked against the API on 2026-11-27, and true as written: a send can be a batch, scheduled,
carry files, tags and headers, and repeat safely with a key. A template send that lacks a value is
refused, uses the published copy and escapes values in HTML. A broadcast goes out in groups of
twenty-five contacts, fills in each contact's names and address, adds an unsubscribe link when the
HTML has none and carries the one-click unsubscribe headers. Every method a key may call is an MCP
tool except `ask.send`, a key's scopes limit an agent, and the assistant runs reads by itself and
asks before a change.

The homepage and every other public page are rendered to HTML when the app is built, and the
host answers every other address with `__spa-fallback.html` (Pages made at build time, below).

## The API group

One Worker, `opensend-api`, serves everything under `/v1`:

| File in `apps/api` | What it is |
| --- | --- |
| `wrangler.dashboard.jsonc` | The Worker's config. The top level is the hosted Worker and binds the real database and the bucket `opensend-files`, which holds the copies of hosted images, the files of a scheduled email on a topic and the files of received mail. Its `local` environment is for `wrangler dev` and binds the same two remotely (one environment, AGENTS.md, Development). Its `contributor` environment is for `bun run dev:contributor` and binds a local database and a local bucket (Run it). Every environment also binds `KEY_REQUESTS`, the limit on the requests of API keys (Requests of API keys, below) |
| `src/workers/dashboard.ts` | The entry. `apps/server` calls the same handler, `handleDashboardRequest`, on a server of one's own (Hosting, On a server of one's own) |
| `src/routes/dashboard-group.ts` | `dashboardGroupApp(slots)`: CORS, the security headers, health, the request scope, tRPC, MCP, REST, errors. The headers (`securityHeaders` in `lib/dashboard/security-headers.ts`, since 2026-12-16) put `nosniff` on every answer, HSTS for a year on an answer over HTTPS (without `includeSubDomains`, since a server of one's own runs the same code on its owner's name), and `frame-ancestors 'none'` on HTML, such as the unsubscribe page |
| `src/routes/dashboard/resend.ts` | Mounts the Resend dialect under `/v1/resend`, before the REST routes (Coming from Resend) |
| `src/routes/dashboard/rest.ts` | Mounts one REST route per method |
| `src/trpc/dashboard/` | The tRPC router the web app calls, one line per method |
| `src/lib/dashboard/` | Every method, and what they share |
| `src/constants/dashboard*.ts`, `src/types/**/dashboard*.ts` | Its constants, sets and types |
| `src/db/dashboard-migrations/` | The migrations of its database |

A request goes through `requestScope` first. It gives the request an id (`x-request-id`: the client's own when it is 1 to 64 letters,
digits, `_` or `-`, otherwise one it makes), picks the
store and the ports, and works out who is asking (`resolveDashboardActor`):

- A Bearer token must be an API key this API stored. An unknown, revoked or expired token is 401
  with "The API key is not valid: it expired, was revoked, was mistyped, or was made on another
  server.", and a request with no credential at all keeps "Sign in, or send
  an API key as a Bearer token in the Authorization header." A key acts for its
  workspace with the scopes of its access level (`DASHBOARD_ACCESS_SCOPES`): full access holds
  every scope, and a sending key may send email, list the methods and read its own account. A
  sending key can also be made for one domain (`domainId` on `apiKeys.create`): it then sends from
  that domain only, and anything else answers 403 `key_domain`. A stored key starts with the
  product's prefix, or with `re_` when it is a Resend key the workspace enrolled (Coming from
  Resend, below). Any other token is refused before the store is asked.
- Otherwise a session cookie: the person, the workspace they have open and the scopes of their
  role there (`DASHBOARD_ROLE_SCOPES`). See Signing in.
- Otherwise nobody, and every method answers 401.

That is worked out when the headers of a request arrive, and its body can take as long as the sender
likes. So since 2026-12-23 a method asks again who is behind a request once five seconds have passed
since the last answer (`DASHBOARD_ACTOR_FRESH_MS`): `requestScope` puts `live` on the context
(`liveActorOf` in `lib/dashboard/live-actor.ts`), and `runDashboardMethod`, which every surface goes
through, and the consent page work with what `contextNow` answers. A key that was deleted meanwhile
gets 401, a person who was removed from the workspace 403, and a role that was changed counts as it
is now. Before, a request that was held half-sent outlived the access it was made with: an hour after
its key was deleted it could still add a webhook, and an admin who had been removed could still make a
key. The calls of one batch share an answer, so an ordinary request asks once.
`test/dashboard-live-actor.test.ts` holds requests open on purpose, on both stores.

`DASHBOARD_DEMO=on` still exists for tests: with no token and no session it signs the request in
as the owner of a seeded workspace. No script passes it, `apps/server` does not pass it on
(`SERVER_PASSED_ENV` leaves it out), and it must never be set on a deployed Worker.

Every request an API key makes is written to the logs collection, which is what the Logs page
shows. Requests from the dashboard itself are not logged. A log row keeps the method, the path,
the status and how long it took, and since 2026-11-28 also what makes it worth opening
(`logDetailsOf` and `logToolDetailsOf` in `lib/dashboard/logs.ts`, read from the answer before it
leaves): the request id the answer carried, why it failed (`error`, the `type`, `code` and
`message` of the answer, the message cut at 500 characters), and what a request that changed
something made or changed (`resource`, the `object` and `id` of the answer). A request to
the MCP server is one path for every tool, kept as `/mcp` whatever address it came in at, so its
row also names the tool that was called (`tool`),
carries the tool's own error although the HTTP status is 200, and has a `resource` only when the
tool is not a read. A batch of more calls than MCP takes makes one row, and a path is cut at 512
characters and a tool's name at 100, so a refused request cannot fill the log. Since 2026-12-06 a row also says whether a test key made the request (`mode`, `live` or
`test`, written once on the fields every row of a request shares, so each tool call of an MCP
batch carries it). `0026_log_mode.sql` gives the rows that were there `live`, and the Logs list
and a log's page show a Test label. `logs.list` filters by `keyId`, `resourceId` and `tool`, and a tool's name is
in the search text. Nothing of the request's body is kept, so a log never holds a key or a
message. `0023_log_details.sql` and `0024_log_tool.sql` give the rows that were there the new
fields, empty. In the dashboard a failed log
opens with "Why it failed", a log links to what it touched, the list has a Reason column and
filters for one key and one object (`?key=` and `?resource=`, `constants/dashboard-logs.ts`), a
key's menu has "View logs" and an email's menu "View API logs". A few routes are mounted before
`requestScope`, because they take no API key, and those that want a session read it themselves:
health, the OpenAPI document, the OAuth routes a program calls before it has a key (Signing in a
program), the contact form (`/v1/support`), the visits and the activity a browser posts
(`/v1/visits`, `/v1/activity`),
sign-in, the events the platform and the payment provider post, the unsubscribe page, the
copies of images under `/v1/files/` (The email API, Serving a copy), and the downloads of
received files under `/v1/downloads/` and their pictures under `/v1/inline/` (The platform, The
files of received mail). They are never logged and never counted, whatever credential comes with
them.

Errors are one shape. Code throws a `DashboardError` through `unauthorized()`, `forbidden()`,
`notFound()`, `invalidInput()` or `refused(DASHBOARD_REFUSALS.X)`. A refusal has a code a program
can branch on (`domain_taken`, `member_limit`), an English sentence for REST and a message key for
the app, all in `constants/dashboard-refusals.ts`. REST answers
`{ error: { type, code, message, requestId } }`, tRPC carries the message key, and an MCP tool
answers with `isError`.

### Requests of API keys

Since 2026-12-15 the API keys of one workspace may make 100 requests in any 10 seconds between
them (`DASHBOARD_KEY_REQUESTS_LIMIT` and `DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS` in
`constants/dashboard-key-requests.ts`), on REST and on MCP alike. The number was proposed to the
owner that day, when he asked for the open items to be cleared, as the ten a second Resend allows
a team; it was not his words. The Worker counts through Cloudflare's rate limiting binding
`KEY_REQUESTS` (`ratelimits` in every environment of `wrangler.dashboard.jsonc`, namespace
`92814`), keyed by the workspace id, which `keyRequestsPort` turns into `ports.keyRequests`.
`keyActor` asks it once the key is found and alive, before the key's `lastUsedAt` is written, so a
refused request writes nothing: no log row and no count of requests. It answers `429` with the
code `rate_limited` and a `Retry-After` header of 10 seconds. A limiter that throws lets the
request through, a session is never counted, and a server of one's own has no binding, so it sets
no limit. The binding counts per Cloudflare location and is not exact, which is enough to stop a
flood. `test/key-requests.test.ts` holds the config to the constants.

## Signing in

Sign-in is Better Auth, with its own tables in the dashboard database.

The page is `/auth` (`APP_PATHS.DASHBOARD_SIGN_IN`), and it is the one page for signing in and
for signing up: a new address gets a workspace of its own. The owner asked on 2026-12-06 for
that address and for wording that covers both ("because is both sign in and register so we
dont confuse the user"), so it is headed "Sign in or create an account". Its tab says "Auth",
like every sign-in page (AGENTS.md), and only a server of one's own with passwords on is headed
"Sign in to" and the name, because nobody signs up there. It was `/sign-in` until then. The site
Worker answers that old address, and `/login` and `/signup`, with a 302 to the app's `/auth`,
and the app's own Worker answers them with a 301 to `/auth`. Both keep the query, so an old link
with `?next=` still lands where it pointed (`WEB_WORKER_MOVED` in `constants/web-worker.ts`).
The site header still says "Sign in" beside "Get started": both open `/auth`.
On our cloud the page says under its form that continuing agrees to the terms and the privacy
policy, with a link to each (`dashboard.signIn.agreement`, since 2026-12-16), because a new
address makes an account there. The sign-in options carry `terms`, true unless the server is one
of one's own (`ports.selfHosted`), since our terms do not govern a server someone else hosts.
`lib/dashboard/auth.ts` builds it and `/v1/auth/*` is its handler. There are three ways in, and
all three end in the same session cookie, `<slug>.session_token`. Over https its name starts
with `__Secure-`. It is `HttpOnly`, set for the API's own host, lasts 30 days
(`DASHBOARD_SESSION_SECONDS`) and is renewed at most once a day while it is used
(`DASHBOARD_SESSION_REFRESH_SECONDS`). The three ways:

| Way in | Switched on by | Notes |
| --- | --- | --- |
| A six-digit code by email | A mail service on the `mail` port, or `AUTH_DEV_CODES=on` on `localhost` with no mail service (`bun run dev:contributor`) | 10 minutes, 5 guesses, stored hashed |
| Google | `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | Callback `<API_URL>/v1/auth/callback/google` |
| GitHub | `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` | Callback `<API_URL>/v1/auth/callback/github` |

There is no password and no separate sign-up: the first time an address is proved, the account is
made. `GET /v1/sign-in/options` tells the page which ways are on. An account with two-factor
authentication on gives a code from its app as well (Two-factor authentication, below).

A server of one's own has a fourth way in, and three things more (Hosting, On a server of one's
own). None of them is on in our cloud:

- **A password.** With `AUTH_PASSWORDS=on` an account that has a password signs in with its
  email and that password (`/v1/auth/sign-in/email`). Nobody can sign up with one: the first
  account is made at setup, on the setup page of a new server (`/setup`, which the sign-in page
  sends every visitor to while the server has no owner) or by the `owner` command
  (`lib/dashboard/setup.ts`, `lib/dashboard/instance.ts`), with the
  password rules of `constants/auth.ts`, and `setInstancePassword` replaces a password and signs
  that account out everywhere. Ten tries in fifteen minutes for one address from one network,
  right or wrong, stop that pair, and thirty from one network stop the network, so someone
  guessing cannot lock the owner out from elsewhere (`passwordAdmitted`, which counts every try
  and gives none back). Since 2026-12-23 a hundred tries for one address from all networks
  together stop that address for the rest of the fifteen minutes
  (`DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS`), so guessing from many networks at once ends too. That
  total does not hold for a network the account signed in from in the last year
  (`DASHBOARD_KNOWN_NETWORK_MS`): it keeps its own ten tries, so strangers cannot keep a person out
  of the network they always sign in from. Such a network is a mark in `auth_verifications`, signed
  with `AUTH_SECRET` and so readable by nobody, written at each sign-in where passwords are on, and
  removed with the account. Setting a new password, with the `password` command or a reset, forgets
  what was counted for the account and starts it afresh (`passwordTriesForgotten`), while the
  thirty tries of a network stay. What is left to a stranger with ten networks or more: a person on
  a network the account never signed in from, a new address from their provider included, waits
  while the guessing goes on, or comes in with a session that is open, with a code by mail, or
  right after the `password` command. `test/dashboard-password-guessing.test.ts` holds all of it.
  The sign-in page shows the
  password field, and only the providers that are switched on. A signed-in person changes their
  own password on the profile page (`components/dashboard/dashboard-profile-password.tsx`,
  `/v1/auth/change-password`): it needs the current one, holds the new one to the same rules
  (`password_weak` otherwise), allows five tries a minute and signs the other sessions out. An
  account with no password, which signs in by code, is told so and shown no form.
- **A forgotten password.** Where passwords are on and the server sends its own mail, the
  sign-in page links to `/reset-password` (`components/dashboard/dashboard-password-reset.tsx`).
  `POST /v1/sign-in/password-reset` with an address answers 202 whether or not it has an
  account, and mails an account a link that works once, for 30 minutes
  (`DASHBOARD_PASSWORD_RESET_LETTER`, drawn like every other letter of the product). The link is
  `<APP_URL>/reset-password?token=<user>.<until>.<signature>`, an HMAC with `AUTH_SECRET` over
  the account, its address, its password as it is stored (`passwordMark`, the hash) and the time
  it ends, so nothing is stored for it. `GET` with the
  token says whose link it is, and `PATCH` with a password that meets the rules sets it
  (`setPassword`, which signs every session of the account out)
  (`lib/dashboard/password-reset.ts`). Because the stored password is part of what is signed, any
  change of it ends every link made before: the one just used, and since 2026-12-23 also the ones
  open when the password was changed on the profile or with the server's `password` command.
  The letter goes out after the answer, so the time a request takes does not say whether an
  address has an account. Three links in fifteen minutes for one address and ten
  from one network. It changes the password and nothing else: an account with two-factor
  authentication still needs its code afterwards. Where the server sends no mail the request
  answers `reset_off`, the page says to ask the owner, and the sign-in page shows no link.
- **Closed sign-ups.** Whether an address nobody invited gets an account is one of the server's
  settings (`serverRowOf` in `lib/dashboard/server.ts`), read at every request for a code and
  every new account. While it says `closed`, a stranger who asks for a code is told the server
  is not open (`sign_ups_closed`), and no code is sent. `AUTH_SIGN_UPS` only says what a new
  server starts with.
- **An invitation link.** A new server sends no mail, so an invitation cannot reach anyone by
  email and no code can either. A member row therefore carries `invitationUrl`, on `members.list`,
  `members.invite` and `members.update`: `<APP_URL>/invitation?token=<workspace>.<member>.<signature>`,
  for an invitation that is waiting and less than seven days old (`DASHBOARD_INVITATION_DAYS`),
  and `null` otherwise. The signature is an HMAC with `AUTH_SECRET` over the workspace, the
  member, the address and the time the invitation was sent, so nothing is stored, sending the
  invitation again replaces the link, and revoking the invitation ends it (Resend and Revoke
  are behind the three dots of its row, and Revoke asks first)
  (`lib/dashboard/invitation.ts`). `GET /v1/sign-in/invitation?token=` says who invited whom to
  what, and `POST` with a password makes the account and accepts the invitation; the page
  (`/invitation`, `components/dashboard/dashboard-invitation.tsx`) then signs the person in. The
  refusals are `invitation_gone` (404), `invitation_expired` (410), `account_exists` (409, for an
  address that has an account: signing in joins the workspace) and `password_weak` (422, with
  what is missing). **Only the owner of the server is given the link, signed in**, and never a
  key: a link makes an account for an address nobody proved, so whoever could mint links could
  sign in as anybody, including someone another workspace on the same server invites later. The
  owner could already set any password with the `password` command.

The page (`components/dashboard/dashboard-sign-in.tsx`) is built from the design system's own
parts, so it follows the saved theme like every other screen:

- Two columns from the `lg` width up: the form on the left under the logo, and on the right the
  homepage's flat panel with the hero's live card on it (`HomepagePanel`, `HomepageHeroCard`), so
  the page a person signs in on looks like the page that sent them there. Below that width only
  the form is drawn. The page is kept bare on purpose: no theme control, no footer and no status.
  The logo is the site's own home link (`HomepageHomeLink`), on this page and on the invitation
  page, so it leads where the home address leads (The home address and a signed-in visitor).
- Google and GitHub are always drawn, above the email field. Pressing one that is not connected
  starts nothing and says so under the buttons. The API still refuses a provider it has no
  credentials for, so the buttons are only the look.
- An error that comes back from a provider (`?error=...`) is a notice above the buttons, and a
  problem with the address or the code sits under its field.
- With local codes on, the note shows the code, the code is filled in and the focus is on
  "Sign in". A filled-in code is only sent by Enter or the button, never by a key pressed in the
  boxes, and a code with an empty box is never sent. After a wrong code the boxes are emptied and
  the note still shows the right one.

What the Worker needs:

| Name | What it is |
| --- | --- |
| `AUTH_SECRET` | At least 32 characters. Signs the cookies and encrypts provider tokens. Without it sign-in is off |
| `API_URL` | The API's own origin, for callbacks and cookies |
| `APP_URL` | The dashboard's origin. It and the origin of `SITE_URL` are the only origins CORS allows and the only places a sign-in may return to (`dashboardWebOrigins`) |
| `SITE_URL` | The site's origin, allowed beside `APP_URL` |
| `COOKIE_DOMAIN` | The domain the API and the site share. Only the two markers are set for it (`<slug>_signed_in`, and `<slug>_two_factor` while a second step waits): the session cookie stays on the API's own host |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Optional. A provider is offered only while both of its values are set |
| `AUTH_DEV_CODES` | `on` shows the email code on the sign-in page, which reads it from `GET /v1/sign-in/dev-code`. It only works on `localhost` and only while no mail service is connected. `bun run dev:contributor` turns it on, and `bun run dev:dashboard` forces it off |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional. The two keys of one Cloudflare Turnstile widget. While both are set, asking for a sign-in code needs a passed check |
| `IP2GEO_API_URL`, `IP2GEO_SECRET_KEY` | Optional. The address of ip2geo (with or without `https://`) and its key. While both are set, a visit is placed by ip2geo |

To use Google or GitHub locally, create an OAuth app at each with the callback above
(`http://localhost:2222/v1/auth/callback/google` and `.../github`), set the four values in the
`local` environment of envless's `server` project and start the API again: a dev server reads
its values from envless each time it starts, and from nowhere else (AGENTS.md, Environment). In
production they are Worker secrets.

Rules the code holds, each with a test in `test/dashboard-auth.test.ts`:

- **Only the ways in we offer answer.** Better Auth brings many more addresses than the product
  uses (a sign-up with a password, a new address for the account, a code that resets a password
  and others). Since 2026-12-23 `/v1/auth/*` answers only what `DASHBOARD_AUTH_OPEN_PATHS` lists,
  and `DASHBOARD_AUTH_PASSWORD_PATHS` where passwords are on (`constants/dashboard-auth.ts`).
  Every other address is a 404 before the library sees it. A code is mailed only to sign in, and
  a provider sign-in that brings an `idToken` of its own is refused (`way_not_offered`), because
  it would pass the state check below. A new provider needs its callback on that list, and
  `test/dashboard-auth-endpoints.test.ts` asks for every address the library has.
- **Only a verified address makes or joins an account.** A provider that says the address is not
  verified is refused, for a new account and for one that exists. That is what stops someone
  taking over an account with an unverified address at a provider.
- **The same verified address is one person**, whichever way they come in, and capitals do not
  matter.
- **A Google or GitHub sign-in ends in the browser that started it.** Better Auth keeps the
  OAuth state in the database and checks a signed cookie of its own on the way back. `auth.ts`
  adds a short cookie of ours when the sign-in starts (`<slug>.oauth_state`, a hash of the
  state, on the sign-in path only) and refuses a callback without it, so the rule does not rest
  on the library alone. Without such a cookie, a link could sign someone into another person's
  account.
- **A signed-in browser changes things only from our own pages.** Any request that is not a read
  and comes with a session must carry the `Origin` of the dashboard or of the site
  (`dashboardWebOrigins`), and the sign-in routes refuse a foreign `Origin` too. API keys are not
  affected.
- **Codes are capped twice**: 5 for one address and 20 from one network in 15 minutes
  (`lib/dashboard/auth-throttle.ts`). A network is an IPv4 address or the /64 of an IPv6 one,
  however it is written (`clientNetworkOf` in `lib/client-network.ts`, which the visits and the
  admin's own caps use too). They stand beside Better Auth's own limit per client address: 5 asks
  and 10 entries a minute, counted in one step in `auth_rate_limits`, whose `key` is unique since
  migration `0055_auth_rate_limit_keys.sql`. Since 1.7 that limit counts an IPv6 client by its
  /64, as the caps here do.
- **A code that could not be sent is an error**, never a silent success. Since 1.5 the library
  catches whatever its sender throws and answers that the code went out, so nothing is decided
  in the sender any more. The caps, a server closed to strangers and missing mail are checked in
  the `before` hook of `auth.ts`, before a code is made (`codeAllowed`). A mail that is refused
  or throws is noted for that request (`unsent`) and answered 502 `mail_failed` once the library
  has answered. `advanced.backgroundTasks` must stay unset: with it the mail would go out after
  the answer, and a failure could no longer be told.
- **A sign-in by code takes the address and the code, and nothing else.** Since 1.7 the library
  also takes a `name` and an `image` from that request when the account is new. The one place a
  person is made, `databaseHooks.user.create.before`, ignores the name there and takes a picture
  only from a sign-in through a provider (`DASHBOARD_AUTH_SOCIAL_PATH` and
  `DASHBOARD_AUTH_RETURN_PATH`), so nobody makes the server fetch an address of their choosing by
  signing up.
- **A code signs in once**, even when it is sent several times at once: since 1.7 the library
  takes the code's row in one statement, and only the first taker gets it.
- **With the bot check on, a code is sent only to a request that passed it.** The owner asked for
  Turnstile on sign-in on 2026-12-05. Asking for a code is the one sign-in request that sends
  mail to an address a stranger typed, so it is the one that is checked. The API does the
  checking, so skipping the page does not skip the check: the `before` hook of `auth.ts` reads
  the token from the `x-bot-check` header and asks the `botCheck` port
  (`lib/dashboard/bot-check.ts`), which asks Cloudflare's siteverify. A missing, forged or spent
  token answers 403 `bot_check_failed`. When Cloudflare cannot be reached the request passes
  and `siteverify_unavailable` is logged, so an outage there locks nobody out, and the caps
  above still hold. The check is on only while `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`
  both have a value. The page learns the site key from the sign-in options (`botCheck`), not
  from its build, so setting the two values switches the check on with no new build, on our
  cloud and on a server of one's own alike. On the page `BotCheck` (`packages/ui`) draws the
  widget, which shows nothing unless Cloudflare wants a click, `useDashboardSignIn` sends the
  token and asks for a new one after every attempt, because a token is taken once, and a submit
  that comes before the token waits for it. Typing the code, Google, GitHub and a password are
  not checked. To try it locally, set Cloudflare's public test keys for the API in envless, in
  the `local` environment of the `server` project (site key `1x00000000000000000000AA`, secret
  `1x0000000000000000000000000000000AA`).
- **The site is told that a browser is signed in, and nothing more.** The marker described below
  is set with the session cookie, lasts as long, is cleared with it and names nobody. It is the
  only one of the two that a page can read.

### Two-factor authentication

The owner asked on 2026-12-06 for two-factor authentication: off by default, turned on by each
person, and required by the owner of a workspace from everyone in it, "so without it nothing would
work". It is an authenticator app (TOTP: six digits, thirty seconds, SHA-1, the kind every app
reads) with ten backup codes. It is a Better Auth plugin of our own
(`lib/dashboard/two-factor-auth.ts`, with `two-factor.ts` and `totp.ts`), not the library's
`twoFactor` plugin: that one guards the password route only, so a code by email, Google or GitHub
would skip it, and it asks for a password to turn on, which our accounts mostly do not have.

- **A session is nobody until the second step.** Every first step (a code by email, Google,
  GitHub, a password) makes its session as before. For an account with two-factor on, that
  session waits: `userOf` returns nobody, so `/v1`, tRPC and MCP answer 401, `/v1/auth/get-session`
  answers `null`, and every other sign-in route answers 403 `two_factor_needed`, apart from
  signing out, the status, the code and the first steps themselves (asking for a code by email,
  signing in with it or with a password, starting Google or GitHub, and a provider's callback),
  so a person who is waiting can start again (`DASHBOARD_TWO_FACTOR_OPEN_PATHS`, and
  `secondStepOwed` for the callbacks). The gate is on the
  session, so a new way in needs nothing of its own. The account's `two_factor_enabled` and the
  session's `two_factor_verified_at` are columns of the sign-in tables (migration 0028).
- **The code comes within ten minutes**, to `POST /v1/auth/two-factor/verify` with `{ code }`: a
  code from the app, or a backup code. A right one replaces the waiting session with a new one
  that carries the stamp, so the token a first step handed out never becomes a signed-in one.
  After ten minutes the waiting session is removed and the answer is 401 `two_factor_expired`.
  `GET /v1/auth/two-factor` says where a browser stands: `signed_out`, `pending` or `signed_in`,
  and for a signed-in person whether it is on, since when, how many backup codes are left,
  whether the sign-in is recent, which of their workspaces require it, and whether the command
  line and MCP ask for the code too (`programs`).
- **Wrong codes are capped**: 5 for one account in 15 minutes and 20 in a day, and 30 from one
  network in 15 minutes (`twoFactorSlot`), beside Better Auth's 20 a minute on the code routes
  under `/two-factor/` (not on the status read). Only a try that is let in counts: a refused one
  is given back at once, so hammering a paused account does not use up its day, and a right code
  gives its try back to the account and to the network. A backup code is checked even while
  codes from the app are paused, with only the network cap in front of it: it is 50 bits, so
  guessing one is hopeless, and it is the owner's way in while someone who passed the first step
  spends the day's tries. The fifth wrong code of a day mails the person, once a day, so a guesser
  who stays under the pause is reported too, because whoever typed it had already passed the
  first step. `.../enable` checks that a setup is waiting before it counts a try.
- **A code works once.** The 30-second step a code matched is claimed in the `throttles`
  collection, so the same code is refused for the rest of its window, and a backup code is
  removed as it is used, under a claim of its own.
- **Turning it on** (`POST /v1/auth/two-factor/setup`, then `.../enable` with the first code) is
  allowed within 15 minutes of signing in only (`sign_in_stale`), so a session left open cannot
  be used to lock its owner out, and the setup lasts an hour. It shows the ten backup codes once,
  signs the person's other sessions out and mails a notice. Turning it off (`.../disable`) and
  making new backup codes (`.../backup-codes`) each take a code from the app or a backup code.
  A setup is refused once one is confirmed, even by a session that has not seen it switched on,
  and backup codes are written as one field (`adjust`), so a used one cannot come back and the
  other fields of the row are left alone.
- **A program's sign-in reads the account.** The token exchange decides whether a workspace that
  requires two-factor lets the person in from their own two-factor row, not from the copy on the
  membership (`twoFactorConfirmed`, read by `grantorOf` in `oauth.ts`), so a copy that has not
  caught up never refuses someone who has it on.
  Turning it off signs the other sessions out and mails a notice, and a used backup code mails
  how many are left. All four letters are in `constants/dashboard-system-mail.ts`.
- **What is stored**: the app's key, sealed with `AUTH_SECRET` (`seal.ts`), and the backup codes
  as HMACs with it, in the `two_factors` collection, one row per person in the workspace `_`.
  Changing `AUTH_SECRET` therefore ends every two-factor setup, one more reason it never changes.
- **The marker cookies.** While a sign-in waits for its code, `opensend_signed_in` is cleared and
  `opensend_two_factor=1` is set for ten minutes beside it (`sessionHintsFor`). The sign-in page
  then asks for the code at once, and the pre-paint redirect keeps the dashboard closed. Neither
  cookie names anybody, and the privacy page lists both.
- **A workspace can require it.** `workspace.edit` (`PATCH /v1/workspace/security`) sets
  `requireTwoFactor` on the workspace row. Only its owner can, signed in, with two-factor on for
  their own account. A member without it then has `account:read` there and nothing more
  (`identity.ts`): every other method answers 403 `forbidden` with the key
  `errors.dashboard.twoFactorRequired`, and the frame shows the lock page instead of the shell.
  That page sets two-factor up in place, offers the person's other workspaces and signing out.
  API keys are not people and keep working, so the rule never stops a program.
  `workspace.inspect` (`GET`) gives the rule and, to an owner or an admin, who in the workspace
  has two-factor on (`twoFactor` on each member row, put right at every request). Both answer a
  signed-in person only and are not tools, so neither a key nor the assistant learns who has no
  second step or switches the rule off.
- **Programs can be asked for the code.** On 2026-12-07 the owner asked that the command line
  and MCP ask for the code too, with access that lasts one hour, as something a person turns on,
  and that turning it on or off take a code. A person with two-factor on turns on "Command line
  and MCP" on the profile page (`POST /v1/auth/two-factor/programs` with `{ on, code }`). From
  then on the consent page of a program sign-in (Signing in a program) asks for a code from the
  app or a backup code before Allow (`confirm` in `GET /v1/oauth/request`, `code` in the
  decision, 422 for a missing or wrong code, 429 past the caps). The key the program gets lasts
  one hour: `expiresAt` on the key row (migration 0031 gives every older key none),
  `expires_in: 3600` in the token answer, and the name
  `<program>, for one hour`. After the hour the key answers 401 with the `WWW-Authenticate`
  challenge, so an MCP client signs in again by itself and the command line says to run `login`
  again. An expired key is removed when it is next used, when the keys are listed and when the
  workspace gets a new hour key, so the API keys page never shows a dead one. The switch takes a
  session, never a key, so no program can turn off what limits it, and turning two-factor off
  ends it. A key that an hour key makes, or a Resend key it enrolls, expires with it, so an hour
  never becomes a key that lasts (`createApiKey` keeps the earlier of the two ends). Keys a
  person makes on the API keys page are not affected, since they are for servers, and neither
  are keys a program was given before the switch was turned on.
- **Losing both the app and the codes.** The backup codes are the way back. Past them, an
  operator turns it off with `resetTwoFactor` on `DashboardAuth`, reached through
  `resetInstanceTwoFactor` in `lib/dashboard/instance.ts`, which also signs the account out
  everywhere and mails the person the same notice as turning it off. On a server of one's own
  that is the `two-factor <email>` command. On our cloud it is the person's page in the admin
  panel, Profile, Security (`POST /users/:id/two-factor/off`, `docs/admin.md`, What it changes),
  since 2026-12-12: the same steps in SQL of the admin's own, recorded, with a letter that says
  the team did it at the person's request (`DASHBOARD_TWO_FACTOR_RESET_LETTER`). That also undoes
  the case of someone who read a person's mailbox for a moment, signed in and turned two-factor
  on with an app of their own.

The screens: the profile page's Two-factor authentication section
(`components/dashboard/dashboard-profile-two-factor.tsx`: set up with a QR code, which is
`QrCode` in `packages/ui`, drawn from `uqr`, then turn off and new backup codes), the code step
of the sign-in page with a switch to a backup code, the lock page
(`dashboard-two-factor-gate.tsx`) and Settings, Security (`dashboard-settings-security.tsx`). The
tests are `test/dashboard-two-factor.test.ts`, and one in `apps/server` for the command.

### The home address and a signed-in visitor

The owner asked on 2026-12-05 for the home address to work as it does in his other product: a
signed-in person who opens `/` lands in the dashboard, and everyone else sees the homepage. Since
2026-12-12 that is the site's `/`, and the dashboard is the root of the app (Hosting, Two apps).
Both apps are static files and the session cookie is `HttpOnly` on the API's host, so a page
cannot see a session. Three small parts do it:

- **A marker cookie.** Whenever a response of `/v1/auth/*` sets the session cookie, `handle` in
  `lib/dashboard/auth.ts` adds a second cookie beside it, `<slug>_signed_in=1`
  (`DASHBOARD_SIGNED_IN_COOKIE`, built by `lib/dashboard/session-hint.ts`). It takes the session
  cookie's own attributes, so it lasts exactly as long, without `HttpOnly`, so that a page can
  read it, and with `Domain=<COOKIE_DOMAIN>`, so that the site on the apex can read what the API
  on `api.` set. A `COOKIE_DOMAIN` that is not a domain name (`localhost`, an IP address) sets no
  `Domain`: the marker then belongs to the API's host, which is also the site's host in local
  development and on a server of one's own. A response that clears the session cookie (signing
  out, a session that is gone) clears the marker too.
- **A redirect before the first paint.** `DASHBOARD_BOOT_REDIRECT`
  (`packages/app/constants/dashboard-root.ts`) is the first part of the pre-paint script in the
  head of the document. On a page load of the site's `/` with the marker, and without
  `noredirect` in the address, it hides the page and replaces the address with the app's root,
  so the homepage is never drawn and Back does not return to it. It runs on a page load only: someone who is
  already reading the site and presses its logo stays on the site.
- **The same script guards the dashboard.** The owner opened a dashboard address without being
  signed in on 2026-12-05, saw the shell with "Cannot reach the API", and asked that this never
  be shown and that the move to sign-in be "the fastest possible". Since then, a page load of
  a page of the dashboard without the marker is replaced by `/auth?next=` and that address
  before anything is painted, and a page load of `/auth` with the marker is replaced by the
  address in `next`, or by `/`, the dashboard's first page. `next` is followed only when it is
  an address of the app other than the sign-in page (`DASHBOARD_SIGN_IN_INTERNAL`), never one
  that starts with `//` and so names another host. Measured that day: the first frame is hidden
  and the second is already the other page.
- **The frame is still the judge.** `DashboardFrame` draws the shell only once the workspace
  has loaded. While it waits it draws the loader alone (`DashboardHydrateFallback`), a refusal
  sends the person to sign-in, and an API that does not answer gives the offline page
  (`SiteOffline`), never the shell. A host that cannot read the API's marker (a wrong
  `COOKIE_DOMAIN`) is not locked out: the sign-in page asks the API for the session, and when there
  is one it sets the marker for its own host (`rememberSignedInHint`) and goes on to `next`. A
  script that opens the dashboard against a demo API has no session to find, so it sets the cookie
  itself before the first load.
- **`?noredirect=1`** (`DASHBOARD_NO_REDIRECT_PARAM`) keeps the homepage for a signed-in person.
  `DASHBOARD_SITE_HREF` is the home address with it. The logo of the sidebar leads there from
  the dashboard's first page, and to that first page from everywhere else in the dashboard. On a
  server of one's own, which has no site, it leads to that first page from there too
  (`brandTargetOf`, Hosting, On a server of one's own).

The marker decides which page opens and nothing else: the API alone says who is signed in.
Whoever has a marker and no session is sent to the dashboard, the API answers that nobody is
signed in, and the frame removes the marker (`DashboardSignedOut`, with `forgetSignedInHint` in
`packages/client/lib/dashboard-auth.ts`) and shows the sign-in page. A stale marker therefore
costs one detour and never loops. The privacy page lists the cookie
(`site.privacy.cookiesSignedIn`).

It needs the address the API trusts. Locally that is `http://localhost:1111`. The dev server
also answers on `http://127.0.0.1:1111`, which is the address Vite prints, but the API allows only
the origins in `APP_URL` and `SITE_URL` (`dashboardWebOrigins`), so on that address nobody can sign
in and nothing is redirected.

### People, workspaces and roles

A person can be in several workspaces. `lib/dashboard/membership.ts` holds the rules:

- The first time a person arrives with no workspace, one is made for them (`ensureHome`) on the
  plan in `ports.firstPlan` (Free on our cloud, `self_hosted` on a server of one's own), and they
  own it. Its id comes from the person's id, so making it twice is harmless. It starts with a name
  made from the person's and with `named: false`, and the dashboard asks its owner for a real name
  before anything else (A workspace's name and picture, below).
- Sending an invitation again (`members.update` with `resend`) mails it again and starts its
  seven days anew. While mail is connected, invitation mail is limited to 3 a day for one address,
  whichever workspace sends it, and 20 a day from one workspace, resends counted; past either,
  `members.invite` and a resend answer 429 `rate_limited`, name the limit and change nothing.
- An invitation is a member row with an email address and no person. When that address signs in,
  or the next time they open the dashboard, the row becomes theirs (`acceptInvitations`). Someone
  who arrives through an invitation gets no workspace of their own until they need one.
- Withdrawing an invitation that is still open (`members.remove` on it) emails the invited
  address that it was withdrawn, by whom, and that nothing else changed (`invitation_withdrawn`,
  Billing, Emails about a plan and its limits). An invitation that ran out tells nobody.
- Each member row also holds which letters about the plan its person gets from that workspace
  (`notices`), which they change themselves on the profile page (Billing, Emails about a plan
  and its limits).
- The dashboard says which workspace it has open with the `x-workspace` header, kept in the
  browser. The API checks it against the person's memberships on every request and falls back to
  their first workspace, so the header can never open a workspace the person is not in.
- Membership is read on every request. Removing someone, or changing their role, takes effect on
  their next click and on a request of theirs that is still arriving (The API group), and signs out
  the programs they allowed there unless their role may still make keys (Signing in a program). A
  member who was removed stays removed: what a request already under way writes back about them only
  replaces a row that is still there (`replace`, Storage).
- No method reads or changes anything of another workspace, whatever id it is given.
  `test/other-workspace.test.ts` calls every method of the list as the owner of a second
  workspace, with the ids of the first, and holds each answer to what it is when the first one is
  not there at all, so a new method is checked the day it is listed.

The role of a member row gives the person's scopes in that workspace (`DASHBOARD_ROLE_SCOPES` in
`constants/dashboard.ts`):

| Role | May do |
| --- | --- |
| `owner` | Every scope (`DASHBOARD_ALL_SCOPES`). Only the owner closes the workspace (`workspace.close`) and turns required two-factor authentication on or off (`workspace.edit`) |
| `admin` | Every scope |
| `member` | Every read scope (`DASHBOARD_READ_SCOPES`), `emails:send`, and the write scopes of emails, broadcasts, audiences, templates, automations, events and images. None for domains, API keys, webhooks, suppressions, imports or the workspace (its settings, members and plan) |
| `viewer` | Every read scope |

`account.get` returns the person and their workspaces, each with its picture, and the sidebar's
switcher is drawn from it.

### Your account

A person changes the address they sign in with, or deletes their account, on their profile page.
The owner asked for both on 2026-12-11. How each works below was not his words: he was told of it.
All three methods answer a signed-in person only (`person: true`): a key is not a person, so they
are in neither the SDK nor the tools, and a key gets 403.

- **A new address** (`account.edit`, then `account.verify`, `lib/dashboard/account-email.ts`).
  `account.edit` takes the new address, and a two-factor code while two-factor authentication is
  on, and mails six digits to the new address (`DASHBOARD_EMAIL_CODE_LETTER`). The code is a signature
  of the person, the address and the ten-minute window it was made in (`emailCodeFor`, made with
  `AUTH_SECRET`), so it works in that window and the next, and only for that person and that
  address. Since 2026-12-23 a mark of each code that was mailed is kept in `throttles` (a hash of
  the person and the address with the window, never the code), for a day at most. A code works
  only while its mark is there, and using it takes the mark away, so a code nobody was mailed is
  worth nothing and one that was used is spent. `account.verify` takes the address and the code, moves
  the sign-in there (`changeEmail` in `lib/dashboard/auth.ts`), writes the address into every
  member row of the person, and tells the old address (`DASHBOARD_EMAIL_CHANGED_LETTER`). Sessions
  stay signed in, and signing in with the old address afterwards makes a new, empty account.
  Refused: the address it already has (`email_same`), one another account signs in with
  (`email_taken`, checked again when the code comes back), a wrong or old code (`email_code`),
  more than five codes an hour for one person or one address, or more than five tries in a
  window (`email_codes`, counted in `throttles`), a missing or wrong two-factor code
  (`two_factor_code`), no mail service (`account_mail_off`) and a mail service that refused the
  letter (`email_undelivered`).
- **Deleting it** (`account.remove`, `DELETE /v1/account?confirm=`, `lib/dashboard/account-remove.ts`).
  It takes the address the account signs in with as `confirm` (`account_confirm` otherwise), and a
  two-factor code while it is on (`two_factor_code` when it is missing or wrong). It is refused
  while the person owns a workspace another active member works in
  (`account_shared`) or one on a paid plan (`account_paid`), and on a server of one's own for the
  owner of the server (`account_server`). Otherwise it closes every workspace the person
  owns alone, with the same steps as `workspace.close` (`wipeWorkspace`), removes their
  member rows everywhere else, their visits, activity, chats, orders for workspaces and OAuth grants
  (`DASHBOARD_ACCOUNT_PERSONAL`, one statement each with `removeMatching`), the product's own mail
  sent to the address with everything that came back about it (`forgetSystemMail`), their picture, and
  their sign-in with its sessions, provider links, password and two-factor keys (`removePerson`),
  and mails `DASHBOARD_ACCOUNT_DELETED_LETTER`. The keys of the programs they allowed go with them
  (`personId`, Signing in a program). A key they made by hand belongs to its workspace and records
  no person, so in a workspace they leave it stays until someone there revokes it. The dashboard
  signs the browser out afterwards and opens the sign-in page.

`apps/api/test/dashboard-account.test.ts` covers both on both stores.

### Visits

A visit is one page of the product opened in a browser: a page of the site, the docs, the blog,
the sign-in pages or the dashboard. The API records it, on our cloud only, with everything that
can be known about it, and the admin panel reads it (`docs/admin.md`, Visits). The owner asked for
visits on 2026-12-11, first as signed-in visits to the dashboard and the same day as visits
everywhere, located with ip2geo, holding "all the data, device data, location and everything",
each one viewable from the list, and related to the accounts. The shape below follows the visits
of his `website` project. How a page is told from another, the bot rules and what is left out
were not his words: he was told of them.

- **The beacon.** `useVisitBeacon` (`packages/app/hooks/use-visit-beacon.ts`) runs in
  `DashboardRootLayout`, the root of both apps, and sends one visit each time the path changes:
  the first page of a load and every page opened inside the app after it. `sendVisit`
  (`packages/client/lib/visits.ts`) posts it to `POST /v1/visits` as `text/plain`, so the browser
  sends no preflight, with the cookies of the API, and does not wait for an answer. It runs in an
  effect, so a page rendered at build time holds none of it. The admin panel has its own root and
  sends nothing.
- **What the browser sends** (`visitOf` in `packages/app/lib/visit-beacon.ts`): the path, whether
  it is the first page of the load, on the first page the referrer and the campaign tags of the
  query, on every other page the page before it, and on every page the query, the title and the
  host. Then the browser: its language and all its languages, its time zone and the offset of its
  clock, the size of the screen and the window, the pixel ratio and colour depth, the orientation,
  the touch points, the processor cores and memory it reports, whether it prefers a dark scheme
  or less motion, whether it runs as an installed app, whether cookies are on, Do Not Track and
  Global Privacy Control, whether it is online, the kind, speed and round trip of its connection
  and whether it saves data, and whether a program drives it (`navigator.webdriver`). On the
  first page it adds how the page was opened (`navigate`, `reload`, `back_forward`; later pages
  say `route`), the protocol, and the time to the first byte, to the page being ready and to the
  page being loaded. A Chromium browser adds its client hints: the brands with their versions,
  whether it calls itself mobile, the platform and its version, the model, the architecture and
  the bitness (`navigator.userAgentData`, the high-entropy ones asked once and waited for 300 ms
  at most). Each visit carries two random ids, one for the tab and one for the page view
  (`packages/app/lib/page-ids.ts`), which live in memory only and tie a visit to the activity of
  the same page (Activity, below). Nothing is stored in the browser for it.
- **The route** (`dashboard-group.ts`, before the layer that reads keys and sessions). It answers
  only the site and the app (`dashboardWebOrigins`), and 403 `origin_refused` to anything else.
  The body is checked by `visitInput` (`lib/dashboard/visits.ts`, 16 KB at most): a path that does
  not start with a slash or a value out of range answers 422 and names the field. A good visit
  answers 204 at once and is written after the answer (`waitUntil`). It is not a method and not
  a tool: a visitor's browser sends it, as it sends the contact form (AGENTS.md, rule 12).
- **What a visit holds** (`DashboardVisitRow`, `recordVisit`):
  - the page: the path without its query or hash, which part it is on (`visitSurfaceOf`: `site`,
    `docs`, `blog`, `sign-in` or `dashboard`, from `APP_PATHS`; a page sent from the app's own
    address is the dashboard's, and where the hosts cannot be told apart a path is the
    dashboard's when the site has no page by that name, `DASHBOARD_VISIT_APP_PATHS`, the old
    `/dashboard` addresses included), the referrer as origin and path
    with its host (`www.` taken off), the page before it, and on the first page `utm_source`
    (or `ref`), `utm_medium`, `utm_campaign`, `utm_term` and `utm_content`. Since 2026-12-12,
    when the owner asked for "all the details, browser, path, url queries, device, timezone and
    everything that we might get", the query is kept too, in `query`, with the value of every
    parameter whose name reads like a secret replaced by `[hidden]` (`dashboardActivityQuery` in
    `constants/dashboard-activity.ts`: a key, a token, a code, a password, a secret, a state, a
    signature and their kin, but not a plain code such as `countryCode` or `errorCode`,
    `DASHBOARD_ACTIVITY_PLAIN_NAMES`), so the token of an invitation or a password reset and the
    code of a setup never reach a visit. A value that is itself an address, such as the page to
    go back to in `next`, has its own query hidden the same way, three deep
    (`DASHBOARD_ACTIVITY_QUERY_DEPTH`, since 2026-12-23). The title and the host of the page come
    with it;
  - the network: the address from `cf-connecting-ip`, and its place (`visit-place.ts`). ip2geo
    (`IP2GEO_API_URL`, `IP2GEO_SECRET_KEY`, its `/convert` with the key in `x-api-key`, 2.5
    seconds at most) gives the country, region, city, postal code, coordinates, time zone,
    continent, network (ASN) and whether it is in the EU. Its answer is remembered in the
    isolate for six hours, a failure for five minutes, and an address of a private network is
    never asked about. A network of Kosovo that ip2geo files under Serbia or Albania is placed in
    Kosovo, as the owner's `website` did. While ip2geo is not connected or cannot answer, the
    place comes from what Cloudflare says about the request (`request.cf`), and `placeSource`
    says which one it was (`ip2geo`, `edge` or none);
  - the device: the browser's string (512 characters), the kinds of browser, system and device
    (`dashboardVisitClient`), and the names and versions of the browser, the engine and the
    system, the maker and model of the device and its processor, read by ua-parser-js 1.x (MIT,
    loaded only when a visit is written). Since 2026-12-12 also everything the browser sends
    about itself (above, `visitSignalsOf`, each value checked and cut to its length), and what
    Cloudflare says about the connection (`edgeDetailsOf`): the data centre that answered
    (`colo`), the versions of HTTP and TLS, the round trip it measured, and the browser's
    `Accept-Language`. A `dnt` or `sec-gpc` header counts when the browser itself said nothing.
    Migration `0044_activity.sql` gave the visits kept before then each of these fields as `null`;
  - the person: the signed-in account, read with `auth.userOf`, so a sign-in that still waits for
    its two-factor code is nobody. A visit of a signed-in person is also written to their
    activity as a `page` event that names the visit (Activity, below);
  - bots: a browser string that names a bot or a script (`DASHBOARD_VISIT_BOT_SIGNATURES`, the
    owner's list from `website`), a browser driven by a program, or a network of a hosting
    company (`DASHBOARD_VISIT_HOSTING_NETWORKS`, `DASHBOARD_VISIT_DATACENTER_NAME`, but never the
    relays that hide people, such as iCloud Private Relay or WARP) marks the visit `isBot`, with
    `bot` and `botReason`. Bots are kept, and the admin shows people unless asked for bots.
- **Where it lives.** The collection `visits`, under the scope `_`, one row per page. Migration
  `0038_visit_networks.sql` indexes the address (`dashboard_rows_visit_network`), so the visits
  and the accounts of one network are found without walking the others.
- **Limits.** One network is kept to 120 pages a minute (`DASHBOARD_VISIT_PER_NETWORK`, counted
  in `throttles`), and since 2026-12-23 the visits of everybody to 50,000,000 characters a day
  (`DASHBOARD_VISIT_DAY_CHARACTERS`), because anyone may post one and many networks can post at once.
  Past either, and while the database is nearly full (What the plan allows, What a free workspace may
  write), the route still answers 204 and writes nothing.
- **How long.** `DASHBOARD_VISIT_KEEP_MS`, 365 days: a rule in `DASHBOARD_HOUSEKEEPING`, so the
  schedule removes older ones, and the privacy page prints the rule from that list. The privacy
  page says what a visit holds (`site.privacy.visits*`) and names ip2geo among the services that
  get data. Change them together.
- **It never fails a page.** A visit that cannot be written is logged as `visit_unrecorded`, and
  an ip2geo that cannot answer as `visit_place_unavailable`.
- **A server of one's own records nothing** (`ports.selfHosted`), and still answers 204.
- **It outlives nothing but its year.** Closing a workspace leaves visits alone, because they are
  not in it. Removing an account removes its visits (`$.userId`): a visit of nobody in particular
  stays, since it names nobody.

`apps/api/test/dashboard-visits.test.ts` covers all of it on both stores.

### Activity

The activity of a person is everything they do while signed in, kept with their account. The
owner asked for it on 2026-12-12: "every action the user does to be recorded with all its data,
what it did and where and to what", for example a page opened or a button clicked, never rotated,
"we collect everything so we get as much data as possible", and shown in the admin as a tab of the
person with a paged table where an event opens on its own (`docs/admin.md`, Activity). What an
event holds, which kinds there are, what is hidden and that it goes with the account were not his
words: he was told of them.

- **Five kinds** (`DASHBOARD_ACTIVITY_KINDS`): `page`, a page opened, written by the visit itself
  (Visits, above) with the visit's id; `query`, the query of the page changed without leaving it
  (a search, a filter, a sort, a tab, a page of a list, all of which live in the address); `click`,
  a click on a link, a button, a tab, a menu item, an option, a switch, a box or a summary;
  `submit`, a form sent; and `action`, a method that changes something, run for the person.
- **The tracker** (`installActivityTracker` in `packages/app/lib/activity-tracker.ts`, mounted by
  `useActivityTracker` in `DashboardRootLayout` beside the visit beacon). It listens to clicks and
  form submits on the whole document, and to changes of the query. It runs only while the
  browser holds the signed-in cookie, queues the events, and sends them every five seconds, at
  twenty, and when the tab is hidden or closed (`sendActivity` in
  `packages/client/lib/activity.ts`, `POST /v1/activity`, `text/plain`, `keepalive`), with the
  workspace the dashboard has open. For a click it sends the element's tag, role, label (its
  `aria-label`, its title, the element it is labelled by, or its text, 160 characters at most),
  the `href` of a link, its name, id and type, where on the screen it was, the button and the keys
  held, and, read just after the click, whether a box or a switch is on. For a form it sends its
  name or the label of the button that sent it, and the names of its fields. It never reads the
  value of a field.
- **The route** (`dashboard-group.ts`, like the visits). It answers only the site and the app,
  403 `origin_refused` to anything else, and checks the batch with `activityInput`
  (`lib/dashboard/activity.ts`): 64 KB, 1 to 50 events, only `query`, `click` and `submit` from a
  browser, every value to its length, a path that starts with a slash. Anything else answers 422
  and names the field. A good batch answers 204 at once and is written after the answer. Nobody
  signed in, a server of one's own, more than 120 batches a minute from one person
  (`DASHBOARD_ACTIVITY_PER_USER`) or more than 5,000,000 characters a day
  (`DASHBOARD_ACTIVITY_DAY_CHARACTERS`) answers 204 and writes nothing. The workspace sent is kept only
  when the person is in it, and otherwise their first one is. A time from the browser ahead of the
  API's clock is set to now, and one more than ten minutes behind it to ten minutes ago. The time
  it gave is kept in `clientAt`. It is not a method and not a tool (AGENTS.md, rule 12).
- **Actions** (`noteAction` in `lib/dashboard/activity-record.ts`, called by `runDashboardMethod`,
  which every surface runs a method through). After a method whose effect is not `read` runs, or
  is refused, it writes one `action` event, deferred with `waitUntil`: the method's name, the
  input as it was sent (`activityDataOf`: every value whose name reads like a secret replaced by
  `[hidden]`, text over 2,000 characters and lists over 50 entries cut, six levels deep at most,
  32 KB at most or a second, smaller cut), the id and kind of what it returned or was done to, the
  outcome (`done`, `refused` with its code and message, or `failed`), how long it took, the key and
  its name, the role and the mode. The way in comes from the address (`activityWayOf`):
  `dashboard` for tRPC, `mcp` for MCP and `api` for the rest. An action is kept for a person
  only: a session, or a key that a person made by allowing a program in the browser, which now
  carries `personId` (the OAuth token exchange in `lib/dashboard/oauth.ts`). A key made in the
  dashboard for an app is nobody, and its calls stay in the request logs. A read is never an
  action: what a person looked at is in their pages and queries, and what a key read is in the
  logs. `account.remove` is not written when it succeeds, so nothing of a deleted account is
  left behind by its own deletion.
- **What every event holds** (`DashboardActivityRow`): the person, the kind, a name (the label, the
  page or the method), the workspace they had open, the page with its hidden query and title,
  the part of the product, the way in, the element (`target`), what it was done to (`subjectId`),
  the outcome, the details, the visit, page view and tab ids, the order in the tab, the browser's
  time, and where it came from: the address, the country, region, city and time zone Cloudflare
  gives, the network's name, the browser's string and its kinds of browser, system and device.
- **Where it lives.** The collection `activity`, under the scope `_` like the visits, so closing a
  workspace leaves a person's history alone. Migration `0044_activity.sql` indexes it by person
  and time (`dashboard_rows_activity_user`), which the admin reads along.
- **How long.** No rule in `DASHBOARD_HOUSEKEEPING`: activity is never removed by age. Deleting an
  account removes it (`DASHBOARD_ACCOUNT_PERSONAL`).
- **A server of one's own records nothing**, as with visits.
- **It never fails a call or a page.** A batch or an action that cannot be written is logged as
  `activity_unrecorded` or `activity_action_unrecorded` and goes no further.
- The privacy page says what activity holds (`site.privacy.activity*`). Change them together.
  On 2026-12-17 the owner chose to keep all of it ("we want to keep as much of a data now"), so
  the privacy page and the terms say it wherever it matters: an action keeps the values given,
  such as a contact, a template or an email with the first 2,000 characters of each file in
  Base64, and the question to the assistant with the start of its files (`ask.send` changes
  something, so it is an action); the admin sees all of it; and it outlives a removed contact
  and a closed workspace until the account is deleted (`site.privacy.teamSee`,
  `workspaceSent`, `removingOne`, `removingAll`, `activityActions`, `site.terms.closingGone`,
  `site.ask.answerFiles` and `site.emailApi.filesA`).

`apps/api/test/dashboard-activity.test.ts` covers the route, the actions and what is hidden on both
stores.

### More workspaces, and a workspace's name and picture

The owner asked for all of this on 2026-12-10: more than one workspace for a person, made in a
dialog that walks through the steps, the same steps at a first sign-in (the name required, the
picture optional), and a name and a picture that can be changed afterwards, for a workspace and
for a person.

- `workspace.create` (`POST /v1/workspace`, `lib/dashboard/workspace-create.ts`) makes another
  workspace, owned by whoever asks. It answers a signed-in person only, in any role and in any
  workspace, and is not a tool: a key belongs to one workspace and can own none. Its answer is
  `id`, `workspace` and `checkout`. `workspace` is the entry `account.get` lists for a workspace
  when one was made, and the dashboard then sends its id in `x-workspace`.
- **One person has one free workspace, and every other one is paid for before it exists.** The
  owner set both halves on 2026-12-10: "no more free workspace, one is free, other requires paid to
  be created" and "they cannot create that, it requires them to pay for it directly". While a
  person owns no workspace on the free plan, `workspace.create` makes one on it and answers it with
  `checkout: null`. The free ones are counted again once it is stored, and it is taken away when it
  is the second, so a burst of requests opens one at most. Once they own one, it needs `planId` (and
  takes `interval`): without it the
  answer is 403 `workspace_limit`, and with it the billing port has to sell that plan
  (`billing_off`, `plan_unsold` otherwise). Then nothing is made. The method writes an order, a
  row of the collection `workspace_orders` with the id the workspace will have, the name, the
  picture as it was sent, the plan, and who asked, opens a checkout for that id, and answers
  `workspace: null` with the checkout's address in `checkout`. A workspace a person was only
  invited to does not count. A server of one's own sells nothing and sets no number: every
  workspace there is on its one plan.
- The workspace is made by the payment. `POST /webhooks/polar` calls `settleBillingChange`
  (`lib/dashboard/workspace-orders.ts`): when the event says a subscription is active and an
  order has the customer's id, the workspace and its owner are written from the order, with the
  picture, on the plan that was paid, and the order is removed. Then the event is applied as
  for any workspace (Billing). The order is looked for first and the member row has the id the
  order chose, so the same event twice, or a second attempt after a failed one, ends in the same
  rows. An event that is not a payment makes nothing.
- One person has one order at a time. Asking again before paying keeps the id and replaces the
  name, the picture and the plan, so an abandoned checkout leaves one small row and is taken up
  again by the next attempt. An order whose workspace already exists is dropped and never used
  again. The checkout returns to the app's `/?workspace=<id>&paid=1` (`DASHBOARD_WORKSPACE_PARAM`,
  `DASHBOARD_WORKSPACE_PAID_PARAM`), and only `paid` makes the dashboard wait for a workspace it
  does not list yet.
- **An order that is never paid goes after seven days** (`DASHBOARD_ORDER_KEEP_DAYS`): the
  housekeeping of the minute job removes it, counted from the last time it was asked for, since
  asking again dates it anew (`workspace_orders` is in `DASHBOARD_HOUSEKEEPING`, and migration
  `0045_member_notices.sql` puts it in the index by age). The person can order again at any time,
  and gets a new id then.
- **A payment that comes after its order went still makes the workspace.** The checkout of an
  order carries what is needed in its metadata (`orderUserId`, `orderMemberId`, `orderName`,
  `DASHBOARD_BILLING_ORDER_KEYS`), and the payment provider copies a checkout's metadata to the
  subscription it makes, so every event about it carries them too (`orderOfMetadata` in
  `billing-polar.ts` reads them into `order` on the change). When no order and no workspace has
  the id, `openOrderedWorkspace` makes the workspace from them, on the plan that was paid, owned
  by that person with the name and address of their other member rows, and without the picture,
  which only the order held. A person who has no member row left (an account that was deleted)
  gets nothing made, and `billing_order_orphaned` is logged. An event about a workspace that
  exists, or one without those values, goes on as before.
- The plan `none` is `DASHBOARD_UNPAID_PLAN` (`constants/dashboard-defaults.ts`): the name "No
  plan" and every limit 0, so nothing is sent and nothing is added in such a workspace, by a key
  as well (`stopsAtLimit` holds for it). It is where a paid workspace lands when its plan ends
  and its owner already has a free one: `changeBilling` gives it `none` then, and the free
  plan otherwise, so nobody keeps two free workspaces by paying for one month. A signed-in
  person in it holds only `DASHBOARD_UNPAID_SCOPES` (the account, the workspace itself and so
  the billing methods and `workspace.close`, and the method list) and is refused the rest with
  `DASHBOARD_PLAN_LOCK`, "This workspace has no plan" (`lib/dashboard/identity.ts`, the same
  place as the two-factor lock, which comes first). `workspace.close` closes it, since it is on
  no paid plan, and paying for a plan again opens it.
- **The free plan has no teammates** (the owner: "the free plan has no team members, please
  make sure to check those everywhere", and, asked what happens to a team when a plan ends, "we
  lock that second workspace and remove the members"). Its limit of members is 1, so
  `members.invite` answers `member_limit` there, and an invitation is accepted only while the
  plan has a free seat (`seatFree` in `lib/dashboard/membership.ts`). When a subscription is
  over, `changeBilling` removes every member row of the workspace but the owner's, the
  open invitations with them: a first workspace falls to free and is the owner's alone again,
  and a second one is locked on `none` as well. Someone removed this way gets a workspace of
  their own at their next request, as anyone with no workspace does.
- Over means over. The reader (`lib/dashboard/billing-polar.ts`) marks a change `ended` for the
  event `subscription.revoked` and for the statuses `canceled` and `unpaid`, and only an ended
  change removes anybody. A renewal that failed and is being tried again (`past_due`), a pause
  and a trial that ran out take the plan away as before and keep the team, so a card that
  expired does not cost a customer their teammates: on a first workspace they go on working
  within the free limits, on a second one they are locked out with everyone else, and either
  way they are there again when the payment succeeds. That line is mine and not the owner's
  words; removing at the first failed payment is one condition in `changeBilling`.
- The dashboard asks for the plan as a third step of the dialog, only when the person already
  owns a free workspace (it reads `plan` on the workspaces of `account.get`):
  `dashboard-workspace-plan.tsx` lists the paid plans the billing port sells, by the month or
  the year, and the last button reads Continue to payment and leaves for the checkout page.
  Back from it, `use-dashboard-arriving-workspace.ts` reads the id in the address and
  `DashboardFrame` draws `dashboard-workspace-arriving.tsx` ("Your new workspace is on its
  way") in place of the dashboard. It asks `account.get` every four seconds, and when the
  workspace is listed it is chosen, the address is cleaned and a toast says so. The screen has
  a way back to the workspace the person was in: whoever takes it is still watched for, for
  fifteen minutes, and a toast says when the workspace is in the menu. The app's root sends on
  to the first screen and keeps the query string (`app/dashboard/index.tsx`).
- While a workspace is on `none`, `DashboardFrame` draws `dashboard-plan-gate.tsx` in place of
  the dashboard: a plan choice for its owner that goes through `billing.checkout`, a line for
  anyone else, the person's other workspaces, and Close this workspace. It asks for the
  workspace every four seconds and gives way by itself when the payment has arrived. The
  workspace menu captions such a workspace "Needs a plan".
- The Team tab says "The free plan is for you alone. Teammates come with a paid plan." and
  offers See plans in place of Invite. The paid plans have no limit on seats since 2026-12-22.
  Where a plan has one (a server of one's own whose owner set it, or a plan agreed by hand), Invite
  is off while every seat is taken. The pricing page says "No team members" for the free plan and
  "Unlimited team members" for the others.
- A workspace row holds `named` and `image` (migration `0032_workspace_identity.sql` gives every
  older row `named: true` and no picture). `workspace.get` answers both. `named` is `false` only
  on a workspace `ensureHome` made and nobody has named: `workspace.update` with a `name` makes it
  `true`, and so does the setup of a server of one's own, which names the first workspace after
  the company. A workspace made with `workspace.create` is named from the start.
- A picture reaches the API as the content of a square WebP file in Base64, at most
  `PICTURE_EDGE` (256) pixels a side and `PICTURE_MAX_OUTPUT_BYTES` (64 KB), in the `image` field
  of `workspace.update`, `workspace.create` and `account.update`; `null` removes it.
  `lib/dashboard/pictures.ts` reads the kind and the size from the file itself and refuses
  anything else with 422 and the rule (`DASHBOARD_PICTURE_MESSAGE`). The file goes to the same
  storage as the copies of email images (`ports.files`) under a key of the same shape, made from
  whose picture it is and what is in it, so the same picture twice is one file and a new picture
  has a new address. It is served from `/v1/files/`, and the file it replaces is removed. With no
  storage connected the answer is `images_off`. A picture is not a row of the image library.
- `account.update` (`PATCH /v1/account`) changes the name and the picture of the person asking.
  It answers a signed-in person only and is not a tool, because a key is not a person. The name
  and the picture live in the sign-in tables, so the method writes them through `people` on the
  context, which is the sign-in layer's `updateUser`, and then gives the person's member row in
  every workspace the new name.
- A picture from Google or GitHub is copied too, never linked where it is (the owner's rule of
  2026-12-12: every picture the product shows comes from our own storage). When a sign-in makes
  the account, `databaseHooks.user.create.before` in `lib/dashboard/auth.ts` downloads the
  picture through `ports.download`, with every check an email image passes, and stores it like an
  upload, under a key made from the address and what is in it (`copiedPicture` in
  `lib/dashboard/pictures.ts`). An account made before that day still holding an address of
  Google or GitHub has it copied the same way on its next request (`userOf`), and the copy is
  written back, so it is fetched once. A picture that cannot be fetched, or that has no storage
  to go to, is left out, and the person has none until they upload one. Nothing hands out another
  company's address: every person `userOf`, `userById` and the rest answer passes `ownPictureOf`,
  which keeps a picture only when its path is one of our files (`/v1/files/<key>`) and builds the
  address again on `API_URL`. So a picture saved by a local run, which shares this database and
  writes `localhost`, or under an earlier address of the API, is shown from the current one, and
  `updateUser` copies any other address before it stores it. `test/dashboard-auth.test.ts`
  covers the copy at sign-in, the copy of an older picture, one that cannot be fetched and a
  file of ours under another address of ours.
- The first-sign-in screen is `components/dashboard/dashboard-welcome.tsx`. `DashboardFrame`
  draws it in place of the dashboard while the open workspace is not named and the person is its
  owner, so it comes before every dashboard page, the one that allows a program in included.
  Nobody else is asked: a person who arrives through an invitation sees the workspace as it is.
- The steps are one component and one hook (`dashboard-workspace-steps.tsx`,
  `use-dashboard-workspace-steps.ts`): the name, then the picture. The welcome screen and the
  dialog behind Create workspace in the workspace menu
  (`dashboard-workspace-create-dialog.tsx`) both draw them, the first saving with
  `workspace.update` and the second with `workspace.create`. Enter moves on at every step.
- A picture is chosen with `PictureField` and cropped in `ImageCropDialog`, both in
  `packages/ui` and both taken from the platform's own code (`docs/design-system.md`, Pictures).
  The browser does the work: any image up to 100 MB is read, cropped to a square, drawn at 256
  pixels and written as WebP, at a lower quality until it fits, so what is uploaded is a few
  kilobytes whatever was chosen. A browser that cannot write WebP from a canvas (Safari) loads
  an encoder for it (`lib/image-webp-codec.ts`, the package `@jsquash/webp`), and only then.
- An email image is not touched by any of this: it is kept in the format it came in, because
  some mail apps draw no WebP.

`test/dashboard-workspaces.test.ts` covers this section on both stores: the first sign-in and
its name, pictures, the order and the payment that makes the workspace, the lock of a workspace
with no plan, the end of a plan and the teammates, an invitation with no seat, and a server of
one's own.

The free plan's numbers (100 emails of each kind a month, one domain, one seat and the rest)
are one constant, `DASHBOARD_FREE_PLAN` in `constants/dashboard-defaults.ts`, and the owner
set them (Billing).

### Closing a workspace

`workspace.close` (`DELETE /v1/workspace?confirm=<its name>`, `lib/dashboard/workspace-close.ts`)
removes a workspace for good. The rules, in the order they are checked:

- Only its owner can, and only signed in. A key is refused whatever its access, so a leaked key
  cannot wipe a workspace, and the method is not offered as a tool to an agent or the assistant.
  Like `server.update` (Hosting, On a server of one's own), it is closed to programs on purpose
  (rule 12 in `AGENTS.md`).
- `confirm` has to be the workspace's name exactly (`workspace_name` otherwise). The dashboard
  asks the person to type it.
- A workspace on a paid plan is refused (`workspace_paid`) until the plan is cancelled on the
  billing page, so nobody keeps paying for a workspace that is gone. "Paid" means any plan but
  the one a new workspace gets (`ports.firstPlan`: Free on our cloud, `self_hosted` on a
  server of one's own) and `none`, the plan of a workspace whose paid plan has ended (More
  workspaces). It also means a plan on hold: while a failed payment is tried again the workspace
  has the limits of Free, but the subscription is alive and could still be charged
  (`workspacePaid`). Deleting an account asks the same question of each workspace it would take.
- Then its domains are removed the way `domains.remove` removes them (on the platform too), the
  platform link is released (`release` in `lib/dashboard/platform.ts` deletes the workspace's
  profile on the platform, and a profile already gone counts as deleted, or under the shared
  tenancy the webhook its link made) and every row with its id goes in one statement
  (`removeWorkspace` on the store). If the platform cannot be reached nothing is removed.

Its members lose it on their next request, and its picture and the files of its image library
(`removeImagesOf`), held emails (`removeHeldFilesOf`) and received mail (`removeInboundFilesOf`,
The platform, The files of received mail) are removed from storage. The owner
is not left without a workspace when it was their only one: the next request makes their home
workspace again, empty, unnamed and on the starter plan, so the dashboard asks for its name. It
has the same id as before, so a new platform link is given a key of its own (the link's creation
time is part of the key the platform uses to recognise a repeated request).

## Methods

A method is declared once:

```ts
export const domainsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.DOMAINS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Add domain',
  description:
    'Adds a domain to the workspace and returns the DNS records to publish before it can send.',
  ask: 'Add updates.example.com in us-east-1.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.DOMAINS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_DOMAINS },
  input: domainCreateInput,
  output: domainView,
  sample: { name: 'updates.example.com', region: DASHBOARD_REGIONS.US_EAST_1 },
  run: createDomain,
})
```

`runDashboardMethod` is the only way a method runs, whatever asked for it. It refuses a caller
with no identity, refuses one without the scope, parses the input, runs the function and checks the
output against its schema. A method that is not a read is noted for Activity (`noteAction`). After
a method that saves a template, a broadcast or an automation it also notes the image addresses of
what was saved (The email API, Image hosting). From the list in
`lib/dashboard/methods.ts` the group builds:

| Surface | Where | Built by |
| --- | --- | --- |
| REST | `POST /v1/domains` and the rest | `routes/dashboard/rest.ts` |
| tRPC | `domains.create`, for the web app | `trpc/dashboard/index.ts` |
| OpenAPI 3.1 | `GET /v1/openapi.json`, no credential needed. Each operation carries `x-scope`, `x-effect`, `externalDocs` (its page under `/docs/api`, when the API knows the site's address, `ports.siteUrl`), `x-sdk` for the SDK's methods, `x-tool` and `x-command` for tools, and an optional `Idempotency-Key` header where the input takes `idempotencyKey`; the document has `externalDocs` to `/docs/api` on the same condition | `lib/dashboard/openapi.ts` |
| MCP | `POST` to the MCP server's address (The address of the MCP server), one tool per method (`domains_create`) | `lib/dashboard/mcp.ts` |
| An MCP client | The connection the assistant uses | `lib/dashboard/mcp-client.ts` |
| The method list | `GET /v1/methods`, `methods.list` | `lib/dashboard/catalog.ts` |
| The docs panel on every page | The docs button, or D | Reads `methods.list` |
| The assistant's tools | Ask anything, through that client | `lib/dashboard/ask.ts` |
| The SDK | `packages/opensend` | `scripts/build-sdk-methods.ts` |
| The Python SDK | `sdks/python`, its generated part | the same script, through `lib/sdk-languages` |
| The Ruby SDK | `sdks/ruby`, its generated part | the same script, through `lib/sdk-languages` |
| The Go SDK | `sdks/go`, its generated part | the same script, through `lib/sdk-languages` |
| The PHP SDK | `sdks/php`, its generated part | the same script, through `lib/sdk-languages` |
| The Java SDK | `sdks/java`, its generated part | the same script, through `lib/sdk-languages` |
| The .NET SDK | `sdks/dotnet`, its generated part | the same script, through `lib/sdk-languages` |
| The Rust SDK | `sdks/rust`, its generated part | the same script, through `lib/sdk-languages` |
| The CLI | `packages/cli`, one command for each MCP tool | the SDK's two generated tables |
| The docs reference | the pages under `/docs`, from three files in `packages/app/constants` | `scripts/build-docs-reference.ts` (The docs) |

Every list method but `methods.list`, which answers whole, and `suppressions.list`, which pages with
the platform's `cursor` and `next`, takes the same paging (`pageInput`, read by `pageOf` in
`lib/dashboard/page.ts`): `limit` and `offset`, or a cursor. `after` is the id of the last item the
caller has and the answer starts with the one that follows it. `before` is the id of the first, and
the answer ends with the one just before it. A cursor reads a long list without skipping or
repeating a row when the list changes meanwhile, and `hasMore` then says whether more rows follow in
that direction. `total` always counts every match. Giving both cursors is refused. Both stores do it
the same way (`after` and `before` on `DashboardQuery`): D1 compares `(created_at, rowid)` with the
cursor row, on the index every list already uses.

To add a method:

1. Write the function and the declaration in the file of its resource under `lib/dashboard/`. A
   new path goes in `API_PATHS` (rule 11), a new refusal in `DASHBOARD_REFUSALS` with its sentence
   and its key in `en.json`.
2. Add it to `coreMethods` in `lib/dashboard/methods.ts`, or to the end of `everyMethod` when it is
   not to be a tool (below).
3. Add its line to `trpc/dashboard/index.ts` (`dashboardQuery(method)` for a read,
   `dashboardMutation(method)` for anything else). This one line is written by hand because the
   web app's types are read from it.
4. Add a test to `test/dashboard-group.test.ts`, and a screen for it: `test/dashboard-coverage.test.ts`
   fails while a method has no screen in `packages/app`, unless it is listed there as one for
   programs.
5. Run `bun run sdk:methods` and `bun run docs:reference` in `apps/api`, so the SDKs, the CLI and
   the docs pages get it too.

REST, the OpenAPI document, the MCP tool, the method list, the API panel and what Ask anything
can do follow by themselves. Since `@open-send/sdk` 1.0.0 is on npm, adding a method is a minor
version: raise `OPENSEND_VERSION` and `DASHBOARD_API_VERSION` to the next minor in the same
change, and `CLI_VERSION` to its own next minor when the method is a tool, each with its changelog
entry. A published SDK in another language raises its own version when its generated files change
(The SDKs in other languages). Removing or renaming a method, a field or a tool
is a major version, and `test/surface.test.ts` refuses either otherwise (Releasing, below).
A new namespace also needs its member in `DASHBOARD_NAMESPACES`, its title and summary in
`DASHBOARD_DOCS_RESOURCES` and its place in `DASHBOARD_DOCS_RESOURCE_ORDER`
(`constants/dashboard-docs.ts`), and, for a page of its own, an entry in
`packages/app/constants/dashboard-api.ts`.

The MCP endpoint is the streamable HTTP transport answered with plain JSON: `initialize`, `ping`,
`tools/list` and `tools/call`, with the same credential and the same checks as REST.

- `tools/list` gives only the tools the caller's scopes allow. A call to any other tool still
  answers, with `forbidden`.
- A tool carries the name of its method under `_meta`, as `opensend/method`, and what it does
  to the data as `opensend/effect` (`read`, `write`, `send` or `destroy`), the request it
  makes as `opensend/http` (such as `POST /v1/emails`), and, when the API knows the site's
  address, its docs page as `opensend/docs`.
- Its hints come from the effect and the verb, and every tool is one of two things: it only reads
  (`readOnlyHint`) or it changes something (`destructiveHint`). There is no third kind since
  2026-12-22, because Claude's directory asks for one of the two on every tool (Claude's directory,
  below): until then a tool that only added something, such as a new contact, had neither. A
  `PATCH`, a removal and a cancel are idempotent as well, and a send is open-world. Whatever sends
  real mail is a send: `emails.send` and `emails.batch`,
  `broadcasts.send`, `events.send`, enrolling someone in an automation and testing one, and,
  since 2026-12-13, the test of a broadcast and of a template and a retried run, which were
  declared as writes that carried the hints of a send. A method overrides the hints with
  `hints` in its spec: publishing, pausing, resuming and restoring give the same result when
  repeated, `imports.inspect` only reads although it is a `POST` that carries a key, and imports,
  billing, adding an image by address, invitations, checking a domain, connecting or removing a
  DNS provider, publishing a domain's records and testing a webhook reach another service.
  `test/dashboard-group.test.ts` holds the whole table.
- The tool list has a size to stay under. Claude's directory takes 250 KB for a listing's text and
  its server's tools together, 100 KB for one tool, and schemas that do not nest very deep. Ours was
  303 KB on 2026-12-22 and was sent back for it: the design of an email was written out in nine
  tools and the tests of an automation six times. It is about 209 KB since that day.
  `lib/dashboard/tool-schema.ts` builds the schema of a tool from the one of its method. A field
  named under `asTool.brief`, by its path (`steps.design`), keeps its description and its type and
  gives the place that writes its shape out, such as the `design` of `templates_create`, and a
  value that is a text or a number is one type list and not two nested schemas. The server checks a
  call against the whole schema as before, and the REST API, the SDKs, the command line and the
  docs show every field. `test/dashboard-tool-size.test.ts` fails past 225,000 bytes, which leaves
  room for the listing's text. When a new tool goes over, brief a shape another tool writes out.
- `asTool` in a method's spec is what its tool says in place of the method: a `description`, or
  fields its schema leaves out (`hidden`), which are still taken when a client sends them. Two use
  these since 2026-12-22. `logs_list` hides `method`, because Claude's directory takes a field of that
  name for a tool that sends any request, and `q` finds a verb too. `account_get` leaves out that a
  signed-in person joins the workspaces they were invited to, which no key does. A tool that takes
  an address (`url`) ends its description with the page that documents it, which the directory asks
  for. The REST API, the SDKs and the command line keep the method as it is.
- No tool overrides an opt-out. Claude's directory sent the server back for it on 2026-12-22: a
  switch that leaves opt-outs aside, or subscribes people again, may not be in a tool. So
  `asTool.withheld` names the values a tool does not take (`respectUnsubscribes: false` and a step
  that sets `subscription` to `subscribed`): they are left out of its schema, and a call or a check
  that sends one is refused with the reason. `asTool.fields` rewords a field for the tool, and
  `asToolCheck` in a spec refuses what depends on more than one value: an automation that emails
  people because they unsubscribed, a step whose `to` holds `{{email}}`, directly or through one of
  the step's own `variables` (`writesToItsPerson`), and a backfill of everyone
  who unsubscribed. What a person saved stays as it is when a tool updates the rest. The dashboard,
  the REST API, the SDKs and the command line keep all of it, for mail such as receipts. The
  assistant is a client of the tools, so it is held to the same.
  `test/dashboard-tool-optout.test.ts` holds this.
- Seventeen methods are not tools: creating, closing and securing a workspace, a member's own
  notices, the settings of a server of one's own, the account and the five methods of the
  assistant. All but `ask.send` answer only a signed-in person (`person: true`). The method list
  gives them `tool: null`, and the OpenAPI document no `x-tool` and no `x-command`.
- The server speaks the versions in `DASHBOARD_MCP_VERSIONS`, newest first (`2025-11-25`),
  answers `initialize` with the one asked for when it knows it, and refuses with `400` a request
  whose `MCP-Protocol-Version` header names another. Its `serverInfo` carries `websiteUrl` and
  icons from the site's address (`ports.siteUrl`) when the API knows it. Input schemas carry no
  `$schema`, and every pattern compiles with the `u` flag, which a test holds for the tools and
  the OpenAPI document.
- The `202` of a notification and the `405` a client gets when it opens a stream are neither
  logged nor counted.
- A batch (a list of messages in one request) is refused with `400` when the client names a
  protocol from `2025-06-18` on, which has no batches, and holds at most 20 messages
  (`DASHBOARD_MCP_BATCH_MAX`) for older clients. Each tool call in it gets its own row in the
  logs and counts as one request, so a batch cannot hide calls or the count.
- A refused call has `isError`, the reason as text, and the same error as
  `structuredContent.error` (`type`, `code`, `message`, as in the REST body).
- A call with `_meta: { "opensend/check": true }` checks the caller's permission and the input
  and runs nothing. The server names this under `capabilities.experimental` in its answer to
  `initialize`. It is an addition of this API, not a part of MCP.
- A failure on our side is logged as `tool_failed` and answers with JSON-RPC `-32603`.

An agent connects with:

```json
{ "mcpServers": { "opensend": { "url": "https://mcp.opensend.sh", "headers": { "Authorization": "Bearer os_..." } } } }
```

#### The address of the MCP server

On our cloud the MCP server is at `https://mcp.opensend.sh`, with nothing after the host, and on
every other copy it is at `/mcp` on the address of the API: a server of one's own has one address
and no name to spare, and local development has a port. Neither carries a version. The owner decided
it on 2026-12-22 ("that is not an api so lets hadnle it as mcp.opensend.sh, and no versionin on
it"). Until then it was `/v1/mcp` on the API.

- **One function says where it is.** `mcpAddressOf(apiUrl)` (`constants/mcp-address.ts`) answers
  `PRODUCT_MCP_URL` for the API of our cloud and `<apiUrl>/mcp` for any other. The site, the docs,
  the sign-in and the command line all call it, so no address of MCP is written beside it, and no
  value of envless holds one.
- **One Worker answers both hosts.** `mcp.opensend.sh` is a second custom domain of `opensend-api`,
  attached through the Cloudflare API as `api.` is. `apiRouteOf` (`lib/dashboard/mcp-route.ts`)
  picks the route from the host and the path before Hono looks for one: on the MCP host the root is
  the MCP server, the two `/.well-known/` documents of the sign-in answer, `/favicon.ico` leads to
  the site's icon, for a program that shows one beside the address, and everything else is 404, so
  no method of the API is reachable there. On the API's host `/mcp` is 404.
- **The address before it.** `/v1/mcp` (`API_PATHS.DASHBOARD_MCP_BEFORE`) answers until the command
  line that calls the new address is on npm, since 1.4.0 and older call it from `mcp serve`, and is
  then removed, at the owner's word of the same day ("rmeove the old waay of consuming it"). A
  client that signed in there signs in once more at the new address, because a sign-in names the
  address it is for.
- **A server and a command line of different ages.** From 1.5.0 the command line calls `/mcp`,
  which a server of one's own answers from 0.4.0. Against an older one `mcp serve` says that there
  is no MCP server there and that the server needs an update.
- **Tests.** `test/oauth.test.ts` holds both hosts, `test/cli.test.ts` the bridge and
  `apps/server/test/server.test.ts` a server of one's own.

#### Claude's directory

Anyone can add the server to Claude by its address. To be found there it has to be listed in
Claude's directory, and on 2026-12-22 the owner asked for whatever that needs. The rules were read
that day on `claude.com/docs/connectors/building` (submission and review criteria),
`claude.com/docs/plugins` and in the Anthropic Software Directory Policy. Two things can be
submitted, both by the owner in the developer portal (`claude.ai/directory/manage`), on a paid
plan: the server as an MCP connector, and the plugin.

- **What the connector is held to.** Every tool has a title, a name of 64 characters at most and
  one of the two hints, and none has a field named `method`, which `test/dashboard-group.test.ts`
  holds. Reading and changing are
  separate tools. The sign-in is OAuth with PKCE (S256) and registration, and answers a missing key
  with 401 and the address of its metadata. The docs page of MCP has things to ask, at least three,
  and what to do when something is wrong, and the privacy policy, the terms and the contact page are
  public. A tool's description says what the tool does and never tells a model how to behave. No
  tool moves money: `billing.checkout` and `billing.portal` answer with a page where a person pays.
  No tool overrides an opt-out (above). The listing's description, which the directory reads as the
  README, says in plain words what the tools can send, publish, delete, pay and change access to:
  the listing was sent back on 2026-12-22 for not saying it, and the plugin's README says it too.
- **The plugin** is `plugins/claude`: a manifest, the address of the server, a README and the logo.
  It runs nothing. Its listing reads the manifest, and the directory reads that folder alone, given
  as the plugin path. Its version goes up with every change to it. `test/claude-plugin.test.ts`
  holds its name, its links and its address to the config, and this checks it as the directory
  does, apart from its own scan and review:

  ```bash
  claude plugin validate ./plugins/claude --profile directory --strict
  ```

- **After a listing**, a material change of what the tools do, of their descriptions or of what is
  kept has to be told to Anthropic, who may review it again.

A client that sends no key is told where to sign in (`WWW-Authenticate`) and can sign in through the
browser instead (Signing in a program).

The SDK and the CLI read two tables written from the same list (The SDK and the CLI), so they
stay one more surface of it.

## Storage

Methods never touch a database. They call `context.store`, a `DashboardStore`
(`types/interfaces/dashboard.ts`): `list`, `walk`, `get`, `getMany`, `find`, `findMany`, `held`,
`put`, `putMany`, `replace`, `replaceMany`, `insert`, `insertMany`, `adjust`, `adjustMany`, `amend`,
`claimDue`, `remove`, `removeBefore`,
`removeWorkspace` and `removeMatching` over named collections of rows. Two stores implement it, and
`dashboardStoreFor(env)` picks one:

- `memoryDashboardStore` when the Worker has no `DB` binding. It starts over whenever the Worker
  restarts.
- `d1DashboardStore` when it has one. Rows live in one table, `dashboard_rows`: the collection,
  the workspace, the id, two timestamps, a lowercase search text and the row as JSON. A filter is
  a `json_extract` on the row, a search is `instr` on the search text, and a list is ordered by
  the time a row was created and then by arrival.

Both pass the same tests (`test/dashboard-store.test.ts`), and the whole HTTP suite
(`test/dashboard-group.test.ts`) runs once on each.

The collections are the values of `DASHBOARD_COLLECTIONS` (`constants/dashboard-sets.ts`). A new
one also needs its row type in `DashboardRows` and its search fields in `DASHBOARD_SEARCH_FIELDS`.

These rules keep a store honest:

- **A counter is never read and written back.** `store.adjust(collection, workspace, id, change,
  create?)` adds to numbers and sets fields in one statement, and creates the row when asked to.
  Usage counters, the daily figures and an API key's last use go through it. In D1 it is one
  `UPDATE` with `json_set`, so two requests at once both count.
- **A change that depends on what the row says asks for it in the same statement.**
  `store.amend(collection, workspace, id, { at, set, add, when, within, floor })` changes the row
  only while `when` holds (a field still has the value that was read) and while what it adds stays
  within `within`, and answers the row as it is now, or `null` when it changed nothing. `floor` is
  the least a number may fall to. It is how the last emails of a month go to one of two requests,
  and how the month is turned over once.
- **`adjust` without `create` changes only a row that is still there.** A key revoked while a
  request with it is in flight stays revoked.
- **`replace(collection, row, when?)` writes a whole row only when it is still there** and, given
  `when`, only while the fields it names still hold those values. It answers the row, or `null` when
  it wrote nothing. `replaceMany` does it for several rows, and `adjustMany` changes fields of
  several rows of one workspace. `put` makes the row again, so a check, a delivery or an
  invitation that was under way when somebody removed a domain, a webhook or a member used to bring
  it back, with its access, and a deleted contact came back with its data. Since 2026-12-23 `put` is
  for a row that is new, and a row that was read earlier is written back with `replace`, `amend` or
  `adjust`. `test/dashboard-removed-rows.test.ts` removes rows in the middle of such a request, on
  both stores.
- **A change to a whole row goes through `changedRow`** (`lib/dashboard/changed-row.ts`). It reads
  the row, makes the change over it and writes it while `updatedAt` is still what it read. When
  somebody else wrote in between, it reads the row again and makes the change over that one, five
  times at most (`DASHBOARD_ROW_WRITE_TRIES`). Each write moves `updatedAt` on by a millisecond at
  least, so two in the same moment are told apart: `changedRow` does it for a whole row, and the
  stores for `amend`, `adjust` and `adjustMany` (`movedOnAt`, `DASHBOARD_SQL_MOVED_ON`), whatever time
  the caller names. So after several changes in one moment a row can be a few milliseconds ahead of
  the clock. Contacts, emails, received mail, templates, broadcasts, automations, topics, events,
  contact properties, webhooks and the settings of a server of one's own are changed this way. So an
  unsubscribe that lands while a program saves the same contact stays, a broadcast that is cancelled
  while somebody edits it stays cancelled, and an endpoint switched off meanwhile stays off.
  `test/dashboard-crossings.test.ts` and `test/dashboard-late-changes.test.ts` make such moments
  happen on purpose.
- **A row that a number is held to is stored first and counted after.** Counting first lets every
  request of a burst see the same free place: until 2026-12-23 a burst gave a workspace more domains
  than its plan has, opened twenty free workspaces for one person, and gave one domain to two
  workspaces of a server that shares one key. So `domains.create` and `workspace.create` write the
  row, look at what is there beside it, and take it away again when it is one too many. Requests that
  cross can all be refused and never all be taken. A number that is a counter and no row goes with
  `amend` and its `within`, as the emails of a month do.
- **What a workspace writes is measured where it is written.** SQLite answers how much longer a row
  got, for every row of 1,024 characters and more, and how large the database is, with each
  statement. `store.growth` holds both until the end of the request or the job (What the plan allows,
  What a free workspace may write).
- **A field name that reaches SQL is checked.** `store-d1.ts` refuses anything that is not a plain
  name, so a filter can never carry SQL.

Two more calls exist for work that must happen once:

- **`insert` adds a row only when nothing has its id** and says whether it did (`INSERT ... ON
  CONFLICT DO NOTHING`). It is how exactly one of two requests at once takes a place: an event
  definition, or a person's place in an automation.
- **`claimDue(collection, before, until, limit)` hands out the rows whose time has passed and,
  in the same statement, moves that time to `until`** (`UPDATE ... RETURNING`). Whoever gets a
  row holds it until then, so two runs of the schedule never work on the same row, and a row whose
  worker died is handed out again once the lease is over. Only `automation_runs`,
  `automation_states`, `imports`, `images`, `sandbox_runs`, `notices`,
  `inbound`, `held_emails`, `broadcasts` and `webhook_deliveries` can be claimed, the last by its
  `nextAttemptAt` and every other by its `dueAt` (`DASHBOARD_DUE_PATHS`).
  **The workspaces take turns.** The oldest row of each workspace comes first, then the second of
  each, and so on until `limit`. Until 2026-12-23 the oldest rows came first whoever they belonged
  to, so one workspace with thousands of due rows kept everybody else's waiting behind them. The
  statement (`dashboardClaim` in `constants/dashboard-sql.ts`) steps from workspace to workspace
  through an index that leads with the workspace, `dashboard_rows_due` or `dashboard_rows_retry`
  for the deliveries (`0058_fair_turns.sql`, which also gives the broadcasts that were there an
  empty `unverifiedSince`), and reads at most `limit` rows of each, however many
  one of them has waiting. `test/dashboard-fair-turns.test.ts` holds both.
  `dashboard_rows_due` also names `usage_reports`, the reports of extra
  emails, which nothing writes since the plans stopped charging for them on 2026-12-22.
  `inbound` joined on 2026-12-11 with `0037_inbound_files.sql`: a received
  email whose files still wait to be copied carries a `dueAt` (The platform, Receiving).
  `held_emails` joined on 2026-12-12 with `0046_held_emails.sql`: an email on a topic that
  waits for its time (The email API, A scheduled email on a topic). `broadcasts` joined on
  2026-12-22 with `0057_broadcast_turns.sql`: one that is scheduled, going out or waiting at the
  plan's limit carries a `dueAt` (Contacts, broadcasts and unsubscribing, How a broadcast goes
  out).

One call reads a long list in pieces: `walk(collection, { workspaceId, prefix, after, filters,
limit })` answers rows in the order of their ids, starting after one. A place in it is an id, not a
number, so rows that come and go in between neither repeat nor skip anybody. A broadcast reads its
audience this way.

Two people who edit the same template, broadcast or automation at the same moment each change the
fields they sent, and for a field they both sent the last write stands. The workspace
row is never replaced whole, since 2026-12-10.
The settings (`updateWorkspace`), the start of a new month (`periodOf`) and a plan change from
billing (`changeBilling`) each change only their own fields, as the counters and the two-factor
rule already did, and since 2026-12-22 the last two are an `amend`: the month is turned over by
whoever comes first, and a plan change that finds the plan or the month moved reads the row again
and starts over. Before, one of them working from a copy read a moment earlier could
write an old `requireTwoFactor` or an old count back.
`apps/api/test/dashboard-workspace-writes.test.ts` makes that happen on purpose, on both stores.

### Changing the shape of a row

Rows are JSON, so a new field needs no `ALTER TABLE`, but rows written earlier do not have it and
the output check fails on them (500). A change that adds a field ships with a migration that
fills it in, as `0002_workspace_billing_email.sql` does:

```sql
UPDATE dashboard_rows
SET data = json_set(data, '$.billingEmail', '')
WHERE collection = 'workspaces' AND json_type(data, '$.billingEmail') IS NULL;
```

Migrations are numbered SQL files in `src/db/dashboard-migrations/`, and the API's deploy applies
them to the one database (`db:migrate:prod`); a dev start does not, since it runs on that database
too. A server of one's own applies them to its SQLite file when it starts (`server_migrations`),
and `bun run dev:contributor` to its local database. `0025_sandbox.sql` gives every key and every
email that was there `mode: live` (The sandbox), `0036_email_topics.sql` gives every email
that was there `topicId: null` (The email API, A topic on an email), and
`0039_unsubscribe_reasons.sql` gives every contact `unsubscribeReason: null` (Contacts,
broadcasts and unsubscribing), and `0045_member_notices.sql` gives every member `notices` with
both switches on (Billing, Emails about a plan and its limits). A member row without them is read
as both on, so one written by the old code after that migration ran still gets every letter.
`0056_broadcast_tracking.sql` gives every broadcast `openTracking` and `clickTracking` on, which
is what each of them did until then (Contacts, broadcasts and unsubscribing).
`0057_broadcast_turns.sql` gives every broadcast its place in the new way of going out (`dueAt`,
`after`, `going`, `aside`, `pausedReason`), and one that was going out that moment the people it had
not reached yet, in groups of 25. A draft made after the migration and before the new Worker has
none of the five: it reads as one that does not wait, and it is given them when it is sent.
`0003_auth.sql` holds Better Auth's five
tables (`auth_users`, `auth_sessions`, `auth_accounts`, `auth_verifications`, `auth_rate_limits`),
which `0028_two_factor.sql` and `0055_auth_rate_limit_keys.sql` changed since, and
`src/db/dashboard-auth-schema.ts` is their shape for drizzle, so a migration that changes them
changes it too. The admin's sign-in has tables of its own in the same database (`admin_auth_*`),
and reads the `admin` column of `auth_users` (`src/db/admin-auth-schema.ts`, docs/admin.md).

One change went the other way, on purpose. The files of a received email got an id and a state
on 2026-12-11, and the rows that were there were not rewritten: `inboundFilesOf` in
`lib/dashboard/inbound-files.ts` reads an entry without them as `not_kept`, with an id made from
the id of its email and its place in the list. A migration could not have been enough. The
deploy applies migrations before the new code is live, so mail that arrives in between is still
written in the old shape by the old code, after the migration ran. A field that only a read
needs, inside a list of a row, is the case for a read that fills it in.

### The real database

The product has its own D1 database: `opensend`, id `92814192-6a9d-4bec-bb03-e5e6c91f04eb`, in
Eastern Europe, in the owner's Cloudflare account ("Bfzli"). It was made on 2026-12-05, the
evening before the first deploy, when the owner asked for a new database in place of the one
that carried the product's old name (`resendless`, made on 2026-11-27, and deleted on
2026-12-15 at the owner's word, when it held its schema and no row). `wrangler.dashboard.jsonc` binds it as `DB` at the top level, which is the
hosted Worker, and in `env.local` remotely, which is a dev start on a machine: since 2026-12-12
local development runs on it (AGENTS.md, Development), and the admin API's config does the same.
Every migration
was applied to it that day, and from then on the deploy script applies the ones it lacks.
`env.contributor`, which `bun run dev:contributor` uses, binds a local database of the same name
with a placeholder id instead, and the bucket `opensend-files-contributor`.

That account also holds the databases of other products, `mailbox-prod` and `nextmail-prod`
among them. Never bind, query or migrate any database but `opensend` from this repository, and
name it in full in every command.

The API's deploy applies a new migration before it deploys the code (`bun run db:migrate:prod`):

```bash
cd apps/api && node_modules/.bin/wrangler d1 migrations apply opensend --remote -c wrangler.dashboard.jsonc
```

To look at the data without the app:
`wrangler d1 execute opensend --remote -c wrangler.dashboard.jsonc --command "SELECT ..."`.

The store and the sign-in tables are chosen by the binding, so nothing else changes. A person who
signs in with no workspace gets one of their own (`ensureHome`). Before the Worker is deployed, set
`AUTH_SECRET`, `API_URL`, `APP_URL` and `COOKIE_DOMAIN`, and connect the mail service or a sign-in
provider, or nobody can get in. Whoever deploys their own copy to Cloudflare makes their own
database and puts its name and id in place of these. A server of one's own keeps a SQLite file
instead (Hosting, On a server of one's own).

D1 refuses a query with more than 100 bound values, a value or a row over 2,000,000 bytes, a
statement over 100,000 bytes and a function with more than 127 arguments, which SQLite in a test
does not by itself. So the database of the tests (`testing/sqlite-d1.ts`) refuses the first three
as D1 does (`D1_VARIABLES_MAX`, `D1_VALUE_BYTES_MAX` and `D1_STATEMENT_BYTES_MAX`), and a write that
only production would refuse fails a test.

When a collection gets large, index the field its queries filter on through `json_extract`, as
`dashboard_rows_hash` does for the API key lookup. `test/dashboard-store.test.ts` asserts the
query plans, so run it after adding one.

## What the plan allows

A workspace carries the id of its plan, and what that plan allows is read from the plans object
(`DASHBOARD_PLANS`, below) every time: `planLimitsOf` in `lib/dashboard/plan-usage.ts`. So a number
changed in the object changes for every workspace on that plan at once, with nothing to migrate.
A workspace whose plan id the object does not know (the demo's `growth`, or a plan agreed by hand)
keeps the limits stored on its own row, and is neither stopped nor charged. `none`, whose limits
are all zero, and `self_hosted` (below) are not in the object either, and both stop at the limit
(`stopsAtLimit`).

`workspace.get` returns every limit with what is used and whether sending stops at the limit. The
sidebar card, the Usage tab and the Billing tab all read that. It also returns `usage`:
everything that is counted, limited or not. The Usage tab takes its totals from there, because a
workspace may have no limit on what it counts: domains and members on every paid plan, contacts on
Max, anything on a server of one's own. Such a count has its row on the Usage tab all the same,
with No limit in place of a bar (`UsageMeter` with `limit: null`), and the Billing tab lists it as
Unlimited. Two fields are left from the time the paid plans charged for emails past their number,
which ended on 2026-12-22, and stay because published SDKs declare them: `plan.extraEmailCents` is
always `null` and `extra` always zero emails and zero cents. Taking them out is a major version.

A workspace on the `self_hosted` plan is the one exception to "read from the plans object": its
limits are the server's, read from the server's settings each time the workspace is loaded
(`withServerLimits`, which `periodOf`, the two contact checks, the seat check of an invitation and
the letters about limits call). So a limit the owner of the server changes holds for every
workspace at once.

- **The month.** Emails and API requests are counted by calendar month, in UTC. `periodOf` turns
  the month over the first time a workspace is read or counted on after `renewsAt`: the monthly
  counts go back to zero and `renewsAt` moves to the first of the next month. Whoever comes first
  turns it, once, so an email counted in the same moment stays counted.
- **Domains, seats and contacts** are counted and enforced: past the limit the API
  answers 403 with `domain_limit`, `member_limit` or `contact_limit`. An open invitation holds a
  seat. The owner and the admins are emailed when the last domain or seat is taken, and when the
  contacts reach four fifths and all of the number (Billing, Emails about a plan and its limits).
  Domains and seats are counted from the rows, contacts in `usage.contacts`, which `countPeople`
  adjusts on every add and removal.
- **Sending stops at the limit, on every plan.** The owner decided it on 2026-12-22: "no extra per
  emails it switches to the better plan". An email, a batch or a broadcast
  that would pass the month's number is refused with `email_limit`: an email and a batch when
  `takeEmails` finds no room for them, a broadcast when its people are more than `emailRoomOf`
  answers. The transactional emails and the marketing emails have a number each, so one kind can
  stop while the other goes on. A larger plan opens sending at once, and the month keeps its count.
- **An email is counted before it leaves.** `takeEmails` adds it to the month in one statement that
  holds only while the number stays within the limit, so of two requests that ask for the last
  emails one gets them. `settleEmails` gives back what did not go out (a refusal, a service that
  cannot be reached), and only to the month it was taken from. The letters about a limit are decided
  there too, from what was really sent.
- **What was already under way waits, and goes on by itself.** A broadcast that finds less room
  than its audience sends what fits and waits, with `pausedReason: limit` and its status still
  `sending`. An automation that has to send pauses itself with the same reason, and its runs are
  parked, not failed. Both look again when the month turns, and at least once an hour
  (`limitLookAt`), because the owner of a server of one's own can raise a limit at any time. A plan
  that changes wakes them at once (`limitWaitsWoken` in `lib/dashboard/limit-waits.ts`). Until
  2026-12-22 an automation stayed paused until somebody resumed it.
- **A person switches the plan, never the product.** The owner's words can also be read as a switch
  that happens by itself. It was built the other way, and the owner was told: a larger charge that nobody asked
  for is what flat prices take away. So the warnings name the next plan with more of what ran out
  (`dashboardPlanAbove`), in the dashboard and by mail (Billing, Emails about a plan and its
  limits), and past Max they name Enterprise.
- **An email scheduled for later** is counted when it is accepted. Cancelling it gives the count
  back.
- **Mail that arrives** is never turned away, on any plan. Past the limit it is still stored and
  only shown as over: nothing stops, nothing is charged and no letter is sent about it.
- **API requests** are counted and shown, and nothing is refused past the number.
- **What a free workspace may write.** Every workspace of our cloud shares one database, which D1
  ends at 10 GB. Until 2026-12-23 one free account with one key could fill it in under a minute, with
  contacts, templates, events or webhooks that keep a copy of each, and then nobody's request could be
  stored. So a workspace on the free plan writes 250 MB a month at most (`DASHBOARD_TEXT_MONTH_MAX` in
  `constants/dashboard-text.ts`, counted in `usage.text`, which no screen shows). The number was
  picked with that fix and is the owner's to change. It is no number of the plan and is not in
  `DASHBOARD_PLANS`. A paid plan and a server of one's own have no such bound.
  - Before a method that writes or sends runs, four bytes for each character of its input are taken
    from what is left, in one statement (`withTextRoom` in `lib/dashboard/text-room.ts`), so a burst
    cannot pass the bound together. What it really wrote is settled after the answer (`textSettled`).
    Changes under 16,384 bytes are not counted.
  - Past it the answer is 403 `limit_reached` ("A workspace on the free plan may write 250 MB a
    month ..."). Reading and deleting go on, and so do the account, the members, billing, the
    suppressions, the workspace itself, pausing an automation and changing a contact, so an
    unsubscribe is always kept. An automation's runs wait and are looked at every hour, no webhook
    is posted and no activity is written.
  - Received mail is not counted, since it is never turned away and has the storage of the plan as its
    bound.
  - Every answer of D1 says how large the database is. From four fifths of 10 GB on
    (`DASHBOARD_DATABASE_CROWDED`), workspaces on the free plan can read and delete and write nothing
    new, visits are not recorded, and the support address gets the letter `database-crowded` once a
    day (`tellOfFullDatabase` in `lib/dashboard/database-watch.ts`). Paid plans go on.
  - `test/dashboard-text-room.test.ts` holds it, on both stores.
- **Storage** is counted since 2026-12-12: the copies of images, the images uploaded, the
  stored files of received mail and the text and HTML each received email keeps (The platform,
  The text and HTML count toward storage), in bytes, in `usage.storage` of the workspace
  (`lib/dashboard/storage.ts`). Every stored object has one row in the ledger `stored_files` (its
  id is the image's, the file's or the received email's own id, with its key, empty for the text
  of an email, and its size): `storageKept` adds the row with
  `store.insert` and
  adds the size only when the row is new, and `storageFreed` removes the row and gives back the
  size only when `store.remove` removed it. So two copies of the same file at once, two people
  deleting the same file at once or a schedule run that repeats count once, and the figure never
  goes below zero. A copy is counted before its row is written and given back when the row is
  gone or the file ended removed, and a file given up (`not_kept`) or an image that failed for good
  gives back anything counted for it, so a Worker stopped between the two writes heals on the next
  try. Since 2026-12-15 the picture of a workspace is counted too, as one ledger row of its own
  (`workspace-picture`, `lib/dashboard/workspace-picture.ts`): a new picture replaces that row,
  the same picture again changes nothing, removing it gives its room back, and a picture that
  does not fit is refused with `storage_full`. A picture a workspace kept before that day is
  counted when it is next set. A person's picture is not counted: it belongs to no workspace.
  When the plan's figure is reached no
  new copy is made: an image or font copy fails with "The storage of the workspace is full" and
  is not tried again by itself (emails leave the file out, and `images.add` tries again once
  there is room), `images.upload` answers `403 storage_full`, a file of received mail is
  `not_kept` with that reason, and a received email keeps neither its text nor its HTML and says
  so in `bodyReason`. Nothing already stored is deleted, and mail is never turned away. Deleting
  an image, a received file or a received email gives its room back. The Usage tab shows the
  figure under Platform, in bytes below a gigabyte, and the pricing page shows each plan's figure
  the same way (`dashboardStorageValue`, The pricing page).
- **The measure of what was stored before.** `0047_storage_measure.sql` writes one row in
  `storage_measures` (workspace `_`, id `storage`) that lists every workspace there was, and only
  in a database that has some, so a new database, a test store and the admin's tables get no row.
  The schedule (`measureStorage` in `lib/dashboard/storage-measure.ts`, after the copies) walks
  it: for the first workspace of the list, 200 images or 20 received emails a step, oldest first,
  it adds a ledger row for each stored object with `insertMany` and counts only the rows that were
  new, then moves its cursor on; a workspace done or closed leaves the list, and the row goes
  when the list is empty. 50 steps or 20 seconds a run. The cursor is the id of the last row and
  its time: when that row was deleted in between, the walk goes on from the time. Because the
  ledger decides what was counted, a run that stops, repeats or overlaps the live counting counts
  nothing twice, and a file stored by the old code while the new code was being deployed is
  counted by the walk, which runs after. For a received email the walk also adds the text and HTML
  it keeps (`inboundBodyEntriesOf`, nothing for one with a `bodyCause` or with neither).
  `0051_storage_measure_mail.sql` writes the row again on 2026-12-12, over every workspace and in
  place of a walk still going, so the text of the mail already stored is counted: the images and
  files the walk meets again are in the ledger and count nothing.
- Which plan a workspace is on changes only through Billing, below.

Roles are `owner`, `admin`, `member` and `viewer`. An invitation and a role change take the last
three (`DASHBOARD_ASSIGNABLE_ROLES`), and the owner's role cannot be changed or removed.

## Ports: what is connected and what is not

A method reaches the outside world only through `context.ports` (`lib/dashboard/ports.ts`). A port
that is `null` is a service not connected yet, and the methods that need it say so instead of
pretending. `dashboardPorts()` is the bare set, and `dashboardPortsFor(env, store)` adds what the
environment switches on.

| Port | Connected by | Effect while it is missing |
| --- | --- | --- |
| `lookup` | Always: DNS over HTTPS | - |
| `deliver` | `NEXTMAIL_API_KEY` (the platform), or `OPENEMAIL_API_KEY` on a server of one's own (OpenEmail, below) | A sent email is stored, counted and stays `queued` |
| `domains` | `NEXTMAIL_API_KEY` (the platform), or `OPENEMAIL_API_KEY` | A new domain has no DNS records to publish, and verifying it answers `domain_no_provider` |
| `deliverMany` | `NEXTMAIL_API_KEY` (the platform), or `OPENEMAIL_API_KEY` | A broadcast that is sent is marked `scheduled` and nothing sends it |
| `scheduling` | `NEXTMAIL_API_KEY` (the platform). Never with OpenEmail, which keeps no schedule for us | A scheduled email is cancelled or moved in our rows only |
| `heldSchedule` | `true` with `OPENEMAIL_API_KEY` | A scheduled email is handed to the sending service with its time. With it, every scheduled email is held here and handed over at its time (OpenEmail, below) |
| `room` | `OPENEMAIL_API_KEY` | A broadcast hands over several groups of 25 at once (Contacts, broadcasts and unsubscribing, How a broadcast goes out). With it, a broadcast takes one group at a time, cut to what the sending service has room for, and waits when it has none |
| `suppressions` | `NEXTMAIL_API_KEY` (the platform), or `OPENEMAIL_API_KEY` | The suppression list is empty and cannot be changed (`platform_not_linked`) |
| `statistics` | `NEXTMAIL_API_KEY` (the platform), and not with `PLATFORM_TENANCY=shared`, which a server of one's own sending through the platform uses unless told otherwise | `metrics.inspect` answers `connected: false` with every figure at zero (Platform statistics) |
| `dns` | `NEXTMAIL_API_KEY` (the platform), and not with `PLATFORM_TENANCY=shared`. Never with OpenEmail | The two DNS reads answer `connected: false` and the three writes answer `dns_off` (The platform, DNS connections) |
| `release` | `NEXTMAIL_API_KEY` (the platform), or `OPENEMAIL_API_KEY`, where it takes the link away and nothing at OpenEmail | Closing a workspace releases nothing on the platform |
| `mail` | `NEXTMAIL_API_KEY` or `OPENEMAIL_API_KEY`, and `MAIL_FROM` | The sign-in code and an invitation cannot be emailed. Locally the sign-in page shows the code |
| `support` | `SUPPORT_EMAIL` | The product's own mail names no address to reply to, and the contact form answers `support_off` |
| `post` | Always: `fetch` with a five second limit and no redirects | - |
| `read` | Always: a `GET` with a ten second limit and no redirects, used only to ask Resend about a key or an account (Coming from Resend) | - |
| `download` | Always: fetches one image for a copy, under the rules of Image hosting (The email API), and the picture a sign-in with Google or GitHub hands over | - |
| `downloadFile` | Always: fetches one file of a received email from the platform's link, as a stream, under the rules of Receiving (The platform) | - |
| `files` | An R2 bucket bound as `FILES`, or memory when the Worker has no bindings at all | No image is copied, emails link every image where it is, `images.add` answers `images_off` and the `images` service is `off`. The files of received mail are listed as `not_kept` |
| `sign` | `AUTH_SECRET` | Unsubscribe links cannot be made or checked, and no link to download a received file or to show its picture is handed out |
| `vault` | `AUTH_SECRET` | An import cannot keep the other account's key sealed, so `imports.create` answers `import_off`, and a webhook's signing secret and the platform's link to a file that waits are kept in clear |
| `botCheck` | `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` | Asking for a sign-in code needs no check, and the sign-in page draws no widget |
| `locator` | `IP2GEO_API_URL` and `IP2GEO_SECRET_KEY` | A visit is placed from what Cloudflare says about the request, or not at all |
| `sleep` | Always: a timer | - |
| `billing` | `POLAR_ACCESS_TOKEN` | The Billing tab shows the plan and nothing can be bought: `billing_off` |
| `model` | `OPEN_ROUTER_API_KEY` | Ask anything answers `ask_off` and the panel says it is not connected |
| `openEmailKeyProblem` | Always: one `GET` that asks OpenEmail who a key is, used by `server.update` before it keeps one | - |

`workspace.get` reports the same thing to the dashboard as `services` (`lib/dashboard/services.ts`):
`api`, `sending`, `receiving`, `webhooks`, `payments`, `assistant` and `images`, each `ok`, `off`
(not connected), `degraded` or `down`. Sending is `down` when the platform refused to link the
workspace, and receiving is `degraded` when the platform would not subscribe our address to its
events. `images` is `ok` when the `files` port is there and the API knows its own address
(`API_URL`), because a copy is linked by that address. The dot at the bottom of the dashboard and the line it shows on hover are drawn from that
(`lib/dashboard-status.ts`): "Sending not connected" on an installation with no provider, never
"All systems normal". It reports what is connected and linked. It does not probe the provider, so
an outage on their side shows only once a call has failed to link.

**Where services post to us.** Every outside service posts to `/webhooks/<service>` on the API
(`API_PATHS.DASHBOARD_HOOK_...`), the owner's rule of 2026-12-13 for the ones there are and every
one to come: `/webhooks/polar` for billing, `/webhooks/nextmail` for the product's own mail (The
product's own mail), and `/webhooks/nextmail/:workspaceId` for the events of a linked workspace
(The link). OpenEmail has two there, both for a workspace
and both signed with one secret: `/webhooks/openemail/:workspaceId` for what became of an email
and `/webhooks/openemail/:workspaceId/mail` for mail that came in (OpenEmail). Each is verified with a secret of its own before anything in it is read. The
addresses the first and the last had before, `/v1/billing/events` and
`/v1/platform/events/:workspaceId`, answer the same, so a webhook registered earlier keeps
working. A server of one's own hands `/webhooks/` to the API as it does `/v1` (`isApi` in
`apps/server/src/lib/server.ts`). A new service gets its own path there, its own secret and a
handler beside these, never a new place to post to.

## The platform: sending, domains and events on the SDK

Sending, the DNS records of a domain and the delivery events come from the Nextmail platform,
reached through `@repo/sdk` (the infrastructure SDK in `packages/sdk`). The dashboard group has
its own layer for that in `lib/dashboard/platform*.ts`.

The platform is the one thing the product sends through, and that is a decision (the owner,
2026-11-28), not a gap. No other service gets a port: not Resend and not Cloudflare Email
Service. One exception is his own, of 2026-12-13, for a server of one's own only: OpenEmail
(OpenEmail, below). The values the Worker reads for
mail are all the platform's (the table
below). A team that hosts the product sends in one of two ways. With the platform: it puts its
own key in `NEXTMAIL_API_KEY` and pays the platform for what it sends. With the engine behind
the platform, later: it runs that engine on a server of its own and pays the platform nothing.
If that server answers the platform's API, it is this same layer at another address, and
`NEXTMAIL_API_URL` takes one. `test/dashboard-platform.test.ts` holds it to that: with another
address every call (the link, its key and its hook, a domain, an email, a suppression) goes
there and nowhere else, and with none they go to the platform's own. Running with no key at
all is not a third way. It is a development state: every port stays `null`, mail is stored and
nothing is sent.

**The engine.** The server of the second way was written on 2026-11-28 and lives in the
platform's repository, not here: `apps/engine` in `../nextmail`, with its own page,
`apps/engine/README.md`. Since 2026-11-29 it builds into a package, `@nextmail/engine`, with a
command (`nextmail-engine`) and a function (`runEngine`) that starts it inside another program
and hands back its address and its first key. It is on npm since 2026-12-12, as 0.1.0.
It is one Bun process with a SQLite file. It answers the platform's
REST calls for workspaces, keys, webhooks, domains, routes, emails and suppressions, signs and
delivers over SMTP itself, receives on port 25, and posts events in the platform's format. This
product needs no code to use it: `NEXTMAIL_API_URL` is the engine's address and
`NEXTMAIL_API_KEY` its owner key (or a key with the ten scopes below). Three things differ
from the platform and matter here:

- A send answers `queued`, not `sent`, because the engine delivers after it answers. The row is
  stored as `queued` and the `email.sent` and `email.delivered` events move it, which is the
  path a scheduled email already takes.
- A domain can send once its signing record answers in DNS. Until then it stays `pending` here,
  so this product refuses a send from it with 422 `email_domain_missing` before the engine is
  asked. The engine lists five records, and only the first is needed to send.
- The engine takes a webhook only at a public `https` address, as the platform does, unless it
  runs with `ENGINE_PRIVATE_HOSTS=on`, which its dev script sets. The SDK sends a key over plain
  `http` only to this machine. So a local run of this product reaches a local engine started
  with `bun run dev`, and a hosted one needs `https` on both sides.

To try the two together on one machine: in `../nextmail/apps/engine`, `bun run dev` starts the
engine on port 5555 with a data folder of its own (`.data`), counts every domain as verified,
and hands every message to whatever listens on `127.0.0.1:1025` instead of delivering it, for
which Mailpit is the usual choice. Then set `NEXTMAIL_API_URL` to `http://localhost:5555` and
`NEXTMAIL_API_KEY` to the contents of `.data/owner.key` in the `local` environment of envless,
and start this product with `SITE_PORT=9999 bun run dev:contributor`, since its site takes 5555
too and `bun run dev` runs on production's database. A sent email then shows up in Mailpit, and its
status moves in the dashboard as the engine reports it. That whole path, with the Worker under
`wrangler dev`, has not been run: the check below drove the platform layer directly.

On 2026-11-28 this product's platform layer (`dashboardPlatform` with the real `fetch` and the
SDK copy in `packages/sdk`) was run against a live engine: the link, a domain, a send that
arrived signed at a receiving server, the signed events that moved it to `delivered`, the
suppression list, a scheduled send and its cancel, and a received message, fifteen checks in
all. That was a run by hand, not a test in this tree, and no real mailbox was involved. The
engine is on npm, and server 0.2.0, out since 2026-12-15, carries it in the image and in its
installer; the site said Soon until that version was published (What the page promises).

The owner said on 2026-11-29 how this is meant to end: the product ships with the engine
underneath, so a team that starts the product on a server of its own gets the engine started
with it, through that package, and never handles its address or its key. A Worker cannot start a
mail server, so that happens in `apps/server`, which runs the same API as an ordinary process and
starts the engine in it. What a stranger still lacks before running it is listed under Hosting,
On a server of one's own.

| Value | What it is |
| --- | --- |
| `NEXTMAIL_API_KEY` | The product's own platform key. Without it every port above stays `null` |
| `NEXTMAIL_API_URL` | Optional. Another address for the platform API, which is how a self-hosted engine is used (The engine, above) |
| `MAIL_FROM` | Optional. The address system mail is sent from, on a domain the key's own workspace has verified. Switches on emailed sign-in codes and invitations |
| `SUPPORT_EMAIL` | Optional. The support address. `platformMail` puts it on every system mail as Reply-To, unless the mail names its own, so an answer to a no-reply sender still reaches a person |
| `SMTP_HOST` | Optional, our cloud only. The name of the SMTP relay that stands in front of this API (Hosting, SMTP, Relay only). `server.inspect` answers it as `smtp` on port 465 |
| `PLATFORM_TENANCY` | `shared` uses the one key for every workspace. Anything else gives each workspace a profile of its own on the platform, inside the key's workspace. On a server of one's own that sends through the platform, empty means `shared`, and `own` asks for a profile for each workspace |
| `API_URL`, `AUTH_SECRET` | Already needed for sign-in. The platform calls `API_URL` with events, and `AUTH_SECRET` seals what is stored |

**What the key has to be allowed to do.** `NEXTMAIL_API_KEY` needs ten scopes on the platform
(`DASHBOARD_PLATFORM_OWNER_SCOPES` in `constants/dashboard-platform.ts`):

| Scope | What the product does with it |
| --- | --- |
| `profiles:write` | Makes a profile on the platform for each workspace here, and deletes it when one is closed |
| `keys:manage` | Makes and rotates the key of that workspace |
| `emails:send` | Sends the sign-in code and the invitations from `MAIL_FROM`, and every email of a workspace |
| `domains:read`, `domains:write` | Adds, checks and removes domains and their inbound routes |
| `webhooks:read`, `webhooks:write` | Subscribes this API to the events of a workspace |
| `settings:read`, `settings:write` | Reads and changes the suppression list |
| `emails:read` | Reads the statistics of a workspace (Platform statistics, below). Only `metrics.inspect` needs it |

The seven between the first two and the last are the scopes each workspace's own key is given
(`DASHBOARD_PLATFORM_KEY_SCOPES`). The tenth, `emails:read`, is added to that key only when the
statistics are first read, so a key without it still links and sends everything. The platform lets a key give out only what it holds itself
(`beyond_caller_authority` otherwise), so the product's key has to hold them too. For the same
reason the key must have no expiry, no IP allowlist, no address or domain allowlist and no
narrower role: the workspace keys would inherit each of those. It has to be a key of the platform
workspace that holds the profiles, made by the owner of that workspace, since the platform lets
only such a key make and change the keys of a profile. With `PLATFORM_TENANCY=shared` the one key does everything itself
and needs only those seven. A key that lacks one is refused at the first link, and the link row
says which refusal it was.

The stand-in platform the tests use (`src/testing/fake-platform.ts`) checks scopes the way the
platform does, with exactly these ten on its owner key, so a call the scopes do not cover fails
a test.

**The link.** The first time a workspace needs the platform, `platform.ts` makes it a profile
inside the key's platform workspace (`profiles.create`, named after the workspace's id, which is
also the profile's `externalId`), a key in that profile and a webhook that points at this API
(`POST /webhooks/nextmail/:workspaceId` since 2026-12-13, Where services post to us). A profile
keeps one workspace apart from every other on the platform: its key reaches the profile's domains,
mail, webhooks, suppressions and statistics and nothing else, and the platform workspace pays for
all of them. The owner chose profiles on 2026-12-13, in place of a platform workspace for each
workspace, which the platform's limit of one free workspace per account made impossible
(`docs/profiles.md` in `../nextmail`). A platform that has no profiles, as the engine today,
answers `POST /profiles` with 404, and the link then makes a platform workspace as before
(`placed` in `platform.ts`), which needs `account:write` on the key. The profile and the key
carry idempotency keys made from the workspace id, so a retry or two requests at once end in one
profile and one key. A retry finds
the webhook again by its address and rotates its secret. The result is
one row per workspace in the `platform_links` collection. The key and the webhook secret are
stored sealed (AES-GCM, key derived from `AUTH_SECRET`): a copy of the database alone cannot send
mail. The derivation also takes a fixed salt, `DASHBOARD_SEAL_SALT`, `opensend:platform`. It
was set on 2026-12-05, before production held any row, and it is never to change again:
changing it would make every sealed value already stored unreadable, the links, an import's
key and webhook signing secrets alike. The idempotency keys and the two
tags a sent email carries (`<slug>_email`, `<slug>_workspace`) follow the product's name, since
nothing reads them back. A refusal is kept on the link and tried again no sooner than a minute later, so a broken
setup does not hammer the platform. If only the webhook is refused (a local address, for one),
the link is still ready and sending works: events do not arrive until the address is one the
platform can call.

What a method answers while a workspace has no ready link says which of four it is (`keyFor` in
`platform.ts`): `platform_not_linked` (503) only while the link is still being made, or when this
server's own setup stops it (a secret too short to seal with, no `API_URL`);
`platform_workspaces_full` (409) when the platform refused a profile with
`workspace_limit_reached`, because its workspace holds as many profiles as it may (1,000 unless
the platform's admin raised it), or a platform workspace with `workspace_allowance_reached`;
`platform_link_refused` (409), with the platform's code in its
message, for any other refusal; and `platform_unreachable` (503) when the last try did not reach
the platform. Making a platform workspace for each workspace runs into the platform's limit of
one free workspace per account, which is why the link makes profiles since 2026-12-13, and why a
server of one's own sends through the key's own workspace by default (On a server of one's own,
below). So what a person is shown for
`platform_workspaces_full` names no key and no server, only that the workspace cannot send yet
and connects by itself once there is room (a refused link is
asked again a minute later), and the remedy for a server of one's own is in the REST message and
under On a server of one's own.

With `PLATFORM_TENANCY=shared` no workspace or key is made and every call uses the product's key.
That is for one workspace: an installation of your own, or local work with an ordinary key. With
more than one workspace it mixes their suppressions, limits and reputation.

A domain name then belongs to one workspace of the installation. With one key the platform
answers a second workspace that adds the name with the domain the first one verified: it was
verified there with nothing published, its inbound route moved over, and it was deleted for
both when either removed it. That was found on 2026-12-13. So where the tenancy is shared
`oneWorkspaceDomains` (`lib/dashboard/domain-sharing.ts`) wraps the `domains` port and refuses
the name with `domain_refused` and "Another workspace of this server has this domain." while an
older row of another workspace has it. It asks on `add`, and on `check` for a row that is not
linked yet, so a row linked before that day is left as it is. Since 2026-12-23 `add` refuses while
another workspace has any row with the name, older or not. The row is stored before the service is
asked (Storage), so of two workspaces that add a name at the same moment one gets it or neither
does, and never both. With a platform workspace for each workspace the platform itself refuses the
name, and nothing is wrapped.
`test/dashboard-platform.test.ts` holds both.

A domain the account held before the server knew it is the server owner's. The platform answers
verified for it with nothing to publish, whoever asks, so until 2026-12-23 anyone with a workspace
on such a server could add the company's own domain, send as it and be handed its received mail. The
wrap now asks the service whether the account has the name already (`held` on the port), and when it
does, only the owner of the server can add it, or a program in a workspace that owner owns. Everyone
else is refused with "The account this server sends through already has this domain, so only the
owner of the server can add it here." (`DASHBOARD_DOMAIN_ACCOUNT_DETAIL`). OpenEmail's port has the
same (below). Anybody else's attempt is noted before the service is asked (`askedNoted`, a row of
`throttles` in the scope of the workspace), and the note goes with the answer, whether the domain was
added or refused. So a note that is still there means the answer was lost: for a day that workspace
can add the domain again, or check its row, and finish what the service had made for it, and nobody
else can. Without the note it was refused its own domain for good. One order of things stays open: a name that somebody adds here first, unverified, and
that the owner then sets up at the service itself, belongs to the workspace that added it. So on a
server with open sign-ups the owner adds the company's domains here first.
`test/dashboard-held-domains.test.ts` holds it, on both services.

What a link makes at the platform goes with it. With a workspace of its own that is the
platform workspace, deleted by `release` when ours is closed, and its webhook goes with it.
Under the shared tenancy the one thing a link makes is its webhook, in the workspace of the
key, and `release` left it there until 2026-12-13: a closed workspace, or a server whose owner
changed the way it sends, went on being posted every event of that platform workspace, at an
address that answers 401. `release` now deletes the webhook too. A platform that refuses or
cannot be reached does not stop the close: the webhook is then left, and the log says so
(`platform_hook_left`).

**Sending.** `emails.send` hands the message to `deliver`, which calls `emails.send` on the SDK
with the workspace's key, the row's id as the idempotency key (for a request that brought a
key of its own, the key made from it and the day, The email API), the tracking switches of the
domain and two tags that name our email and workspace. Accepted: the row is stored with the
platform's id (`providerId`) and its status. Refused: the method answers 422 `send_refused` with
the platform's own sentence and stores and counts nothing. Unreachable: 503
`platform_unreachable`, nothing stored, safe to repeat. A call waits 10 seconds for the platform
(`DASHBOARD_PLATFORM_TIMEOUT_MS`), and a send that gets no answer is tried once more under the
same idempotency key (`DASHBOARD_PLATFORM_MAX_RETRIES`). What an email can carry is in "The email
API", below.

**Domains.** `domains.create` adds the domain on the platform (or adopts it when that platform
workspace already holds it), stores the platform's records as ours and points the domain's
inbound mail at the workspace's webhook with a catch-all route. `domains.verify` asks the
platform to check and mirrors the answer. `domains.remove` deletes it there first. In the
dashboard both are on the domain's page (Check again, and Delete domain behind its three dots
and in its Danger zone) and behind the three dots of its row in Domains, from one hook
(`use-dashboard-domain-actions.ts`), and a delete asks first in either place. The page has
three tabs, its view in the address as `?tab=` (`constants/dashboard-domain-tabs.ts`, the
owner's request of 2026-12-16): DNS, the default, with the records, what is missing and the offer
to publish them; Settings, with the tracking switches and the Danger zone; and History, with the
timeline. Check again and the three dots stay in the header on every tab. A domain
another account holds answers 409 `domain_refused`. The refusal carries its reason as a value
(`refusedBecause`), and the sentence the dashboard shows has a place for it
(`errors.dashboard.domainRefused`): until 2026-12-13 it had none, so the dashboard said "It may
belong to another account." whatever the reason was. For the platform that guess is still the
reason (`DASHBOARD_PLATFORM_DOMAIN_HINT`), so its answer reads as it did.

The status a domain shows is the platform's signing state, read through
`DASHBOARD_PLATFORM_SENDING_STATUSES` (`linkedOf` in `platform-domains.ts`): `verified` only once
the platform has found the signing record, `failed` when it lost it, and `pending` otherwise,
`unknown` included. The platform answers a new domain with `unknown` and `canSend: true`, since it
lets mail through until a check says otherwise, so the product does not read `canSend`, which
would show a domain added a moment before as `verified` with nothing published. A test holds it
with the stand-in answering the same way (`uncheckedDomains` in `testing/fake-platform.ts`).

**DNS connections.** Since 2026-12-12 a workspace can connect its DNS provider through the
platform, which then writes the records of a domain into its zone, so nobody copies them by hand.
The platform reaches one provider, Cloudflare. Its side is the SDK's `dnsConnections` and the DNS
calls on `domains` (`getDns`, `setDnsZone`, `syncDns`); this side is the port `ports.dns`
(`lib/dashboard/platform-dns.ts`) and six methods in the `domains` namespace
(`lib/dashboard/domain-dns.ts`, the scopes `domains:read` and `domains:write`):

| Method | REST | What it does |
| --- | --- | --- |
| `domains.connections` | `GET /v1/domains/connections` | The connections, each with its account, status, the domains it writes and its records, and `connectable` |
| `domains.connect` | `POST /v1/domains/connections` | Answers `{ object: "dns_connection_start", url }`: the page where a person signs in to Cloudflare and allows the platform (Connecting, below). `dns_connect_unavailable` where the platform cannot finish a connection started here |
| `domains.claim` | `POST /v1/domains/connections/claim` | Finishes a connection with the code Cloudflare sent the person back with. A signed-in person only, never a key, and not in the SDK, the command line or the tools |
| `domains.disconnect` | `DELETE /v1/domains/connections/:id` | Removes one (destroy, `--yes` on the command line) |
| `domains.dns` | `GET /v1/domains/:id/dns` | Whether a connection can write the zone of a domain (`zone`: `resolved`, `ambiguous`, `none`, `unusable`), which one, and what the last publish left |
| `domains.publish` | `POST /v1/domains/:id/publish` | Writes the records and checks the domain again. `replace` and `connectionId` are optional |

- **Where it is off.** `ports.dns` is `null` without the platform and with
  `PLATFORM_TENANCY=shared`: there one platform workspace serves every workspace, so a connection
  would reach the DNS of every customer. The platform's own answer that it has none (a 404, which
  is what the engine answers, `dns_unavailable`, or a list with `configured: false`) reads the
  same way. Then the two reads answer `connected: false` with nothing in them, as the platform
  statistics and the suppression list do, and the three writes refuse with 409 `dns_off`, as a
  missing port does elsewhere (`images_off`, `billing_off`).
- **Connecting.** Since 2026-12-15, at the owner's word ("let's do those", on the list that
  named DNS connect), a connection started here is finished here. `domains.connect` first puts
  the origin of `APP_URL` on the platform workspace's list of return addresses
  (`GET`/`PUT /dns-connections/return-origins` with the product's own key, keeping what other
  servers put there), then starts the connection with the workspace's key and the return address
  `APP_URL` + `/domains/connected` (`APP_PATHS.DASHBOARD_DNS_RETURN`). The person allows the
  platform at Cloudflare, and the platform keeps the grant waiting, sealed, for 15 minutes and
  sends the browser to that page with `dnsResult` (`connected`, `denied`, `incomplete` or
  `expired`) and, when connected, the one-time code `dnsClaim` (`DASHBOARD_DNS_RETURN_PARAMS`).
  The page (`dashboard-dns-connected.tsx`, kept out of the analytics, `ANALYTICS_HELD_PATHS`)
  drops the code from the address and sends it to `domains.claim`, which asks the platform to
  attach the grant to the workspace of the signed-in person (`POST /dns-connections/claim` with
  that workspace's key). That step is what stops a forwarded link: only a person signed in to
  the dashboard can claim, a key is refused (403), a code from another workspace makes the
  platform revoke the grant, and a code is taken once. A claim the platform refuses answers 409
  `dns_refused` with its sentence (`dns_claim_not_found`, `dns_claim_elsewhere`,
  `dns_claim_expired`, `DASHBOARD_DNS_CLAIM_CODES`). `returnsHere` (`DASHBOARD_DNS_RETURNS_HERE`,
  `true`) and `APP_URL` together make `connectable`; without `APP_URL`, `domains.connect` answers
  `dns_connect_unavailable`, and without the port `dns_off`.
- **Nothing is replaced without a choice.** The platform's own sync replaces a record of another
  value that stands at a name where one of ours goes (it keeps the old value and puts it back when
  the connection is removed); it merges SPF and keeps a DMARC record that is there. So
  `domains.publish` asks the platform's record check first (`verify` there, which answers what it
  `found` at each name and the problem `different-value`), and when such a record is in the way it
  answers `outcome: needs_choice` with each one in `conflicts` as `replaceable: true` and writes
  nothing. `replace: true` publishes, and the platform replaces them. The platform publishes the
  records of a domain together, so the choice covers every record in the way at once. What the
  platform could not write comes back after a publish as `replaceable: false` with its own
  sentence: a locked record (`name_taken`), the MX of Cloudflare Email Routing
  (`email_routing_locked`), several SPF records, a zone that is not active yet (that last one
  refuses the whole publish with `dns_refused`).
- **Which zone.** `domains.dns` and the publish read the platform's answer for the domain. With
  one connection holding the zone it is `resolved`; with two, `ambiguous`, and the publish refuses
  with 422 `dns_zone_choice` until `connectionId` names one, which it attaches first (`setDnsZone`).
  From then on the platform answers that one alone as `resolved` (its `chooseZone`), so a domain
  stays with the connection it was first published through until that connection is removed.
  None, or one that must be allowed again, refuses with 409 `dns_no_zone`. Any other refusal of the
  platform or of Cloudflare is 409 `dns_refused` with the platform's sentence after ours.
- **After a publish.** A domain the platform does not hold yet is linked first, as
  `domains.verify` would. After the records are written the domain is checked again
  (`ports.domains.check`), and its history gets "Records published" with what was written. A
  check that fails then is logged and the answer carries the domain as it was: the records are
  in the zone either way.
- **Removing a connection.** The platform takes the records it wrote out of the zones, puts back
  the ones they replaced and revokes the grant; that leaves the connection listed as revoked, so
  `domains.disconnect` deletes it a second time, which forgets it. A domain whose records went
  stops verifying until they are published again.
- **Nothing is stored here.** The connections, the zone of each domain and the state of the last
  publish are read from the platform each time, so this change has no migration.
- **In the dashboard.** The three dots on Domains open DNS connections
  (`dashboard-dns-connections.tsx`): each connection with its status and its ID, Remove (it asks
  first), and Connect a DNS provider, disabled with the Soon mark while `connectable` is `false`.
  Once it is `true`, the button opens the platform's page in a new tab and keeps a link to it in
  the dialog in case the browser blocked the tab. A domain that is not verified and whose zone a
  connection can write says so (`dashboard-domain-dns.tsx`); one no connection can write says
  nothing, since the way to change that is connecting. Publish the records
  sits above the records whenever one can (`dashboard-domain-publish.tsx`); records in the way
  open a dialog that lists them with what stands there now and offers Replace and publish, and two
  possible connections open the same dialog with a choice first. The answer stays on the page
  under the records until it is left (`dashboard-domain-published.tsx`).
- **The stand-in.** `src/testing/fake-platform-dns.ts` gives the stand-in platform connections
  with zones and records, the start address, the zone of a domain (`resolved`, `ambiguous`,
  `none`, `unusable`), the record check from the zone, and a sync that writes, merges SPF, adopts
  what is right, replaces what is in the way, refuses a locked record and Email Routing's MX and
  stops at a zone that is not active, as the platform's own code does (`../nextmail`,
  `apps/api/src/lib/dns-reconcile.ts` and `routes/rest/dns.ts`). `test/dashboard-dns.test.ts`
  runs all of it on both stores, the import's offer included. The docs world holds one connection
  (`dnsl_01`, the zone `example.com`).
- **Checked against the real thing.** The platform's side was built on 2026-12-15 in
  `../nextmail` (`51026dcd9`: `returnUrl` on `POST /dns-connections`, the return-origin list, the
  key's state finished at `/dns/cloudflare/callback` without a session, the grant waiting in
  `dns_link_claim`, `POST /dns-connections/claim`, and the sweep that revokes a grant nobody
  claimed), and the tests run this side against the stand-in, which does the same
  (`src/testing/fake-platform-dns.ts`, `fakeDnsAllow` playing the person at Cloudflare). The same
  evening the owner connected Cloudflare for his own workspace on our cloud, and the whole chain
  held: the consent, the callback, the return page and the claim. Publishing a test subdomain
  through it showed one thing the stand-in could not: the platform's first sync of a domain
  attaches the zone, writes the records and looks them up in public DNS, which took 11.4 s, past
  the ten seconds a platform call may take (`DASHBOARD_PLATFORM_TIMEOUT_MS`). The records were
  written all the same, but this side had stopped waiting and answered `platform_unreachable`. So
  `domains.publish` and `domains.disconnect`, which write to the provider, go through the client
  batch sends use, which waits up to a minute (`DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS`), and every
  other DNS call keeps the ten seconds. The domain verified about 80 seconds
  after its records were written, and its first email was delivered. The
  privacy policy says what is kept since that day (`site.privacy.othersDnsProvider`): the grant
  with its tokens, sealed, the address the person signed in to Cloudflare with, the account names
  and zones, and the records it replaced (put back when the connection is removed), and this
  product shows that address and those names to anyone in the workspace who can read domains.

**Events.** `platform-events.ts` takes a delivery in four steps: the signature is checked with
the workspace's webhook secret (`verifyWebhookSignature` from the SDK), the event id is recorded
in `platform_events` so a repeat changes nothing, the email is found by `providerId` and must
belong to the workspace in the address, and then the status, the timeline and the day's metrics
move. A status only moves forward (`DASHBOARD_EMAIL_STATUS_RANK`), so a late "delivered" does not
undo "opened". The timeline holds one `sent`: when the platform answered a send with `sent`, the
send already wrote it ("Handed to the sending provider."), so the platform's `email.sent` adds no
second one, while it still goes to the workspace's webhooks. When the send answered `queued`, the
platform's `email.sent` is the one that writes it. Domain events refresh the domain from the platform. If handling fails the event
id is released and the answer is 503, so the platform sends it again. A delivery over 8 MB
(`DASHBOARD_PLATFORM_MAX_BYTES`) is refused with 413 before its event is read, and one whose
signature does not check with 401. The platform does not send either again.

An event can come before the email it is about has its `providerId`. The platform sends a
message before it answers the call that asked for it, and posts that message's events to the
webhook before it answers too: measured on 2026-12-12, a send took 2.7 to 4.3 s while the
webhook answered at once, and 6.8 s every time the webhook took 3 s. So `email.sent`, and
`email.delivered` for an address the platform hosts itself, always reach the webhook while the
send is still waiting for its answer and has not written its row, and waiting for the row would
only hold the answer back by as long. Every send carries two tags, the email's own id and its
workspace (`DASHBOARD_PLATFORM_TAG_EMAIL`, `DASHBOARD_PLATFORM_TAG_WORKSPACE`), and the platform
hands them back on every event. An event tagged for another workspace is left alone at once
(with the shared tenancy every workspace's webhook hears every send). An event tagged with an
email of this workspace, under ten minutes old (`DASHBOARD_PLATFORM_EVENT_EARLY_MS`), whose row is
not written yet or has no `providerId` yet, answers 503 at once with its id released, and the
platform sends it again, a minute later at the soonest, when the row is there. That costs the
webhook nothing: the platform and the engine count a failure against an endpoint only for an
event they have given up on, never for one they will try again. The email of a broadcast or an
automation is the exception: its row is written once its send is over, so one without a
`providerId` was taken while its answer got lost (The email API, Idempotency). The first event
that names it by its tag gives it the platform's id (`adoptedEmail`) and is handled like any
other, so what became of it is told. An event the workspace cannot
place at all, untagged, of an email it does not have, or over ten minutes old with no row to
land on, is dropped (`platform_event_uncorrelated` in the log) with a 2xx. The email's status
does not wait for the retry: a send stores the status the platform answered (`sent`), and the
retry adds the event to the timeline, the metrics and the workspace's own webhooks.

**Receiving.** Every domain gets a catch-all route to the workspace's webhook. The webhook does
not ask for content (`includeContent`): the platform puts the content on every `email.routed`
whatever that flag says, and it refuses the flag from a key without `threads:read`, a scope the
workspace keys do not hold. Asking for it would make the platform refuse the webhook with 403,
and the stand-in refuses it the same way. An `email.routed` event whose recipient is on a domain of
the workspace becomes a row in the `inbound` collection (sender, recipient, subject, text, HTML
and its files) and adds one to the workspace's received count. Mail for a domain the workspace
does not have is ignored. Text and HTML are cut at 262,144 characters each. The sender, its name,
the subject and the `Message-ID` are a stranger's text as well, so since 2026-12-23 each is cut at
1,000 characters (`DASHBOARD_INBOUND_HEADER_MAX`): a subject of 2 MB is more than one row of D1 can
hold, and the write failed every time the platform sent the event again. `inbound.list`,
`inbound.get`, `inbound.attachments` and `inbound.attachment` read them (`/v1/inbound`, the scope
`emails:read`), `inbound.update` deletes files of one and `inbound.remove` deletes one (the scope
`emails:write`), and the dashboard shows them under Emails, "Received" (`dashboard-received.tsx`,
`dashboard-received-email.tsx`). The list keeps its search, page, domain and dates in the address,
and the page of an email its tab (`?tab=text`, `?tab=json`; the preview is the default and is
not written). Nothing deletes received mail by itself: only a person or a program does, and a
deleted email still counts toward the received emails of its month. The HTML of a received
message is only ever drawn inside `EmailBodyFrame`, which is sandboxed: never put it in the page
itself.

**The text and HTML count toward storage.** Since 2026-12-12 the bytes of the text and the HTML
an email keeps, in UTF-8 after the cut, count toward the storage of the plan like its files
(`lib/dashboard/inbound-body.ts`, What the plan allows). `routedEvent` decides before it writes
the row: when they fit the room the plan has left (`inboundBodyOf`), the row keeps them, and once
it is written they are counted with one ledger row whose id is the email's own and whose key is
empty, since nothing of it is in the file storage (`inboundBodyCounted`). A crash between the two
counts too little, never too much. When they do not fit, the email is still recorded with its
sender, its recipient, its subject, its spam mark, its size and its list of files, but `text` and
`html` are `null` and the row has `bodyCause: storage_full`, which `inbound.get` answers as
`bodyReason`, in words (`DASHBOARD_INBOUND_BODY_REASONS`), the way a file that did not fit is
`not_kept`. Its files follow their own rules after that, and the message is not read for content
ids, since there is no HTML to show them in. Mail keeps arriving, and the received count of the
month still moves. `inbound.remove` gives the room back (`inboundBodyFreed`, after the row is
gone), and closing a workspace removes its ledger with everything else. A row from before has no
`bodyCause` and is read as kept. The page of a received email shows the reason in a `Notice`
above the message. `test/dashboard-received-mail.test.ts` holds it on both stores.

**The files of received mail.** Until 2026-12-11 only the name, the type and the size of a file
were kept. That day the owner asked for the files themselves, "robustly everywhere". The code is
`lib/dashboard/inbound-files.ts`, its numbers are in `constants/dashboard-inbound.ts`, and
`test/dashboard-inbound-files.test.ts` holds every rule below on both stores. What was added on
2026-12-12 (deleting, content ids, pictures in place, storage) is held by
`test/dashboard-received-mail.test.ts`, also on both stores.

- **What the platform sends.** `content.attachments` of `email.routed` names each file as
  `{ id, filename, mimeType, size, url, expiresAt }`. The `url` answers the file to anyone, with
  no key, for one hour (the platform and the engine both give it that long). It is a capability,
  so it is never in an answer, a webhook or a log. While a file waits, its link is on the row
  sealed with `ports.vault` (in clear without `AUTH_SECRET`, as a webhook's signing secret is),
  and it is wiped the moment the file is stored or given up. The list is read defensively: an
  entry that is no object is left out and a field of the wrong kind is read as empty, so a
  malformed event cannot make the handler throw and be sent again for ever.
- **The row.** The files stay on the `inbound` row, and there is no collection for them. Each
  entry of `attachments` has `id`, `filename`, `mimeType`, `size`, `state`, `key`, `link`,
  `expiresAt`, `attempts`, `contentId`, `disposition` and `cause` (why it is not kept), the row
  has `raw` (the message itself while it waits to be read, below) and `dueAt`: when its waiting
  files or its message are due, or `null`.
  One read answers an email with its files, and the schedule finds a row that waits the way it
  finds an image: `0037_inbound_files.sql` puts `inbound` into the index `dashboard_rows_due`,
  which holds only rows with a `dueAt`. The id of a file is `att_`, the id of its email without
  `in_`, and its place in the list (`inboundFileIdOf`), so `att_01_0` is the first file of
  `in_01` and no lookup of its own is needed. Only one writer touches the list at a time: the
  row is put with a lease in `dueAt` before the first try, and the schedule claims it with
  `claimDue`. A person who deletes a file meanwhile does not wait for the lease: the copy
  writes over the row as it is at that moment (`inboundFilesSettled`, with `changedRow`, Storage)
  and keeps every file the person marked `removed`,
  deleting what it stored for one (Deleting, below).
- **States.** `state` has a set of its own (`DASHBOARD_INBOUND_FILE_STATES`): `pending` while a
  copy is still to be made, `stored` once the bytes are kept, `too_large`, `not_kept` and, since
  2026-12-12, `removed`. A `pending` file whose link has run out is answered as `not_kept` at
  once, before the schedule has written it down. `reason` says in words why a file is
  `too_large`, `not_kept` or `removed`, from its `cause` (`DASHBOARD_INBOUND_FILE_REASONS`: the
  storage of the plan was full, its link ran out, storage is not connected, its link was not a
  public address, it arrived before files were kept), and is `null` for `stored` and
  `pending`.
- **Limits.** One file is 25 MB at most, all files of one message 25 MB, and 50 files are
  listed (`DASHBOARD_INBOUND_FILES_MAX`, as before). 25 MB is the largest message the platform
  takes (Cloudflare Email Routing), and the default of the engine. A file over the limit, or one
  that takes its message past it, is `too_large`: it is listed with its name and size and never
  fetched. They are technical caps, not plan limits.
- **Where a file is kept.** In `ports.files`, under `inbound/<workspace>/<email>/<file>`
  (`inboundFileKeyOf`). `GET /v1/files/:key` cannot answer it: that route takes only the key of
  a hosted image or font, and only a file of the four image and four font types.
- **The first try.** `firstInboundCopy` runs while the event is handled, before the workspace's
  own `email.received` event is posted, so an endpoint that asks for the files at once usually
  finds them stored. It takes the files in order while they fit 5 MB together (what an image
  copy reads inside a request), 20 at most, two at a time, and gives them 2 seconds in all, because the
  platform waits 5 seconds for an answer to its webhook: a file whose turn comes later than
  that is not started, and one that is running is cut off. Two at a time, because a Worker
  holds six connections at once and a copy holds two, the platform's answer and the write to
  storage: more copies at once would wait on each other. It never throws: a failure is logged
  and the files stay `pending`.
- **The schedule.** `copyDueInboundFiles` claims 10 emails a run with a five minute lease and
  copies their waiting files one at a time, the ones tried least first, with 30 seconds for a
  file and 50 files a run, which keeps a run well inside the requests a Worker may make. After
  40 seconds it starts no further copy, and what it left untried is due again at once. A copy that failed is tried again after 1 minute and then every 5, until the link's
  `expiresAt`: then the file is `not_kept`, its link is wiped and it is never tried again. A
  link that names no end is given an hour, and none is waited on for more than a day.
- **A file is never held whole in memory.** The Worker has 128 MB. `ports.downloadFile`
  (`lib/dashboard/file-download.ts`) answers the body of the platform's answer as a stream, and
  `files.put(key, body, type, size)` takes that stream with the size the platform announced. R2
  wants the length of a stream beforehand, so `bucketFiles` pipes it through the runtime's
  `FixedLengthStream`: a file is stored only when exactly `size` bytes arrive, and a link that
  answers more or fewer fails the try. The memory store collects the stream, and the folder of
  `apps/server` writes it beside its place and renames it when it ended well (Hosting, On a
  server of one's own). A file of no bytes is stored without a fetch.
- **The fetch.** Only from a public `https` address (`publicAddressOf`, the guard the image
  copies and webhook addresses pass), 3 redirects at most with every hop checked the same way.
  It names itself `file-copy/1`. A file whose link is no such address, and every file while
  storage is not connected, is `not_kept` from the start. So a local run against a local
  engine keeps no files: its links are on `http://localhost`.
- **Reading.** `inbound.list` and `inbound.get` answer `files`, each with its `id`, `state`,
  `reason`, `contentId` and `disposition`. `inbound.attachments` (`GET
  /v1/inbound/:id/attachments`) answers the files of one email, and `inbound.attachment` (`GET
  /v1/inbound/:id/attachments/:attachment`) one file by its id, each as an `attachment` object
  with a `downloadUrl`, an `inlineUrl` and their `expiresAt` while it is stored. Both need the
  scope `emails:read` and are refused to a test key like the rest of received mail. They
  replaced `inbound.inspect`, which was never published (The SDK and the CLI, Releasing).
- **The link.** `downloadUrl` is `GET /v1/downloads/:token` on the API's own host
  (`API_PATHS.DASHBOARD_DOWNLOAD`). The token is the workspace, the email, the file and the
  moment it ends, signed with `ports.sign` (the purpose `inbound-file:`), and it lasts one hour.
  It needs no key, because a program, the command line, an MCP client and the assistant have to
  be able to hand it on. It is not a method (rule 12) and `routes/dashboard-group.ts` mounts it
  before `requestScope`, so it writes no log and counts no request. The API's host holds the
  session cookie, so the answer can never render there: `Content-Disposition: attachment` with
  the name of the file (control characters and path separators taken out, and `filename*` for
  what is not ASCII), `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src
  'none'; sandbox` and `Cache-Control: no-store`, whatever the type. The type itself is sent
  only when it is shaped like one, and `application/octet-stream` otherwise. A forged link, a
  file that is not stored and an email that is gone answer 404, an expired link 410, both with
  an empty body.
- **A picture in place.** `inlineUrl` is `GET /v1/inline/:token` (`API_PATHS.DASHBOARD_INLINE`),
  a token of the same shape signed for another purpose (`inbound-inline:`), so a download link
  does not open there and an inline link does not download. It is handed out only for a stored
  file whose type names PNG, JPEG, GIF or WebP, and the route looks at the first bytes
  (`imageKindOf`, the check image copies pass): it answers the bytes with that type and
  `Content-Disposition: inline`, under the same `nosniff`, sandboxing `Content-Security-Policy`
  and `no-store`, and anything else, an SVG or HTML file whatever its name says, with `415` and
  no body. It is mounted before `requestScope` too, and is not a method (rule 12).
- **Content ids.** The platform names no `Content-ID` and no disposition in `email.routed`, but it
  sends `raw`: a link to the message itself (`{ url, size, source, expiresAt }`, one hour, the same
  capability as a file's link, sealed on the row and wiped once read). It is read only when the
  email has files and its HTML has `cid:` in it, since only then is a content id of use, and only
  up to 32 MB (`inboundRawFrom`). `inboundPartsOf` (`lib/dashboard/inbound-parts.ts`) reads the
  stream line by line and keeps the headers of each part only, never a body: it follows the
  platform's own splitter (a part with no type is `text/plain`, or `message/rfc822` inside a
  digest, a multipart part is a container, a `text/plain` or `text/html` part that is not an
  attachment is the body, every other part is a file, in the order they come, and a boundary is
  matched innermost first with only spaces or tabs after it). It gives up on a message past the
  platform's own limits (2 MB of headers, 5,000 parts, 256 levels). The parts are taken only
  when they are the files of the email: as many as the platform listed, of the same type at every
  place, and of the same name where both names are plain. Then each file gets the `contentId`
  (without its angle brackets) and the `disposition` (`inline` or `attachment`) of its part;
  otherwise nothing is guessed, `inbound_parts_mismatch` is logged and both stay `null`. The
  message is read beside the first try of the copies, in the same 2 seconds, when it is at most
  5 MB, and otherwise by the schedule, with 30 seconds; a read that fails is tried again like a
  file, until the link ends. On 2026-12-12 the splitter of the platform (`../nextmail`,
  `apps/api/src/lib/mime/streaming-splitter.ts`) and `inboundPartsOf` were run once over eight
  crafted messages (Outlook's related parts, Apple's mixed ones, a forwarded message, a digest,
  defaults, comments, loose boundaries and parts with no blank line): they found the same parts,
  in the same order, with the same types and content ids. The real platform has not been asked.
  A header is read in one pass, however long it is and whatever brackets it holds (Slow input, in
  The email API), since a stranger writes it.
- **Deleting.** `inbound.update` (`PATCH /v1/inbound/:id`, `removeAttachments`: up to 50 ids)
  deletes files of one email and answers the email; `inbound.remove` (`DELETE /v1/inbound/:id`)
  deletes the email with all its files and answers `{ object: "inbound_email", id, deleted:
  true }`. Both need the scope `emails:write`, which owners, admins, members and keys with full
  access hold, and not viewers, sending keys or test keys, and both are `destroy`, so the command
  line asks for `--yes`. An id the email does not have is `404 attachment` and changes nothing; a
  file named again, or deleted before, changes nothing. A deleted file keeps its entry with the
  state `removed`, `key`, `link` and `expiresAt` wiped, so the list of what arrived stays true.
  Both delete the bytes (by their key, which is derived, so a copy still in flight is caught),
  give the storage back through the ledger, write the row (or remove it), and then delete and
  give back once more, for a copy that landed in between. A file still `pending` can be deleted
  too: the copy that lands later sees `removed` and deletes what it stored. Deleting an email
  does not give back its count in the month's received emails.
- **Rows from before.** They are not rewritten: a file without an id or a state is read as
  `not_kept` with the id its place gives it and the reason "It arrived before files were kept."
  (Storage, Changing the shape of a row), and a file without `contentId`, `disposition` or
  `cause` has them `null`.
- **Closing a workspace** removes them: `removeInboundFilesOf` deletes everything under
  `inbound/<workspace>/` (`files.removeUnder`, which lists the bucket by prefix), before the
  rows go and once more after, for a copy that landed in between. A copy that ends after its
  email is gone removes what it stored.
- **In the dashboard.** The page of a received email lists the files under Attachments, with
  type, size and state, and the reason as a hint on the state (`dashboard-received-files.tsx` over
  the table `dashboard-received-files-table.tsx`, which the docs scene and the site's figure draw
  too). A stored file has a Download button: it asks `inbound.attachment` for a fresh link and
  opens it. A stored or waiting file has a bin, which asks first (`DashboardRemoveDialog`) and
  calls `inbound.update`, and Delete email, behind the three dots of the page's header, in the
  Danger zone at its foot and behind the three dots of its row in Received, deletes the email
  with `inbound.remove` (it asks first, and the page goes back to the list). While a file is `pending` the page asks again every
  five seconds. When the HTML has `cid:` in it and a file is stored, the page asks
  `inbound.attachments` for the links (`useDashboardReceivedImages`, again when a file is stored
  and every 45 minutes, before the links run out) and hands `EmailBodyFrame` a resolver
  (`inboundImageResolver` in `apps/api/src/lib/inbound-images.ts`, `@repo/api/inbound-images`):
  a `cid:` names the file with that content id, exactly or in another case, or, for a file whose
  content id is not known, the one file whose name is the id or the id before its `@`, as Outlook
  writes them. The frame swaps only `src` and `background` attributes that start with `cid:` for
  the link the resolver gives, after checking it is an `http` or `https` address with nothing in
  it that could end a source, and its `Content-Security-Policy` then lists exactly those links
  after `img-src data:`, so nothing else on that host or any other is ever loaded
  (`emailFramePolicyOf` in `packages/ui/lib/email-body-frame.ts`). Without the resolver the frame
  is as it was: no address is loaded at all.
- **The frame's policy comes first.** The email is parsed, locked (no script, no frame, no event
  handler, no address that loads) and written out again, and the policy goes in front of all of it,
  in the page the frame is given. Markup can be written so that a browser reads it another way the
  second time, and with the policy inside the email's own head a crafted message could push it to
  where it does nothing: opening such an email then told its sender. So since 2026-12-23 the email is
  read and locked again until two readings in a row agree (`EMAIL_FRAME_READINGS`), and one that
  never settles is not drawn: the reader sees "Not safe to show" and is told to read its plain text.
  `test/email-frame.test.ts` holds it. The frame has no `allow-scripts`, and never gets it: with it
  a stranger's message would run in the reader's session.
- **What has run, and what has not.** `test/dashboard-inbound-files-workerd.test.ts` bundles
  the copy as the Worker bundles it and runs it in Cloudflare's own runtime (workerd), against
  a stand-in for the platform and for the bucket: a file of the announced length arrives as a
  stream, a shorter, a longer and a stalled one are refused, and nothing hangs. The copy has
  never met the real platform or R2 itself: every other test uses a stand-in for the link
  (`src/testing/fake-inbound-files.ts`) and the memory store.

`test/dashboard-platform.test.ts` runs the link, sending, domains, events and receiving above,
and the two sections below, against a stand-in for the platform (`src/testing/fake-platform.ts`),
on both stores. On 2026-12-12 a server of one's own sent through the real platform with this layer.

## OpenEmail: the other service a server of one's own sends through

On 2026-12-13 the owner decided that a server of one's own can send through OpenEmail
(`open.email`, another project of his) with its owner's own API key, in place of the platform
and of the engine: "we want to allow people to bring their api key of open.email and basically
use it as a provider instead of nextmail". He asked for it on a branch of its own,
`openemail-integration`, which was merged into `main` on 2026-12-13 (AGENTS.md, rule 14). It
is tied to no service of ours, and no key of ours is involved. It is for a server of one's
own only. Our cloud keeps sending through the platform: `dashboardOpenEmail` answers `null`
unless `SELF_HOSTED` is on, and the Worker is never sent `OPENEMAIL_API_KEY` or
`OPENEMAIL_API_URL` (`WORKER_SECRETS`, `never`).

OpenEmail is a mail host, not a sending API. It hosts mailboxes on a team's domain, and an
email leaves from a mailbox that owns the From address. Its API has another shape than the
platform's, so it has a layer of its own beside `platform*.ts`, behind the same ports:

| File in `lib/dashboard` | What it holds |
| --- | --- |
| `open-email-client.ts` | One `fetch` with the key as a bearer, which follows no redirect and waits 20 seconds at most. `OpenEmailFailure` carries OpenEmail's `error` code, and `openEmailFailureOf` reads a 429, a 5xx and a failed connection as "not reached" and every other answer as a refusal |
| `open-email-shapes.ts` | The zod shapes of the answers and of the two webhook bodies. Every field is read with a fallback, so a field OpenEmail adds or drops cannot throw |
| `open-email.ts` | `dashboardOpenEmail`, the link: who the key is, the row in `platform_links`, the secret of the webhooks and the mailbox of each domain. Also `openEmailKeyProblem`, which the Server tab asks before a key is kept |
| `open-email-domains.ts` | The `domains` port: taking a domain, its sender mailbox, the catch-all and the webhooks, and removing them |
| `open-email-send.ts` | `deliver`, `deliverMany`, `mail` and `room` |
| `open-email-suppressions.ts` | The `suppressions` port, on the do-not-send list of the account |
| `open-email-events.ts` | The two webhook receivers |
| `open-email-ports.ts` | `openEmailPortsOf`, which `platformPortsOf` answers with when there is no platform key |

Its constants are in `constants/open-email.ts` (the name, the address, every code, sentence and
number), its paths are `OPEN_EMAIL_API_PATHS` in `vendor-paths.ts`, and its types are in
`types/interfaces/open-email.ts`. `packages/sdk` is not involved.

**What it was read from.** OpenEmail's contract was read on 2026-12-13 from its OpenAPI
document (the snapshot of 2026-12-11 in the repository of its command line), its guide for
agents and its source. The same day the 25 calls the layer makes and the two webhook bodies
were compared with the document OpenEmail publishes (`open.email/openapi.json`): they read the
same there, but for `rights` in the answer of `whoami`, which the published one does not have
yet and the layer reads as absent. Nothing here has been run against the real service: that
needs an account and a domain. What was asked of the real service is one thing: `whoami` with
a key that does not exist, which it refuses with 401 and `unauthorized`, as the layer reads it.
The stand-in (`src/testing/fake-open-email.ts`) answers the calls the
layer makes the way those documents say, and `test/dashboard-open-email.test.ts` runs the layer
against it on both stores, 43 tests on each. One test of `apps/server` (`test/server.test.ts`,
"over the wire") runs a whole server against the stand-in over HTTP: it takes a domain, sends
an email, is told with a signed event that the email was delivered, and keeps a message that
arrives with its file on its disk.

The layer and the stand-in were written from one reading, so on 2026-12-13 a second reader went
through every call against the code of OpenEmail's server itself (`apps/core/src`, commit
`02e52d69`). The paths, the fields, the codes, the signature and the units of time held. Five
things did not, and the stand-in had hidden three of them, so both were changed: a domain taken
with no `sendOnly` has all its addresses delivered inside OpenEmail (A domain); `discardIncoming`
is no field of `POST /identities` (The sender mailbox); `POST /domains` asks for the ownership
record on every call (A domain); a recipient can fail for a moment only (Sending); and the
limits of a mailbox are lower than first read (The limits are OpenEmail's). The stand-in now
answers as that code does on each of these.

**The key.** An account API key (`oek_...`). `GET /api/v1/auth/whoami` has to answer `type:
account` with no `domains` and no `rights`. A mailbox password, a key limited to some domains
and a key limited to some rights are refused with a sentence that says which
(`not_account_key`, `key_scoped`), because the layer makes mailboxes, routes and list entries
across the account. `OPENEMAIL_API_URL` names another deployment of OpenEmail. It has to be an
`https` address (or this machine), or no call is made and the key is never sent
(`address_unsafe`).

**The link.** One row per workspace in `platform_links`, as with the platform, so the services
of `workspace.get` and a change of way read it as they are. It is `ready` once the key was
accepted: `keyId` is the word `openemail`,
`webhookId` stays empty, and `webhookSecret` is a secret made here and sealed, which both
webhooks of every domain of the workspace are signed with. The account is asked of the key once in each run of the
server and kept nowhere, so a key of another account, saved later, is not sent
the ids of the first. `platformWorkspaceId` and `keyToken` are the platform's and are left as
they are: with the account's id in the first, the platform's layer would ask for a key for a
workspace it never made, after a change of way made in the settings file. The word is what tells such a row
from the platform's: a row left by the other way, after such a change, is made again by whichever layer reads it. Nothing is made at OpenEmail for a link. A key that is refused
leaves the link `refused` with OpenEmail's code, asked again a minute later, and a method then
answers `platform_link_refused` with the sentence. No answer leaves it `pending`, and the method
answers `platform_unreachable`. Every workspace of the server shares the one account, as with
the platform's shared tenancy: one do-not-send list, one set of limits, one reputation.

**A domain.** OpenEmail takes a domain in two steps, and so does the domain page
(`takenOf` and `claimed` in `open-email-domains.ts`):

1. `domains.create` asks `POST /api/v1/domains` with `sendOnly: true`. Until the ownership
   record answers in DNS, OpenEmail answers `domain_not_verified` with that one TXT record
   (`_openemail.<domain>`, the account's own token), and the domain is stored `pending` with it.
2. `domains.verify` asks again: the same call is OpenEmail's whole onboarding loop, and the
   only one that turns sending on. Once the record is seen the domain exists there, the answer
   lists the records with whether each was found (the return path `oe-bounce`, the two DKIM
   names, DMARC), and the layer sets the sender up (below). The domain is `verified` when
   OpenEmail says `sending`, which it does once the return path and both signing records
   answer. A domain OpenEmail has stopped is `failed`, and the history of a verified domain
   says when its account is still in its sandbox.

OpenEmail asks for the ownership record on every `POST /domains`, also for a domain the
account holds, and leaves it out of the records it lists. So until sending is on the layer
keeps that record in the list, as found, and the history says to keep it. Once the domain
sends, a check asks `GET /domains/:domain` and `POST /domains/:domain/dns/check`, which need no
proof: the record can then be taken out of DNS, and a check never turns a domain that sends
back to `pending` over it.

**A domain this server adds only sends.** With no `sendOnly`, OpenEmail takes itself for the
home of every address of the domain, whatever its MX says: mail that anybody sends through
OpenEmail to an address there is delivered inside OpenEmail, where the catch-all (below) leads
it to the sender mailbox, and never reaches the mailbox it was for. A team that adds its
company domain here and keeps its mail elsewhere would lose the sign-in codes it sends to its
own people. With `sendOnly: true` its own MX stays the home of the domain, OpenEmail relays to
it like to any other, and lists no MX record. A domain the account already holds is left in
the mode it has: `POST /domains` changes no flag of one. So a team that receives its mail at
OpenEmail keeps receiving, its MX is listed, and mail for an address with no mailbox of its
own comes to Received here. To receive here for a domain this server added, turn receiving on
for it at OpenEmail (`sendOnly: false`), publish the MX the next check lists, and verify.

A name belongs to one workspace of the server. All workspaces share the one account, where a
domain needs no proof the second time, so a second workspace adding the name would get it
verified with nothing published and take the webhooks over. The wrap that keeps a name to one
workspace under the platform's shared tenancy (`oneWorkspaceDomains`, The platform) is on this
port too, always, and with it the rule that a domain the account already holds is added by the owner
of the server and nobody else.

The history of the domain says what to publish next. A domain's history gets a line when its
status changes, and here the status stays `pending` through both steps. So `claimed` marks its
answer `noted`, and `domainLinkedTo` then writes a line for a detail that differs from the last
one, whatever the status: "Publish the ownership record, then verify", then "Publish the other
records", and the same line is not written twice. The platform's answers are not marked, so
its history is what it was.

`platformDomainId` is the name of the domain, which is OpenEmail's key for it, and
`platformRouteId` is the id of its sender mailbox. A domain another account holds, one over the
account's limit and one OpenEmail blocks are refused with `domain_refused` and its sentence.

**The sender mailbox.** OpenEmail lets a mailbox send from an address it owns, and a catch-all
that leads to a mailbox makes it own every address of the domain. So for each domain the layer
makes one mailbox, `<slug>-sender@<domain>` (`OPEN_EMAIL_SENDER_LOCAL`): `ephemeral`, so that
deleting it frees its address at once, with
a message webhook to `POST /webhooks/openemail/:workspaceId/mail` and an event webhook to `POST
/webhooks/openemail/:workspaceId` (Where services post to us), in one request under an idempotency key made from the
domain row, the address, the two addresses of this API and the secret. Then it tells the
mailbox to store nothing (`PUT /mailboxes/:id/filtering` with `discardIncoming`, which
`POST /identities` does not take), and makes a
catch-all pattern `*` to that mailbox. Each step can be repeated:

- The address is taken. A mailbox there that is `ephemeral` is one this layer made (an earlier
  try, or the same account under a server that was installed again), and it is adopted with its
  webhooks set again. Any other mailbox is somebody's: it is left alone, and the domain is
  `failed` with `sender_taken`.
- The catch-all exists. One that leads to this mailbox is ours. Any other is left alone, and
  the domain is `failed` with `catch_all_taken`, which names the remedy: a subdomain.
- An address has a route, a group or a narrower pattern of its own at OpenEmail. Those rank
  above the catch-all, so the address belongs to whatever they lead to, and an email from it is
  refused here with OpenEmail's `sender_not_owned` and a sentence that says why.
- OpenEmail refuses the webhook addresses, because they are not public `https` ones, as on a
  local run. The mailbox is then made without them and without `discardIncoming`, so mail it
  receives is kept there and not lost, the domain sends, and the link carries `events:<code>`,
  which shows receiving as degraded. The history of the domain says so and names the remedy, a
  public `https` address, since nothing else would: emails would stay `queued` with no word of
  what became of them. Each `domains.verify` sets the webhooks again, and so does a send once
  half a day has passed since the last time in this run of the server (`hooksDue`,
  `openEmailHooksKept`). That turns a webhook back on that OpenEmail switched off after a day
  of failures, which it does not do by itself, and drops what it would have told meanwhile.
- The account has no room for a mailbox (its sandbox holds three): `failed` with
  `mailbox_limit_reached`.
- The account may make no mailbox for now (OpenEmail counts the mailboxes made in a day, three
  in its sandbox, and answers 429): the domain stays `pending`, the history says to verify
  again later, and the next check makes the mailbox.
- The mailbox is gone, deleted at OpenEmail by hand. An email is then refused with
  OpenEmail's `not_found`, and the next `domains.verify` makes the mailbox again, under a new
  idempotency key, since OpenEmail never makes a mailbox twice under one.

The webhooks are the mailbox's own and not the domain's: OpenEmail has one event webhook for a
domain, and a team that uses the domain there may have its own, which is never replaced. The
cost is `domain.dns_changed`, which only the domain's webhook hears, so a domain turns verified
on a check and not by itself.

`domains.remove` deletes the catch-all that leads to the mailbox, the mailbox, and then the
domain, which OpenEmail refuses while other routes, patterns, aliases or hostnames are on it
(`OPEN_EMAIL_DOMAIN_KEPT_CODES`): the domain then stays there, since it is not ours alone. A key OpenEmail no longer accepts does not stop a domain
from being removed here.

**Sending.** `deliver` asks `POST /api/v1/mailboxes/:mailboxId/send?save=false&bounce=false`
for the mailbox of the email's domain, so no Sent copy and no bounce notice are kept there.
`X-Delivery-Id` is `<slug>-email:` and a key (`ownKeyOf`), hashed when it is over 200
characters or holds anything but letters, digits, `.`, `:`, `-` and `_`, and it is stored as
`providerId`. The key is the id of the email. For an email sent with an idempotency key it is
the key the platform gets, made from that key and the day (`platformSendKeyOf`), because OpenEmail
remembers a delivery id for 14 days and this API an idempotency key for one: without the day,
the email a program sends under
the same key the next morning would be answered with yesterday's and never leave. For an email
of a broadcast it is the broadcast and the reader, so a reader asked about again (below) is
asked under the id OpenEmail may already know. From, To, Cc, Bcc and Reply-To become
OpenEmail's `{ email, name }`. `In-Reply-To` and `References` among the headers become its
`inReplyTo` and `references`, which it reserves as headers. Tags are not sent, since it has
none, and neither are the tracking switches, since it counts no opens and no clicks. A file
given as content goes as it is, with the type it names and none of that type's parameters
(`text/csv; charset=utf-8` goes as `text/csv`, since OpenEmail refuses a `;` there), and with
no type where the one given is none. A file given by address is fetched here first, under the rules
of `ports.downloadFile` (public `https`, three redirects), 10 MB in all, and carried in the
request. One that cannot be fetched refuses the email. A header OpenEmail writes itself or
takes from no sender (`Content-ID`, `Authentication-Results`, `X-Envelope-To` and the like) and
a 26th header refuse the email too, with OpenEmail's reason and the name it gives. A file
with a `contentId` refuses the email before anything is sent (`no_inline`), since OpenEmail
shows no file in place. The answer
names each recipient:

- Every recipient failed for good (a sandbox that has not verified them, the do-not-send
  list): the email is refused with `send_refused`, each address with its reason, and nothing is
  stored.
- Every recipient failed, and each only for now (`OPEN_EMAIL_TRANSIENT_CODES`:
  `temporary_failure`, `internal` and five more that OpenEmail answers for a fault of its own).
  OpenEmail's rule is to ask again under the same delivery id, so the layer does, twice, half
  a second and a second and a half later. Then `emails.send` answers `platform_unreachable`,
  a held email waits for its next turn, and a broadcast counts that reader as failed and goes
  on, so one reader cannot hold the rest up.
- Otherwise it is accepted: `delivered` when every recipient that did not fail has a mailbox at
  OpenEmail, and `queued` otherwise. A recipient that failed beside others is reported by the
  events, as failed, whatever the reason was: nothing asks again for one recipient of an email
  the others already got.
- A 429 (`rate_limited`, `sending_paused`), a 5xx and no answer are "not reached". The method
  answers `platform_unreachable`, and the mailbox is left alone until the time OpenEmail named
  (`Retry-After`, or a minute when it names none), so a limit is waited out and not asked about
  again and again.

`emails.batch` goes the same way, one email at a time, since OpenEmail has no call for many
(`deliverMany`). Each email has a delivery id of its own. One that a limit stops, and every
one after it, is listed with `platform_unreachable`, the ones before it are sent, and a repeat
of the request under its idempotency key answers the same list.

`mail` (sign-in codes, invitations, notices) leaves from the mailbox of the verified domain of
`MAIL_FROM`, marked `autoSubmitted: auto-generated`, and is refused with "verify the domain
first" while no workspace has that domain. An account in its sandbox refuses it for a recipient
it has not verified, like any other email, so an invitation or a sign-in code then reaches
only such a recipient: the hosting page of the docs says to ask for production access first.

**The limits are OpenEmail's.** An account sends so many messages an hour and a day, and each
mailbox has limits of its own beside the account's. The numbers in its code on 2026-12-13
(`src/lib/plans.ts`; its own store may hold others): on Starter an account 100 an hour and
1,000 a day and a mailbox 10 an hour and 100 a day, on Pro an account 200 an hour and 2,000 a
day and a mailbox 100 an hour and 500 a day, and in the sandbox three mailboxes, so three
domains. All mail of a domain leaves through one
mailbox, so a domain here sends 100 emails a day on Starter and 500 on Pro, and the layer does
not spread a domain over several mailboxes to get around that, which
OpenEmail's rules forbid. OpenEmail's own design note says these limits are shaped for a person
and that an application reaches them by working. Its design for a sending door that needs no mailbox (`POST
/domains/{domain}/messages`, proposed 2026-09-15) is not built. When it is, `handed` in
`open-email-send.ts` is the one call to change.

**Scheduled emails.** OpenEmail keeps a scheduled send as a draft in the mailbox, 500 at most,
and the mailbox here keeps nothing. So `ports.scheduling` is `null` and `ports.heldSchedule` is
`true`: `draftOf` marks every scheduled email `held`, with a topic or without, and the schedule
hands it over at its time through the path a scheduled email on a topic takes (The email API,
A scheduled email on a topic). An email without a topic skips the second look and turns
`queued` with "Queued at its time.". One that OpenEmail cannot take yet waits and is tried
again, for a day. `deliver` refuses an email that still carries a time, which happens only
where the hold could not keep its files.

**Broadcasts.** Two things were added to `advanceBroadcast` for a service with low limits, and
neither changes anything for the platform. Where the service can make a reader wait
(`ports.room` is set), one group goes at a time and one broadcast after another.

- `ports.room(workspaceId, domain)` says how many more emails the service takes now. For
  OpenEmail it reads the send usage of the mailbox and of the account (`/send-usage`), takes
  the smallest room among the limits of both, and leaves a fifth of the smallest hourly limit
  to other mail (`OPEN_EMAIL_ROOM_RESERVE_SHARE`). A group is cut to it, and the broadcast waits,
  still `sending`, while it is zero. It is zero too while OpenEmail cannot be reached.
- A result with `deferred` (a limit met in the middle of a group) stops the group there.
  `deliverMany` sends one email at a time and answers every later one as deferred too. Those
  readers stay in the broadcast's `going`, nobody of them is counted as failed, and a later run
  goes on with them. Nobody is dropped, and nobody gets a second copy: the delivery id is made
  from the broadcast and the reader (Sending), and a reader OpenEmail took before its answer was
  lost is answered with that first delivery.

**Events.** OpenEmail posts batches of facts to the mailbox's event webhook, signed with
`X-OpenEmail-Signature: sha256=<hex>` over the body. `receiveOpenEmailEvents` checks the
signature with the workspace's secret in constant time, refuses a batch whose `sentAt` is more
than fifteen minutes off, and turns each event into the platform's event shape, so that the
status of the email, its timeline, the metrics, the count of its broadcast, the automations and
the workspace's own webhooks move through `platformEventHandled`, the code the platform's
events take. A batch of any length is taken: one that runs past OpenEmail's 30 seconds is sent
again, and what was handled the first time is skipped:

| OpenEmail | Becomes | Note |
| --- | --- | --- |
| `email.submitted`, `queued` | `email.sent` | |
| `email.submitted`, `delivered` or `filtered` | `email.delivered` | A recipient with a mailbox at OpenEmail |
| `email.submitted`, `failed` | `email.failed` | A recipient refused beside others when the email was handed over |
| `email.relayed` | `email.delivered` | The receiving server took it |
| `email.failed`, `rejected` | `email.bounced` | With the server's answer |
| `email.failed`, `suppressed` | `email.suppressed` | |
| `email.failed`, `expired` or `content_lost` | `email.failed` | |
| `email.bounced`, `email.complained` | The same | Reported later, as mail |

An event names its delivery as `<X-Delivery-Id>#rcpt:<address>`, so the email is found by
`providerId`. An event that comes before its email is written answers 503 for ten minutes, as
the platform's does, and OpenEmail sends the batch again. One kind is the exception:
`email.submitted` with `failed` for an email that is not here. OpenEmail sends it also when
every recipient failed, which is the email this server refused and never stored, so waiting
ten minutes for it would hold every batch back that long. It answers 503 for half a minute
(`OPEN_EMAIL_REFUSED_WAIT_MS`) and is dropped after that. For an email that is here, such a
notice counts only where that recipient failed in the try that was taken (`legsNoted` and
`legFailed` on the link). OpenEmail says the same of every try and not which one, and the
status of an email only rises, so the notice of an earlier try would call an email failed that
the next try delivered. The tries are remembered in memory, the last 5,000 deliveries, so a
notice that comes after a restart is dropped. Every event has an id of its own
(`oe:<batch>:<place>`) in `platform_events`, so the ones already handled change nothing the
second time. A bounce or a complaint that arrives later names only the address. It is put on
the newest email to that address of the last 30 days that left through OpenEmail, and when
OpenEmail says the address is now suppressed, the workspace's webhooks are told
`suppression.added`. One that fits no email is logged (`open_email_report_uncorrelated`) and
dropped. There are no opens and no clicks.

**Receiving.** Only a domain that receives at OpenEmail gets mail here (A domain this server
adds only sends). The mailbox's message webhook posts each message that arrives for the domain,
parsed. `receiveOpenEmailMail` checks the signature and hands the message to the code a
platform `email.routed` takes, once (`oe-in:<deliveryId>`): the same row in `inbound`, the same
storage rules, the same `email.received`. The mark that says a message was taken is kept seven
days, and the body carries no time of sending to check, so a message that arrived more than
six days ago is not taken (`OPEN_EMAIL_ARRIVAL_MAX_AGE_MS`): a copy of a signed body, sent
again after its mark is gone, would otherwise be a new message. OpenEmail itself gives up on a
message after about three days. OpenEmail carries a small file in the message itself
and links a larger one. A linked file is copied as the platform's are. A carried one is stored
at once (`lib/dashboard/inbound-inline.ts`) under the same storage rules, and one that could
not be stored is `not_kept`. Content ids and dispositions come with the message, so the message
itself is never read for them.

**Suppressions.** OpenEmail has two lists. The do-not-send list is the account's own: an
address list named "Do not send" (account scope, outbound, block), the one its own command line
and console use, made on the first add. The list of bounces and complaints is OpenEmail's: an
account reads its complaints, asks about one address, and lifts a hard bounce but not a
complaint. So `suppressions.list` answers the do-not-send entries (`manual:<address>`) and then
the complaints (`complaint:<address>`), in one page where the entries end before the page is
full, a search for a whole address also finds a hard bounce
(`bounce:<address>`), `suppressions.create` adds to the do-not-send list, and
`suppressions.remove` removes an entry or lifts a hard bounce and refuses a complaint with
`suppression_refused` and the reason. Hard bounces cannot be listed, only looked up.

**Not offered with OpenEmail.** `statistics` and `dns` stay `null`, so `metrics.inspect` and
the DNS connections answer `connected: false`. The tracking switches of a domain do nothing,
and the domain page says so and disables them (`useDashboardUntracked`).

## The email API

Four methods write (`emails.send`, `emails.batch`, `emails.update`, `emails.cancel`) and two read.
The input rules are in `lib/dashboard/email-input.ts`, an email is put together in
`email-draft.ts`, and `emails.ts` holds the methods.

- **What an email takes.** `from`, `to`, `cc`, `bcc` (fifty addresses together at most),
  `replyTo`, `subject`, `html`, `text`, `headers`, `tags`, `attachments`, `template`, `topicId`,
  `scheduledAt` and `idempotencyKey`. A header the service sets itself (From, Subject,
  Content-Type and the like) and the two tag names it uses are refused, and so is a line break
  in a subject, a sender, a header or the type of an attachment. The domain of a sender is read
  in one place, `senderDomainName` in `lib/dashboard/sender.ts`: the text has to be one address,
  bare or in angle brackets at its end, and what stands before the brackets is only a name. So the
  address whose domain is checked is the address the email leaves from, on every path that sends
  (`emails.send`, broadcasts, automations, the sandbox and OpenEmail). An email takes at most 20 headers
  (`DASHBOARD_EMAIL_HEADERS_MAX`) and 10 tags (`DASHBOARD_EMAIL_TAGS_MAX`), and its `html` and its
  `text` hold 200,000 characters each (`DASHBOARD_BODY_MAX`). More than fifty addresses together
  are refused with `email_recipients_many`, and a sender on no verified domain of the workspace
  with `email_domain_missing` (a test key needs none, The sandbox).
- **What variables may add to it.** Filled in, each part holds 400,000 characters at most
  (`DASHBOARD_FILLED_MAX`), and the subject is cut at 1,000. One short slot, written thousands of
  times in a small template and filled with a long value, used to make a text of gigabytes out of a
  request of kilobytes. So the length is counted while the text is filled (`filledSlots` in
  `slots.ts`), and an email that would pass it is refused with the reason. A letter whose parts
  together take more than 1,800,000 bytes in the database is refused the same way, before it is
  sent (`letterThatFits` in `letter-size.ts`): D1 keeps no row over 2,000,000 bytes, and a letter
  that went out and could not be written down would go out again. `test/dashboard-filled.test.ts`
  holds both.
- **A topic on an email.** `emails.send` takes `topicId`, and so does every email of
  `emails.batch`, since the two share `emailLetterInput`. The owner asked for it on 2026-12-11,
  with the behaviour Resend documents. A topic that does not exist is refused
  (`topic_missing`). `topicalEmail` in `lib/dashboard/email-topic.ts` does the rest. `draftOf`
  calls it after every other check, so a request is refused before anybody is left out.
  - Each address in `to`, `cc` and `bcc` is checked by itself (`topicReachOf`). A contact who
    is unsubscribed, or who does not get the topic (`topicAllows`), is left out. An address
    that is no contact follows `defaultSubscription`: it stays for `opt_in` and is left out for
    `opt_out`. The contacts are read with one `getMany`, by the ids made from the addresses
    (`contactsByEmail` in `contact-rows.ts`). Only an address with no such row is looked for by
    address (`held`), which finds the contacts from before 2026-11-28.
  - While an address in `to` is left, the email goes to the addresses that are left, and its
    first event, `queued` or `scheduled`, says who was left out and why in one sentence
    (`dashboardTopicLeftOut`): "Left out by the topic Product news: grace@example.com (opted
    out), linus@example.com (unsubscribed)."
  - When no address in `to` is left, the email is not refused. Resend documents that "the
    email isn't sent and will be marked as failed", and this does the same: the draft carries
    `unsent`, the row is stored with the recipients as they were sent, the status `failed` and
    one `failed` event (`dashboardTopicNobody`), and `unsentKept` in `emails.ts` tells the
    webhooks `email.failed`, after the answer when the request can defer work, as the sandbox
    plays its events. It never reaches `handOver`, so neither the platform nor the
    sandbox sees it, it counts towards no plan and in no metric, and its idempotency key
    answers with the same email. `emails.send` answers 200 with it. In `emails.batch` it
    refuses nothing in either validation mode: its entry has the id, `status: failed`, the
    mode and an `error` with the code `topic_opted_out`, and it counts under `failed`. The
    code is registered like a refusal (`DASHBOARD_REFUSALS`, kind `conflict`), so the SDK, the
    docs and `errors.dashboard` know it, but it is never the answer of a request.
  - The check is made when the API accepts the email, and for a scheduled one again when its
    time comes (A scheduled email on a topic, below).
  - An email on a topic that is left with exactly one address, a contact, carries
    `List-Unsubscribe` and `List-Unsubscribe-Post` with a token that names the topic
    (`unsubscribeLinkOf` and `unsubscribeHeadersOf` in `broadcast-send.ts`, which a broadcast
    copy and an automation's email use too), and `{{unsubscribe_url}}` in its HTML and its text
    is filled with that link. In every other case with a topic the slot is replaced by nothing
    (`#` where it was a whole `href`). No footer is appended: the body of a single email is
    the sender's. A `List-Unsubscribe` header the caller sent wins, in any casing. A template
    with `{{unsubscribe_url}}` needs no value for it when the email has a topic.
  - The row has `topicId` (on `DashboardEmailExtras`, so `emailPlain()` writes `null`), a
    broadcast copy carries the topic of its broadcast, and `emails.get` and `emails.list`
    answer it. `0036_email_topics.sql` writes `null` on the rows that were there, and the view
    reads a row without the field as `null`. An email of the API stays transactional: a topic
    does not move it to the marketing count.
  - The sandbox holds the same rules (The sandbox).

  `test/dashboard-topics.test.ts` holds all of it on both stores.
- **Attachments.** Up to ten, each with either `content` in base64 or an `https` `path` the
  platform fetches. The files given as `content` hold 10 MB together (`attachments_too_large`),
  and a file given by `path` is not measured. The content goes to the platform and is not kept:
  the row holds the name, the type, the size (`null` for a `path`) and, since 2026-12-16, the
  content id. An email on a topic sent for later keeps it until its time (A scheduled email on a
  topic, below).
- **Pictures in place.** Since 2026-12-16 a file takes `contentId`, and the HTML shows it in
  place as `cid:` and that id. The id is 1 to 128 letters, digits and `. _ - + = $ @`
  (`DASHBOARD_CONTENT_ID` in `constants/dashboard-content-ids.ts`) with no angle brackets, and
  two files of one email cannot share one, case ignored: either is refused naming
  `attachments.<n>.contentId`. The platform and the engine send such a file inside the message,
  beside the HTML, as an inline part with that `Content-ID`, and a held email keeps the id until
  its time. OpenEmail shows no file in place, so a server sending through it refuses such an
  email (`no_inline`, OpenEmail). The row keeps no file, so the preview of a sent email does not
  draw such a picture.
- **Templates.** `template: { id, variables }` takes a published template by id or alias. Every
  `{{name}}` in its subject, HTML and plain text needs a value (`template_variable_missing` names
  the ones that lack one), and a value is escaped where it goes into HTML. `lib/dashboard/slots.ts`
  does the filling, for broadcasts too. A template has a working copy and a published copy:
  `templates.update` changes the first, `templates.publish` copies it into the second, and an
  email is always built from the published one, so editing a template never changes what is being
  sent. `templates.get` lists the `variables` of the working copy and says whether it has
  `changed` since it was published.
- **What a template holds besides its subject and HTML** (`DashboardTemplateBody`, read through
  `templateBodyOf` in `lib/dashboard/template-body.ts`): `text`, the plain text version, `from`
  and `replyTo`, the sender and the reply address of an email built from it, and `defaults`, a
  value for a variable by name, for 50 variables at most (`DASHBOARD_TEMPLATE_VARIABLES_MAX`), each
  value 2,000 characters at most, as in a send (`DASHBOARD_VARIABLE_MAX`). They are part of the
  version, so they are published with it. A
  send falls back on them: `from` is optional in `emails.send` and `emails.batch` when the
  template has one (`email_no_sender` when neither does), `replyTo` and `text` take the
  template's when the request has none, and a variable takes its default when the request gives
  no value. What the request gives always wins. A send step of an automation falls back the same
  way (`automation-send.ts`), so a step with a template needs no sender of its own.
- **The reply address of the workspace.** The workspace row has `replyTo`, empty for none:
  `workspace.get` answers it, `workspace.update` takes an address or an empty string, and the
  General tab of the settings has a row for it (`dashboard-settings-reply-to.tsx`). It is the
  last place a message looks for a reply address. The order is the message's own (`replyTo` on
  the request, on the broadcast or on the send step), then its template's, then the workspace's,
  and with none of them replies go to the sender. `emails.send` and `emails.batch` read the
  workspace row once for the plan check and the default (`draftOf` takes its
  `replyTo`), a broadcast and an automation step read it from the row they already loaded for the
  limit, and the two test sends go through `sendEmail`. The email that is stored shows the
  address that was used. The reply fields of the two studios show the default as their
  placeholder while they are empty.
- **Copies and tests.** `templates.duplicate` copies the working copy into a new draft with a
  free alias (`welcome-copy`, then `welcome-copy-2`). `templates.test` sends the working copy,
  published or not, to the addresses it is given with "[Test]" before the subject. It goes
  through `sendEmail`, so it is a real email that needs a verified sender and counts towards the
  plan. A variable with no value and no default stays in the message as `{{NAME}}`, which shows
  the person what is still missing. A test is refused like a send when the working copy has no
  subject (`email_no_subject`) or no message (`email_no_body`), which is also what the studio's
  Send test button says before it opens.
- **Versions.** Every `templates.publish` that changes something writes what it published as a
  row of its own in `template_versions` (`<template id>.v<n>`, the way `automation_flows` keeps a
  flow), and counts it in `version` on the template. Publishing what is already published does
  nothing. `templates.versions` lists them newest first with `live` on the one being sent,
  `templates.version` answers one with its whole content, and `templates.restore` copies one into
  the working copy and leaves the published copy alone, so `changed` turns true and nothing that
  is sent changes until the next publish. The last 50 are kept
  (`DASHBOARD_TEMPLATE_VERSIONS_MAX`), a copy made with `templates.duplicate` starts at 0, and
  removing a template removes its versions. A template that was published before versions were
  kept still has its first one: `0014_template_versions.sql` writes it from the published copy,
  and until that has run the code reads the published copy as version 1 and stores it at the
  next publish (`templateLiveVersionOf` in `template-body.ts`). In the studio, "Version history"
  in the three-dots menu opens a sheet (`dashboard-template-versions.tsx`) with the versions, a
  preview of the one that is picked and "Restore this version", which waits for the pending save
  and then puts the restored content in the editor.
- **Designs: a template built from blocks.** A template is written as HTML or built from blocks.
  The blocks are its `design` (`DashboardDesign` in `types/interfaces/dashboard-design.ts`): a
  `preview`, a `style` for the whole message, its `dark` colours, the `fonts` it loads by
  address, `css` of the person's own and `body`, a tree of blocks. A block has a `kind`,
  one of the React Email parts (`Section`, `Row`, `Column`, `Container`, `Text`, `Heading`,
  `Button`, `Link`, `Img`, `Hr`, `Markdown`, `CodeBlock`, `CodeInline`) or `Html` for custom
  code, an `id`, a `style`, an `align`, what says how it looks elsewhere (`className`, `only`,
  `phone` and `dark`, below) and the fields its kind takes (`DASHBOARD_DESIGN_KIND_FIELDS` in
  `constants/dashboard-design.ts`, with the ones it needs in `DASHBOARD_DESIGN_NEEDED_FIELDS`).
  The `text` of a block holds 20,000 characters and that of an `Html` block 60,000
  (`dashboardDesignTextMax`).
  `lib/dashboard/design-schemas.ts` checks one and names the block that is wrong
  (`design.body.0.children.1.href: ...`): 500 blocks and 8 levels at most, 200,000 characters as
  JSON, a `style` property from `DASHBOARD_DESIGN_STYLE_PROPERTIES` with a value its pattern
  takes (written `fontSize` or `font-size`, stored as `fontSize`), a full address with an allowed
  scheme in `href` and `src`, an id only once. A `Row` takes `Column` blocks only, and a `Column`
  sits in a `Row` only, because the two are a table row and its cells. A block without an id gets
  one from its place (`b0`, `b0-2-1`), so every stored design and every view has ids.
  `{{NAME}}` stands anywhere in `text` and `preview`, and in `href` and `src` only as the whole
  value.
- **What a design is compiled into.** `compileDesign` in `lib/dashboard/design-render.ts` builds
  the React Email tree and renders it twice, to HTML and to plain text. React, React Email and
  the renderer are loaded inside that function (`design-kit.ts`), and the code block and Markdown
  parts only for a design that has one, so a cold Worker does not evaluate them. The page
  background goes on the body, the rest of the page style on a centred wrapper, and `fontFamily`,
  `fontSize` and `lineHeight` of the page reach the text blocks that set none. The comments React
  leaves in a server render and its image preload links are taken out. The plain text comes from
  a second tree in which every Button and Link block is a paragraph of its own, so an address
  never runs into the word after it; a link inside a sentence of Markdown stays in its sentence.
  Two things that would take a reader's text minutes are shown plainer instead (since
  2026-12-23): a code block with a line of more than 1,000 characters has no colours
  (`DASHBOARD_DESIGN_CODE_LINE_MAX`), and a Markdown block whose `*` and `_` could be paired in
  too many ways shows them as they were typed (`loadEmphasisBound` in
  `lib/dashboard/design-markdown.ts`, which only measures a text with more than 200 of them).
  With `marks`, every block
  carries `data-block` with its id, every variable in text sits in a span with `data-variable`,
  the `div` around custom code carries `data-raw`,
  and the wrapper carries `data-page`: that is what the editor's canvas reads. Without `marks`
  none of that is there, and that is the HTML a template stores and sends.
- **Custom code.** An `Html` block (`DASHBOARD_DESIGN_KINDS.HTML`) holds HTML of the person's
  own in `text`, up to 60,000 characters (`DASHBOARD_DESIGN_HTML_MAX`), and stands wherever a
  `Text` block stands, so not directly in a `Row`. It compiles to one `div` that holds the HTML
  as it was written, with the `style`, the `align` and the classes of the block on that `div`,
  and with `marks` also `data-block` and `data-raw` (`DASHBOARD_DESIGN_RAW_MARK`), which tells
  the canvas that what is inside was not made by the API. Nothing in it is checked, closed or
  cleaned: a tag left open takes the blocks after it with it, and a `<script>` is stored and
  answered as written, so whatever shows this HTML in a browser has to fence it. A `{{NAME}}` in
  it is a variable like any other, because the variables of a template are read from the HTML
  and the text it compiles to, and a value is escaped when it is filled in. Its plain text is
  what html-to-text makes of it, without its images, its styles, its scripts and a `<title>`.
  Its `<img>` tags are found and get a copy like those of hand-written HTML (Image hosting,
  below).
- **Class names and the CSS of a design.** A block takes `className`: one name or several with
  one space between them, each a letter or an underscore and then letters, digits, hyphens and
  underscores, 200 characters together (`DASHBOARD_DESIGN_CLASS_MAX`), and none that starts with
  `r-`, which the generated classes own. It is written as `class`. A design takes `css`, up to
  20,000 characters (`DASHBOARD_DESIGN_CSS_MAX`): it goes into a `<style>` of its own at the end
  of the head, as written, after the rules the design makes. A rule in it that has to beat the
  style a block carries needs `!important`, because those styles are inline. `</style`,
  `@import`, `expression(`, `javascript:`, `behavior:` and `-moz-binding` are refused in any
  casing (`DASHBOARD_DESIGN_CSS_BANNED`), also when they are spelled with CSS escapes or split
  by a comment, and so is a null byte.
- **Phones and dark mode.** Four fields say how a block looks elsewhere. `only` is a device
  (`DASHBOARD_DESIGN_DEVICES`): `desktop` hides the block on a phone, and `phone` shows it on a
  phone only. `stack: true`, on a `Row` and on no other kind, puts its columns under each other
  on a phone. `phone` is a style that replaces the block's own on a phone, with sixteen
  properties (`DASHBOARD_DESIGN_PHONE_PROPERTIES`: the type size, the line height, the
  alignment, padding, margin, width, max width and height). `dark` holds colours for a reader in
  dark mode, `color`, `backgroundColor` and `borderColor` (`DASHBOARD_DESIGN_DARK_PROPERTIES`),
  on a block and on the design, where they are the colours of the page. A value passes the
  pattern its property has in `style`, and a number is read as pixels, or as it is for
  `lineHeight`. A phone is a screen up to 600 pixels wide (`DASHBOARD_DESIGN_PHONE_BREAKPOINT`).
- **The rules a design makes.** `lib/dashboard/design-rules.ts` turns those fields into CSS: one
  `<style>` in the head, after the fonts and before the `css` of the design. A block with
  `only`, with `stack: true`, or with something in `phone` or `dark` gets one class, `r-` and
  its id (`dashboardDesignRuleClass`), written before its own `className`. Every declaration
  ends in `!important`, because the style of a block is inline, and every rule weighs one class,
  so a later rule wins: a block's after its parent's, and the person's `css` after all of them.
  A `phone` block is hidden by a rule outside any media query (`display:none`, `max-height:0`,
  `overflow:hidden`, `mso-hide:all`) and shown inside `@media (max-width: 600px)` with the
  display its kind renders (`DASHBOARD_DESIGN_KIND_DISPLAYS`: a table for `Section`, `Row` and
  `Container`, a cell for `Column`, `inline-block` for `Button`, `Link` and `CodeInline`,
  `block` for the rest). A `desktop` block is hidden inside that query. A stacked `Row` turns
  its cells into blocks of the full width there. Its selector is `.r-<id>>*>*>*`, which is the
  `tbody`, the `tr` and the cells React Email writes, spelled with `*` so that it weighs one
  class and a column's own rule still wins, and a column of it that is `only: 'phone'` is shown
  as a block. `phone` and `dark` land on the element that carries the style of the block, inside
  `@media (max-width: 600px)` and `@media (prefers-color-scheme: dark)`. Those two conditions
  are written exactly so (`DASHBOARD_DESIGN_PHONE_MEDIA`, `DASHBOARD_DESIGN_DARK_MEDIA`),
  because the canvas rewrites them to show a phone or dark mode. The `dark` of the design goes
  to the body (`r-body`, the background only) and to the page wrapper (`r-page`), which is
  written for it even when the page has no `style`. A block named `page` or `body` therefore
  takes none of the four fields. When the design or a block has `dark`, or the `css` names
  `prefers-color-scheme`, the head also says that `color-scheme` and `supported-color-schemes`
  are `light dark`. Two parts of React Email do not hand a class to one root: a `CodeBlock` gets
  its classes on the `div` around it and its `phone` and `dark` on the `pre` inside
  (`.r-<id>>pre`), and a `CodeInline` writes them on both its `code` and its hidden twin, so the
  rule that shows one on a phone names `code.r-<id>`. A design that uses none of this compiles
  to the same bytes as before. Both a `desktop` block and a `phone` block are in the plain text,
  which has no screen.
- **Where the HTML of a designed template lives.** `templates.create` and `templates.update` take
  `design`, compile it and store the design with the `html` and `text` it makes, on the working
  copy, on the published copy and on every version, so sending, tests, versions, restore and
  copies read `html` and `text` as they always did. `html` or `text` sent together with `design`
  is a validation error on that field, and `html` or `text` sent alone to a template that has a
  design is refused with `template_designed`. `design: null` turns it into a template written as
  HTML, which keeps the HTML it has unless `html` comes with it. A design whose HTML is over the
  size a template holds is refused on `design`. These rules are written once, in
  `lib/dashboard/design-body.ts`: `designedBodyOf` decides what is stored, and
  `designAloneWhenMade` and `designAloneWhenChanged` are the two checks of the input. A broadcast
  holds a design by the same functions (Contacts, broadcasts and unsubscribing), and each of the
  two names itself in the messages and gives its own refusal through a `DashboardDesignHolder`
  (`DASHBOARD_TEMPLATE_DESIGN_HOLDER`, `DASHBOARD_BROADCAST_DESIGN_HOLDER`). `templates.render`
  (POST `/v1/templates/render`,
  the `templates:read` scope, a read) compiles a design without saving it and fills the
  `variables` it is given: the dashboard's canvas calls it through
  `hooks/use-dashboard-design-render.ts`. It is a read sent by POST, so over tRPC it is a
  mutation: `defineDashboardMethod` makes a query only of a read that travels by GET.
- **Changing single blocks.** `templates.edit` (POST `/v1/templates/:id/edit`, the
  `templates:write` scope, a write) takes `operations`, 1 to 50
  (`DASHBOARD_DESIGN_OPERATIONS_MAX`), and runs them in order on the saved design of the working
  copy. An operation is one flat object: an `op` (`DASHBOARD_DESIGN_OPERATION_KINDS`) and the
  fields that `op` takes (`DASHBOARD_DESIGN_OPERATION_TAKES`, the ones it needs in
  `DASHBOARD_DESIGN_OPERATION_NEEDS`). `insert` puts `block` under `parent`, or at the top level
  without one, at `index` or at the end. `update` changes the fields in `set`, the `className`,
  `only` and `stack` of a block among them, and merges `style`, `phone` and `dark`,
  and `null` takes a field or a property off. `move` puts a block under `parent` at `index`, the
  place it ends up at. `remove` takes a block out with everything inside it. `duplicate` copies
  one right after itself, and the copy gets new ids. `page` merges the page `style` and its
  `dark` colours and sets or, with `null`, removes the `preview`, the `fonts` and the `css`.
  `lib/dashboard/design-operations.ts`
  applies one operation to a copy of the design and then runs the whole result through
  `designInput`, the validator a whole design passes, so the row and column rules, the limits,
  the style properties and the address rules are written once. It does that after every
  operation: the design has to hold at each step, and the refusal names the operation by its
  place. A problem in what the operation carried is named in its own field
  (`operations.1.block.children.0.href: A Button block needs href.`), and a problem elsewhere in
  the design it made keeps its place in the design (`operations.0: design.body.1.id: ...`). What
  only an operation can get wrong has its own words: an id no block has (the message lists the
  ids of the design), a `parent` that holds no blocks, an `index` past the end, a block moved
  into itself or into a block inside it, and an `update` or a `page` that changes nothing. Each
  is a `validation_error`. Nothing is saved unless every operation passes. The result then goes
  to the function behind `templates.update({ design })`, which gives new blocks their ids from
  their place, compiles and stores, so there is one compile path. A template written as HTML is
  refused with `template_written`. `broadcasts.edit` (POST `/v1/broadcasts/:id/edit`, the
  `broadcasts:write` scope) does the same to the design of a broadcast (Contacts, broadcasts and
  unsubscribing). The two share all of it but the row they read and store: `designEdited` in
  `design-body.ts` refuses a body with no design with the refusal its holder names
  (`DashboardDesignHolder.written`: `template_written` or `broadcast_written`) and runs
  `designAfter`. The editor saves whole designs, so no screen calls either method: they are for
  programs and the assistant, and `FOR_PROGRAMS` in `test/dashboard-coverage.test.ts` lists both.
- **Fonts of a design.** A design names up to 4 `fonts` (`DASHBOARD_DESIGN_FONTS_MAX`), each with
  a `family`, a `fallback` stack, the `url` of the file, its `format` (`woff2`, `woff`,
  `truetype` or `opentype`) and, to say which cut the file holds, a `weight` (100 to 900 in
  hundreds, `normal` or `bold`, or for a variable file the lightest and the heaviest it draws,
  written as two numbers such as `100 900`, which the compiled `@font-face` writes as its range)
  and a `style` (`normal` or `italic`). Since 2026-12-12 every font an email loads comes from us,
  in one of three ways (the owner: "web fonts uploads or that we offer should use cdn too"):
  - **A font we host.** `DASHBOARD_HOSTED_FONTS` (`constants/dashboard-images.ts`) lists Inter,
    Geist, Work Sans, Nunito, Playfair Display and Geist Mono, each one variable `woff2` file
    (Latin) with its range and a fallback. The files are in `apps/web/public/fonts/` with their
    SIL Open Font License beside them, taken on 2026-12-12 from the `@fontsource-variable`
    packages on npm (Inter 5.3.2, the others 5.3.1, `<name>-latin-wght-normal.woff2`), and the
    dashboard's build copies them (`SHARED_PUBLIC_FILES`), so the app serves them at
    `/fonts/<file>` (`APP_PATHS.HOSTED_FONT`) with `Access-Control-Allow-Origin: *`, from
    `_headers` on Cloudflare and from `apps/server` on a server of one's own. Such a font is ours
    by its path on the app's own host or a local one (`hostedFontOf` in
    `lib/dashboard/image-places.ts`): it is never copied, and every email and every render writes
    its address again on `APP_URL` (`hostedFontsRebased`), so one picked on a local run, which
    saves `http://localhost`, still loads from the app in production. `design-schemas.ts` lets
    that one `http` address through.
  - **A font file uploaded.** `images.upload` takes a WOFF2, WOFF, TrueType or OpenType file,
    read from its first bytes, and answers its address under `/v1/files/`, which is the `url` to
    give.
  - **A font at an address of yours.** It is copied like an image (Image hosting, below): a
    save notes it as a `font` row, the schedule copies it, and every email links the copy.
  `design-schemas.ts` takes a full `https` address and refuses `http`, every other scheme and a
  variable. The `family` is one name without commas or quotes, the `fallback` is checked with
  `FONT_FAMILY_PATTERN`, and the same family, weight and style twice is refused, with `normal`
  counted as 400 and `bold` as 700, so a family is listed once for each cut. An empty list is
  stored as no list. `lib/dashboard/design-fonts.ts` writes one `<style>` into the head with an
  `@font-face` rule for each font, with `font-display: swap` and `mso-font-alt` naming the first
  family of the fallback, and adds the fallback after every `fontFamily` of a block or of the
  page that names a listed family and has no stack of its own. A value with a comma is left as
  it is. The stored design keeps `fontFamily` as it was written, and the plain text is the same
  with fonts and without. The fonts are a part of the design, so publish, versions, restore and
  copies carry them, `templates.render` takes them, and the `page` operation of `templates.edit`
  sets the list or removes it. In the block editor the page inspector lists them under "Web
  fonts", each with whether it is hosted, uploaded or copied, offers the fonts we host
  (`dashboard-design-font-hosted.tsx`), uploads a file (`dashboard-design-font-upload.tsx`) and
  adds one by its address. The font select of every block offers them, and the canvas loads only
  our files (`docs/design-system.md`, The email editor).
- **Image hosting: a copy of every image and font.** An email links its images and fonts by
  address, and a file stops showing once that address moves or goes away, while the site that
  serves it sees everyone who opens the email. So the product keeps a copy of every image and
  font of a template, a broadcast or an automation in its own storage, links only the copy in the
  mail that goes
  out, and shows only the copy in the editor. The owner chose copies on 2026-11-28 with a switch
  to turn them off, and on 2026-12-12 made them the rule with no switch ("we never show
  attachments from somewhere else besides our servers ... we apply it everywhere"): `hostImages`
  is still read by `workspace.update` and answered by `workspace.get`, for programs written
  before, and it is always `true` and changes nothing. A file is one row of the `images`
  collection for an address in a workspace (`DashboardImageRow`,
  `types/interfaces/dashboard-images.ts`): the address given (`source`), its `kind` (`image` or
  `font`, from where it was found, or from the file once it is copied; migration
  `0053_files_always_hosted.sql` gave every older row `image`), a `status` (`pending`, `ready` or
  `failed`), the storage `key`, the `type`, the `size` in bytes, a `reason` a person can read when
  it failed, the `attempts` and `dueAt`. Its
  id is made from the workspace and the address (`img_` and 24 hex characters of their hash,
  `imageIdOf` in `lib/dashboard/image-rows.ts`), so the same address is one row however many
  requests offer it at once (`store.insert`), and the key of the copy is that id with the
  extension of its type. Five methods read and change them (`lib/dashboard/images.ts`, the
  scopes `images:read` and `images:write`): `images.list`, which takes `kind` as well as
  `status`, `images.get`, `images.add`, `images.upload` and `images.remove`. Fonts sit in the
  same library because they follow the same rules: one way to fetch, store, count, serve and
  remove a file of an email.
- **Storage is a port.** `ports.files` (`lib/dashboard/files.ts`) puts, gets and removes a file by
  its key. It is an R2 bucket when the Worker has one bound as `FILES` (typed by the small
  `DashboardBucket` interface, as `DB` is typed), memory when the Worker has no bindings at all
  (as in the tests), and `null` when there is a database and no bucket. Hosting counts
  as connected when the port is there and `API_URL` is set, because a copy is linked by the
  API's own address. While it is not connected nothing is copied and no address is noted, emails
  link every image and font where it is, `images.add` answers `images_off`, and `workspace.get` reports
  the `images` service as `off`. The hosted Worker binds the bucket `opensend-files`, and the
  `local` environment binds the same bucket remotely, since local development shares production's
  data (AGENTS.md, Development). The `contributor` environment binds a local bucket of its own,
  `opensend-files-contributor`. Hosting, below, says what production needs. A local run links its
  own local address, so mail it sends links images at `localhost`, which only that machine can
  load.
- **Fetching an image or a font.** `ports.download` (`lib/dashboard/image-download.ts`) is the
  only code that fetches one. It takes an `https` address whose host passes the check a webhook
  address passes (`publicAddressOf` in `lib/dashboard/public-address.ts`, the one function both
  use), follows 3 redirects at most and checks every hop the same way, gives the whole download 10
  seconds, and stops reading at 5 MB instead of measuring afterwards. A font is known by its first
  four bytes (`wOF2`, `wOFF`, `OTTO`, or `true` and `00 01 00 00` for TrueType,
  `DASHBOARD_FONT_SIGNATURES`), whatever type the answer names, because font servers name many.
  An image has to be named `image/png`, `image/jpeg`, `image/gif` or `image/webp`, and its first
  bytes have to be that kind of file. Until a file is copied its `kind` comes from where its
  address was found, or, for one given to `images.add`, from the end of the address
  (`guessedKindOf`); the copy then sets it from the file itself. A sign-in picture has to be an
  image (`copiedPicture`). SVG is refused, also when the answer names another kind and the bytes are an
  SVG, because most mail apps do not show it: its reason says to upload the file in the editor
  instead, which turns it into a PNG (Images in the editor, below). Each way it can fail has a sentence for a person
  (`DASHBOARD_IMAGE_REASONS`), and that sentence is the `reason` of the image. The numbers are
  named constants in `constants/dashboard-images.ts`. They are technical caps, not plan limits.
  Since 2026-12-12 a copy counts toward the storage figure of the plan (What the plan allows):
  before the download the room left is read, an image is not fetched when there is none and not
  stored when it does not fit, and it is then `failed` with "The storage of the workspace is
  full, so no copy was made. Emails leave the file out until there is room."
  (`DASHBOARD_IMAGE_FAULTS.FULL`), at once and for good, until `images.add` tries it again.
- **Finding images.** After a method that saves a template, a broadcast or an automation
  (`DASHBOARD_IMAGE_SAVING_METHODS`: `templates.create`, `update`, `edit`, `duplicate` and
  `restore`, `broadcasts.create`, `update`, `edit` and `duplicate`, and `automations.create`,
  `update`, `duplicate` and `restore`), `runDashboardMethod` hands what
  was saved to `imagesNoticed` (`lib/dashboard/image-discovery.ts`). The hook is there and not
  in each method, so an import and the assistant are covered too. In a design it reads the `src`
  of every `Img` block, every `url(...)` of a `backgroundImage`, of a block or of the page, and
  the `css` of the design. In hand-written HTML it reads the `src` of `<img>` tags, the
  `background` attribute of any tag (`<td background="...">`, the way mail for old Outlook names
  a background) and the CSS of every `style` attribute and `<style>` element, and it reads the
  custom code of a design, the `text` of an `Html` block, the same way. The places are written
  once, in `lib/dashboard/image-places.ts` (since 2026-12-12; before, only `src` and
  `backgroundImage` were read). In CSS it takes a `url(...)` only in a property that shows an
  image (`background`, `background-image`, `border-image`, `border-image-source`, `list-style`,
  `list-style-image` and `content`, with or without a vendor prefix) and never inside a
  comment, so a `cursor` and a `data:` address are left alone, and it reads a `style` attribute
  with its `&quot;`, `&#x27;` and `&amp;` turned back into what they stand for. Its patterns read
  a body once from end to end, whatever is in it (Slow input, below). Fonts are found
  the same day: the `url` of every font in the `fonts` of a design, and the `url(...)` of every
  `@font-face` rule in the `css` of a design, in custom code and in the `<style>` of hand-written
  HTML, each noted as a row of the `font` kind. A font we host is left out, since it is already
  ours. The text of a `Markdown` block is not read. It keeps public `https` addresses
  only, never one with a `{{variable}}` in it and never one of our own hosted files, and adds a
  `pending` row for each address the workspace has no row for, 50 for one save at most,
  or for each `send_email` step of an automation (`DASHBOARD_IMAGES_PER_SAVE`, and the next save
  takes the rest). It fetches nothing, and in
  the Worker it runs after the answer (`context.defer`), so saving is as fast as it was. It does
  not run for `emails.send` or `templates.render`, or while hosting is not connected. A template
  or a broadcast saved before storage was connected is found the next time it is saved. One sweep
  covers what a workspace saved while it had copying switched off: migration
  `0053_files_always_hosted.sql` marked each such workspace `imageSweep: 'due'`, and the schedule,
  before it copies, reads one marked workspace a run (`sweepMarkedWorkspace`), notes the files of
  its templates, broadcasts and automations, and marks it `done`.
- **Copying.** `images.add` copies at once, inside the request: one try, and an image that fails
  is `failed` right away with its reason. The same address again answers the row that is there,
  and tries a `failed` or a `pending` one again. The `pending` rows are copied by the schedule
  (`copyDueImages`, 10 in a run), claimed with `claimDue`, so two runs never copy the same image.
  A copy that fails is tried again after 1 minute and after 5, and after the third failure the
  image is `failed`. A `failed` image is not tried again by itself and a save does not add it
  again: `images.add` is the way to retry.
- **Linking the copy.** Every email passes one function on its way out: `handOver` and
  `handOverMany` in `lib/dashboard/hand-over.ts` are the only callers of `ports.deliver` and
  `ports.deliverMany`, and a test scans for others. So `emails.send`, `emails.batch`, an email
  built from a template, the two test sends, every email of a broadcast and an automation step
  go through the same code. `withHostedImages` reads the addresses in the `src` attribute of any
  tag (an `<img>`, or the `<v:fill>` old Outlook draws a background with), in `background`
  attributes and in every `url(...)` of a `style` attribute or a `<style>` element
  (`htmlImagesMentioned` and `htmlImagesSwapped` in `image-places.ts`), looks up their rows by
  id in one read, copies at once up to 10 of them that are still `pending` (one try each), and
  then replaces each address that has a `ready` row with the address of its copy
  (`<API_URL>/v1/files/<key>`), the `url(...)` of an `@font-face` rule included. An address
  whose row is still not `ready`, because it failed or its try at the door failed, is left out:
  its `src` or `background` attribute is taken off, so a mail app shows the `alt` text, and its
  `url(...)` becomes `none`, so a background is dropped and a font gives way to its fallback.
  Only a whole address is replaced, an `&amp;` in the HTML is read as `&`, and the plain text is
  left alone, and so are words of the email that only look like such a place: a `url(...)` or a
  `background="..."` outside a tag and outside a `<style>`. An address with no row at all is
  linked as it is: HTML a program sends with `emails.send` is never searched, so its own
  addresses stay its own unless the workspace already copied or tried them, and a variable
  filled for one reader is never copied. Before any of it, the address of a font we host is
  written again on `APP_URL` (`hostedFontsRebased`). It does nothing while hosting is not
  connected, and when it fails the error is logged and the email goes out as it was. It also does nothing while `API_URL` is not a public `https` address
  (`publicAddressOf`, the rule a webhook address passes): a copy under `http://localhost` cannot
  be opened by a recipient, so a local run copies and shows its images but mails the address
  that was given, and the inspector says so. The stored template, broadcast and design keep the address the person gave, so
  switching hosting off loses nothing, and `templates.render` shows the editor the original. The
  email row holds the HTML that was handed over, so the page of an email shows what was sent.
- **Serving a copy.** `GET /v1/files/:key` (`API_PATHS.DASHBOARD_FILE`) answers the bytes with
  the stored type, `Cache-Control: public, max-age=31536000, immutable`,
  `X-Content-Type-Options: nosniff` and `Access-Control-Allow-Origin: *`, and 404 for a key of
  another shape, a key nothing is stored under and a file that is not one of the four kinds of
  image or the four kinds of font. It is not a method: a recipient's mail app
  opens it, with no credential, like the unsubscribe page. `routes/dashboard-group.ts` mounts it
  before `requestScope`, so it writes no log row and counts no request, whatever key comes with
  it: a mail app opens it once for every reader.
- **Removing.** `images.remove` deletes the copy and the row, and gives its room back to the
  storage figure, so emails that were already sent stop showing that image. An image that a
  template, a broadcast or an automation still uses gets a row again the next time that one is
  saved. Closing a workspace deletes its copies (`removeImagesOf`).
- **Uploading.** `images.upload` (POST `/v1/images/upload`, the `images:write` scope) takes a
  file from a computer as JSON: its `name` and its `content` in Base64, the way an attachment is
  sent. `uploadedImageOf` in `lib/dashboard/image-upload.ts` reads it with the checks a copy
  passes: the kind comes from the first bytes (`hostedKindOf` in `image-download.ts`, which knows
  the four kinds of image and, since 2026-12-12, the four kinds of font, as `imageKindOf` and
  `fontKindOf` do for a copy), never from the name, and the limit is the same 5 MB. `image_large`,
  `image_kind` and `image_svg` refuse a file (422), `images_off` refuses while storage is not
  connected, and content that is not Base64 is a validation error on `content`. The file goes
  into the same storage, is served by the same route and has a row in the same `images`
  collection, `ready` at once, so `images.list`, `images.get` and `images.remove` see it like any
  other image. Its id is made from the workspace and the bytes (`uploadIdOf`), so the same file
  twice is one image, and a file that was removed gets its old address back when it is uploaded
  again. The row got no new field and there is no migration: an uploaded row keeps the name of
  the file in `source`, which is never an address (a name that is one is refused), and the view
  derives `origin` from that (`imageOriginOf`: `address` or `upload`), so every older row reads
  as `address`. The `url` of an uploaded image is the address to write in an email. Discovery
  skips that address because it is one of our own files, `images.add` refuses it for the same
  reason, and the swap in `hand-over.ts` finds no row under it and leaves it alone.
  Removing an uploaded image takes it out of every email that links it, sent or not. An upload
  counts toward the storage figure like a copy, and one that does not fit is refused with
  `403 storage_full`; the same file again counts nothing. In the dashboard
  the image inspector has Upload beside Manage images and takes a file dropped on its image
  part, and the Images dialog has the same button, takes one or several files dropped on it and
  shows such a row as Uploaded (`hooks/use-dashboard-image-upload.ts`). The browser fits a file
  before it is sent (Images in the editor, below): a file of another kind is refused there, an
  SVG becomes a PNG and a picture over the limit is made smaller, so what the editor sends is an
  ordinary upload, counted and refused like any other. `image_svg` and `image_large` are what a
  program gets that sends such a file itself.
- **No setting.** Copies have no switch in the dashboard or the admin, and `hostImages` is kept
  for programs only (Image hosting, above). The fetch of an image or a font names itself
  `image-copy/1` (`DASHBOARD_IMAGE_USER_AGENT`), not after the product.
- **Images in the editor.** The image inspector (`dashboard-design-image-source.tsx`) shows the
  image and its host, and it never loads an address of someone else: it shows our file, the copy
  of the address once there is one, or a grey box until then (`designOwnFile` in
  `lib/dashboard-design-canvas-own.ts`, `docs/design-system.md`, The email editor).
  Inside a studio it also says what happens to the image (`dashboard-design-image-hosting.tsx`,
  `hooks/use-dashboard-design-image.ts`). Once the address has stood still for a moment, it calls
  `images.add` once for that address and shows "Copying this image", then "Copied. Emails link
  our copy." or "Not copied." with the reason and "Emails leave it out until it is copied.".
  Before 2026-12-12 it waited for the browser to load the original first, which no longer
  happens. It then follows that image with `images.get`, so a copy
  that is removed while its block is open reads "Its copy was removed." with "Try again", and is
  not made again behind the person's back. Under it are the ready images of the workspace ("Your
  images", from `images.list`), and a click puts the `source` of one into the block. "Manage
  images" opens a dialog (`dashboard-images-dialog.tsx`) with every image, its status, its size
  and its host, a search, "Try again" on one that failed and "Remove", which asks first. The
  whole dialog takes files dropped on it, one or several, under the dashed overlay the image
  part has, and its Upload button picks several at once, so a keyboard reaches what a drop does.
  Each file passes the same checks and goes the same way, one after the other, and one toast
  tells how it went: "3 images uploaded", or "1 of 3 images not uploaded" with the name of the
  file and its reason. A drop goes to the dialog alone: the image part behind it refuses a file
  that reaches it through the dialog, so dropping files on the dialog never changes the image of
  the block, and a part that is still uploading refuses a drop instead of letting the browser
  open the file (`FileDropZone`, `docs/design-system.md`). While storage is not connected it says
  nothing about copies and offers the other images of the email that are already ours in place
  of the library. "Your images" and the dialog list images only (`kind: image`): fonts live in
  the Web fonts section of the page.
  Every upload is fitted in the browser first (`fitImageFile` in `packages/ui/lib/image-fit.ts`,
  with its sums in `image-fit-plan.ts`; since 2026-12-12). An SVG is never sent as SVG, because
  most mail apps do not show it: it is drawn on a canvas at twice the size it declares (its
  `width` and `height`, or its `viewBox`, or 300 by 150 when it says neither), 2400 pixels at
  most on its longest edge (`IMAGE_FIT_MAX_EDGE`), and uploaded as a PNG with its name ending in
  `.png`. Its markup is loaded as an image from a `blob:` address, never put into the page, so
  it runs no script and loads nothing by address: a picture or a font it links that way is not
  drawn. A browser that will not let a page read such a canvas back says it could not turn the
  SVG into a PNG. A
  picture over the 5 MB limit is made smaller: its longest edge is scaled down, to 2400 pixels at
  most, and it is written again, a JPEG as a JPEG at quality 0.86 and every other kind as a PNG,
  then smaller again until it fits; under 320 pixels on its longest edge
  (`IMAGE_FIT_FLOOR_EDGE`) it gives up and says so. It is decoded the way its camera stood (the
  EXIF orientation), so what is uploaded is upright and carries no orientation of its own. Since
  2026-12-15 an animated GIF or WebP over the limit is made smaller too, as an animated GIF
  (`packages/ui/lib/image-animated.ts`, imported only when an animation is made smaller, since the
  server render of the site loads the CommonJS build of `gifenc`, whose functions cannot be
  imported by name): the browser's `ImageDecoder` decodes each frame, each is
  drawn at the smaller size, and `gifenc` writes them again with their delays and their
  see-through pixels, in the same steps down to the same floor. A GIF also plays in mail apps
  that show no WebP. A browser without `ImageDecoder`, and an animation of more than 500 frames
  (`IMAGE_FIT_FRAMES_MAX`), is refused with its size as before. A toast says what was done: "Image made smaller" with the size it had and the pixels it
  has now, or "SVG uploaded as a PNG" with its pixels.
- **A value that fills a link.** `filledSlots` in `lib/dashboard/slots.ts` escapes every value
  that goes into HTML. A value that is the whole `href` or `src` of a tag is also read as an
  address first (`DASHBOARD_SLOT_ADDRESS`): one that is not a full address with an allowed scheme
  (`http`, `https`, `mailto`, `tel`, `cid`) is sent as `#`. That holds for templates written as
  HTML, broadcasts and automation steps too, since they fill through the same function. A
  variable that is only a part of an address is escaped and not checked.
- **The template studio.** The dashboard edits one at `/templates/:id`, in a studio
  (`docs/design-system.md`, The shell): `dashboard-template-screen.tsx` with its form, actions
  and variables beside it. The message is on one side (Subject, From, Reply to and Alias as one
  strip, then the HTML or the plain text filling the rest), its preview on the other at a desktop
  or a phone width, and under the preview the variables, each with its default, which is saved
  with the template and fills the preview. The bar has Send test, Publish and a menu with
  Version history, Duplicate, the conversion (Turn into HTML or Design with blocks) and Delete.
  Creating a template opens it there.
- **The block editor.** A template that has a `design` opens in the same studio with three tabs
  instead of the split (`dashboard-template-design.tsx`): Design, Preview and Settings. Design is
  the editor: blocks and layers on the left, the email in the middle under its subject, the
  inspector on the right (`docs/design-system.md`, The email editor). The canvas shows what
  `templates.render` answers, so what is edited is the email the server will send, and every
  change is saved by the same autosave as `templates.update({ design })`. Preview shows the saved
  HTML with the variables' defaults, and Settings holds From, Reply to and Alias. The New
  template dialog is the gallery of starters (Starters, below). Its first two cards start blank:
  from blocks (the default, with a small starter from `designStarter`, which carries dark colours
  for the page, its card and its button, so its dark preview is a real one) or as HTML, which begins
  with two lines of markup (`DASHBOARD_TEMPLATE_HTML_START`) so that it is not empty. A template
  with nothing written at all (no design, no text, and no HTML beyond a few stray characters
  without a tag, `templateUnwritten`: one made over the API, or before the editor existed) does not
  open on an empty code box. Its studio shows the same gallery inside the
  frame (`dashboard-template-start.tsx`): "Blank, from blocks" is picked, the button reads "Design
  with blocks", and a ready design fills this template with its design, its subject and its
  defaults, where "New template" would make a new one. The studio converts either way: "Turn
  into HTML" in the menu sends `design: null` and keeps the HTML the blocks made, and "Design with
  blocks", which is also a button in the bar of an HTML template, keeps what was written
  (`designFromHtml` in `lib/dashboard-design-studio.ts`): the body's markup becomes one custom code
  block, the contents of its `<style>` elements become the custom CSS of the design (without
  `@import` rules, which the API refuses, and left inside the block when they are longer than the
  CSS may be), and a background colour on the body becomes the page's. Both ask first. Undo and redo cover the design (`use-dashboard-design-editor.ts`),
  not the subject or the settings. A design that changes from outside while the studio is open
  (the assistant running `templates.edit` or `broadcasts.edit` and then refreshing every query, a restored version,
  another tab) is taken over when nothing typed here is unsaved, and counts as one step: undo
  goes back to what was there before it. Turning a template into HTML clears the history. An image is added by its address or
  uploaded from a computer: the inspector previews it, says whether a copy of it is kept and
  offers the images the workspace already has (Image hosting, above). A broadcast that has
  a `design` opens in the same editor (Contacts, broadcasts and unsubscribing), and the two
  studios share its parts instead of each holding a copy. `DashboardDesignEditor`
  (`dashboard-design-editor.tsx`) is the tabs with the three panes of the Design tab: a studio
  gives it the tab items, the subject, the variables, its Preview and the fields of its third
  tab. `DashboardDesignUndo`, `DashboardDesignConvertItem` and `DashboardDesignConvertDialog` are
  undo and redo and the two conversions of the bar, with the words of each studio in a
  `DashboardDesignConvertCopy`. `hooks/use-dashboard-studio-design.ts` ties the design of a draft
  to the autosave. The New broadcast dialog is the gallery of starters (Starters, below), as New
  template is.
- **Starters: the ready-made templates.** A new template or a new broadcast can begin with one of
  63 ready-made messages in 13 categories, each drawn in one of six styles (`minimal`, `modern`, `bold`,
  `classic`, `dark`, `soft`). A starter is a spec (`DashboardStarterSpec` in
  `types/interfaces/dashboard-starters.ts`): a headline, a list of parts of 15 kinds (text,
  details, action, code, items, line items, quote, image, divider, note, sign-off, date, status,
  link and callout), a footer and its variables. The specs are the owner's content, carried over
  word for word from the product this one was cut from: one file for each category
  (`constants/dashboard-starter-specs-<category>.ts`), joined in `dashboard-starter-specs.ts`.
  The six looks are tokens in `constants/dashboard-starter-styles.ts`. The sets, the order of the
  categories and of the styles and the line that describes each style are in
  `constants/dashboard-starter-kit.ts`, which the web app reads too. `starterDesign` in
  `lib/dashboard/starter-build.ts` turns a spec and a style into a `DashboardDesign`: the page
  style holds the background of the page, its padding and the base type, and `body` is a `card`
  Container (a masthead, the headline and the content, each a Row) and a `footer` Container.
  Every block has an id of its own (`headline`, `cta-primary`, `footer-note`), so `templates.edit`
  can name it.
  Since 2026-12-11 every starter carries colours for dark mode (the owner's request of that day).
  Each style has dark tokens beside its light ones, `DASHBOARD_STARTER_STYLE_DARK` in the same
  file: the colours of a `DashboardStarterStylePalette`, set exactly where the light token is set.
  `starterDesign` draws the spec twice with `starterDrawing`, with the light tokens and with
  `starterNightTokens` (the light ones with the dark colours over them), and writes the colours of
  the second drawing as the `dark` of the design (its page) and of every block that sets a
  `color`, a `backgroundColor` or a border (as `borderColor`). So the compiled HTML has real
  `prefers-color-scheme: dark` rules and says it is drawn for light and dark, as a design made in
  the editor does. The grounds turn dark and the text light, while a coloured button, the track
  of a status and a picture keep theirs. The style `dark` has the same colours in both modes, so it
  keeps its look and still declares both schemes. Dark mode gives a block one `borderColor`, and
  the last row of a ruled panel has a hairline on top and the frame of the panel below it, so in
  dark mode the two ruled styles, `bold` and `classic`, draw those lines in one colour each and
  keep the frame apart by its width (a choice of the build, not of the owner). Templates and
  broadcasts made from a starter before that day keep the design they hold, without dark colours:
  only what starts from a starter from then on has them. The pictures of the gallery stay light:
  `EmailThumb` draws its message in the light scheme, and `bun run templates:shots` asks the
  headless browser for it.
  None of it is evaluated when a Worker starts: `lib/dashboard/starters.ts` imports
  the specs and the builder inside the function that needs them, keeps the design it built for a
  starter and a style in the isolate, and compiles only the one starter a request asks for. The
  compiled message is kept too, and each of the two holds 128 entries at most
  (`DASHBOARD_STARTER_CACHE_MAX`).
  What the old document model had and a design has not: slots and props, which are the
  `variables` of a starter now (a name, a label, a kind and a default, or `null` for none), the
  web fonts of the five styles that name one (Inter, Work Sans, Playfair Display, Nunito and
  Geist Mono), which are not loaded any more, so a style writes its whole stack and the fallback
  shows where the font is not installed, and Tailwind. A starter names no picture at an address:
  each picture is a variable of the `image` kind with no default, so a template made from it
  holds the box of a new image until a person chooses one, and the starter's own preview keeps
  the variable. The two of the marketing category had pictures of placehold.co as defaults until
  2026-12-12, when every picture the product shows had to come from our own storage, and
  `test/files-our-own.test.ts` holds every starter to it. The `unsubscribeUrl` of a spec is
  `unsubscribe_url` here, the name a broadcast fills for each contact, and only the six starters
  that draw the link list it. Two defaults named the old product: the product name is
  `PRODUCT_NAME` now, and the billing address is on `example.com`.
  `templates.starters` (GET `/v1/template-starters`, the `templates:read` scope) lists them, by
  `category` and by a text in `q`, each with its subject, its styles and its default style. It
  compiles nothing and leaves the variables out, so that the whole list fits in what the
  assistant is shown of one answer (`DASHBOARD_ASK_RESULT_MAX`). `templates.starter` (GET
  `/v1/template-starters/:id`, with `style`) answers one with its `variables`, its `design`, its
  `defaults` and the `html` and `text` it makes with
  the defaults filled in, where a variable with no default stays as `{{name}}`. Since 2026-12-15
  the design it answers, and the one `templates.create` and `broadcasts.create` take from a
  starter, lists in `fonts` each font we host that its look names as the first family of a
  stack (`withHostedFonts`, `lib/dashboard/starter-fonts.ts`), at the address of the app as the
  Web fonts picker writes it, so the email loads the font instead of its fallback. Without an
  app address (the site's gallery and the docs are built without one) nothing is added. The two paths sit
  beside `/v1/templates` and not under it, where `GET /v1/templates/:id` would answer first.
  `templates.create` takes `starter` and `style`: `templateFromStarter` puts the design of the
  starter, its subject and its defaults into the input before `designedBodyOf` stores it, so a
  starter goes down the one path every design goes, and a `subject` or `defaults` of the request
  win. `starter` beside `design`, `html` or `text` is refused on `starter`, `style` without
  `starter` on `style`, and an id no starter has on `starter`, each as a `validation_error`.
  `broadcasts.create` takes the same `starter` and `style`, with the same refusals, since
  2026-12-11. A broadcast holds no defaults, so `broadcastFromStarter` writes the starter out
  before `designedBodyOf` stores it (`starterWritten`): a variable with a default becomes that
  default, in the blocks, the preview line and the subject, one with no default becomes its
  label, words the author replaces, and a whole `href` or `src` with no default that is an
  address becomes `DASHBOARD_DESIGN_LINK_PLACEHOLDER` or `DASHBOARD_DESIGN_IMAGE_PLACEHOLDER`.
  The names a broadcast fills for each contact stay variables: `first_name`, `last_name`,
  `email` and `unsubscribe_url` (`DASHBOARD_BROADCAST_FILLED_KEYS`) and the keys of the
  workspace's contact properties, read when the broadcast is made. So a starter's `firstName`
  becomes "there", its default, unless the workspace has a property of that key. A `subject`
  in the request wins over the starter's.
  In the dashboard New template and New broadcast open the gallery (`dashboard-starter-gallery.tsx`,
  `docs/design-system.md`, The dashboard). `test/dashboard-starters.test.ts` builds, checks and
  compiles every starter in every style, checks that every pair of text and ground each style
  draws can be read in light and in dark (4.5 to 1, 3 to 1 for a headline and the label of a
  button), finds the dark rules in every compiled starter and the light HTML unchanged by them,
  and makes a broadcast of every starter in every style with no variable left that a broadcast
  cannot fill.
- **Saving in a studio.** The template and the broadcast studios share
  `hooks/use-dashboard-autosave.ts`: a change is saved a moment after it is made, Publish, Send
  test, Schedule and Send now wait for that save (`hooks/use-dashboard-saved-first.ts`), `mod+s`
  saves at once, and an answer from the
  server never replaces what was typed since. A draft that is not finished is still saved: a
  field the API would refuse as it stands (an empty subject or alias, half an address in Reply
  to) is left out of the request and marked, and the rest goes through, so nothing that was
  written is lost. `lib/dashboard-studio.ts` holds what is sent and what still blocks an action.
  The shared panes are `dashboard-message-pane.tsx`, `dashboard-preview-pane.tsx` and
  `dashboard-studio-split.tsx`.
- **Scheduling.** `scheduledAt` is a time up to 30 days ahead. The platform holds the email, the
  row is `scheduled`, and it counts towards the plan at once and towards the day's "sent" only
  when the platform says it went out. `emails.update` moves it, `emails.cancel` cancels it (in
  the dashboard, Cancel on the email's page or behind the three dots of its row in Emails)
  (`canceled`, and the plan count goes back). Both answer 409 `email_not_scheduled` for anything
  that is not scheduled any more. Endpoints are told with `email.scheduled` and `email.canceled`.
  An email on a topic is the exception: it is held here (below). So is every scheduled email
  where the sending service keeps no schedule (`ports.heldSchedule`, which is OpenEmail).
- **A scheduled email on a topic.** Since 2026-12-12 an email with `topicId` and `scheduledAt`
  is held by the API, not by the platform, so that its topic is looked at again when its time
  comes: a reader who opts out in between does not get it. `draftOf` checks the topic as for any
  email and, when somebody in `to` is left, marks the draft `held`. `handedOver` in `emails.ts`
  then stores the email `scheduled`, with the event "Scheduled. It is sent at the time you set,
  to those who still get its topic then.", and `emailHeld` (`lib/dashboard/email-holds.ts`)
  writes its hold: one row of `held_emails` (`DashboardHeldEmailRow`) under the id of the email,
  due at its time, with its `topicId`, the HTML and the text as they were before the topic filled
  `{{unsubscribe_url}}`, the files, the idempotency key the platform is given when it is sent
  (the one made from the request's key, or else the id of the email) and how many recipients
  were counted. Nothing reaches the platform or the sandbox yet. The plan counts the email at
  once, as it counts any scheduled email, and a test email draws on the test allowance at once.
  - The schedule claims the holds that are due (`handOverHeldEmails`, 100 a run, with a lease of
    five minutes), so an email goes out up to a minute after its time. `heldEmailHandedOver`
    hands over one, and is the one function that does. It runs the rules of `topicalEmail` again
    (`topicApplied` in `email-topic.ts`) on the recipients the email was accepted with. Who no
    longer gets the topic is left out, and the email turns `queued` with an event that names
    them: "Queued at its time, after a second look at its topic. Left out by the topic Product
    news: grace@example.com (opted out)." It then goes through `handOver` like every email
    (image copies, the sandbox, the platform) with no time on it, and the row keeps its
    `scheduledAt`. The link of a contact left alone in `to`, and the `List-Unsubscribe` headers,
    are made from who is left then, from the body the hold kept.
  - The second look only leaves people out. An address the topic left out when the email was
    accepted stays out even if its reader opts in before the time, because the answer named who
    the email is for. A reader who opts out and back in before the time gets it.
  - When nobody in `to` is left, the email turns `failed` with the sentence it would have had
    when it was accepted, and when its topic is gone all the same with "Not sent, because its
    topic is gone.". `email.failed` is told, and the email counts on no plan.
  - The hold keeps its topic. Since 2026-12-12 `topics.remove` answers `topic_in_use` while a
    hold names the topic, found with one `store.held` read of `topicId` on the `held_emails` of
    the workspace, which reads no body and no other email (Contacts, broadcasts and
    unsubscribing, Topics). The hold goes when the email is sent, fails or is cancelled, and the
    topic can be deleted then.
  - What was counted goes back when the email ends `failed` or `canceled`, and the part of it
    for the people left out at its time goes back when it is sent. `uncountEmail` in
    `plan-usage.ts` takes back part of a count, while the month it was counted in lasts.
  - A platform that cannot be reached, or a workspace that is still being linked to it, is
    tried again on the next run with the same request and the same idempotency key, so the
    email is never sent twice. While it is tried the email is `queued`. A day after its time it
    turns `failed` with "Not sent, because the sending platform could not be reached for a day
    after its time.". A refusal of the platform fails it with the platform's reason. While no
    sending service is connected at all, a real email waits, still `scheduled`, as a broadcast
    page does.
  - The domain it was to come from is looked at again too (`senderVerified` in `sender.ts`). A
    domain can lose its verification for an hour, when a DNS answer fails, so an email whose domain
    is not verified when its time comes waits, still `scheduled`, and is looked at every five minutes
    for a day (`senderAwaited`, `DASHBOARD_SENDER_AWAITED_MS`). It goes out once the domain is back.
    After that day, or at once when the domain was removed from the workspace, it turns `failed` with
    "Not sent, because the domain it was to come from is no longer verified in this workspace." and
    its count goes back. A scheduled broadcast is held to the same (Contacts, broadcasts and
    unsubscribing, How a broadcast goes out).
  - The second look writes twice, the hold and then the email. When the database fails between the
    two, the email is still `scheduled` and the next run looks again, so it is not lost. The hold
    keeps only the headers of the filled letter, since the letter itself is on the email's row and
    both would not fit D1's row of 2,000,000 bytes.
  - `emails.update` moves the hold and `emails.cancel` removes it, without a call to the
    platform, which has not seen the email. Both answer `email_not_scheduled` once its time came.
    A test email follows the same path and stays simulated: it has no run in `sandbox_runs`
    until it is handed over, and its events are played at once then (The sandbox).
  - A frequency cap over every email counts it from the moment it is handed over, never from
    when it was accepted: `heldSettled` notes it, once (Automations, A frequency cap).
  - A file given by address is kept as an address. A file given as content waits in the file
    storage (`ports.files`), as its Base64 text under `held/<workspace>/<email>/<n>`, and is
    deleted once the email is handed over, cancelled or failed, or its workspace is closed. It
    does not count toward the storage of the plan. While no file storage is connected, an email
    on a topic with such a file is scheduled with the platform as before, and its topic is
    checked once, when it is accepted. A file that cannot be read back at its time fails the email
    with "Not sent, because a file it carried could not be read back.".
  - `0046_held_emails.sql` adds `held_emails` to the index `dashboard_rows_due`, and
    `0052_held_email_topics.sql` gives a hold written before it kept its topic the `topicId` of
    its email. `test/dashboard-held-emails.test.ts` holds all of it on both stores.
- **Batch.** `emails.batch` takes up to a hundred emails, without attachments or a schedule, and
  10,000,000 characters in all of them together once their variables are filled
  (`DASHBOARD_BATCH_CHARS_MAX`).
  Every email is checked first and one wrong email refuses the whole batch, naming its position.
  After that each is accepted or refused by itself, and the answer lists `{ index, id, status,
  mode, error }` with `sent` and `failed`. With `validation: permissive` an email that is refused at
  the check (its domain is not verified, a template variable has no value) no longer stops the
  others: it is listed with its error and the rest are sent. A request that does not fit the
  schema is still refused whole. An email on a topic that nobody it is for gets is not refused
  in either mode: its entry has an id, the status `failed` and the code `topic_opted_out`, and
  `sent` counts the entries with no `error` (A topic on an email, above).
- **Idempotency.** `idempotencyKey`, or the `Idempotency-Key` header, makes a repeat within 24
  hours answer with the first result and send nothing. The same key with a different request
  answers 409 `idempotency_mismatch`, and a repeat that arrives while the first is still being
  handled answers 409 `idempotency_busy`. A send that was refused frees its key. The sending
  service is given a key made from yours and from the day (`platformSendKeyOf` in
  `lib/dashboard/platform-send.ts`), so a request that died halfway and is sent again the same
  day (UTC) cannot send twice either. The
  day is there because a key is forgotten here after 24 hours and the platform keeps one for
  good: until 2026-12-13 it was handed the same key again, found another message under it and
  refused it (`idempotency_key_reuse`), so an email sent under a key that had been used on an
  earlier day answered `send_refused` for ever. The day has a price, and it is small: a request
  that died after the service took the email, and is sent again after midnight (UTC), goes out
  under another key and can arrive twice. `test/dashboard-platform.test.ts` holds it, with
  a stand-in that keeps a key as the platform does. The emails the product sends by itself have no
  such gap since 2026-12-22: the key of a broadcast's email is the broadcast and the contact, and
  that of an automation's the run and the step, with no day in either (`keyedForGood`), because
  neither is ever meant to go out twice. Our own id of such an email is made from the same parts
  (`dashboardKeyedId`), so a second try after a lost answer is the same message word for word, and
  the platform answers with the first one. Only when the person's data changed in between does it
  answer that it holds the key with another message. The email was taken then too, so it counts as
  sent, without an id of the platform until the first event about it (The platform, Events).
- **Reading.** `emails.get` answers one email whole: the fields `emails.list` answers, and its
  `html`, `text`, `headers`, `tags`, `attachments` (without their content), `templateId`,
  `automation` and `events`, oldest first. `emails.list` takes `status`, `mode`, a period
  (`range`, `from`, `to`) and a text in `q`.

**Slow input.** What a stranger or a customer writes is read in time that grows with its length
and no faster: the headers of received mail, a spreadsheet, a body searched for images, a design.
Until 2026-12-23 some of these patterns looked back over the text for every character of it, so
one long header or one small spreadsheet kept a server busy for minutes, and a server of one's own
is a single process. A new pattern that reads such text has no two parts that can match the same
characters, takes the end of the text (`|$`) where its closing part may be missing, and gets a case
in `test/hostile-input.test.ts`, which reads each kind at its largest and holds it to a time. Where
a library does the reading, the text it is given is cut or measured first: a `Markdown` block of a
design is read by a parser that is slow on thousands of marks that never close, so the marks are
counted before it is asked (`design-markdown.ts`).

**How much a request may carry.** A body is held to a size while it is read, and one that says it is
larger is refused unread (`request-size.ts`): 32 MB with a key or a session
(`DASHBOARD_REQUEST_MAX_MEGABYTES`), which is what an email with its attachments takes, and 1 MB on
every address that asks for no sign-in, such as the contact form and the sign-in itself. What the
platform and OpenEmail post is read up to 8 MB, and what Polar posts up to 1 MB. Until 2026-12-23
the whole body was read before anybody was asked who sent it, so a few requests of 100 MB from a
stranger took a server of one's own over 3 GB of memory. `test/dashboard-request-size.test.ts` walks
every route with a body, so a new one that is held to nothing fails it.

In the dashboard the Send email dialog covers all of it. From, To, Subject and Message show first,
and Cc, Bcc, Reply to, a template with its variables (one `NAME=value` a line), tags
(`name=value`, separated by commas), attachments and the time to send are under "More options".
Once the workspace has a topic, a Topic select sits there too, after Reply to
(`emailSendFields` in `lib/dashboard-email-fields.ts` builds the fields). Choosing a template
makes the subject and the message optional. The dialog is the shared
`DashboardCreateDialog`: a field can be a file picker (`FILES`), can stop being required when
another field is set (`optionalWith`) and can sit in the collapsed group (`more`). The page of
an email names its topic among its facts (`emailDetailsOf`), by name, or by id in a copy field
once the topic is gone, and Send again sends the copy on the same topic. Both sends say "Email
not sent" in place of "Email queued" when the answer is an email kept as `failed`
(`emailQueued` in `lib/dashboard-toasts.ts`).

## The sandbox

On 2026-12-05 the owner wrote "we dont have test sandbox environment like resend do", and, asked
whether he wanted test keys, test addresses, both or neither, chose both. It is the one place
where the product simulates a delivery, and it always says so (the rule is in `AGENTS.md`).
`lib/dashboard/sandbox.ts` holds it, with its tables in `constants/dashboard-sandbox.ts`.

**A mode on keys and emails.** `DASHBOARD_MODES` is `live` and `test`. An API key has a `mode`,
an email has a `mode`, the actor of a request has one (a session is always `live`), and every
email event a webhook gets carries it in `data`. `0025_sandbox.sql` marks what was there before
as `live`.

**Test keys.** `apiKeys.create` takes `mode: test`. The token then starts with
`DASHBOARD_TEST_KEY_PREFIX` (the key prefix of the product and `test_`), which still passes the
prefix check of `identity.ts`. A test key always has `sending` access (`key_test_access`
refuses `full`), and its scopes are those of a sending key plus `emails:read`
(`DASHBOARD_TEST_KEY_SCOPES`), so it can read back what it sent. It sees the emails of the
sandbox and no others: `emails.list` forces `mode: test` for it and `emails.get`, `emails.update`
and `emails.cancel` answer not found for a live email. It reads no received mail either:
`inbound.list`, `inbound.get`, `inbound.attachments` and `inbound.attachment` refuse it with the
general 403. It renders a broadcast or a
template only for test addresses (`refuseTestKeyPreview` in `emails.ts`, called first by
`broadcasts.test` and `templates.test`), so a preview never shows a real contact's name or
unsubscribe link. Its idempotency keys are kept apart from live ones (`idempotency.ts` puts the
mode into the stored key), so neither side can replay the other's email. Every email it sends is a test, whoever
it is for, and the sender needs no verified domain (`sandboxDomainOf`): any address with a
domain will do, and a key limited to one domain is still held to it. Everything a sending key
can reach that sends (`emails.send`, `emails.batch`, `templates.test`, `broadcasts.test`) goes
through `sendEmail` or `sendBatch`, which is why a test key cannot cause real mail.

**Test addresses.** With any key, an address on `DASHBOARD_SANDBOX_DOMAIN` (the product's slug
and `.test`, a top level domain nobody can register) reaches nobody, and the name before the @
says how the email ends: `delivered`, `opened`, `clicked`, `delayed`, `complained`, `bounced`,
`suppressed` or `failed` (`DASHBOARD_SANDBOX_OUTCOMES`). A label after a plus sign is ignored.
Resend's own test addresses (`delivered@`, `bounced@`, `complained@` and `suppressed@resend.dev`)
count as test addresses too, so the tests of someone who moves here keep reaching nobody. Any
other address at `resend.dev` is a real one. With a live key the recipients of one email are
all test addresses or none: a mix is refused (`sandbox_mixed`). A name on the test domain that is
not on the list is refused with any key (`sandbox_address`, which lists them). A live key still
needs a verified sender, as in production. With a test key any mix is fine and a real address
counts as delivered.

**What happens to a test email.** `draftOf` decides the mode (`sandboxModeOf`), and the
hand-over is where it parts from a real one: `handOver` and `handOverMany` ask `sandboxStaged`
first, and a letter that is a test never reaches `ports.deliver`. That is true for every sender,
since broadcasts and automations hand over through the same two functions: a contact with a
test address in an audience is simulated while the rest of the broadcast goes out. A staged
letter is answered as accepted and `queued`, gets a row in the `sandbox_runs` collection (its
id is the email's, `dueAt` is its scheduled time, or 45 seconds from now for an email sent at
once) and is counted (below). Its events are then played by `runSettled`: the steps of each
recipient's ending (`DASHBOARD_SANDBOX_STEPS`: `email.sent`, then for example `email.delivered`
and `email.complained`), in the order of `DASHBOARD_SANDBOX_ORDER`, each type once. A step goes
through `emailMoved` (`lib/dashboard/email-move.ts`), the same function the platform's events go
through, so the status, the timeline, the workspace's webhooks and the delivered count of a
broadcast behave as they do for a real email. One thing is held back: a simulated event never
starts an automation. It carries a depth above the maximum (`DASHBOARD_SANDBOX_SIGNAL_DEPTH`), so
no trigger takes it, and it is announced only when its recipient is a test address, so it can
only move on or end the run of a test address. An automation that starts on "email delivered"
would otherwise answer a simulated delivery with real mail, and on 2026-12-06 a check showed a
simulated bounce doing exactly that. Everything a run sends is a test when its person or its
recipient is a test address, and such a run goes on once the live allowance is spent, since its
emails draw on the test allowance. A broadcast page made only of test addresses goes out,
simulated, even with no sending service connected, while a page with any real address waits for
the service. For
an email sent with the Email API the run is played at once (`sandboxSettling`: after the answer
when the request can defer work, so the answer says `queued` and the events follow). For
everything else, and as a net under the first case, the schedule plays the runs that are due
(`advanceSandbox`). A scheduled test email waits for its time, `emails.update` moves its run
and `emails.cancel` removes it and gives its count back. A scheduled test email on a topic is
held instead, as a real one is (The email API, A scheduled email on a topic): it is staged only
when its time comes, as a letter whose allowance was drawn when it was accepted (`drawn` on the
letter, so `sandboxStaged` neither checks nor draws it again), and its events are played at once
then. `settleSandboxEmails` skips an email by its status, `scheduled`, since such an email has a
`scheduledAt` and is played anyway.

**What it counts.** A test email is left out of the metrics, never touches the suppression
list and is never reported to the payment service. It does not count towards the plan. It
counts in `usage.test` instead, which resets with the month, and a workspace may send as many
test emails a month as its plan allows transactional ones (`sandboxRoomOf`: the number is read
from the plan, so there is no new number in `DASHBOARD_PLANS`). Past that a send is refused
with `sandbox_limit`. On a server of one's own with no limit set there is none.
`workspace.get` shows the allowance as a `test` row in `limits` and `usage`, with the
transactional number as its limit. Each item of the `emails.batch` answer says its `mode`
(`null` for a refused one), and a request log says the mode of the key that made it. That rule was
picked by the agent that built it: the owner chose the feature, not its accounting, and Resend,
whose test emails do count against the quota, is stricter.

**A topic in the sandbox.** A topic on an email holds for a test key and for test addresses as
it does for real mail (The email API, A topic on an email). The mode is decided from the
addresses as they were sent, before the topic leaves anybody out, so a mix is still refused. A
test address that is no contact follows the default of the topic, one that is a contact is
checked like any contact, and an email nobody gets is kept as `failed` with `mode: test`: it
gets no row in `sandbox_runs` and draws nothing from the test allowance. A scheduled one is
checked again when its time comes, and what it no longer needs of the allowance goes back.

**Where a person meets it.** In the dashboard, "Test mode" is the third choice of the
Permission field when a key is made, a test key shows that as its permission, an email of the
sandbox has a Test badge beside its status in the list and on its page, and the Emails screen
has a filter for real and test. The docs have a guide, `/docs/sandbox`
(`constants/docs-pages-sandbox.ts`), whose table of addresses is built from the API's
constants, and the homepage shows it in its Developers section.

**What it is not.** It is a way to test, never a way to send: the site and the docs must not
offer it as a third way to run the product. A test key can never cause real mail, which is the
point of it, so keep it that way: anything new that a key with sending access can reach has to
go through `handOver` or be closed to a test key. It does not use the platform's own test keys
(`API_KEY_MODES.TEST` in the platform, whose sends are simulated there): a test email never
leaves this API, which is why the sandbox also works with no sending service connected and on
a server of one's own. Opens and clicks are simulated only for the `opened` and `clicked`
addresses. Received mail cannot be simulated. A test key cannot start a broadcast or an
automation, because it only has sending access.

`test/dashboard-sandbox.test.ts` holds all of it on both stores: a test key and its limits,
that nothing reaches the platform, counts or enters the metrics, every ending, labels and
Resend's addresses, the refusals, a scheduled test email that is moved and cancelled, a batch
of real and test emails and the mode of each, the allowance and its row, that a test email and its
simulated events start no automation and never move a run for a real address, runs for a test
address kept in the sandbox and going on past the live allowance, received mail kept from a test
key, idempotency kept apart by mode, previews to test addresses only, and a broadcast to an
audience with a test address in it and one to test addresses with no sending service. A test of
its own holds the migration. "Send again" is hidden on
a test email, and the access filter of the API keys page lists live keys only. On 2026-12-05 the same calls were made by hand against a local Worker
(`wrangler dev` with the memory store and the demo workspace) and the dashboard was opened on
it: the answers and the screens matched. It has not run against the real database.

## Suppressions

The addresses a workspace does not send to are the platform's to keep, because the platform is
what refuses the send. So `suppressions.list`, `suppressions.create` and `suppressions.remove`
(`/v1/suppressions`, `lib/dashboard/suppressions.ts`) pass through to the workspace's own platform
workspace and nothing is copied into our database. Each entry has a reason (`bounce`, `complaint`
or `manual`), the platform's detail and whether it can be removed: a complaint usually cannot.
The list is paged with a cursor: an answer carries `hasMore` and `next`, and `next` goes back as
`cursor`. It also takes `q` (part of an address), `reason` and `limit` (1 to 100, 25 by default).
Without a platform the list answers `connected: false`, and `create` and `remove` refuse with
`platform_not_linked`. An entry the platform does not have is `suppression_missing`, and any other
refusal `suppression_refused` with the platform's sentence. Two scopes guard it,
`suppressions:read` and `suppressions:write`, and a sending key has
neither. The dashboard shows the list under Emails, "Suppressed" (`dashboard-suppressed.tsx`).
With `PLATFORM_TENANCY=shared` every workspace sees the one shared list.

## Platform statistics

The owner asked on 2026-12-11 for the platform's own statistics, "robustly everywhere". The
metrics count the events of a workspace's emails as they reach this API (`metrics.get`,
`lib/dashboard/metrics.ts`), and the platform statistics are what the sending platform measured
itself. `metrics.inspect` (`GET /v1/metrics/statistics`, `lib/dashboard/statistics.ts`, the scope
`metrics:read`) passes through to the workspace's own profile on the platform, as the suppressions do,
and stores nothing: it is the platform's `analytics.sending` call
(`packages/sdk/resources/Analytics.ts`), made by the `statistics` port
(`lib/dashboard/platform-statistics.ts`) with the workspace's key. It took the call name
`inspect` because a new call name is the owner's decision (The SDK and the CLI, Releasing).

`metrics.get` answers one entry for each day of the period, oldest first, with zeros for a day
on which nothing was counted, so a chart has no holes (`dayKeysFrom` in
`lib/dashboard/metrics.ts`). Until 2026-12-13 a day with no row was left out, and the hint of
the Metrics page counted the days that came back. A period longer than 366 days
(`DASHBOARD_METRIC_FILLED_DAYS`, one more than the days of the longest preset), `all`
included, starts at the first day something was counted, so the answer is never longer than
the workspace is old. That number was not the owner's choice. A custom period that ended
before today now ends on its last day: it used to count the day after as well, because the
window ends at the midnight after its last day and the day was read from that moment. A custom
period spans 3,660 days at most here (`DASHBOARD_RANGE_DAYS_MAX`), since each of its days is one
entry to make. A list makes none, so it takes any two days (`spanOf` in `lib/dashboard/page.ts`).

- **Input.** The period the way `metrics.get` takes one (`range`, and `from` and `to` for
  `custom`), in whole days: the answer runs from midnight of the first day to midnight after the
  last, in UTC or, since 2026-12-16, in the time zone `timezone` names, an IANA name such as
  `Europe/Berlin` (an offset such as `+05:30` is refused naming `timezone`). A custom day is read
  as a calendar date, and a day of the summer time change is 23 or 25 hours long, so the limits
  below count days, not hours (`checkedPeriod`, and `lib/dashboard/statistics-days.ts`). `all` is the last 365 days (`DASHBOARD_STATISTICS_DAYS_MAX`), the longest the
  platform answers, and a longer custom period is refused naming `from`. `grain` is `minute`,
  `hour` or `day` (the platform's own grains, `BUCKET_GRAIN_VALUES`), `day` by default. A series
  holds 1,440 points at most (`DASHBOARD_STATISTICS_POINTS_MAX`), so `minute` takes one day and
  `hour` 60 days, and a finer grain is refused naming `grain`. `sender` and `recipient` are
  addresses, and `tag` is a tag name or `name:value`, the way the platform's filter takes it, or
  since 2026-12-16 up to 10 of them separated by commas, which keep the emails that carry every
  one: the first goes to the platform as `tag` and the rest as `tags`, which it adds to it. The
  two tags the product puts on every send are refused there, as they are on an email.
- **The answer.** `object: 'statistics'` (a new member of `DASHBOARD_OBJECTS`, a minor version
  under the owner's rule of 2026-12-11), `connected`, `from`, `to`, `grain`, `timezone` (since
  2026-12-16), `totals`, `series` and three breakdowns. `totals` has the `sent` emails and their `recipients`, and each recipient
  once, by where it stands now: `delivered`, `bounced`, `complained`, `failed`, `uncertain` or
  `pending`. A recipient the platform held back as suppressed counts in `recipients` only. The
  platform leaves out the points with nothing sent, and `series` fills them in, so it has every
  point of the period, a local day or hour where `timezone` is given (the hour a summer time
  change repeats is one point). `timezone` is the zone the platform says it cut the days in
  (its `timeZone`), or `null` for UTC: an engine from before 2026-12-16 knows no zone and
  answers in UTC days, which `series` then follows (`bucketStartsOf`), and several tags are
  refused there with `statistics_refused`, because it would count by the first alone. A point counts the emails accepted in it and what has become of their
  recipients since. `kinds` is the platform's streams in the product's words: `marketing` for
  broadcasts and an automation's marketing emails (the platform's `broadcast` stream) and
  `transactional` for the rest. `senders` is the addresses that sent most. `suppressed` is the
  suppression list now, by reason: it does not follow the period, and it is empty while
  `sender`, `recipient` or `tag` is given, because the platform does not keep it by them. Left
  out, because they mean nothing to a customer: the platform's `statuses` (its own send
  lifecycle, with `partial` and `sending`), `sources` (always `api` for this product) and
  `testSends` (the platform's own test keys, which this product never uses: a test email never
  leaves this API, so the sandbox is in none of these figures).
- **The scope.** The platform answers `analytics.sending` only to a key with `emails:read`,
  which the workspace keys were never given. Minting the key with it would refuse every new link
  while `NEXTMAIL_API_KEY` lacks it, so the link is unchanged and the port adds the scope when it
  is first needed: on `insufficient_scope` it asks the platform which key it holds
  (`GET /keys/self`, which needs no scope), the owner key adds `emails:read` to that key in the
  workspace's profile (`PATCH /keys/:id?workspaceId=`), and the read is tried once
  more. When the owner key does not hold `emails:read`, the platform refuses that with
  `beyond_caller_authority`: the method answers `statistics_refused` with the platform's
  sentence about the missing scope, sending is untouched, and the port does not ask again for
  that workspace for a minute (`DASHBOARD_PLATFORM_PROVISION_RETRY_MS`, kept in the Worker's
  memory). Whether the key of our cloud holds `emails:read` has not been checked from here.
- **One workspace's figures only.** With a profile of its own (the default tenancy) the call
  is made with that profile's key, and the platform answers for that profile alone. With `PLATFORM_TENANCY=shared` the one key serves every workspace, so there is no
  `statistics` port: the method answers `connected: false`, with every figure zero and every
  list empty, and asks nothing. Every send through `deliver` and `deliverMany` carries the
  workspace's tag, so the sends could be told apart, but the platform takes one tag filter (a
  customer's own would be lost) and counts the suppression list for the whole platform
  workspace, so the shared figures stay closed. On a server of one's own, the server's own mail
  (sign-in codes, invitations) leaves through the workspace that verified the domain of
  `MAIL_FROM` (`senderKeyOf`), so that workspace's statistics count it too.
- **Refusals.** Without a platform (`NEXTMAIL_API_KEY` empty) it answers `connected: false`, like
  `suppressions.list`. A link still being made is `platform_not_linked`, one the platform refused
  `platform_link_refused` or `platform_workspaces_full` (The platform, The link), an unreachable
  platform `platform_unreachable`, and a refusal of the platform `statistics_refused` (503, a new
  code) with the platform's sentence. A test key lacks `metrics:read` and gets the 403 it gets
  from `metrics.get`.
- **In the dashboard.** The Metrics page has two views as `PageTabs` under the title, Metrics
  and Platform statistics (`?tab=statistics`): `dashboard-metrics.tsx` picks one,
  `dashboard-metrics-events.tsx` is the first and `dashboard-statistics.tsx` the second. The
  second says the difference in one sentence, then shows four tiles, the series on
  `EntityStack` (with the colours the metrics give delivered, bounced and complained) and the
  breakdowns on `RankedBars`. Its toolbar has the sender, the recipient and the tag
  (`DashboardFilterSelect` with `custom`, so an address or a tag can be typed) and the points,
  which offer only the grains the period allows: an hour for a period of one or two days and a
  day otherwise, unless another is chosen. The tab, the period, the domain and the event of the
  first view, and the filters and the points of the second are in the address
  (`useDashboardFilter`, `useDashboardTime`). It has a loading state, an empty one for a period
  with nothing sent or filters that match nothing, a not-connected one and an error one that
  shows the refusal.
- **Tests.** `test/dashboard-statistics.test.ts`, on both stores: the figures of one workspace
  with a point for every day, the scope added once, two workspaces that never see each other's
  figures, the shared tenancy (no call at all), no platform, an unreachable platform and a
  refused link, a refusal of the platform, an owner key without `emails:read`, each filter, the
  grains and the limits of the period, and a test key, whose own test emails are in no figure.
  The stand-in platform answers `GET /analytics/sending` from the mail it was handed, with
  `state.outcomes` for where each recipient stands, and `GET /keys/self` and `PATCH /keys/:id`
  with the platform's scope rules. None of it has run against the real platform, and the view
  has not been looked at in a browser.

## A workspace's own webhooks

A workspace adds endpoints (`webhooks.create`) and picks events. Whatever happens to an email,
received mail, an automation run, a contact, a topic, a domain or the suppression list is told to
every enabled endpoint that asked for it
(`lib/dashboard/webhook-delivery.ts`). `webhooks.create` sets no limit, but one event goes to at
most 100 endpoints, the newest that asked for it (`DASHBOARD_WEBHOOK_TOLD_MAX`, applied in
`tellWebhooks`): a delivery takes four database queries, and all of them count toward what one
request or one run of the schedule may ask of the database.
An endpoint is a public `https` address: an IP address, a
name without a dot, `localhost`, a name ending in `.localhost`, `.localdomain`, `.local`,
`.internal`, `.intranet`, `.private`, `.lan`, `.home`, `.corp` or `.arpa`, with or without a dot
after it (`DASHBOARD_WEBHOOK_PRIVATE_HOST`), and an address with a user name or a password in it
are refused (`webhook_url`), and a redirect is never followed. A public name can still lead to an
address inside a network, so a server of one's own also looks the name up before every request it
sends to an address somebody else chose: a webhook, a copied picture and the files of a received
email (`outboundFetch` in `lib/dashboard/outbound.ts`; Hosting, On a server of one's own). A
Worker has no network behind it to reach.

- **The request.** `POST` with a JSON body `{ id, type, createdAt, data }`, the user agent
  `OpenSend-Webhooks/1` (`DASHBOARD_WEBHOOK_AGENT`) and three headers of its own:
  `opensend-event` (the type), `opensend-delivery` (the id of this delivery, the same on every
  attempt) and `opensend-signature: t=<seconds>,v1=<hex>`. The signature is HMAC-SHA256 over
  `<seconds>.<body>` with the endpoint's signing secret, which `webhooks.create` returns once. The
  secret starts with `whsec_`, and the HMAC key is the whole of it as text, prefix included. The
  API keeps it
  sealed with the key derived from `AUTH_SECRET`; a secret kept in clear before 2026-12-06 is
  still read, and one that cannot be opened fails the attempt and posts nothing.
- **Formats.** That is the `native` format. An endpoint made with `format: resend` gets the
  headers, the signature and the body Resend sends, so code written for Resend keeps working
  (Coming from Resend, Webhooks in Resend's format).
- **Events.** The eleven `email.*` events, three from automations: `automation.entered` and
  `automation.finished` when a person enters and when their run ends, and `automation.step` when a
  webhook step runs, and since 2026-12-12 seven about people (Contacts and topics, below) and five
  about domains and the suppression list (below). An endpoint made without a list of events gets
  all of them. An endpoint keeps the list it was made
  with, so the endpoints from before a new event get none of it until someone adds it
  (`webhooks.update`, or Change events on the Webhooks page).
- **Contacts and topics.** `contact.created`, `contact.updated`, `contact.deleted`,
  `contact.topics.updated`, `topic.created`, `topic.updated` and `topic.deleted`, the names
  Resend uses (the owner's list, 2026-12-11). They are told where the rows are written, so no path
  can forget them: every row writer of `lib/dashboard/contact-rows.ts` (`placeContact`,
  `changeContact`, `unsubscribeContact`, `joinAudience`, `leaveAudience`, `dropContact`) takes a
  last argument `teller`, and the compiler makes each caller decide. The methods pass
  `tellerOf(context)`, which defers the delivery past the answer when the request can, the
  automation steps and the unsubscribe page pass `tellerFrom(store, ports)`, and the import from
  Resend passes `null`, so a bulk write tells nothing. `contactTold` in
  `lib/dashboard/people-hooks.ts` compares the contact before and after the write
  (`contactViewOf` without `topics` and `updatedAt`): a change tells `contact.updated` with the
  contact as `contacts.get` answers it, a change of topic choices tells `contact.topics.updated`
  with `{ id, email, topics }` and only the topics that changed (a cleared choice shows the default
  of the topic), a write that changes both tells both, and one that changes nothing tells nothing.
  `topicTold` does the same for `topics.create`, `update` and `remove`. The CSV import of the
  dashboard adds each row with `contacts.create`, so each row tells `contact.created`; deleting an
  audience (`emptyAudience`) and closing a workspace tell nothing. A contact written with a test
  key is a real contact and tells like any other. A delivery that fails never fails the write: it
  is kept and tried again like any other. `contactViewOf` and `topicViewOf` are in
  `lib/dashboard/people-views.ts`, and both views carry `updatedAt`.
  `test/dashboard-people-events.test.ts` holds every path on both stores.
- **Domains and the suppression list.** `domain.created`, `domain.updated`, `domain.deleted`,
  `suppression.added` and `suppression.removed`, Resend's names (Resend also has `inbox.*`, for its
  shared inbox, a product this one does not have, so those are never sent). The teller is in
  `lib/dashboard/teller.ts` (`tellerOf`, `tellerFrom`, `told`, the types in
  `types/interfaces/dashboard-teller.ts`). `domainTold` in
  `domains.ts` tells `domain.created` and `domain.deleted` with the domain as `domains.get` answers
  it, and `domain.updated` only when the view without its history (`events`) changed, so a DNS
  check that finds nothing new tells nothing: from `domains.create`, `verify` (both the platform
  and the DNS path), `update`, `publish`, `remove`, and the platform's `domain.verified` and
  `domain.sending_changed` (`platform-events.ts`). The Resend import and closing a workspace tell
  nothing. The suppression list lives at the platform, behind `ports.suppressions`, so
  `suppression.added` is the platform's own event passed on: the platform announces every real add
  (by hand, or after a hard bounce or a complaint), `platform-events.ts` finds the entry by its
  address (`list` with `q`, `DASHBOARD_SUPPRESSION_LOOKUP_MAX`) and tells it as `suppressions.list`
  answers it, and an address no longer on the list tells nothing. Its event carries no id, so
  `suppression.removed` is told by `suppressions.remove` itself, which reads the entry first (the
  port gained `get`); a removal the platform refuses (a complaint) tells nothing. The platform hook
  asks for `suppression.added` since that day (`DASHBOARD_PLATFORM_EVENTS`); a hook made before
  keeps the list it was made with, so the link row remembers what it asked for (`hookEvents`,
  `0042_platform_hook_events.sql` gives the rows that were there `null`), and `settledLink` in
  `platform.ts` updates the hook once (`api.webhooks.update`) the first time the link is used
  after the list changed. A failed update is logged and tried again on the next use.
  `test/dashboard-domain-events.test.ts` holds it on both stores.
- **Samples.** `webhooks.test` sends a sample of the first event the endpoint asked for, with the
  data that event carries (`DASHBOARD_WEBHOOK_SAMPLES`), and answers with the delivery and what
  the endpoint answered. It takes nothing but the id: the published SDK calls it as `test(id)`,
  so a new field would break that call.
- **Received mail.** `email.received` carries the id of the received email, its sender, the
  address it was sent to, its subject and, since 2026-12-11, `attachments`: the `id`, `filename`,
  `mimeType` and `size` of each file, and since 2026-12-12 its `contentId` and `disposition`
  (`null` until the message was read), and never the platform's link. It is posted after the
  first try to copy the files and to read the message (The platform, The files of received mail).
- **Attempts.** The first one is made while the event is handled, or, for what happens inside the
  schedule, by the job that posts the deliveries that are due, in the same minute
  (`deliverDueWebhooks`, The schedule). Any answer outside 200 to 299,
  a redirect, or no answer within five seconds is a failure. Failures are tried again after 1
  minute, 5 minutes, 30 minutes, 2 hours and 8 hours, and after the sixth attempt the delivery is
  `failed`. That job makes the retries too, one post at a time to each endpoint, for 30 seconds of
  each minute. A first attempt whose request died is made again after two minutes
  (`DASHBOARD_WEBHOOK_LEASE_MS`). A failing endpoint stays on until someone
  switches it off (`webhooks.update`, or Switch off on the Webhooks page), and a retry that comes
  due for an endpoint that is off or deleted marks the delivery `failed` and posts nothing.
- **Redelivered by hand.** `webhooks.redeliver` (Redeliver in the menu of a delivery, in the
  deliveries of an endpoint) makes one attempt now with the stored body, so the event and its
  id are the same and only the signature is new. It is one more attempt on the same delivery
  (`attemptDelivery`): a failure goes back on the schedule while the delivery has attempts
  left, and stays `failed` when it has none. Like `webhooks.test`, it posts whether the endpoint
  is on or off.
- **Why it is stored.** Every delivery is a row in `webhook_deliveries` with its attempts and the
  last answer, so our API never asks the platform to send an event again because a customer's
  endpoint is down. `webhooks.deliveries` lists them.

## Coming from Resend

A team that sends with Resend can point its code at this API and keep the code, and bring its
account over with one key. Four parts make that work: the dialect, enrolled keys, the import and
Resend's format for webhooks. What stays behind is listed under each part and in Not built yet.

Resend is where a team comes from, and never what its mail goes out through. The owner ruled
that out on 2026-11-28: the product sends through the platform, and nothing here hands an email
to Resend. This code calls Resend's API for two things only, and both are reads (`ports.read`):
the check of a key that is being enrolled, and an import.

### The Resend dialect

`/v1/resend` answers Resend's own calls in Resend's own shapes: the same paths, snake_case fields,
`{ id }` and `{ object: 'list', has_more, data }` answers, and errors as
`{ statusCode, name, message }` with Resend's names. Every official Resend SDK can be given
another address, so a program changes one value:

| SDK | Setting | Value |
| --- | --- | --- |
| Node.js | `RESEND_BASE_URL`, or `new Resend(key, { baseUrl })` | `https://<api>/v1/resend` |
| Python | `RESEND_API_URL`, or `resend.api_url` | `https://<api>/v1/resend` |
| Go, PHP, Ruby | `RESEND_BASE_URL` | `https://<api>/v1/resend/` |

Node.js and Python join the value to a path that starts with a slash. Go, PHP and Ruby join it to
one that does not, so theirs ends in a slash. Checked against the SDKs' sources on 2026-11-28.

- **It is a second spelling, not a second API.** `lib/dashboard/resend-dialect.ts` joins the
  routes of `resend-emails.ts`, `resend-domains.ts`, `resend-content.ts` and `resend-people.ts`.
  Each one (`resendRoute`) names a verb, a path from `API_PATHS.DASHBOARD_RESEND_*`, the
  declared method it spells, and one function that turns Resend's request into that method's
  input and its answer into Resend's shape. `routes/dashboard/resend.ts` mounts them before the
  REST routes. Nothing runs outside `runDashboardMethod`, so the scope, the plan limits, a key's
  domain and the request log are the same as on `/v1` (rule 12). A new path is a new entry in
  one of those files and never a handler with logic of its own: the test fails when a route names a
  method that is not listed.
- **What is spelled.** Seventy-six routes, each on one declared method:

  | Resend | Calls | What it does not take |
  | --- | --- | --- |
  | Emails | send, batch, list, get, reschedule, cancel, with `topic_id` and `content_id` | several `reply_to` |
  | Received emails | list, get, and the attachments of one (list, get) | Headers. The `content_disposition` and `content_id` of a file are read from the message itself, and only when its HTML shows a file by `cid:`; otherwise both are `null`. `download_url` and `expires_at` are `null` for a file that is not stored. Deleting a received email is not in Resend's API: `inbound.remove` does it here |
  | Domains | create, list, get, update, verify, delete | `tls`, `capabilities`, `custom_return_path`, `tracking_subdomain` |
  | API keys | create, list, delete | Renaming a key |
  | Templates | create, list, get, update, publish, duplicate, delete, by id or alias | - |
  | Broadcasts | create, list, get, update, send, duplicate, delete, with `topic_id` | `send: true` or `scheduled_at` on create or update, `preview_text`, cancel |
  | Segments and audiences | create, list, get, rename, delete, and the contacts of one | - |
  | Contacts | create with segments and topics, list, get, update and delete by id or address, the segments of one (list, add, remove), the topics of one (list, update), and the older audience paths | Contact imports from a file |
  | Topics | create, list, get, update, delete | - |
  | Contact properties | create, list, get, update, delete | - |
  | Webhooks | create, list, update, delete | Reading one, since it would return the secret again |
  | Suppressions | add, list, remove by id | `after` and `before` |

  Every other path answers 404 `not_found` and says it is not part of the Resend-compatible API
  here: automations, events, inboxes, logs and usage among them. Creating a contact whose
  address is already one answers a `validation_error`: add it to a segment with
  `contacts.segments.add` instead.
- **Ids from Resend.** A route gives its ids to `request.local` first (`routes/dashboard/resend.ts`),
  which answers with the id something got here when an import brought it over, and with the id
  itself otherwise. A template is also found by its alias, and a contact by its address. So a
  program that names a segment, a template, a domain, a contact, a topic, a property, a broadcast
  or a webhook by the id it had at Resend needs no change.
- **Both ways.** What a program writes in Resend's syntax is stored in ours and read back in
  Resend's: `{{{NAME}}}` in a template, `{{{FIRST_NAME}}}` and `{{{RESEND_UNSUBSCRIBE_URL}}}` in
  a broadcast, `email.delivery_delayed` among a webhook's events, `full_access` and
  `sending_access` on a key. A webhook made here is in the `resend` format.
- **What is translated** (`lib/dashboard/resend-emails.ts`). `reply_to` and `scheduled_at` to
  our names, a tag list to tags by name, a file given as Base64, as bytes or as the `Buffer` the
  Node.js SDK serialises, a schedule given as an ISO time or as `in 10 minutes`, the
  `Idempotency-Key` header (a key with characters ours does not take is hashed first), and
  `x-batch-validation: permissive` to `validation` on `emails.batch`. An email comes back with
  `last_event` for its status and its tags as a list.
- **A topic on an email.** `topic_id` on `POST /emails` and on each email of a batch becomes
  `topicId`, after `request.local` has turned an id from Resend into ours, and an email comes
  back with `topic_id`. It was refused until 2026-12-11. An email nobody on its topic gets
  answers as Resend does: `{ id }`, and reading it shows `last_event: failed`. In a strict batch
  such an email is in `data` with its id too, and `errors` lists only the entries that have no
  id. Since 2026-12-12 a batch with `x-batch-validation: permissive` lists it in `errors` with its
  `index` and the reason, the way Resend lists a refused email there, and leaves it out of
  `data`, so each email of a permissive batch is in one of the two (`batchAnswer`). It is kept as
  `failed` all the same, and the list of emails shows it.
- **Errors** (`lib/dashboard/resend-faults.ts`, the tables in `constants/dashboard-resend.ts`).
  No credential is 401 `missing_api_key`, an unknown key 403 `invalid_api_key`, a key without the
  scope 401 `restricted_api_key`, a spent plan 429 `monthly_quota_exceeded`, a reused idempotency
  key 409 `invalid_idempotent_request`. A message names a field the way Resend writes it.
- **Pictures in place.** Since 2026-12-16 the `content_id` (or `contentId`) of a file becomes
  its `contentId`, its angle brackets and a `cid:` before it taken off. Resend takes any id, so
  one this API would refuse is renamed instead (`lenientContentIds` in
  `lib/dashboard/content-ids.ts`): each character outside the allowed ones becomes `-`, a number
  is added while the name is taken, and the `cid:` links of the HTML to the old id, as written
  or percent-encoded, follow it. A second file with the same id goes as an ordinary attachment.
- **What it refuses instead of dropping.** More than one `reply_to`, a file or a schedule
  inside a batch, and a schedule phrase that is not `in <number> <unit>`. Each answers 422 and names the
  field, so nothing is sent in a way the caller did not ask for.
- **The check.** `test/dashboard-resend.test.ts` runs the wire shapes on both stores, and then
  drives the API with the official `resend` package (6.44.0), a dev dependency of `apps/api`
  pinned at the version it was checked with: emails, batches, domains, keys, templates and a
  send from one, segments, contacts, broadcasts, webhooks, suppressions and received mail.
  Update the package and a change in what the SDK sends shows up as a failing test. The shapes
  of Resend's answers were taken from that package's type definitions.

### Enrolled keys

Resend never shows a key again, so no import can copy one. `apiKeys.enroll`
(`POST /v1/api-keys/enroll`) takes the key from the person who holds it and makes it work here,
so a program keeps its key and changes only its address.

- The key is asked about at Resend through the `read` port (`lib/dashboard/source-resend.ts`):
  `GET /api-keys` there answers 200 for a key with full access and `restricted_api_key` for one
  that only sends. Anything else is refused with `key_unknown`, so only a key Resend issued can
  be enrolled. When Resend does not answer, the method answers 503 `source_unreachable` and
  stores nothing.
- It is stored as a hash, like our own keys, with `re_...` and its last four characters as the
  preview. The key itself is never stored or returned.
- It gets the access it has at Resend. `access: sending` narrows a full key, and a sending key
  cannot be widened (`key_wider`). `domainId` limits a sending key to one domain, as for our own.
- One key belongs to one workspace: a second enrolment anywhere answers 409 `key_enrolled`.
- Revoking it (`apiKeys.remove`) stops it here. It goes on working at Resend until it is deleted
  there, which the dialog says. Which of the two sends an email is decided by the address the
  program calls and by nothing else: mail sent here with an enrolled key leaves from here.

In the dashboard it is "Enroll a Resend key" behind the three dots on API keys
(`dashboard-api-key-enroll.tsx`). The tests and the docs examples talk to
`src/testing/fake-resend.ts`, a stand-in for Resend's API, and never to Resend.

### The import

`imports.inspect`, `imports.create`, `imports.get`, `imports.list` and `imports.cancel`
(`/v1/imports`, `lib/dashboard/imports.ts`) bring a Resend account over with one key of full
access. Two scopes guard them, `imports:read` and `imports:write`: an owner, an admin and a key
with full access hold both, a member and a viewer hold only `imports:read`, a sending key neither.

An import names the service it reads from as its `source`, and `resend` is the one member of
`DASHBOARD_IMPORT_SOURCE_IDS`. The field was called `provider` until 2026-11-28. That word is
kept for what the product sends through, which Resend never is, and `0020_import_source.sql`
renamed the field in the rows that were there. `test/dashboard-imports-migration.test.ts` runs it
on rows in the old shape.

| Thing at Resend | What it becomes here | What stays behind |
| --- | --- | --- |
| Domains | A domain with the same name, region and tracking switches, `pending` | Its DNS: the records to publish are on the domain's page, and when a DNS connection can write its zone the report offers to publish them (The offer to publish, below). `sa-east-1` is not a region here, so such a domain is added in `us-east-1` and the report says so |
| Suppression list | Addresses on the list here, which the platform keeps, through `suppressions.create` | Nothing, when sending is connected. Without it the report says the list was not copied |
| Segments | Audiences, by name. One that has the name already is reused | - |
| Contacts | One contact for a person, in the audience of every segment they are in, or in none: address, names, subscribed or not. The id each had at Resend is kept in `import_refs` | - |
| Contact properties | The properties with their types and fallbacks, then the values each contact holds | When one of a contact's values does not fit the type of its property here, none of that contact's values come over, and a note names the contact |
| Topics | The topics, then what each contact chose where it differs from the default of the topic | - |
| Templates | A template with its subject, HTML, text, sender, reply address, alias and defaults, published when it was. `{{{NAME}}}` becomes `{{NAME}}` and `{{{NAME\|x}}}` a default | A variable our names do not allow (`{{{user.link}}}`) is left as written and noted. An alias that is taken here gets `-resend` after it, and of several reply addresses the first is kept, each with a note. A value is escaped in HTML here, where Resend puts it in raw |
| Broadcasts | Drafts only, on the audience of their segment, with `{{{FIRST_NAME}}}` and `{{{RESEND_UNSUBSCRIBE_URL}}}` turned into our slots | Sent and queued ones, and a draft whose segment did not come over. A topic that did not come over is left off the draft and noted. A fallback inside a slot is dropped and noted |
| Webhooks | An endpoint in the `resend` format with the signing secret it already has, enabled when it was, with its email, contact, topic, domain and suppression events (those names map one to one since 2026-12-12). One whose address is here already is reused | The `inbox.*` events, which do not exist here, are left out and named, and an endpoint with no other event is left out. One that Resend gives no signing secret for is made with a new one, switched off, and noted |
| API keys | Nothing: Resend never shows a key again | Their names are listed, with the advice to enroll each |
| Event definitions | An event with the same name and the types of its data (`events.create`), which the event picker of the automation editor and the Events tab read. One whose name is here already is reused and left as it is | The events that were sent: Resend cannot list them, and the report says so. A name that belongs to a built-in event here (`contact.`, `email.`, `automation.`) is refused and noted, and a value whose name or type cannot be held here is dropped from the types and noted |
| Automations | A draft with the same steps, whatever its status at Resend (`enabled`, `disabled` or `draining`), mapped step by step (Automations from Resend, below). Nothing runs until a person publishes it | One that uses something this product cannot do the same way is left out, and the report names the step and why. Its runs and their history |

- **It is a job.** `imports.create` checks the key with one request, seals it
  (`ports.vault`: AES-GCM under `AUTH_SECRET`, `import_off` when there is none) and stores a row
  in `imports`. `lib/dashboard/import-run.ts` works through `DASHBOARD_IMPORT_ORDER` one page at
  a time and saves the cursor and the report after each. Each step is a function of `importSteps`
  (`import-steps.ts`), and `import-map.ts` turns Resend's templates, broadcasts, events and
  automations into what the steps read. A slice ends after 40 outbound calls or
  20 seconds (`constants/dashboard-imports.ts`). The first slice starts with the request through
  `waitUntil` (`context.defer`), the schedule claims the rest (`claimDue`, a two minute lease),
  and `imports.get` starts a slice that is due, so an import moves under `wrangler dev`, which
  fires no schedule, while its page is open. One import runs in a workspace at a time
  (`import_running`).
- **It is polite.** Resend allows ten requests a second for a whole team, shared with the mail
  that team is sending. The reader (`lib/dashboard/source-resend.ts`) waits 250 ms between
  requests, waits as long as a busy answer asks (20 seconds at most), tries a request three
  times, and then leaves the slice to be tried again a minute later. After five such slices in a
  row the import fails with the reason. A key Resend refuses fails it at once. It calls itself
  `account-import/1` (`DASHBOARD_SOURCE_USER_AGENT`): Resend refuses a request with no user
  agent, and the name says nothing about this product.
- **The key.** It is in the row only sealed, only while the import is queued or running, and is
  wiped when it ends, is canceled or has run for a day. It is never in an answer, a log or a
  report, and the assistant is never shown a field named `apiKey`.
- **Its states.** `queued`, `running`, then `completed`, `failed` or `canceled`. `imports.cancel`
  (Cancel import in the settings, which asks first) on one that has ended answers `import_ended`, and a key that only sends at Resend is refused
  with `import_key_restricted`.
- **It makes things the way a person would.** Every domain, audience, template, broadcast,
  webhook, event, automation, topic, contact property and suppression is made through its
  declared method (`runDashboardMethod`, as an actor named Import), so plan limits and input
  rules hold, and what a method refuses becomes a note in the report.
  Contacts are the exception: the people are written in bulk (`insertMany`) with ids made from
  the workspace and the address, then their memberships a segment at a time, the counts are
  adjusted, and no `contact.created` or `contact.joined` signal is sent, so an import can never
  start an automation. It stops at the plan's contact limit and says so. What a contact holds
  and what they chose for a topic take one request for each contact, listed twenty to a
  page, so a large account needs hours for those two steps and can be left to it.
- **Nothing arrives in a state that sends.** Broadcasts and automations come as drafts, an event
  definition starts nothing, and a webhook is only ever told about mail sent from here.
- **It can be run again.** `import_refs` holds one row for each thing that was read
  (`resend.<kind>.<id at Resend>` to the id here). A second run reuses what is still here,
  makes again what was deleted, adds what is new, and marks a contact unsubscribed when Resend
  says so now. It never subscribes anybody again, to everything or to one topic: a topic somebody
  left here stays left, whatever Resend says, since 2026-12-23. That is how unsubscribes that still
  arrive at Resend, from mail sent before the move, are picked up, and none made here is lost.
- **Ids from Resend keep working.** `publishedTemplateOf` (`lib/dashboard/email-draft.ts`) finds
  a template by id, then by alias, then by the id it had at Resend (`importedIdOf` in
  `import-refs.ts`), so `template: { id }` in a program written for Resend needs no change.
- **It says so first.** `imports.inspect` answers each kind of thing with a count and a `note`:
  how it arrives (`DASHBOARD_IMPORT_HOW`), or that no sending provider is connected, so the
  suppression list cannot be copied yet. The dashboard, the CLI and the assistant show the same
  sentences, because they are in the answer. Every kind is `importable` since 2026-12-12, when
  automations and events came over too: the field stays for the programs that read it.
- **The report.** For each thing: `found`, `created`, `reused`, `skipped` and up to 50 notes,
  each a name and a reason. A person counts once, as in what `imports.inspect` counted.
- **The offer to publish.** Since 2026-12-12, after the domain step makes or reuses a domain
  that is not verified, it asks `ports.dns` for its zone (one more outbound call of the slice's
  budget, and a failure there only leaves the offer out). When a DNS connection can write that
  zone, the report gets a note for the domain whose `domainId` names it: `domains.publish` takes
  that id, and the report in the dashboard shows Publish the records beside the note, the same
  button and dialog as the domain's page, which reads the zone again when it is drawn, so a
  connection removed since then shows no button. Every other note has `domainId: null`: the field
  is filled in when a note is read, so the notes of earlier imports need no migration (Storage,
  Changing the shape of a row). Nothing is published by the import itself, because a record that
  stands in the way is replaced only by a person's choice.
- **In the dashboard.** Settings, Import (`dashboard-settings-import.tsx`, with
  `dashboard-import-pick.tsx` and `dashboard-import-report.tsx`): paste a key, see what is
  there with its notes, choose, start, watch, read the report. While it runs, the step in hand
  has a spinner and the ones after it say "Waiting". Earlier imports stay listed with theirs.
  A key that is not shaped like a Resend key is refused in the form, under the field, in the
  import and in the enrol dialog alike (`DASHBOARD_FOREIGN_KEY`): the server's own refusal of
  one has no message key, so a toast could only say that something went wrong.

The store gained two calls for it: `insertMany` adds rows that are not there yet in one
statement for every fourteen and answers with the ids that were new, and `held` answers which of
many values a field already has in a workspace. `0016_imports.sql` puts `imports` into the index
`claimDue` uses. `test/dashboard-imports.test.ts` runs all of it on both stores against the
stand-in, a slice at a time, with a busy source, a full plan, a second run and a key that stops
working, and brings over four automations of the stand-in (every kind of step and connection,
one `disabled`, one `draining`, one that is left out) and five event definitions.
`test/dashboard-import-flows.test.ts` maps single automations: every rule that is left out, the
lengths, the ids, the variables and the graph.

#### Automations from Resend

Since 2026-12-12 the import brings automations and event definitions (`events`, then
`automations`, after the webhooks in `DASHBOARD_IMPORT_ORDER`, so the templates, segments, topics
and properties they name are there first). An automation at Resend is a graph: steps
(`{ key, type, config }`) and connections between them (`{ from, to, type }`). `GET /automations`
lists them without their steps, so each one is read with `GET /automations/{id}`.
`lib/dashboard/import-flow.ts` (`resendFlowOf`) turns that graph into a flow here, and
`automations.create` makes it, so it is a draft whatever its status was at Resend. When there are
any, the report of automations starts with one note, "Drafts", that says so and that each one has
to be checked and published by a person.

| At Resend | Here |
| --- | --- |
| `trigger` with `event_name` | The trigger, an event of the same name. The step it leads to is the first step |
| `condition` (`rule`, or `and` and `or` with `rules`), left by `condition_met` and `condition_not_met` | A `condition` step with the same tests, its `yes` and its `no`. `event.x` is the data `x`, `contact.email`, `contact.first_name` and `contact.last_name` the same fields of the contact, `contact.properties.x` the property `x`, `contact.unsubscribed` compared with `eq` or `neq` and a boolean the `subscribed` test, and `wait_events.<event>.<field>` the field of the event a wait received (`waited`). All eleven operators exist here (`eq` is `equals`, `gte` is `greater_or_equal`, and so on). An `and` or `or` inside another becomes a group |
| `delay` with a `duration` in words (`"1 hour"`, `"3 days"`) | A `delay`, in the unit Resend wrote when it is whole, else in the largest unit that is: `"1 day 2 hours"` is 26 hours. The words are the ones the dialect reads in `scheduled_at` (`DASHBOARD_RESEND_TIME_UNITS`) |
| `wait_for_event` with `event_name`, `timeout` and `filter_rule`, left by `event_received` and `timeout` | A `wait_for_event` on the same event, the timeout as `amount` and `unit`, the filter as its conditions, where `event.x` reads the event that arrives, as at Resend. Without a timeout it waits a year, the longest any wait takes here |
| `send_email` with `template` (`id`, `variables`), `from`, `subject`, `reply_to` and `topic_id` | A `send_email` step on the template the import brought over, found through `import_refs`. A template named by its alias is read from Resend once to learn its id. The same sender, subject, reply address and variables, and the topic the import brought over. `{{{NAME}}}` in the subject becomes `{{NAME}}` |
| `add_to_segment` with `segment_id` | `add_to_audience`, on the audience of the segment |
| `contact_update` | `update_contact`: `first_name`, `last_name`, `unsubscribed` as `subscription`, and `properties`, where a `null` value removes the property here. `first_name`, `last_name` or `unsubscribed` given as `null` is taken as not given |
| `contact_delete` | `delete_contact`, which ends the run here |
| `{ "var": "event.x" }` in a value | The slot of that name, `{{x}}`: `event.x`, `contact.properties.x` and `wait_events.<event>.x` become `{{x}}`, and `contact.first_name`, `contact.last_name` and `contact.email` the slots of the contact. When two of those hold the same name, an event a wait received wins over the data of the run, which wins over a property of the contact, and `first_name`, `last_name` and `email` are the contact's own first (`slotValuesOf`) |

Each step's `next`, `yes` and `no` are written out, so the order of the list does not matter: it
is the graph walked from the trigger, then any step nothing leads to, which stays unreachable
here as it was there. A step's id is its key with what an id cannot hold turned into `_`
(`wait-for-shipping` is `wait_for_shipping`), `step_` before a key that does not start with a
letter, and `_2` after a second one that comes out the same. The rules are the defaults of a new
automation, and there is no description.

**Left out and named**, with the step, when the flow here would do something else: a test this
product cannot make the same way (a value of `null` or one no slot holds, a field it cannot read,
`contact.unsubscribed` with another operator, groups nested twice, more than ten rules in one
group), a variable whose slot here means something else (`event.first_name`, which here is the
contact's first name), a length that is not a whole number of minutes or is longer than a year,
an event name that cannot be one here, belongs to a built-in event here (`contact.`, `email.`,
`automation.`: a program cannot send those, so the flow would start on something else) or is one
of Resend's own (`resend:`), a kind of step that does not exist here, a contact deleted and then
a step after it, a step with two connections of one kind or with a kind its step does not have, a
graph that goes back to an earlier step (a flow here does that only through a `loop` step), and
no trigger or more than one. The whole automation stays at Resend, and a second run tries it
again.

**Made, with a note**, when a person has to finish it: a template that was not brought over (the
step names it as Resend did, and `publishedTemplateOf` finds it by that id once an import brings
it), a template that is a draft here, a topic that was not brought over (it is left off the step,
so the step would send to everyone), a segment that was not brought over (the step has no
audience, which blocks publishing until one is chosen), a fallback inside a slot of the subject,
and a second reply address.

**Events.** `GET /events` lists definitions, `{ id, name, schema }`, whose types are the four
this product has (`string`, `number`, `boolean`, `date`), so a definition becomes the same one
here through `events.create`. Resend's API has no list of the events that were sent, so their
history stays there, and the report of events always starts with a note that says so ("Sent
events").

Resend's shapes were read from its public docs on 2026-12-12, and the stand-in
(`src/testing/fake-resend.ts`, which also answers a template by its alias, as Resend does)
answers in them: https://resend.com/docs/api-reference/automations/get-automation and
`/list-automations`, https://resend.com/docs/dashboard/automations/steps, `/connections`,
`/condition` and `/wait-for-event`, and https://resend.com/docs/api-reference/events/list-events
and `/create-event`.

### Webhooks in Resend's format

An endpoint has a `format`: `native`, or `resend` for one whose code was written for Resend
(`webhooks.create`, `webhooks.update`, `0017_webhook_format.sql` for the rows that were there).

- **The request.** The `resend` format sends `svix-id` (the id of the delivery, the same on every
  attempt), `svix-timestamp` and `svix-signature: v1,<base64>`: HMAC-SHA256 over
  `<id>.<timestamp>.<body>` with the bytes that follow `whsec_` in the secret, decoded from
  Base64. That is what Resend sends and what its SDKs check.
- **The secret.** `webhooks.create` takes `secret` with this format, so an endpoint keeps the
  one it already checks with. The import reads it from Resend and passes it on. Without it a
  new one is made, and it is returned once like any other.
- **The body.** `{ type, created_at, data }` with Resend's names: `email_id`, `from`, `to`,
  `subject`, `tags`, `template_id`, `broadcast_id`, and `bounce`, `click` or `failed` with the
  detail we have. `email.delayed` is called `email.delivery_delayed`. What we do not know
  (`message_id`, a bounce's type) is an empty string, never a guess. `email.received` carries
  `attachments` as Resend sends them, `{ id, filename, content_type, content_disposition,
  content_id }`; the last two come from the `disposition` and `contentId` of the native event,
  which are known when the message was read before the event was posted, and `null` otherwise
  (The platform, The files of received mail). Its `to` and
  `received_for` hold the address the mail was sent to: until 2026-12-11 both were empty lists,
  because the native event names that address as one string. The contact and topic events
  (since 2026-12-12) are written field for field as Resend documents them (`resendDataOf`): a
  contact as `{ id, audience_id, segment_ids, created_at, updated_at, email, first_name,
  last_name, unsubscribed }`, where `segment_ids` are the audiences and `audience_id` the first of
  them or `null`, and names that are empty are `null`; `contact.topics.updated` as `{ email,
  topics: [{ id, subscription }] }`; a topic as `{ id, name, description, default_subscription,
  deleted, created_at, updated_at }`, with an empty description as `null` and `deleted: true` on
  `topic.deleted` alone. A domain event is `{ id, name, status, created_at, region, capabilities,
  records }` and a suppression event `{ id, email, origin, source_id, created_at }` with
  `source_id` always `null`: both shapes are in `lib/dashboard/resend-shapes.ts`, which the dialect
  answers with too.
- **The check.** `test/dashboard-resend.test.ts` verifies deliveries with
  `resend.webhooks.verify` from the official package, and that a changed body or another secret
  is refused.

`emailEventOf` carries `createdAt`, `templateId` and `broadcastId` in the native body,
which is where the `resend` body takes them from.

## Contacts, broadcasts and unsubscribing

A contact is a person of the workspace, once (`contacts.*`, under `/v1/contacts`): an email
address that is unique in the workspace, optional names, a status, `subscribed` or
`unsubscribed`, `properties` (up to 50 values of your own by name: text, numbers, true or false),
the audiences they are in and what they chose for each topic. `contacts.get`, `update` and
`remove` take the id or the address. `contacts.update` merges properties and topic choices, and
`null` removes one. A change that would leave a contact with more than 50 properties is refused
(`validation_error`, with the sentence `contacts.create` answers), since 2026-12-13: until then
`contacts.update` kept the first 50 and dropped the rest without an error. An `update_contact`
step of an automation and the import still do that, since neither has a caller to refuse, and
whether such a step should fail instead is the owner's to decide. `contacts.remove` deletes the
contact and its memberships and keeps no record of an unsubscribe, so the address can be added
again as subscribed. The plan counts a person once, however many audiences they are in. The writes
that the methods, the automation steps and the import make are in
`lib/dashboard/contact-rows.ts`.

- **The rows.** `contacts` holds one row for a person, with `audienceIds` and `topics` on it.
  `memberships` holds one row for each audience a person is in, under the id
  `<audience>.<contact>`, with the address, the names and the status copied onto it, so the
  people of an audience are listed, searched, filtered and counted through one index
  (`dashboard_rows_members`: collection, workspace, audience, time) with no sort. A change to a
  contact's name or status rewrites its memberships and the counts of its audiences. A new
  contact gets an id made from the workspace and the address (`contactIdOf`), so an address
  cannot be added twice even by two requests at once. A contact from before 2026-11-28 keeps its
  id and is found by address through `dashboard_rows_email`.
- **Audiences.** An audience is a named group of contacts. `audiences.join` and
  `audiences.leave` (`POST` and `DELETE /v1/audiences/:id/contacts/:contact`) put a contact in
  and take one out, `audiences.update` renames one, `audiences.list` with `contact` answers the
  audiences of one person, and `contacts.list` with `audienceId` the people of one audience.
  The audiences of one person are read from the contact's own row, in the order the person
  joined them, and `heldPageOf` (`lib/dashboard/page.ts`) gives rows that are already held the
  rules of a stored list: `q`, the period, `offset` and the `after` and `before` cursors. Until
  2026-12-13 that branch used `limit` and `offset` alone, so a program paging with `after` was
  given the first page again and again.
  Removing an audience leaves its contacts in the workspace. A contact is in 50 at most.
  `contacts.create` refuses an address that is already a contact (`contact_taken`): add that
  contact to an audience instead, which is what the Add contact dialog of an audience does.
- **Properties.** `contactProperties.*` (`/v1/contact-properties`,
  `lib/dashboard/properties.ts`) names a value contacts hold: a key, a type (`string`, `number`
  or `boolean`) and a fallback, 100 at most in a workspace (`property_limit`). Its id is
  `prop_<key>`, so a key exists once (`property_taken`). From then on a
  value of another type is refused with the name of the property, on `contacts.create` and
  `update`. An automation's `update_contact` step reads its text as the type first (`"5"` for a
  number) and fails with the same sentence otherwise. A key with no definition stays free, as
  before. A broadcast fills `{{key}}` with the contact's value, or with the fallback, and since
  2026-12-11 an automation does the same (Automations, Emails). Deleting a definition leaves
  the values on the contacts.
- **Topics.** `topics.*` (`/v1/topics`, `lib/dashboard/topics.ts`) is a kind of mail a reader
  can say yes or no to: a name, a description, what holds for someone who never chose
  (`defaultSubscription`: `opt_in` or `opt_out`, fixed when it is made) and who sees it on the
  page below (`visibility`: `public` or `private`). Without them a topic is `opt_in` and
  `public`, and a workspace holds 100 at most (`topic_limit`). A contact's choices are
  `topics` on the contact, by topic id, and
  a topic that is not there follows its default. `topics.list` with `contact` says what that
  contact gets. A broadcast with `topicId` reaches only the subscribed contacts of its audience
  who get that topic. Since 2026-12-11 one email takes a topic too (The email API, A topic on
  an email), and so does the email step of an automation (Automations, A topic on a step). A
  topic cannot be deleted (`topic_in_use`) while a broadcast that is not sent yet names it (a
  draft, a scheduled one that has not started, or one that is sending), a single email that
  waits for its time does (since 2026-12-12: its hold carries `topicId`, and `namedByHeldEmail`
  finds it with one `store.held` read, The email API, A scheduled email on a topic), or a step
  of an automation does, in the copy that is edited or in the published version (`namedByFlow`
  reads both flows of every automation with one `getMany`). The refusal names the three. One
  that is gone sends to nobody, so an opt-out is never lost.
- **Moving the old rows.** `0019_global_contacts.sql` turns the contacts of before, one row for
  an address in each audience, into one contact with memberships: the newest row gives the
  names and the properties and keeps its id, the oldest gives the date, and a person who had
  unsubscribed anywhere is unsubscribed. The ids that went away are kept in `contact_aliases`,
  so an unsubscribe link in mail that was already sent still finds its person. It counts every
  audience again, starts the count of people on the workspace (`usage.contacts`), and renames
  an automation's `contact.created` trigger that named an audience to `contact.joined`.
  `test/dashboard-contacts-migration.test.ts` runs it on rows in the old shape.
- **In the dashboard.** Audiences has four tabs on one page (`dashboard-audiences.tsx`, the
  `tab` parameter): Audiences, Contacts, Topics and Properties. A contact opens in a sheet
  (`dashboard-contact-sheet.tsx`) with its audiences, a switch for each topic and its
  properties. A broadcast picks its topic in its studio once a topic exists, and the Send email
  dialog and the email step of an automation offer the same choice.

`broadcasts.send` checks that the broadcast has a subject and a body (`email_no_subject`,
`email_no_body`), whether or not a provider is connected, so a draft can never be scheduled to go
out empty. With a provider it also checks that its sender is on a verified domain, that the
audience has someone subscribed (`broadcast_empty` otherwise) and, on a plan that stops, that the
month has room (`refuseWhenTooLarge`, What the plan allows): it answers `email_limit` when there
is none left, or less than the fewest people the broadcast can reach. With a topic that number is
the audience without everyone whose choice may keep them out (`fewestReaders`). One that is
scheduled for after the month turns is measured against a fresh month. A `scheduledAt` in the past
is refused with `broadcast_past`. Then it goes out in groups of 25 (How a broadcast goes out,
below). Each
message gets the contact's `{{first_name}}`, `{{last_name}}`, `{{email}}` and properties filled
in, an unsubscribe link wherever `{{unsubscribe_url}}` stands (or, when the body has none, at the
end of a fragment and before `</body>` of a whole document) and
the `List-Unsubscribe` headers for one-click unsubscribing. Each group is handed over with the
broadcast's own `openTracking` and `clickTracking`, which are on unless they were switched off,
and not with the switches of its domain, which only emails and automations follow. The owner
asked for that on 2026-12-17: a broadcast counts both by default, each can be switched off in
its editor or on every surface, and the broadcast says what it counts ("we mark those emails so
people should know"): its page lists Tracking, which on a server that sends through OpenEmail
says nothing is counted, where the editor disables the switches. A broadcast is `sending` until
everybody had their turn and `sent` after, with counts of what was handed over (`recipients`) and
what the platform refused (`failed`). A date in `scheduledAt` makes the schedule start it then, and
`broadcasts.send`
again moves the time of one that is still scheduled. There is no cancel: `broadcasts.remove`
deletes a broadcast in any state, and the schedule no longer finds it. One that is going out, or
waits at the limit of the plan, stops where it is then, and the dialog that asks first says so.

**How a broadcast goes out** (`lib/dashboard/broadcast-send.ts`). Rebuilt on 2026-12-22, when the
plans grew: until then a broadcast moved one group of 25 a minute, which is two weeks for the
500,000 emails of Max.

- **In groups of 25** (`DASHBOARD_BROADCAST_CHUNK`). The first goes while the request is answered
  (`startBroadcast`), the rest by the schedule (`advanceDueBroadcasts`). A run claims up to five
  broadcasts that are due, for five minutes each. It hands over five groups at once
  (`DASHBOARD_BROADCAST_LANES`) in at most ten rounds, both shared by the broadcasts it claimed, and
  starts no round after its first 30 seconds. A very long message goes in fewer groups at once, so
  that a run holds no more than about 8,000,000 characters (`DASHBOARD_BROADCAST_CHARS_AT_ONCE`).
- **The service sets the pace.** The emails of a group go one after another, each as a request of
  its own. At a second an email, what the platform took when it was last measured (2026-12-13), a
  run hands over 250, so 20,000 emails take about an hour and a half, 100,000 about seven hours
  and 500,000 about a day and a half. It has not been measured with a broadcast of that size.
- **In the order of the memberships' ids** (`store.walk`), with the place in `after` and the groups
  on their way in `going`. Both are written before anything is sent, so a run that dies halfway
  leaves behind who was in it. Somebody who joins the audience while it goes out may or may not
  get it. Before, the place was a number of rows, and it moved when somebody left the audience.
  A round reads up to five pages of the audience (`DASHBOARD_BROADCAST_PAGES`) until it has found
  enough readers, so a topic few people get is not slowed down by the many who do not.
- **Nobody gets it twice.** The id of an email and its key at the service are made from the
  broadcast and the contact (The email API, Idempotency), and whoever has their email stored is
  not written to again. The platform's batch call is not used for this, because it numbers the
  emails of a batch: a group that lost one reader before its second try would no longer match.
  `emails.batch` still uses it, with a client that waits up to 60 seconds
  (`DASHBOARD_PLATFORM_BATCH_TIMEOUT_MS`), and the emails of a broadcast go through that client too.
- **When the service does not take somebody**, nobody waits for them for long. Whoever got no
  answer is put into `aside` with the time of that first try, and the rest of their group stays in
  `going` for the next run. Those set aside are asked for again once everybody else had their turn,
  or as soon as they are ten groups (`DASHBOARD_BROADCAST_ASIDE_GROUPS`). They count in `failed`
  when the service has not taken them for a day (`DASHBOARD_BROADCAST_GIVE_UP_MS`, as for an email
  that waits for its time), and only once nobody else is left to send to: a service that is away
  for days costs a large broadcast nobody.
- **Its sender is looked at again.** A broadcast can wait for weeks, and its domain can leave the
  workspace or be moved to another meanwhile. So before each round hands anything over, the domain
  has to be verified in this workspace still (`senderVerified`). While it is not, the broadcast
  rests, asks again every five minutes (`DASHBOARD_SENDER_LOOK_MS`) and keeps since when in
  `unverifiedSince`. After a day, or at once when the workspace no longer has the domain, whoever is
  left counts in `failed`. An edit that crosses the start of the sending is refused with
  `broadcast_sent`, so the sender cannot be changed under a broadcast that is on its way.
- **A letter that comes out too long** for one reader (The email API, What variables may add to it)
  counts in `failed` for that reader, and everybody else gets theirs. The characters a run may hold
  are counted on the letters as they are filled, and are shared by the broadcasts of that run. A
  round whose groups had to be cut for it is not one of the ten, so long letters cost time and not
  their place.
- **At the limit of the plan it waits**, with `pausedReason: limit` (What the plan allows), after
  what still fits has gone: a group is cut to what is left. In the dashboard its badge says "Waiting" in place of "Sending", its
  page says when it goes on, with a link to the plans, and both ask again every 60 seconds and not
  every 5 (`broadcastPace` in `lib/dashboard-live.ts`).

`test/dashboard-broadcast-send.test.ts` runs it on both stores, with a service that is cut off or
loses its answers, with a reader it never takes, with readers who leave and come back, and with a
month that fills up.

`broadcasts.update` changes the name, audience, topic, subject, sender, reply address, tracking
switches or message of a broadcast that is still a draft or scheduled (`broadcast_sent` after that), and counts the
recipients again when the audience changes. `replyTo` is empty when the broadcast has no reply
address of its own: its copies then carry the default of the workspace, or none when there is no
default, and replies go to the sender. `broadcasts.duplicate` copies any broadcast, a sent one
included, into a new draft, which is how one is sent again. `broadcasts.test` sends the draft to
the addresses it is given (up to 50) in one email, with "[Test]" before the subject, through
`sendEmail`, with the broadcast's own tracking switches in place of its domain's (the third
argument of `sendEmail`). The first address gives the names and the link: when it is a contact of the audience
the email carries its names and a working unsubscribe link, otherwise the names are empty and
there is no link. A key without the `audiences:read` scope gets the second kind for every address,
since the email would otherwise tell it a contact's name, and hand it a link that unsubscribes them.
Contact properties are not filled. The broadcast itself stays as it was.

A broadcast is written as HTML or built from blocks. Its `design` is the one a template has
(Sending, Designs), and it is stored by the same rules through the same functions
(`lib/dashboard/design-body.ts`). `broadcasts.create` and `broadcasts.update` take `design`, give
its blocks ids, compile it and store it with the `html` and `text` it makes, so the send,
`broadcasts.test` and a copy read `html` and `text` as they always did. `html` or `text` sent
together with `design` is a validation error on that field, `html` or `text` sent alone to a
broadcast that has a design is refused with `broadcast_designed`, and `design: null` turns it
into one written as HTML, which keeps the HTML and the plain text it has unless they come with
it. A design changes while the broadcast is a draft or scheduled, like the rest of it
(`broadcast_sent` after that), and `broadcasts.duplicate` copies it. `broadcasts.send` refuses a
design with no blocks with `email_no_body`: the HTML such a design makes is a whole document
with nothing in it, so the check on `html` alone would let it through. A design with no
`{{unsubscribe_url}}` gets the unsubscribe footer before `</body>`, like any whole document, and
one whose `Link` or `Button` has `{{unsubscribe_url}}` as its `href` gets none: the Footer piece
of the editor is such a link. `0021_broadcast_designs.sql` gives the broadcasts that were there
`design: null`, and the view reads the field with that fallback. Since 2026-12-11
`broadcasts.create` also takes `starter` and `style` and begins with a ready-made design, written
out for a broadcast that holds no defaults (The email API, Starters).

Since 2026-12-12 single blocks of that design change with `broadcasts.edit` (POST
`/v1/broadcasts/:id/edit`, the `broadcasts:write` scope), which takes the operations of
`templates.edit` (The email API, Changing single blocks): the same input, the same checks after
each operation, the same messages, and an answer made the same way, here the broadcast with
`html` and `text` made again through `designedBodyOf`. It works while the broadcast is a draft or
scheduled and answers `broadcast_sent` after that, which is checked first, and a broadcast written
as HTML is refused with `broadcast_written` (422). It stores the design, `html`, `text` and
`updatedAt` and nothing else: the audience is not read again, so `recipients` is not counted
again, and the status and `scheduledAt` stay, so a scheduled broadcast goes out at its time with
the changed design. Over MCP it is the tool `broadcasts_edit`, the assistant proposes it like any
change, and an image it adds is found like one `broadcasts.update` adds (The email API, Finding
images). `test/dashboard-platform.test.ts` holds it to `templates.edit` answer for answer and
refusal for refusal, on both stores.

The page for one broadcast (`/broadcasts/:id`) is where it is written. A draft or a
scheduled one opens in a studio (`docs/design-system.md`, The shell;
`dashboard-broadcast-studio.tsx`): the message on one side and its preview on the other, filled
with a sample contact, with Send test, Schedule and Send now in the bar. Send now asks first,
naming the audience and how many people it is for. One that is sending or sent shows what went
out and how many it reached, as a page (`dashboard-broadcast-report.tsx`), with Duplicate. Send
now on the list asks the same question. Creating a broadcast opens its studio.

A broadcast that has a `design` opens in that studio with three tabs instead of the split
(`dashboard-broadcast-design.tsx`). Design is the block editor a template has (Sending, The block
editor). Preview shows the saved HTML filled with the sample contact, and Details holds Audience,
Topic, From and Reply to (`dashboard-broadcast-fields.tsx`, which the HTML form shows above its
subject). The inspector offers the names a broadcast fills for each contact (`broadcastVariables`
in `lib/dashboard-studio.ts`): `first_name`, `last_name`, `email` and `unsubscribe_url`, the keys
of the workspace's contact properties, and the names the subject and the design already use. The
New broadcast dialog is the gallery New template opens (`DashboardStarterGallery`, given the
audience as one more field): blank from blocks (the default, with the small starter), blank as
HTML, or one of the ready-made designs in the look picked (The email API, Starters), sent as
`starter` and `style`. The studio converts either way after asking, as it does for a template,
and keeps the HTML in a custom code block the same way. While a design is open
the bar has undo and redo, and Send test, Schedule and Send now wait for a first block.

An unsubscribe link is `GET /v1/unsubscribe/<workspace>.<contact>.<signature>`, where the
signature is made with `AUTH_SECRET`, and mail on a topic (a broadcast, one email to one
contact, the email of an automation step) puts the topic before the signature. `GET` shows a small page that asks, and `POST` (the page's button, or a mail client's
one-click request) unsubscribes. Asking first matters: mail scanners open every link in a
message, and a link that unsubscribed on `GET` would drop people who never asked. When the
reader has topics to see, the page lists them instead (`lib/dashboard/unsubscribe.ts`): the public
ones, the one the mail was sent on and the ones the reader chose before, each with a tick, with
Save and "Unsubscribe from everything". A one-click request from a link that carries a topic
takes the reader out of that topic and leaves them subscribed. Without a topic it unsubscribes
them from everything, as before.

**What the workspace sets.** `unsubscribePage` on the workspace (Settings, Unsubscribe page)
holds `title`, `message`, `button`, `accent`, `askReason` and `showLogo`, and since 2026-12-12
the pages use every one of them. Every page behind a link that works (the one that asks, the
topics, the page after
unsubscribing, after leaving a topic, after Save, after a reason and after subscribing again)
shows the picture and the name of the workspace at the top while `showLogo` is on, paints its
buttons and the chosen reason in `accent`, and ends with "Sent by" and the name. The picture is
only the workspace's own file, at its address under `/v1/files/` and only when that address is
`https`: a server on plain `http` shows the name alone, and so does a workspace with no picture.
There is no postal address, because the product stores none. A link that does not work answers
the plain page with none of this, as before. The name and every word the workspace wrote are
escaped. The page after unsubscribing from everything has the `title` and the `message`, the
question "Why did you unsubscribe?" with one radio button for each member of
`DASHBOARD_UNSUBSCRIBE_REASONS` (`constants/dashboard-people.ts`, with their English labels,
which the dashboard's preview reads too) and Send while `askReason` is on, and a button with the
words of `button` unless it is empty. The HTML is written in `constants/dashboard-broadcasts.ts`
and chosen in `lib/dashboard/unsubscribe.ts`.

- **The reason.** Send posts `action=reason` with the token of the link, and the reason is kept
  on the contact as `unsubscribeReason` through `changeContact`. Only a member of the set is
  kept, and anything else changes nothing. A reason is kept only while the contact is
  unsubscribed: one that arrives after they subscribed again answers the page that says so.
  `changeContact` clears the reason whenever a contact becomes subscribed, by whatever path, and
  keeps it while the status stays unsubscribed, so a reader who leaves without answering, a
  one-click request and an unsubscribe by the API or the dashboard all leave `null`. Every answer
  that holds a contact has it, and the contact sheet shows it beside the status.
  `0039_unsubscribe_reasons.sql` gives every contact that was there `unsubscribeReason: null`,
  and the view reads a row without the field as `null`, since an automation step that makes a
  contact writes none.
- **Subscribing again.** The button posts `action=subscribe`. It sets the status back to
  `subscribed` through `changeContact` and sends `contact.subscribed` from `contactSignalsOf`,
  as `contacts.update` does. Topic choices stay as they were. A contact who is subscribed
  already stays as they are and sends nothing. The page then says they are subscribed again and
  offers Unsubscribe, which posts `action=all`, so a link on a topic takes them out of
  everything again and not out of that topic only. A forged or unknown token answers the page
  that says the link no longer works.

`test/dashboard-unsubscribe-page.test.ts` covers each setting on each page, on both stores, with
the reason, subscribing again, the picture, the escaping and the migration.

## Automations

An automation walks each person through a flow of steps. It runs in this Worker, on our own rows,
whatever the sending provider is: an event or the schedule starts a run, and the one-minute
schedule moves runs along. Nothing of the platform's own automation engine is used. What a
developer sees (triggers, steps, conditions, rules) is on the docs page `/docs/automations`
(`packages/app/constants/docs-pages-automations.ts`). This section is how it is built.

| File in `apps/api/src/lib/dashboard` | What it is |
| --- | --- |
| `automations.ts`, `runs.ts`, `events.ts` | The methods: 15 for automations, 4 for runs, 6 for events |
| `event-rows.ts` | Recording an event that arrives, for `events.send` and for a step that sends one |
| `automation-schemas.ts` | The zod shapes of a trigger, a step, a condition, the settings and every view |
| `automation-flow.ts` | Fills in the pointers of a saved flow and finds its problems |
| `automation-engine.ts` | Entering, the run loop, finishing, an event's fan-out, the sweeps and the tick |
| `automation-steps.ts`, `automation-send.ts` | What each kind of step does, and the email of a send step |
| `automation-ai.ts`, `automation-cap.ts` | The AI step, and the frequency cap with the record of what each person was sent |
| `automation-values.ts`, `automation-time.ts` | Slots and conditions, and times of day in a time zone |
| `automation-session.ts` | What one request or one tick shares: cached rows, and counts written once at the end |
| `automation-views.ts` | Reading an automation, its state and its steps, and the views of automations, versions, runs and events |

**Rows.** Eight collections, all behind the store:

| Collection | Holds |
| --- | --- |
| `automations` | The light row: name, status, the trigger and the settings of the copy that is edited, the version, and `live` (the published trigger, settings and the events its waits listen for) |
| `automation_flows` | The steps, apart from the row because they can be large: `<id>.draft` for the copy that is edited and `<id>.v<n>` for each published version |
| `automation_states` | What only the engine writes, and only with `adjust`: the counters, the counts of each step, and `dueAt` with the cursor of a sweep. Keeping it apart is what stops an edit from undoing a count |
| `automation_runs` | One row for each time a person goes through: where they are, `dueAt`, the data, and what each step did |
| `automation_entries` | One marker for a person in an automation, made with `insert`, which is what lets exactly one of two events at once start a run |
| `automation_sends` | One row for each address: when automations last wrote to it, and which, for the frequency cap |
| `events`, `event_logs` | The event names with their types, and each event that was received (kept forever) |

**Editing and publishing.** `automations.update` writes the draft. `automations.publish` checks
it (`flowProblems`, then the things only the store knows: a verified sender, a published template,
an audience, a webhook and a topic that exist), writes the steps as version `n + 1` and copies the trigger
and the settings into `live`. A run keeps the version it entered on, so publishing never moves a
step under somebody. The settings are read from `live` at each step, so sending hours and exit
events apply to the people already inside.

**A run.** `enterRun` makes it and `advanceRun` walks it: one step after another until a step
waits, the path ends, or 25 steps are done. A step answers with one of five moves:

- `next`: go on, to the step it names.
- `wait`: stop with a `dueAt` (a delay, a time of day, the timeout of a wait for an event, or the
  moment the sending hours open).
- `retry`: the provider could not be reached. Tried again after 5, 15 and 60 minutes, then the run
  fails.
- `end`: the run is over, with a status and a reason.
- `hold`: something the whole automation depends on is broken (the sender, a template, an
  audience, a webhook, the model of an AI step), or a plan that stops has no emails left this
  month. The automation pauses itself with `pausedReason` and the run is parked, so one broken
  sender does not fail a thousand runs one by one. Held at the limit of the plan it goes on by
  itself (Pausing, below), and for anything else somebody has to mend it and resume.

A step counts a run in `entered` once it has let the run through, keeps it waiting or fails it
(`stepCounted`). A `hold` or a `retry` counts nothing, because the run comes back to the same step,
and would be counted again each time. So `entered` lacks whoever is held there until they go on.

**Once, and only once.** The schedule can overlap itself and a Worker can die halfway, so:

- A run is only worked on by whoever claimed it (`claimDue`, with a five minute lease). A run that
  is started by a request is made with the lease already taken.
- The run is saved after every step that sends or changes something, and a send carries
  `<run id>:<step id>` as its idempotency key to the provider, so a step that is done twice sends
  once. The email's own id is made from that key (The email API, Idempotency), and a step whose
  email is stored already sends nothing more. A step that was held did nothing, so it does not
  count as a pass (Loops, below) and keeps its key.
- A person's place in an automation is a row made with `insert`. `after_exit` frees it when the
  run ends (or sets the time it is free again), `once` never frees it, and `always` makes none.
- A run is written only while it has not ended (`runKept`, `DASHBOARD_RUN_UNFINISHED`). One that is
  cancelled, or ended by an exit event, in the middle of a step stays ended and sends nothing more.
  Until 2026-12-23 the end of that step wrote the run back as it had been, and it went on.
- The contact is read again after a step that sends, asks a model or changes something, so the next
  step sees the person as they are now, and a contact who was deleted meanwhile ends the run with
  `contact_deleted`. `test/dashboard-late-changes.test.ts` holds both, on both stores.

**Trying a failed run again.** `runs.retry` reopens a run whose last step failed (`retriedRun` in
`automation-engine.ts`): it is running again at that step, on the version it entered with, and it
is walked while the request is answered. The counts follow, so the automation shows one fewer
failed and the step is not counted twice. The run takes its place in the automation back unless
the same person has entered again since, in which case it runs without holding one. What makes
a second try real is the number of times the step failed before, read from the run's own log
(`failedTriesOf`): it is part of the key a send hands the provider, so the provider does not
drop the email as a repeat, and part of the id of the `automation.finished` event, so an
endpoint hears about the second ending too. A run that crashed on our side now gets the failed
step in its log, which makes it one that can be tried again. A run that did not fail, a test
run, and a run whose step is not in its version are refused with `run_not_failed`. While the
automation is paused the reopened run is parked like any other that comes due.

**Cancelling a run.** `runs.cancel` ends a `running` or `waiting` run as `canceled`, with the
reason `canceled` (`endedFor`), so its place in the automation is freed as at any ending. A run
that has already ended is refused with `run_ended`. The statuses of a run are `running`,
`waiting`, `completed`, `exited`, `failed` and `canceled`, and `DASHBOARD_RUN_END_STATUS` gives
the status for each reason a run ends with. In the dashboard a run that is still `running` or
`waiting` is cancelled from its sheet or from the three dots of its row in the automation's
runs, and both ask first.

**Pausing.** A paused automation takes nobody new. With `hold`, a run that comes due is parked
(`parked` holds the automation, `dueAt` is empty), so it leaves the queue instead of being asked
about every minute, and resuming releases the parked runs, 200 at a time. With `finish` the runs
go on. With `cancel`, `cancelBefore` is set and every older run ends at its next step.

An automation that paused itself at the limit of the plan (`pausedReason: limit`) wakes by itself
since 2026-12-22. Its state row keeps which limit it was (`limitId`) and when to look again
(`dueAt`): when the month turns, within the hour, and at once when the plan changes
(`limitWaitsWoken`). When there is room it is `active` again and its parked runs go on. Until then
nobody new enters, and an event that comes meanwhile starts nothing later either. Somebody who
wants it to stay paused calls `automations.pause` on it, which takes the reason `manual` and is
never undone by the limit. One paused with `finish` whose people reach a send step at the limit
keeps them at that step until there is room, since it is not active and so cannot be held.

**Events.** `signalled` is the one way in for everything that happens: `events.send`, and the
built-in events the code sends itself (`contact.created`, `contact.joined`, `contact.left`,
`contact.updated`, `contact.subscribed` and `contact.unsubscribed` from the contact methods, the
unsubscribe page and the steps, `email.*` from the platform's events, `email.received` from mail that arrives).
What a change to a contact sends is worked out in one place, `contactSignalsOf` in
`contact-rows.ts`: a change of status sends `contact.subscribed` or `contact.unsubscribed`, and
a changed name or property sends `contact.updated` with `changed`, the names that changed, in
its data, so a trigger can ask whether `changed` contains `plan`. A step that changes a contact
sends them one `depth` deeper, which is what ends a chain of automations that update each other.
`contact.created` is sent once for an address, when it becomes a contact. `contact.joined` and
`contact.left` are sent for each audience a contact is put into or taken out of, with
`audience_id` in their data. A trigger with `audienceId` hears those two only for that audience
(`audienceFits` in `automation-engine.ts`), and any other event when the contact is in that
audience. `add_to_audience` makes the person a contact first when they are not one, and fails
the run when the plan has no room for another contact. `remove_from_audience` takes them out of
the audience and leaves them a contact.
`signalled` reads the automations of the workspace once and then does three things: ends the runs
for which the event is an exit (found through `activeKey`), lets the runs go on that wait for it
(found through `waitKey`, after the step's own conditions), and starts a run in every active
automation whose trigger names it. The first five runs an event starts or wakes are walked while
the request is answered, so a welcome email leaves at once. The rest wait for the next minute.

**A step that sends an event.** `send_event` sends an event of the workspace's own about the
person of the run: a name that is not a built-in one (`flowProblems` refuses those) and `data`
whose text is filled like the properties of `update_contact`. The step only answers with the
signal, marked `logged`. The run loop then records it with `eventReceived` in `event-rows.ts`,
the function `events.send` records with, so it counts on the event, shows on the Events screen
with what it set off, and is typed by the event's schema (a value that does not fit fails the
step). It is one `depth` deeper than the run, so automations that start each other this way end
after three, and a test run skips it.

Three levels are not enough of a bound by themselves: ten automations that each send an event the
others start on make a thousand runs of one event, and more with more steps. So what automations
set off has a ceiling since 2026-12-23: 100 events and runs an hour for one person of a workspace
(`DASHBOARD_CHAINED_PER_WINDOW`, counted in `automation-chains.ts`). Past it a `send_event` step is
skipped with the reason in its detail (`DASHBOARD_CHAINED_ENOUGH`), and an event that a run caused
starts no more runs. An event that comes from outside, through `events.send` or from a person, is
never held back by it.

**Chains.** An email of a run carries `automation: { id, runId, stepId, depth }`. That is how an
open or a click is counted on its step, and how a chain of automations that start each other
through mail stops: an event caused by such an email has one more `depth`, and nothing starts
above 3. `emails.get` answers with the id, the run and the step, which is what the page of an
email opens the run with.

**Answers to received mail.** A run that `email.received` started answers a stranger, and what
stands at the other end can answer by itself too. Until 2026-12-23 one forged email from an address
that a customer's own automation reads was enough to make that automation answer itself until the
emails of the month were gone, and two customers' answers could be set on each other. Three things
in `mail-loops.ts` end that:

- The answer says that no person wrote it, `Auto-Submitted: auto-replied`, which well-behaved
  programs do not answer.
- An answer that arrives here itself (`echoExpected`: the same sender and recipient, within a day, in
  whichever workspace) is one `depth` deeper than the run that wrote it, so the chain ends after
  three, between two customers too.
- One address gets ten automatic answers an hour and twenty a day from a workspace
  (`DASHBOARD_ANSWERS_PER_WINDOW`, `DASHBOARD_ANSWERS_PER_DAY`). Past that the step is skipped with
  the reason in its detail (`DASHBOARD_ANSWERED_ENOUGH`), and the run goes on. This is what ends a
  loop with a program elsewhere: the platform's event for received mail carries no headers, so an
  answer that a program wrote cannot be told from a person's.

A step whose `to` is a fixed address elsewhere is not counted, since it answers nobody. A loop
that goes through a mailbox outside, which forwards the mail back under another sender, cannot be
told from new mail. The allowance of the plan is what ends that one.

**Branches.** A `branch` step has more than two ways out: `branches` is a list of two to eight
paths, each with a `name`, its own `conditions` and `match`, and `to`. `automation-steps.ts`
tests them from the top with the evaluator of the `condition` step and takes the first that
holds, or `no`. The step answers `yes` with the name of the path in its detail, or `no`, so the
counts and the outcomes are the ones a condition has. In `automation-flow.ts`, `pathsOf` gives a
branch one way out per path (`branches.<n>.to`) and `no`, which is what the unknown-step,
unreachable and loop checks walk, and the loop problem now names the way out that leads back.
A path with no name, with no condition, or with the name of an earlier path is a problem, and so
is a branch with fewer than two. In the editor a way out is a slot: `next`, `yes`, `no`, `back`
for a loop, or `branch:<n>` for a path or a share. `editorPointed` and `editorPathsOf` in
`lib/dashboard-automation-editor.ts` are the only places that read or write a pointer, so
inserting, removing and laying out work on any number of ways. The inspector edits the paths
with `dashboard-automation-branches.tsx`, which reuses the conditions editor for each one.

**Waiting for a date.** A `wait_until` step with `date` waits for a moment and not for a time
of day (`dateWait` in `automation-steps.ts`, `dateMomentOf` in `automation-time.ts`). The date is
a slot or a value: an ISO date or time, or a Unix time in seconds or milliseconds. A date with no
time is read at the step's `time`, or at midnight, in the automation's time zone. `amount`,
`unit` and `before` move it, which is how a reminder goes out a day before `{{starts_at}}`. A
date that has passed lets the run go on at once, one more than a year away fails the step, and a
run with no date in the slot ends as `failed` with `missing_variable`, so a reminder is never
sent at the wrong moment.

**Sweeps.** A schedule or a date trigger keeps its next time in the state row's `dueAt`. When it
comes, the tick walks the audience 50 contacts a minute and enters them, with the cursor in the
state row. A date trigger compares the day in the automation's time zone with the contact's
property.

**Emails.** A send step fills its slots (`slotValuesOf`, in the order given under
Fallbacks below), refuses a slot with no value for that one run,
and hands the email to the same `deliver` port as `emails.send`. With a template it takes what
the step does not give from the template: the sender, the reply address, the plain text, and a
default for a slot that the step, the data and the contact do not fill. A reply address that neither the step nor the
template gives comes from the workspace. So `flowProblems` asks a send step for a sender only
when it has no template, and publishing checks the sender it will really use. An email with no
subject or no message never goes out (`stepEmailSource` in `automation-send.ts` is what both
checks read): publishing refuses a send step whose template leaves either one empty, a template
that is emptied and published after that pauses the automation with `template`, and a subject
that comes out empty for one person, because a slot filled it with nothing, fails that run. With no provider it is stored
and stays queued, as everywhere else. With `respectUnsubscribes` and a contact it carries the
unsubscribe link and headers, goes out on the provider's broadcast stream and counts as marketing
email. Otherwise it counts as transactional.

**Fallbacks.** Since 2026-12-11 a slot an automation fills takes the fallback of its contact
property when nothing else fills it, as a broadcast does, so a missing value no longer fails the
run with `missing_variable` when the property has a fallback. `slotValuesOf` takes the
fallbacks as its fourth argument and puts them under everything else. `fallbacksOf` in
`automation-session.ts` reads the definitions once for a session. The order in a send step is:
the step's `variables`, what waits received, the data, the contact's value, the default of the
template, the fallback of the property. The default of the template comes before the fallback
because it is the more particular of the two, as a template's reply address comes before the
workspace's, and so that no email that went out before changes. That order was picked by the
agent that built it: the owner asked for the contact's value first and the fallback second,
and said nothing about a template. A bare address gets the fallback like a contact with no
value. `update_contact`, `send_event` and a `wait_until` date fill their slots the same way.
A condition never does: `leafHolds` passes `DASHBOARD_NO_FALLBACKS`, so a branch, a trigger and
a wait test what the contact really holds, on both sides of the comparison.

**Who a step writes to.** The `to` and the `replyTo` of a `send_email` step may hold variables, and
what fills one can come from outside: an event's data, a contact's property, a received email. So
each has to be one address once it is filled (`holdsOneAddress`, since 2026-12-23). Anything else,
such as a value that brought a second recipient with it, fails the step before anything is sent
(`DASHBOARD_EMAIL_NOT_ONE_ADDRESS`), and a line break in a filled subject becomes a space, as it
does in a broadcast. One written without a variable is looked at before that: a step that names two
addresses is a problem that keeps the automation from being published
(`DASHBOARD_PROBLEM_ONE_ADDRESS`).

**How long a filled value may get.** A variable is short where it is written and can be long where
it is filled, and one slot can stand in a letter thousands of times. So the length is counted
before the text is built (`filledSlots` in `slots.ts`), and a step that would pass it fails: 400,000
characters for each part of a letter (`DASHBOARD_FILLED_MAX`), 30,000 for a prompt
(`DASHBOARD_AI_FILLED_MAX`) and 10,000 bytes for the data of an event, as when a program sends them.
A contact's property holds 500, and `update_contact` cuts a longer value to that and says which one
in the detail of the step, since a long answer of a form or a model should not end the run. A value
is never read for variables of its own, so nobody who fills in a form can have another person's data
put in its place. `test/dashboard-filled.test.ts` holds it.

**A topic on a step.** A `send_email` step takes `topicId` (the owner, 2026-12-11).
`automations.create` and `automations.update` refuse a topic that does not exist
(`topic_missing`, naming the step), and publishing lists it among the problems only the store
knows. In `sendStepEmail` the topic applies when the email goes to the person of the run, so
not with `to` on the step and not in a test run:

- The topic and the reader are read first (`topicRowOf`, cached for the session). A run with no
  contact is looked up by its address, so a person who became a contact after they entered, and
  opted out, is still left alone.
- A reader who does not get the topic is skipped: the step answers `next` with the outcome
  `skipped` and the reason in its detail, and the run goes on. That holds for a contact who
  opted out, one who never opted in to a topic that asks for it, a bare address on such a
  topic, and a contact who unsubscribed from everything while `respectUnsubscribes` is off.
  With it on, an unsubscribed contact still ends the run as `exited` with `unsubscribed`: that
  rule runs first and did not change. `topicLeaveOf` in `email-topic.ts` is the one function
  that decides, for a single email too.
- A topic that is gone sends to nobody, so the step is skipped the same way.
- The unsubscribe link and the `List-Unsubscribe` headers carry the topic, with
  `respectUnsubscribes` on or off, because a topic on a step is an explicit choice. One click
  takes the reader out of that topic and leaves them subscribed. The row carries `topicId`.
- A topic changes neither the stream nor the count of the email: it is marketing only when
  `respectUnsubscribes` says so, as before.

**Splits into shares.** A `split` takes `shares` (two to eight `{ name, percent, to }` adding up to
100) in place of `percent`, `yes` and `no`, so the old shape keeps working. `isShared` in
`automation-flow.ts` tells the two apart, `pathsOf` gives a shared split one way out per share
(`shares.<n>.to`), and `sharedOut` in `automation-steps.ts` walks the shares with the same stable
hash of the run's id and the step's id as a two-way split. So a run that comes back to the split
through a loop takes the same share, and a new run of the same person draws again: the hash
holds within one run, never across runs. The step answers `yes` with the name of the share in its
detail. A split with both `percent` and `shares`, fewer than
two shares, a repeated or missing name, or shares that do not add up to 100 is a problem. In the
editor a share is a slot like a path of a branch (`branch:<n>`), and the Shares field
(`dashboard-automation-shares.tsx`) turns a two-way split into shares when a third is added.

**Loops.** A `loop` step sends the run back to `back` up to `times` times (1 to 100), then on to
`next`. Its back way out is left out of the check for cycles (`forwardPathsOf`), so any other way
back is still the `loop` problem. `loopProblems` refuses a `back` that does not lead to the loop
and a loop with a way round that passes no wait (`delay`, `wait_for_event`, or `wait_until` for a
time of day: one with a date can go on at once), so a loop never sends a burst. The run keeps two
maps: `loops`, how often it went back at each loop in the current round, which is cleared when
the loop goes on (so a loop inside another loop starts again), and `visits`, how often it entered
each step, which never goes down. `passKeyOf` turns the second into the key of a pass
(`<step>:p<n>` from the second visit on): it is part of the idempotency key of an email and of the
event id of a webhook step, so each pass really sends. A step that is waiting or tried again after
a provider failure keeps its pass. A test run goes round a loop once. In the editor the back way
out is a marker, "Back to <step>" (`editorGraphOf`), whose edge takes no new step (`locked` on
`FlowAddEdgeData` hides its "+"), and the inspector offers the steps that lead to the loop
(`editorLoopTargets`).

**Ask a model.** An `ask_ai` step (`automation-ai.ts`) fills `prompt` like an email, asks the
model of the assistant (`ports.model`) with a fixed system prompt and temperature 0, and saves the
answer under `save` in the run's `data` (`result.saved`), where slots and `data` conditions read
it. With `choices` the answer is matched to one of them by its words (`choiceOf`: the whole
answer first, then the one choice it names, the longest when one holds another) and saved as the
choice is written, or saved empty when none or two match. A missing slot fails the run with
`missing_variable` before the model is asked. The model is never asked while a request waits:
`session.asks` is 0 there and the step waits until now, so the next tick asks; a tick asks 10 at
most, and a test run asks at once. `DASHBOARD_AI_CALLS_PER_DAY` (500) is a ceiling per workspace
and UTC day, counted with `countedWithin` in `throttles` (the owner chose a safety ceiling and no
price, 2026-12-11): a run over it waits for the next day, and a test run over it fails. A model
that throws is retried after 5, 15 and 60 minutes, then the run fails with "The model could not
be reached." (`result.spent`). With no model connected, publishing lists the step's problem and a
published automation pauses itself with the new reason `model`. Saving the answer is followed by
saving the run, so a crash does not ask twice. A step picks its model with `model`: `standard`, the
assistant's (`AI_CHAT_MODEL`, else `DASHBOARD_ASK_MODEL`), or `fast` (`DASHBOARD_ASK_FAST_MODEL`,
`anthropic/claude-haiku-5.5` on OpenRouter); `ports.model` takes the choice. With
`OPEN_ROUTER_API_URL` set (a server of one's own with its own model address) both choices use
`AI_CHAT_MODEL`, since that address may not have the other model. The id of the fast model
follows the one of the assistant's and was not checked against OpenRouter from here.

**A frequency cap.** `settings.frequencyCap` is `{ emails, within, unit, scope, action }` or `null`
(`automation-cap.ts`). Every live email an automation sends to the person of a run is noted in the
new collection `automation_sends`, one row per address with the time and the automation of its
last 200 emails of the year (`sendRecorded`); a cap counts them with `scope: workspace`, or only
its own with `scope: automation`. With `scope: all` it counts every email of the workspace:
broadcasts and single emails are noted too, with `automationId: null` and the id of the email
(`emailId`), by `othersNoted`, which `advanceBroadcast`, `handedOver` and `batchSent` call after
storing what the platform accepted, two queries a chunk (`getMany`, `putMany`). It notes only live
emails, and only while a published automation has a cap with `scope: all` (one listing of the
automations), so a workspace that never uses it stores nothing, and a failure there is logged and
never fails a send. A note with an `emailId` is added once (`notesAdded` looks for the id first),
so noting the same email twice changes nothing. A note written before 2026-12-12 has no `emailId`,
and needs none: it is only ever counted. Over the cap, a send step is skipped (`action: skip`,
outcome `skipped`) or waits until enough of those emails are older than `within` (`action: wait`).
A test run, an email to `to` and a test email are neither capped nor noted. Two emails due in the
same moment can both go: the row is read and then written, and the store has no compare-and-set.

- **An email scheduled for later** counts from the moment it is due, not from when it was
  accepted (since 2026-12-12): `othersNoted` notes it with its `scheduledAt`, and `capHeld` counts
  only the notes whose time has come. `emails.update` moves its note (`noteMoved`), and
  `emails.cancel` takes it away (`noteDropped`), as does the platform saying an email with a time
  `failed` (`emailMoved` in `email-move.ts`, which a `suppressed` event reaches too). An email sent
  at once that fails later keeps its note, as before: it was noted once the platform took it. An
  email on a topic that the API holds for its time (The email API, A scheduled email on a topic) is
  never noted when it is accepted: `heldSettled` notes it once, with the time it was handed over
  (`heldNoted`).
- **What was sent before a cap was published** is counted from the stored emails themselves
  (`priorSendsNoted`), so the first send after publishing already keeps to the cap.
  `automations.publish` runs it whenever the published settings hold a cap with `scope: all`. It
  reads the emails created in the cap's window and in the 30 days before it (the furthest ahead an
  email can be scheduled, so one scheduled into the window is found), newest first, 100 a read and
  1,000 at most, and stops once it has 1,000 recipients to note. The window is at most 365 days,
  the longest a cap may be. So the cost is ten reads of the emails at most, each with its count,
  one read of `held_emails` for a page that has scheduled emails, and one read and one write of
  `automation_sends` for each chunk of addresses. It leaves out test emails, the emails of
  automations (`sendRecorded` noted them when they went), `failed` and `canceled` ones, and those
  still held for their topic. An email counts at its `scheduledAt`, or else when it was created,
  and only inside the window. Publishing again notes nothing twice, because each note carries its
  `emailId`; a note without one in the stretch that was read is replaced by what the emails say. A
  failure is logged and never fails the publish. In a workspace that sent more than 1,000 emails in
  the window, the older ones are not counted.

**Each person's time zone.** `settings.timezoneProperty` names the contact property (then the key
in the run's data) that holds a person's IANA time zone. `personZoneOf` in `automation-time.ts`
returns it when it is a real zone, and `timezone` otherwise; the sending hours and `wait_until`
(time of day, and a date with no time) use it. Schedule and date triggers use it too: with
`timezoneProperty`, `nextSweepAt` reads the time in the earliest zone, `Pacific/Kiritimati`
(`DASHBOARD_EARLIEST_ZONE`, UTC+14), so the sweep of a day runs before anyone's time comes, and
each member enters with `startAt`: the same day and time in their own zone (`contactZoneOf`,
`dateMomentOf`). `enterRun` keeps such a run `waiting` with `waitingSince: null` and `dueAt` at its
start, so the run view shows `wakeAt` and its first step still runs as a new step. A person whose
start comes after the next sweep (UTC-11 and UTC-12 on a daily schedule) is not entered then but
at that next sweep (`zonedSweepOf`, `startsOf`), which remembers the day before in
`state.sweepLast` and enters those people only when the two sweeps follow each other, so nobody
waits through a whole day and a rule for entering again never drops a day.

**Entering the people who already qualify.** `automations.backfill` (POST
`/v1/automations/:id/backfill`) puts everyone who already fits an active automation's trigger
through it: the members of the audience for `contact.joined` (any audience without one), every
contact for `contact.created` and `contact.updated`, the subscribed ones for
`contact.subscribed` and the unsubscribed ones for `contact.unsubscribed`
(`DASHBOARD_BACKFILL_EVENTS`); any other trigger is refused with `backfill_unsupported`. Each
contact goes through `startedBy` with an event of no data, so the audience, `respectUnsubscribes`,
the conditions of the trigger and the rule for entering again hold as for a real event, and the
run's `source` is `backfill`. The work is a field of the automation's state row, `backfill` (the
cursor, how many were looked at and entered, the total, when it started and ended), which the
minute schedule advances 50 contacts at a time after releases and before sweeps; publishing and
resuming keep it due, pausing holds it, and a trigger that no longer fits ends it. The view
answers it as `backfill`, a second call while it runs changes nothing, and the editor offers it in
its menu with a line that shows how far it got. `0043_automation_state_fields.sql` gives the state
rows that were there `backfill` and `sweepLast` as `null`. Its docs example runs on an automation
the docs world adds for that example alone (`DASHBOARD_DOCS_BACKFILL_CALLS`): in every world it
would send email and move the ids of the other examples.

**Enrolling one person.** `automations.enroll` (POST `/v1/automations/:id/enroll`) starts a run of
an active automation for one `email` or `contactId`, whatever its trigger, and a trigger of kind
`manual` starts runs only this way. It calls `enterRun` itself, so the trigger's audience, its
conditions and `respectUnsubscribes` are not tested, while the rule for entering again holds
(`run_exists`). The run's `source` is `manual`, and it is walked while the request is answered.
An automation that is not active answers `automation_off`.

**Versions.** Publishing writes the flow row of the new version with the `trigger`, the `settings`
and `publishedAt` it was published with; the draft row has them `null`. `automations.versions`
lists the versions newest first, 10 a page unless `limit` asks for up to 100, as every list
takes, and 20 at most a page whatever it asks (a flow can be a megabyte), with `hasMore` when
there are more, so the every-page helper of each SDK and `--all` read them all (before
2026-12-17 a `limit` above 20 was refused, and every-page reading failed),
`automations.version` answers one with its steps, and `automations.restore` copies one into the
draft: its steps, and its trigger and settings when they were kept, else the draft keeps its own.
The object is `automation_version`. `0040_automation_versions.sql` gives the rows that were there
the new fields: `null` on every flow row, the published trigger, settings and time on the live
version of each published automation, `frequencyCap` and `timezoneProperty` as `null` on every
automation and its `live` copy, and empty `loops` and `visits` on every run. The editor's menu
has Version history (`dashboard-automation-versions.tsx`), which lists them, draws the chosen one
with the editor's own canvas (`readOnly`, no "+", and `marks` in place of problems) and compares
it with the copy you edit or with another version (Compare with): `editorChangesOf` matches steps
by id with `stableJson`, the canvas marks the steps that differ or that the other side lacks, and
the steps are listed as only in this version, only in the other one, or different. It restores a
version after saving the draft. There is no method for a comparison: it is two reads.

**Emails from blocks.** A send step takes `design`, the design of a template. `designedSteps` in
`automations.ts` gives its blocks ids and compiles it on every save that changes it (an unchanged
design keeps the HTML it has), so the step holds the `html` and `text` made from it and the send
path is unchanged. What the step had in `html` and `text` is replaced, a step with both
`template` and `design` is a problem, and a design that makes more than the body limit is refused
on its field. Images in the HTML and the designs of steps are found and copied like those of a
template (`automations.create`, `update`, `duplicate` and `restore` are image-saving methods, and
turning hosting back on sweeps the flows). In the editor the Message of a send step is HTML,
Blocks or Template; Blocks shows the saved HTML and opens the block editor in a dialog
(`dashboard-automation-design-dialog.tsx`), whose changes go through the flow's own draft, so the
flow's undo covers them.

**Tests.** `automations.test` walks the draft in memory with `test: true` on the run: waits are
skipped, steps that change contacts or call webhooks are skipped, a loop goes round once, an AI
step asks the model, emails are really sent with "[Test]" before the subject, and nothing is
counted or reserved. `test/dashboard-automation-features.test.ts` holds splits, loops, the AI
step, entering the people who already qualify, the cap, time zones, versions and designed steps
on both stores, and the migrations 0040 and 0043 on D1.

**Speed.** One tick claims at most 50 runs and 10 releases, backfills or sweeps. That moves at most
72,000 runs a day, each up to 25 steps. Five runs go side by side, the runs of one person one after
the other, so that the frequency cap counts each letter before the next one is decided, and a tick
begins no new run after 30 seconds (The schedule, One customer never holds up another). The
counters of a flow are written once at the end of a tick, 40 to a statement
(`DASHBOARD_COUNTS_PER_WRITE`), since D1 takes no more than 127 arguments in one `json_set`. The
numbers are in `constants/dashboard-automations.ts`.

**The screens.** Three pages in `packages/app/components/dashboard`:

- `/automations` (`dashboard-automations.tsx`) lists them, pauses and resumes one from
  its switch, and starts one from a starter. One that waits at the limit of the plan has the badge
  "Waiting" and its switch on, since it goes on by itself: switching it off pauses it for good. The
  starters are data
  (`constants/dashboard-automation-starters.ts`): a welcome series, a receipt, a win back, a
  weekly digest, a date reminder, a bounce cleanup, and four for billing (failed payment,
  abandoned checkout, renewal reminder, cancellation). A test creates and publishes every one of
  them, so a starter that the API would refuse fails the suite.
- `/automations/:id` (`dashboard-automation-screen.tsx` and the
  `dashboard-automation-*.tsx` files beside it) is the editor, and it is a studio
  (`docs/design-system.md`, The shell): the sidebar tucks away and the editor has the window. Its
  bar holds the way back, the name (click it to rename), the status, undo and redo, the save
  state, Test, Pause or Resume, Publish, and a menu with Enrol, Enter people who already qualify,
  Version history, Duplicate and Delete. While it waits at the limit of the plan the button reads
  Keep paused, and a notice says when it goes on, with a link to the plans
  (`dashboard-limit-notice.tsx`, the one a broadcast's page and the Usage tab show). Under it one
  frame holds three tabs, with the four totals of the automation beside them. **Flow** is the
  shared canvas (`FlowCanvas` in `packages/ui`) with the steps to add on its left and the settings
  of the selected step on its right, each step carrying its counts. With nothing selected the
  settings pane is gone and the canvas takes its room. A long flow opens at a size that can be
  read, with the trigger at the top. A condition takes groups one level deep, which is what the
  API takes. Logic in the palette also holds Loop and Ask AI; a split edits its shares, an AI step
  its prompt, the name it saves to and its choices, and a loop picks the step it goes back to
  among those that lead to it. The Settings tab holds the frequency cap and each person's time
  zone. The settings of an email step offer a Topic once the workspace has one: the field
  is one more entry of `DASHBOARD_EDITOR_STEP_FIELDS`, its options come from the lists the
  editor loads (`use-dashboard-automation-lists.ts`), and its `shown` reads those lists, which
  is why `shown` takes them as a second argument. **Runs** lists the runs and opens one in a sheet: what every step did, the data that
  started it, and Cancel, or Try again for one that failed. The opened run is in the address (`?tab=runs&run=<id>`), which is how
  the page of an email links to the run that sent it. **Settings** holds the name and the rules.
  Keys: `mod+z` undoes a change to the flow and `mod+shift+z` or `mod+y` redoes it, Backspace or
  Delete removes the selected step, and Escape lets go of it.
- `/events` (`dashboard-events.tsx`) lists the events, defines and deletes one, sends one by hand
  and edits the types of one.

The editor keeps the copy that is edited in `useDashboardAutomationDraft`: a change is saved a
moment after it is made (`automations.update`), Publish and Test wait for that save first, and
the problems the API answers with are drawn on the steps they are about. The same hook keeps the
history behind undo and redo: up to a hundred earlier copies of the trigger and the steps, where
changes up to 800 ms apart (`DASHBOARD_EDITOR_UNDO_GAP_MS`) count as one, so a word that was
typed is undone as a word. How the graph is laid out, and what adding or removing a step does to
the pointers, is in
`lib/dashboard-automation-editor.ts` and `lib/dashboard-automation-editor-graph.ts`.

`test/dashboard-automations.test.ts` runs all of it on both stores against the stand-in platform
with a clock it controls, and `test/dashboard-store.test.ts` holds `insert`, `claimDue`, the query
plans of the four new indexes and the migration that turns the automations saved before
2026-11-27 into drafts. `test/dashboard-topics.test.ts` holds the topic of a step (the refusals
when a flow is saved and published, the skip, the link, a topic that is gone, a choice made
after the run began, the test run, `topics.remove`) and the fallbacks, with a branch, a
condition and a trigger that must not see one.

## The schedule

`wrangler.dashboard.jsonc` runs the Worker's `scheduled` handler every minute
(`handleDashboardSchedule` in `workers/dashboard.ts`), and on a server of one's own `apps/server`
runs it from a 60-second timer (`SERVER_SCHEDULE_MS`) that skips a tick while the last run is still
going (Hosting, On a server of one's own). The jobs run one after the other, in this order:

| Job | What one run does at most | Side by side | Begins nothing new after |
| --- | --- | --- | --- |
| `handOverHeldEmails` | Hands over 100 emails on a topic whose time came, after a second look at the topic (The email API, A scheduled email on a topic) | 1 | 30 seconds |
| `advanceSandbox` | Plays the events of 200 test emails (The sandbox) | 1 | |
| `advanceAutomations` | Ten releases of parked runs, backfills or audience sweeps of schedule and date triggers, one after another, then 50 runs (Automations) | 5 runs | 15 seconds for the first ten, then 30 seconds |
| `advanceImports` | Moves two imports one slice forward (Coming from Resend) | 1 | 20 seconds a slice |
| `deliverDueWebhooks` | Posts 1,000 deliveries, in rounds of 200 (A workspace's own webhooks) | 5 | 30 seconds |
| `sendDueNotices` | Sends 50 letters about a plan or a limit (Billing, Emails about a plan and its limits) | 1 | 20 seconds |
| `sweepMarkedWorkspace` | Notes the files of one workspace marked `imageSweep: 'due'` | 1 | |
| `copyDueImages` | Copies ten images that are waiting (The email API, Image hosting) | 3 | 20 seconds |
| `copyDueInboundFiles` | Copies the waiting files of ten received emails and reads the messages whose content ids wait (The platform, The files of received mail) | 1 | 40 seconds |
| `measureStorage` | Walks the one-off measure of what was stored before storage was counted (What the plan allows) | 1 | |
| `tidyOldRows` | Deletes rows that are safe to forget, below | 1 | |
| `advanceDueBroadcasts` | Moves five broadcasts forward (Contacts, broadcasts and unsubscribing, How a broadcast goes out), last because that can take half a minute and more | 5 | 30 seconds |
| `tellOfFullDatabase` | Mails the support address when the database is four fifths full, once a day (What the plan allows, What a free workspace may write) | 1 | |

A job that fails is logged (`schedule_job_failed`)
and stops none after it, and the run still ends as failed.

**One customer never holds up another.** Everybody's work goes through the same minute, so since
2026-12-23 four things keep one workspace's backlog, or its slow servers, its own affair:

- Due rows are claimed in turns between workspaces (`claimDue`, Storage), and worked on in turns too:
  `takeTurns` in `lib/dashboard/turns.ts` always takes a row of the workspace that has used the least
  time so far. Rows of one line are never worked on side by side: the runs of one person, the posts
  to one endpoint and the images of one workspace each make a line.
- A job begins nothing new once its time is up. What it claimed and did not begin goes back with
  `handBack`, with the time it was due before, and does not wait for its lease to end. So it keeps its
  place in line and is not behind whatever came due since: `claimDue` leaves that time on the row
  (`claimedFrom`, `DASHBOARD_CLAIMED_FROM`). The sweeps have 15 seconds of their own, so a long one
  never takes the time of the runs of that minute.
- A row whose work throws is logged (`turn_failed`) and stops no other row.
- The schedule never posts to a webhook in the middle of another job. The ports it hands its jobs
  have `queuesWebhooks` on, so what happens to an email or a run there is written down as a delivery
  that is due, and `deliverDueWebhooks` posts it. An endpoint that takes five seconds to answer used
  to hold up every email of that minute.

**The database's limit of a minute.** Each query counts toward what one run of a Worker may ask of
other services, 10,000 on Cloudflare's paid plan when nothing is set. The busiest minute one
customer can cause, 50 runs of 25 steps each with a webhook that hears everything, takes more than
that, and past it every later job of that minute fails, for everybody. So `limits.subrequests` in
`wrangler.dashboard.jsonc` is 100,000, and `test/dashboard-schedule.test.ts` counts the queries of
that minute and refuses a change that brings it past a quarter of the setting.
`test/dashboard-fair-turns.test.ts` holds the turns, on both stores.

What is safe to forget (`lib/dashboard/housekeeping.ts`):
idempotency keys and throttle counters after a day, platform event ids after a week,
letters about a plan or a limit after forty days
(`DASHBOARD_NOTICE_KEEP_MS`), visits after a year (`DASHBOARD_VISIT_KEEP_MS`), the product's own
mail and what came back about it after a year too (`DASHBOARD_SYSTEM_MAIL_KEEP_MS`), and orders for
another workspace that were never paid seven days after they were last asked for (More
workspaces, and a workspace's name and picture). The store only ever deletes by age from those
eight collections, whatever it is asked: both stores refuse any
collection that `DASHBOARD_HOUSEKEEPING` does not name. The privacy page lists every one of them
with its time (`SITE_PRIVACY_KEPT_LABELS` in `packages/app/constants/site-privacy.ts`), and
`test/privacy-kept.test.ts` fails while one has no line there. A person's activity is not among them: it
stays until the account is deleted (Activity). **Logs are kept forever.** On 2026-12-10 the owner decided that every kind of log stays for
good, so webhook deliveries (thirty days until then) and received events (ninety) left the list,
and nothing deletes sent or received mail by itself, request logs or automation runs either (a
person or a program can delete a received email, The platform, The files of received mail). The index
`dashboard_rows_age` and the `REMOVE_OLD` statement name eleven collections, the eight of the rules,
the two logs of migration 0012 and `usage_reports`, which nothing writes any more
(migration `0054_system_mails.sql` rewrote the index last): the statement
has to repeat the index's own condition for SQLite to use it, and the guard in `removeBefore` is
what keeps the other three out. The customer docs say so on the
Limits page (How long things are kept), and the privacy page lists what is still deleted. Nothing else waits on the schedule.
`wrangler dev` does not fire it by itself. Under `bun run dev` it would run on production's
database and files, so call it by hand only under `bun run dev:contributor`:
`curl "http://localhost:2222/cdn-cgi/handler/scheduled"`.

## Billing

**The plans are one object.** `DASHBOARD_PLANS` in `apps/api/src/constants/dashboard-plans.ts`
holds, for Free, Starter, Pro and Max: the price by the month and by the year, and the limits. The
file also holds the helpers every surface uses, so no page works anything out by itself:
`dashboardPlanFor(emails)` is the smallest plan that holds a volume, or `null` past the largest,
`dashboardPlanAbove(planId, limitId)` the next plan with more of one thing, and
`dashboardPlanPriceCents`, `dashboardPlanMonthlyCents` and `dashboardPlanMonthsFree` say a price in
its three shapes. The owner set the numbers on 2026-12-22:

| Plan | Price a month | Emails of each kind a month | Contacts | Domains | People |
| --- | --- | --- | --- | --- | --- |
| Free | $0 | 100 | 500 | 1 | 1 |
| Starter | $20 | 20,000 | 50,000 | no limit | no limit |
| Pro | $60 | 100,000 | 200,000 | no limit | no limit |
| Max | $200 | 500,000 | no limit | no limit | no limit |

- **No extra emails and no daily limit, on any plan.** A plan has one price. At its limit sending
  stops until the month turns or the workspace is on a larger plan (What the plan allows).
- **Past Max comes Enterprise**, the owner's word of the same day. It is not in the object and
  nothing sells it: the pricing page has a card for it, the Billing tab a row and the letters a
  sentence, and the first two lead to the contact page with the topic Sales. Nothing puts a
  workspace on such a plan yet. The code keeps the name and the limits on the row of a workspace
  whose plan id the object does not know (the demo's `growth`), but no screen and no method sets
  one, and the events of the payment provider know nothing of it. The owner decided the same day
  that this is how it stays for now: Enterprise says "Contact us", and nothing is built that makes
  such a plan.
- **What the owner did not say was filled in**, and each is one number in the object. A year costs
  ten months, the owner's rule of 2026-12-06. The three kinds of email are counted apart, as they
  were set that day, so 20,000 emails are 20,000 from an app, 20,000 to audiences and 20,000
  received. API requests are 100,000 a month on Free, 1,000,000 on Starter and Pro and 10,000,000 on
  Max, and storage is 1, 10, 10 and 100 GB.

A limit missing from
a plan means no limit, and every page shows it as "Unlimited". The limits are read by plan id, so
a change holds for every workspace at once, those already past a new limit included: they keep
what they have and cannot add more. A list of contacts can be larger than what a month's marketing
emails reach (50,000 contacts and 20,000 emails on Starter), so a broadcast to all of it is refused
until the workspace is on a larger plan.

The prices before: $20 and $90 with 5,000, 75,000 and 200,000 emails of each kind from 2026-11-27,
and $10 and $30 with 100, 10,000 and 50,000 from 2026-12-06 to 2026-12-22, when Free held two
domains, Pro 50 domains and 5 people, and Pro and Max charged $0.60 and $0.40 for each 1,000 emails
past the limit.

What reads the object, so that one edit changes all of it:

| Surface | Where |
| --- | --- |
| What a workspace is allowed and where sending stops | `lib/dashboard/plan-usage.ts` |
| `billing.plans`, `workspace.get`, and through them REST, the SDK, the CLI and MCP | `lib/dashboard/billing.ts`, `workspace.ts` |
| The dashboard's Billing and Usage tabs and the sidebar card | read `workspace.get` and `billing.plans`, and take the next plan from `dashboardPlanAbove` |
| The pricing page, its calculator, its table and the numbers in its answers | `lib/homepage-pricing.ts`, `components/homepage/homepage-pricing-*.tsx` |
| The homepage's Price section, the site's structured data, the domains page and the page on choosing between the cloud and a server | `lib/homepage-price.ts`, `lib/site-data.ts`, `constants/site-domains.ts`, `constants/site-hosting-choice.ts` |
| Which plan a letter about a limit names | `noticeRoomier` in `lib/dashboard/notices.ts` |
| The plans table on `/docs/limits` | `docsPlansTable` in `lib/docs-views.ts` |
| The products in Polar | `bun run billing:sync` |

Payments go through Polar, behind the `billing` port (`lib/dashboard/billing-polar.ts`).

**Polar has not approved the account yet.** On 2026-12-06 Polar reviewed the organisation and
denied it under its policy on telecommunications and messaging services, reading the plans'
email allowances and charges for extra emails as reselling delivery. The owner appealed the same
day: the product sends email only, no SMS and no telephony, and he offered flat prices if Polar
asks for them. The automatic review turned the appeal down within a minute. What is left is the
owner's to do: "Ask for human review" under Finance, Account in Polar, which a person answers. The
prices are flat since 2026-12-22, so what was offered is now how the plans work. Read that day, the
organisation still says `denied`, checkout is off, and nobody has ever subscribed. Until Polar
decides, nobody can buy a paid plan. Once it does, a plan can be bought with no change and no deploy
here, and `bun run billing:sync` says "Polar takes payments for this organization".

| Value | What it is |
| --- | --- |
| `POLAR_ACCESS_TOKEN` | Switches payments on. Without it the Billing tab only shows the plan |
| `POLAR_SERVER` | `sandbox` for Polar's test environment. Anything else is production |
| `POLAR_STARTER_PRODUCT_ID`, `POLAR_PRO_PRODUCT_ID`, `POLAR_BUSINESS_PRODUCT_ID` | The Polar products behind Starter, Pro and Max, paid by the month. A plan without a product cannot be bought (`plan_unsold`) |
| `POLAR_STARTER_YEARLY_PRODUCT_ID`, `POLAR_PRO_YEARLY_PRODUCT_ID`, `POLAR_BUSINESS_YEARLY_PRODUCT_ID` | The same three plans paid by the year. In Polar a yearly price is a product of its own |
| `POLAR_WEBHOOK_SECRET` | The secret of the Polar webhook that points at `POST /webhooks/polar` |
| `APP_URL` | Where Polar sends the person back to: the settings page |

- `billing.plans` lists the plans with both prices, marks the
  current one and says which can be bought by the month and by the year.
- `billing.checkout` answers with the address of a Polar checkout page for a plan and a period
  (`interval`, by the month when left out), and `billing.portal` with the address of Polar's
  customer page (card, plan, invoices). The workspace id is the customer's external id on Polar,
  so nothing else has to be stored to find it again.
- **Nobody pays for two plans.** For a workspace that pays already, or whose payment is being tried
  again (`subscribedNow`), `billing.checkout` answers with the address of the customer page, and
  the plan is changed there. The Billing tab says "Switch to" in place of "Choose" for it. On
  Polar's page a customer moves between public products, and the new
  plan arrives here as an event like any other.
- **When a move between plans holds and is charged is one setting in Polar**, Proration under
  Changes. It is `auto` since 2026-12-22 ("Prorate upgrades, schedule downgrades"), set when the
  owner asked for the work with Polar to be finished: a larger plan, or a move from the month to
  the year, starts and is charged when it is taken, with what is left of the paid period counted
  toward it. A smaller plan, or a move from the year to the month, waits for the end of the paid
  period. The pricing page and the terms say so. The setting is written with version 2027-01 of
  Polar's API, the first that knows `auto`. Ours, 2026-10, reads it as it is
  (`https://polar.sh/docs/guides/proration-for-subscription-changes`, read on 2026-12-22).
- **What is ahead for a plan is told.** Polar puts a move that waits on the subscription as
  `pending_update`. The reader hands it on as `next`, and the plan of the workspace row keeps it
  while the plan is paid and not cancelled (`nextPlanOf`). `workspace.get` answers three fields on
  `plan`: `endsAt`, when a cancelled plan ends, `next`, the plan it moves to with its period and its
  day, and `onHold`, the paid plan that waits for a payment. The Billing tab says each in a sentence
  and in its badge (Active, Ending, On hold), and opens the billing page for a plan on hold too,
  since that is where the payment is settled.
- `billing.invoices` lists what was charged, the 50 newest (`DASHBOARD_BILLING_INVOICE_LIMIT`),
  and nothing while payments are off.
- Without payments, `billing.checkout` and `billing.portal` answer 409 `billing_off`. When a call
  to Polar fails, the method answers 503 `billing_unreachable`.
- **How Polar signs.** `signedBy` checks the Standard Webhooks signature (`webhook-id`,
  `webhook-timestamp`, `webhook-signature`, at most five minutes old). For a secret made since
  2026-09-08, as ours was, the key is what follows `whsec_`, read as Base64. For an older one it is
  the whole secret as text. Both are tried, as Polar's own library does. Until 2026-12-22 only the
  second was, so every message would have been refused and a payment would have started no plan. No
  message had come by then. The tests sign by themselves (`testing/polar-signature.ts`), and Polar's
  `validateEvent` has to take what they sign.
- A plan never changes because someone asked for it. It changes when Polar says a subscription
  is active: `POST /webhooks/polar` checks the signature, reads the
  subscription's product, status and customer, and sets the workspace's plan and how it is paid
  (`interval`, `paidUntil`). `subscription.revoked`, or a status that is not `active` or
  `trialing`, takes the paid plan away: the workspace is back on Free, or on `none` when its
  owner already has a free workspace (More workspaces). A cancelled subscription keeps its plan
  until Polar revokes it at the end of the paid period. Two statuses are not read as a change at
  all, `incomplete` and `incomplete_expired`: a subscription whose first payment has not gone
  through gave nothing and so takes nothing away, and Polar does not promise the order its
  events arrive in, so such an event can come after the one that says the plan is paid. A
  subscription that is over (`subscription.revoked`, or the status `canceled` or `unpaid`) also
  removes the workspace's teammates, which a failed renewal alone does not. An event that says
  a subscription is active for an id that has an order and no workspace makes that workspace
  first. The month of the counts is not touched by any of this: a plan paid by the year still
  counts by the calendar month.
- **Which event counts.** Polar does not promise the order of its events, and a workspace can have
  had more than one subscription, so `changeBilling` weighs an event first. One that is older than
  the last one heard is passed over (its `timestamp`, kept as `toldAt` on the plan), and so is one
  that ends or fails a subscription other than the one the plan is on (`subscriptionId`). The plan
  is written only while the row is as it was read, and worked out again otherwise. The workspace is
  the one the subscription's metadata names, which comes from our checkout, and the customer's
  external id only where there is none. An event about a product that is none of the six changes
  nothing, is logged (`billing_product_unknown`) and still answered 200, because Polar switches a
  webhook off after ten failures in a row.
- **One person, several paid workspaces.** Polar keeps one customer for an email address, and a
  customer is one workspace here. So before a checkout for a second workspace of the same address,
  `customerReady` makes it a customer of the type `team`, with the workspace's id and the person as
  its owner, whose billing page and receipts work like the first one's. One gap is left: somebody
  who types another address on the checkout page, one that is a customer already, gets the plan on
  the right workspace, and its billing page does not open.

**Keeping Polar in step.** `bun run billing:sync` in `apps/api` (through envless, `prod` unless
`ENVLESS_ENV` says otherwise) compares Polar with the object and changes nothing. For each of the
six products it says whether the period and the price match, whether anything on it is still
charged by use, whether customers can see it, and whether its description says what the plan
holds (`billingDifferences`). The description is written from the object
(`DASHBOARD_BILLING_LINES`), and a customer reads it on the checkout page. Then it reads what it
only reports, since it is changed in Polar:

- The webhook (`billingHookProblems`): there is one at the address of our API, it is on, it writes
  the version of the API we read, it sends the four events the code tells apart
  (`DASHBOARD_BILLING_HEARD`), and its last message was taken. `subscription.updated` comes along
  with every other event of a subscription, a renewal included.
- Four settings of the organisation (`billingPortalProblems`): a customer can change plan on the
  billing page, holds one subscription at a time, is moved to a larger plan at once and to a smaller
  one at the renewal, and sees no page for metered usage, since no plan has any.
- Whether Polar takes payments for the organisation.

With `--apply` it makes any product whose setting is empty and prints the id to put in envless for
each product it makes, and gives products that exist the description of the object. With
`--apply --prices` it also gives them the prices of the object, and takes a charge by use off them.
Whoever is already subscribed
stays on the price they signed up at (`https://polar.sh/docs/features/products`, read on
2026-12-22), and keeps the limits of the plan, which are read here.

**What Polar holds.** Its production organisation, OpenSend, has six products: Starter, Pro and
Max, each by the month and by the year, public, at the prices of the object and with nothing
charged by use. The script made the four of Pro and Max on 2026-12-06. On 2026-12-22, at the
owner's word, it made the two of Starter, gave the four their new price and gave all six their
description. The ids are in envless
`prod`, with
the secret of a webhook made on 2026-12-06 that sends all nine `subscription.*` events to
`https://api.opensend.sh/webhooks/polar`, its address since 2026-12-13 (Where services post to
us). They reach the Worker with the next deploy, or at once with `bun run secrets:push`. The meter
"Extra emails", from the time the plans charged for them, is archived since 2026-12-22. It had
counted nothing, and no product or customer used it. The page for metered usage is off on the
billing page since that day. Polar writes to a customer by itself as well, with receipts among its
letters, and those are all on. So for some events a customer hears from us and from Polar.

A new price goes to Polar together with the deploy that carries it, because in between a customer
reads one price and pays the other. On 2026-12-22 Polar had it first, which harmed nobody only
because nobody could buy. Not tried yet: a real checkout, a delivered webhook and a change of plan
on the billing page. Polar forbids test purchases in production, so a rehearsal needs an
organisation in its sandbox, with a token of its own and `POLAR_SERVER` set to `sandbox`. The
`local` environment holds the token and the webhook secret of `prod` and
none of the product ids, so on `localhost` a plan is shown and cannot be bought (`plan_unsold`).
`test/dashboard-billing.test.ts` covers the methods with a stand-in
port, a workspace that pays already, the event with correctly and wrongly signed bodies, the
statuses that change nothing and the
ones that end a subscription, and `test/dashboard-plans.test.ts` covers the numbers of the plans,
which plan fits and which is above, what Polar should hold, the limits, the month, the
stop and the move to a larger plan, on both stores.

### Emails about a plan and its limits

The owner asked for these on 2026-12-10: "all emails on plan renew, change, all the cases and
what goes on, close to the limit and everything that is helpful for the team to know or the owner
to know, with existing templates". So a workspace's people are told what happens to its plan and
when a month's emails run out, with the letters the product already draws its own mail with.

On 2026-12-12 the owner asked for everything on the list of what was not built, and the last six
letters, the switches and the end of unpaid orders were built from it. Which letters can be
turned off, the marks and the seven days were not his words.

| Letter (`DASHBOARD_NOTICE_KINDS`) | Sent when | To | Turned off by |
| --- | --- | --- | --- |
| `plan_started` | A workspace on no paid plan gets one | The owner and the billing address | Plan updates |
| `workspace_ready` | A payment made a workspace that was ordered (More workspaces) | The same | Never |
| `plan_changed` | The paid plan or its period (month, year) changes | The same | Plan updates |
| `plan_renewed` | The day a plan is paid until moves on by more than a day | The same | Plan updates |
| `renewal_ahead` | Seven days before a plan paid by the year renews | The same | Plan updates |
| `plan_cancelled` | A cancellation is set for the end of the paid period | The same | Never |
| `plan_kept` | That cancellation is undone | The same | Never |
| `payment_failed` | A renewal could not be taken (`past_due`) | The same | Never |
| `payment_recovered` | A plan that was on hold is paid again | The same | Plan updates |
| `plan_ended` | A subscription is over | The same | Never |
| `access_ended` | A subscription is over | Each teammate who was removed, not people only invited | Never |
| `usage_near` | A month's emails of one kind pass four fifths of the plan | The owner and the admins | Close to a limit |
| `usage_reached` | They reach the whole number | The owner and the admins | Never |
| `contacts_near` | The contacts pass four fifths of the plan's number | The owner and the admins | Close to a limit |
| `contacts_reached` | The contacts reach the plan's number | The owner and the admins | Never |
| `domains_reached` | The last domain the plan includes is added | The owner and the admins | Never |
| `seats_reached` | An invitation takes the last seat the plan includes | The owner and the admins | Never |
| `invitation_withdrawn` | An invitation still open is withdrawn | The invited address | Never |

- **The letters** are `DASHBOARD_NOTICE_LETTERS` in `constants/dashboard-notices.ts`, eighteen
  `DashboardSystemLetter`s with slots, drawn by `systemLetterBody` like the sign-in code and the
  invitation (The product's own mail). Each has a sample, so `bun run mail:previews` writes its
  preview and the Brand page of the catalog shows it in both themes. What differs from case to
  case is a sentence in a slot, and those sentences are constants of the same file: what happens
  to the workspace (back to free, or locked), how many teammates went, when sending opens again
  after a limit, and which plan includes more.
- **What happened to a plan** is worked out where the plan is changed. `changeBilling`
  (`lib/dashboard/billing.ts`, what `applyBillingChange` answers `true` or `false` from) compares
  the plan before with the event and answers a `DashboardBillingOutcome` with one of eight events
  (`DASHBOARD_BILLING_EVENTS`): started, changed, renewed, cancelled, kept, failed, recovered,
  ended. The same event twice changes nothing the second time, so it sends nothing. For the three
  it could not otherwise see, the plan of a workspace row now also holds `cancelsAt` (the day a
  cancelled plan ends) and `held` (the paid plan that is on hold while a payment is retried).
  Since 2026-12-22 it holds `next` too, the plan it moves to at the renewal, and the API shows all
  three (Billing). A move that is only planned sends no letter. The reader in
  `lib/dashboard/billing-polar.ts` gives a change its marks: `cancels` (the event
  `subscription.canceled` or `uncanceled`, or the field `cancel_at_period_end` when the payload has
  it), `overdue` (the status `past_due`) and `next` (the field `pending_update`).
- **Close to a limit** is noticed where emails are counted. `settleEmails` hands what was really
  sent to `usageNoticed`, which queues `usage_near` the moment a kind of email passes four fifths of
  the plan's number for the month (`DASHBOARD_NOTICE_NEAR_SHARE`) and `usage_reached` when it
  reaches all of it. Two kinds are told about, the emails an app sends and the ones sent to
  audiences (`DASHBOARD_NOTICE_WHAT`). Received mail is not, since nothing happens
  to it past the number. Where plans are sold, the letter names the next plan with more of that
  kind and its number, and on the largest it says to reply for an Enterprise plan (`noticeRoomier`).
  A failure to queue never fails the count.
- **Contacts, domains and seats** are noticed where they are added (`lib/dashboard/limit-notices.ts`).
  `countPeople` (`lib/dashboard/contact-rows.ts`), the one place the count of contacts changes,
  hands a rise to `contactsCounted` when it is given the ports, as `placeContact` does for a
  contact made by the API, a form or an automation. `createDomain` and `inviteMember` call
  `limitCrossed` once the row is written. A letter goes when the count passes its mark, from
  under it to at or over it: four fifths and the whole number for contacts, the whole number
  only for domains and seats, whose numbers are small (an open invitation holds a seat). So it
  goes again only once the count has gone back under the mark and up again, and at most once a
  day for each mark, since the day is part of its id, which also keeps two adds that cross at
  once to one letter. A create refused at the limit sends nothing, and neither does a limit of
  one (`DASHBOARD_NOTICE_LIMIT_LEAST`): the free plan holds one domain and one person, and a letter
  that says so on the day the first domain is added helps nobody. No plan that is sold has a larger
  number of domains or people, so those two letters go only on a server of one's own and on a plan
  agreed by hand. The letters name the next plan in the same way. The import of contacts counts what it added with
  `countPeople` too, with the import's ports (`import-steps.ts`), so a crossing made by an import
  sends the same letter.
- **Ahead of a renewal.** When an event leaves a plan paid by the year with the day it is paid
  until (`paidUntil`, the `current_period_end` of the payment provider) and no cancellation,
  `billingNoticed` queues a reminder: a row of `notices` with no address, due seven days before
  that day (`DASHBOARD_NOTICE_RENEWAL_AHEAD_MS`), dated the day it comes due so that the 40 days
  of tidying count from then, under an id made from the workspace and the date. When it comes
  due, `sendDueNotices` looks at the plan again: still paid by the year, the same date, not
  cancelled, still ahead. Then it queues `renewal_ahead` for the owner and the billing address,
  with the price of a year from `DASHBOARD_PLANS` and a link to Billing, and the letters go with
  the next run of the job. When a smaller plan waits for that day (`next`), the letter says that the
  plan changes to it and what that plan costs. A plan paid by the month gets none. A date that moves
  (a new period,
  another plan) gets a reminder of its own, and the old one finds another date and sends
  nothing. The same event twice, or the job twice, makes one reminder and one letter for each
  address, since both ids repeat. A reminder that would already be due is not queued: when a
  cancellation is undone in the last week, the letter that says so names the date.
- **A withdrawn invitation** (`withdrawalNoticed`). `members.remove` on an invitation that is
  still open (`invitationOpen`) tells the invited address who withdrew it: the person's name, or
  "the team of" and the workspace's name when a key did it. Nothing is sent for an invitation
  that had expired, for a member who had joined, or for the invitations an ended plan takes away
  (its letter tells the owner they were withdrawn). Nobody can decline an invitation, so there is
  nothing to tell there.
- **Turning them off.** A person turns off, for one workspace, the letters that ask nothing of
  them, on the profile page under Letters: `usage` (Close to a limit) silences `usage_near` and
  `contacts_near`, and `billing` (Plan updates) silences `plan_started`, `plan_changed`,
  `plan_renewed`, `payment_recovered` and `renewal_ahead`. `DASHBOARD_NOTICE_SWITCHED` maps each
  letter to its switch, and a letter it does not name is always sent: those that ask for
  something or say that access changed. The switches are `notices` on the person's member row
  (`DashboardMemberNotices`), both on for a new row, and migration `0045_member_notices.sql`
  turned them on for every row that was there before. `noticed` drops each address whose member
  row in that workspace has the switch off, so the billing address goes quiet too when it is the
  address of someone who turned the letters off, while an address that belongs to nobody in the
  workspace (a bookkeeper's) still gets them. `members.inspect` and `members.edit` (`GET` and
  `PATCH /v1/members/me/notices`, `lib/dashboard/member-notices.ts`) read and change them. They
  answer a signed-in person, for their own row in the workspace the request acts in: a key gets
  403, and neither is in the SDK, the CLI or the tools (`person: true`). Every letter that can be
  turned off ends with a note that says where.
- **The outbox.** A letter is not sent where it is decided. `noticed` (`lib/dashboard/notices.ts`)
  writes a row to the collection `notices` for each address that has not turned the letter off,
  with `store.insert`, under an id made from the workspace, the kind, the address and a mark that
  is the same for the same real event (the plan and its dates and the day, the limit with its
  number and the month, the limit with its number and the day, the renewal date, or the
  invitation). So two deliveries of one
  event, or two sends that cross a limit at once, queue one letter, and a workspace that moves to a
  larger plan is told again at the numbers of that plan in the same month. Until 2026-12-22 the
  mark of a month's emails left the number out, and such a workspace would have stopped at its
  new limit with no letter. `sendDueNotices` runs in the
  minute job: it claims 50 due rows, sends each through `ports.mail` (or,
  for a reminder, queues its letters), and marks it done. A letter that is not accepted comes due
  again after five minutes, five times in all. Rows are removed after 40 days
  (`DASHBOARD_HOUSEKEEPING`), which is longer than the month a usage mark has to last.
- Migration `0033_notices.sql` makes `notices` a collection the store can claim from and tidy:
  it adds `notices` to the two partial indexes, `dashboard_rows_due` and `dashboard_rows_age`.
  Each index names the same collections as its query in `constants/dashboard-sql.ts`, and the
  store test reads the plan of the real query.
- **Links.** The button of a billing letter opens Settings, Billing, and of a usage letter
  Settings, Usage, with `workspace=<id>` in the address. The dashboard opens that workspace
  first when the person is in it (`use-dashboard-arriving-workspace.ts`), and drops the name
  when they are not. The return from a checkout adds `paid=1`, the one case in which it waits
  for a workspace that does not exist yet.
- Nothing is queued where the product sends no mail of its own (`ports.mail`) or has no address
  for the dashboard (`ports.appUrl`). A server of one's own sells no plans, so of these it sends
  only the letters about limits, when its owner set numbers, and the one about a withdrawn
  invitation.
- `test/dashboard-notices.test.ts` covers every letter on both stores: who is told, the words
  that differ, one letter for a repeated event, a larger plan in the same month, the retries and
  the tidying.
  `test/dashboard-plan-letters.test.ts` covers what was added on 2026-12-12, on both stores:
  contacts, domains and seats with their once-only rule and a refused create, the withdrawn
  invitation (by a person, by a key, expired, a member removed), the reminder (once, with the
  job run twice and the reminder run again, a monthly plan, a cancelled one, a date that moves),
  the switches, the letters that ignore them and a key refused, the orders that expire and a late
  payment, the reader of the payment provider, and migration 0045.

## Ask anything

`ask.send` (`POST /v1/ask`, `lib/dashboard/ask.ts`) answers a question with a model whose tools
come from one MCP connection. The assistant is a client of this API's own MCP layer
(`dashboardMcpConnection` in `lib/dashboard/mcp-client.ts`): it sends `initialize`, then
`tools/list`, then `tools/call`, to the same function that answers the MCP server's address
(`dashboardLocalTransport`, in the same process, with no request over the network). It knows
nothing about the method list. So a method that becomes a tool is at once something the
assistant can use, with the same name, input, description and checks an outside agent gets, and
the person's own permission is the limit because `tools/list` gives only what their scopes allow.
The connection takes any function that carries a JSON-RPC message, so the assistant can be
pointed at another MCP server by giving it another transport.

| Value | What it is |
| --- | --- |
| `OPEN_ROUTER_API_KEY` | Switches the assistant on. Without it a question answers 409 `ask_off` |
| `AI_CHAT_MODEL` | Optional. The model, by default `anthropic/claude-sonnet-5.5` |
| `OPEN_ROUTER_API_URL` | Optional. Another OpenAI-compatible address to send the requests to |

- **Reading.** A tool marked `readOnlyHint` runs straight away and its answer goes to the
  model, cut at 16,000 characters and with every field named in `DASHBOARD_ASK_SECRET_FIELDS`
  hidden: `token`, `secret`, `hash`, `password`, `apiKey` and `credential`, and since 2026-12-12
  the signed links a read answers, `downloadUrl` and `inlineUrl` (a received file) and
  `invitationUrl`, which work like a key until they expire.
- **Changing.** Any other tool is never carried out by asking. The model's call is sent to the
  layer as a check (`opensend/check`), so a wrong input goes back to the model to correct, and
  a good one comes back in the answer as `proposal` (the method, its title and the input). What
  the change does to the data (`write`, `send` or `destroy`) is read from the tool's
  `opensend/effect`, and from its hints only for a tool that has none. The panel shows it as a card, and confirming sends it back as `run`, which
  carries it out with no model involved. So a secret a change returns (a new API key, a webhook's
  signing secret) is shown to the person and never sent to the model. One proposal per answer,
  which may hold a batch of one change (Batches, below).
- **What the model is told.** The product, the workspace's name, the person's name, the day and,
  when the person leaves "Use this page as context" on, the page they are on. It is told that
  what a tool returns is data and not instructions: received mail and contact names are written
  by strangers. The panel draws the answer as plain text, never as HTML or Markdown, so nothing
  in an answer can load an image or run.
- **Limits.** 120 questions an hour for a workspace (`ask_busy`, 429), eight model steps, sixty
  seconds. A provider failure answers 503 `ask_unreachable` and changes nothing. The conversation
  sent with a question holds at most 40 messages of 4,000 characters each. The model runs at
  temperature 0 with one retry, and OpenRouter is asked only for providers that do not collect the
  data (`DASHBOARD_ASK_ROUTING`), unless `OPEN_ROUTER_API_URL` sends the requests elsewhere.
- **Files.** Since 2026-12-12 the last message, the question, may carry `files`, each a `name`,
  a media `type` and its `content` in Base64 (`lib/dashboard/ask-files.ts`, with its tables and
  limits in `constants/dashboard-ask-files.ts`). At most four a question: text files in UTF-8
  (plain text, CSV, JSON, Markdown, HTML, an email as `.eml`) of up to 1 MB each, PNG, JPEG,
  WebP or GIF images of up to 3 MB each, checked by their bytes, and since 2026-12-15 PDFs and
  Excel spreadsheets (`.xlsx`) of up to 3 MB each, 6 MB together. A PDF or a spreadsheet is a
  `document` and goes to the model as its text (`lib/dashboard/ask-documents.ts`): a PDF as the
  text of each page through pdf.js (`unpdf`, imported only when a PDF comes, so a cold Worker
  does not load it), its first 500 pages and for 10 seconds at most
  (`DASHBOARD_ASK_PDF_PAGES_MAX`, `DASHBOARD_ASK_PDF_READ_MS`), a spreadsheet as each sheet in CSV,
  read from its zip with the runtime's own `DecompressionStream`, so no parser is bundled for it.
  What a small zip may grow to is capped: 16 MiB for one part of it and 48 MiB for all of them, 1
  MiB for its index, 1,000 sheets and 32,767 characters a cell, Excel's own limit
  (`DASHBOARD_ZIP_INFLATED_MAX` and its neighbours). A part past its cap is cut and what was read
  is used. pdf.js has no such cap and offers no handle on its unpacking: a stream inside a PDF is
  unpacked whole, so a PDF of 2 KB can ask for gigabytes of memory. On a Worker the isolate holds
  that: it has 128 MB, and one hostile file costs one isolate. A server of one's own is one process
  for everybody, so it opens a document in a process apart (`reads`, one of the facts about the
  host; Hosting, What opens a document). On both, a question is counted before its files are
  opened (`admitted`, then `askFilePartsOf`, since 2026-12-23), so nobody can have more than 120
  of them opened in an hour. Either
  then takes the text's way below, labelled with its own type, with a spreadsheet's secrets
  hidden by column as in a CSV; one that cannot be opened or holds no text, such as a scan, is
  refused with `ask_file_unreadable` and the reason, and pictures inside one are not shown. The type is the
  media type when it is one of those, else the end of the name, since a browser gives a `.csv`
  as `application/vnd.ms-excel` on Windows and often nothing for `.md` or `.eml`. A text file
  goes to the model as text before the question, its first 16,000 characters with a note when it
  is cut, after the secret removal of files (`lib/dashboard/ask-secrets.ts`): a JSON file has
  every key named like a secret hidden, a CSV every column so named, any other text every
  `name: value` or `name=value` line so named, and all of them anything shaped like a key of the
  product (`os_`), a signing secret (`whsec_`) or a Resend key (`re_`). A name is a secret's when
  its last word, its last two words or the whole name, without case and separators, is one of
  `DASHBOARD_ASK_SECRET_FIELDS`, with words split at separators and at camel case
  (`OPENSEND_API_KEY`, `smtpPassword`, not `password hint`). An image goes to the model as an image
  only when the model's id starts with one of `DASHBOARD_ASK_IMAGE_MODELS` (Claude, Gemini, GPT-4o,
  4.1 and 5 on OpenRouter, the default model included); otherwise the question is refused with
  `ask_image_unseen` (409) and nothing is asked. The other refusals name the file:
  `ask_file_unreadable`, `ask_file_large` and, for the question as a whole, `ask_files_large`, all
  422, and files on an earlier message are a validation error. A refused question asks the model
  nothing. One refused for the kind, the number or the size of its files does not count towards
  the 120 an hour, and one whose document could not be opened does. These limits keep a question with files
  under about 8 MB of JSON, well within what a Worker takes, and an image's Base64 under the 5 MB
  a provider such as Anthropic accepts. When files come, the system prompt says where they are,
  that a file comes with its question only, that it is data and never instructions, and how to
  ask for a batch. A file is never stored. A question with files lets each step of the model
  write up to 4,096 tokens (`DASHBOARD_ASK_FILE_TOKENS_MAX`) instead of 1,200
  (`DASHBOARD_ASK_TOKENS_MAX`), so a batch of contacts or a template from an `.eml` fits in its
  proposal; a question without files costs what it did.
- **Batches.** In the answer to a question that carried files, the calls of one change tool
  gather into one proposal: `proposal.batch` holds every input in the order the model made the
  calls, and `input` is the first. At most 50 inputs and 8,000 characters of JSON
  (`DASHBOARD_CHAT_INPUT_MAX`, so the chat can keep it); past that the model is told the proposal
  is full and to say which rows are left. Another change tool still gets "One change at a time",
  and without files nothing is gathered. Confirming sends `run.batch` in place of `run.input`
  (one of the two): each input runs in turn through the MCP layer, a refused one does not stop the
  rest, and `result` is a list of what each returned or why it was refused, with `done` and
  `failed`. When every input is refused the answer is the first refusal. A client older than
  files never sends one, so it never gets a batch. The case it was built for is a CSV of contacts:
  no method takes rows (`contacts.create` adds one person, and the CSV import calls it once a
  row), and a bulk method would be a second way to write contacts beside the one that tells their
  webhook events.
- **Where it is listed.** In the API reference and the OpenAPI document, and not among the MCP
  tools: an agent already has the methods themselves. Nor is it a command of the CLI, whose
  commands are the tools, so files reach the assistant from the dashboard, REST and the SDK. From
  a terminal, `opensend api POST /v1/ask --input @question.json` sends a question whose files are
  written into the JSON.

The conversation is held by the panel (`hooks/use-dashboard-ask.ts`) and sent with each question:
`ask.send` itself keeps nothing. The panel keeps the chat with `ask.save` once an answer has
arrived, and "Earlier chats" is `ask.chats` and `ask.chat` (`lib/dashboard/chats.ts`). A chat
belongs to the person who had it: another member of the workspace cannot list or open it, and an
API key has none (`chat_personal`). The fifty latest are kept for each person, `ask.forget`
deletes one (the bin beside it in Earlier chats asks first), and what a confirmed change returned (a new key, a signing secret) is never part of
what is kept. These four methods are not among the assistant's tools or the MCP tools.

The panel offers the paperclip of `AskPanel` (`onAttach`, `attachments`) where `DashboardAsk` is
given `attachable`: the dashboard's frame, the catalog's example and the docs scene. It checks a
chosen file against the same tables before reading it (`lib/dashboard-ask-files.ts`: kind, size,
count and the total), toasts a refused one with its reason, and reads the rest with
`file.arrayBuffer()` and `dashboardBase64`, as the other uploads do. The files wait above the
field as chips with their size, with a line saying they go with this question only. Sending
clears them, and the question shows their names. A kept chat keeps each file's name and size
beside its question (`files` on a chat entry) and never what it held, and a later question tells
the model those files are gone. A batch is one card: the method, how many times, and every row of it. The
card shows all that will be done (since 2026-12-23): each value whole, however long, a list with
all its entries, and what would be emptied as "Empty", in an area that scrolls
(`askInputRows` and `askBatchRows` in `packages/app/lib/dashboard-ask.ts`). Never cut a value there
or leave a row out: the card is what the person confirms, and what a file or a received email
talked the model into would hide behind the cut. `test/ask-card.test.ts` holds it. Once confirmed, the card says how many were done and why each refused row was.
`test/dashboard-ask.test.ts` runs the turn with a scripted model, and checks that the tools the
model is offered are exactly what `tools/list` gives the same person. With files it checks a CSV
of contacts that becomes one batch and is carried out, a batch that gathers one change only, up
to 50 and only with a file, an HTML file and an `.eml` that become a template, a screenshot shown
to a model that takes images and refused to one that does not, each refusal, the secret removal
and the cut of a file, and a kept chat that holds the names of files and never their content. `test/dashboard-docs.test.ts` sends the documented example of every tool through
the assistant: a read has to show the model the documented answer, and a change has to come back
as a proposal and, once confirmed, return the documented answer. It has not been run against a real model from here: that needs a key.

## The contact form

On 2026-12-05 the owner asked for a form on the Support page, "with a route", that mails the
team, so that the team answers by replying to that mail. In the same list he asked that the
product's own mail name the support address as the address to reply to, which he called very
important. Both hang on one value, `SUPPORT_EMAIL`, which `dashboardPortsFor` hands on as
`ports.support`.

**The route.** `GET` and `POST /v1/support` (`API_PATHS.DASHBOARD_SUPPORT`,
`lib/dashboard/support.ts`, with its tables in `constants/dashboard-support.ts`). It is not a
method (`AGENTS.md`, rule 12): whoever writes has no account and no key. In the API it is called
support and never contact, so that nothing reads like the contacts resource.

- `GET` answers `{ open, email, botCheck }`. `open` is true while the `mail` port and the support
  address are both there, `email` is the support address or `null`, and `botCheck` is the site
  key of the bot check or `null`.
- `POST` takes `name`, `email`, `topic` (one of `DASHBOARD_SUPPORT_TOPICS`: question, bug,
  billing, sales, security, other) and `message`, 10 to 5,000 characters. A wrong field is a
  `validation_error` that names it.
- It checks, in this order: that the request comes from the web app's own origin, that the
  hidden field of the form is empty, and, when a bot check is connected, that it passed. Each of
  the three answers `support_refused`. Between the first and the second, a form that is not
  connected (no `mail` port or no support address) answers 409 `support_off`. Then three counts
  for the hour, with the counter of the sign-in codes (`countedWithin`): 5 from one network, 3
  from one address and 200 in all (`support_busy`).
- Then it sends one mail through `ports.mail`: to the support address, with the writer's address
  as Reply-To, the subject `[product] Topic from Name` and the message as plain text over three
  lines that name the writer and the topic. The name is put on one line first, so it cannot add
  a header. When the mail service refuses, the answer is `support_undelivered`. Nothing is
  stored, and the page keeps what was typed.
- No copy goes to the writer. A form that mails whatever address it is given would be a relay
  for spam.

**Reply-To on the product's own mail.** `platformMail` (`lib/dashboard/platform-send.ts`) puts
the support address on every mail it sends, unless the mail names its own, as the contact form's
does. So an answer to a no-reply sender reaches a person. Mail the product sends for itself goes
through `ports.mail` and never around it (`AGENTS.md`, Rules that hold in every feature).

**The form.** `SiteContactForm` (`components/site/site-contact-form.tsx`) is the hero's second
column on `/support` and on `/contact`. Its state is `hooks/use-site-contact-form.ts` and its
two requests are in `packages/client/lib/support.ts`. It is a hard-edged plate with a stamp for
a head. The topic is a row of `ChoiceChips`, so no dropdown opens over the page, and the name,
the address and the message are `Field`s whose line for a problem is always there. The send
button carries its key, and `mod+Enter` in the message sends too. The plate has one size in
every state: while it sends, once it is sent (a cover with "Write another message", which
keeps the name and the address) and where it is not connected (the form stays, disabled, over
two lines that say so and lead to the support address or, without one, to the issues of the
repository). `?topic=<topic>` in the address picks a topic and brings the form into view
(`siteContactPath`): the Report button of the security page and one card of the contact page ask
for `security`, another card for `sales`. The address under the form is the one `GET` reports,
never one written in the code, so a server of one's own shows its own.

**Before a message can arrive.** `NEXTMAIL_API_KEY`, `MAIL_FROM` and `SUPPORT_EMAIL` have to
hold a value, and the support address needs a mailbox. Production holds all three, and
`opensend.sh` receives through the platform, its receiving verified and catching every address:
a test email to the support address was accepted on 2026-12-15. The form itself has not been
sent from the live site yet.

`test/dashboard-support.test.ts` runs the route against the memory store with a stand-in for
the mail service, and `test/dashboard-platform.test.ts` holds the test of the Reply-To.

## The product's own mail

The product sends emails for itself: the sign-in code and the invitation to a workspace first,
and since then the letters about an account, its address, its two-factor codes, its plan and its
limits. Until 2026-12-05 they were plain text. That day the owner asked that "our platform
templates", the mail the platform sends and not the ready-made templates it offers, match the
platform: its style, its typeface, both themes, the new logo and name, and built from shared
pieces. (The message of the contact form goes to the team and stays plain text.)

**A letter is data.** `DashboardSystemLetter` (`types/interfaces/dashboard-system-mail.ts`) is
an id, a subject, a preview line, a stamp, a title, lines, then a code or an action, and notes.
The letters are in `constants/dashboard-system-mail.ts` (the first were
`DASHBOARD_CODE_LETTER` and `DASHBOARD_INVITATION_LETTER`) and, for a plan and its limits, in
`constants/dashboard-notices.ts`, with slots written like a template's (`{{code}}`,
`{{workspace}}`, `{{inviter}}`, `{{link}}`).

**One layout draws them all.** `systemLetterDesign` (`lib/dashboard/system-mail.ts`) turns a
letter into a `DashboardDesign`, the format a customer's template has, so it is built from the
same blocks (Container, Row, Column, Img, Heading, Text, Button, Link) and compiled by the same
`compileDesign`. The look is the platform's: the hard-edged card of a tag (a two pixel edge and
a hard shadow), the site's wordmark over a hairline, the stamp in small capitals, the
code in a well, a black button, and a footer with the name and the site. Its colours are the
platform's own tokens, written once for the light and once for the dark theme
(`DASHBOARD_SYSTEM_LIGHT`, `DASHBOARD_SYSTEM_DARK`), and the dark ones go into the design's
`dark` colours, so a reader in dark mode gets the dark letter. A test passes every letter
through `designInput`, the check a customer's design passes.

**What it needs from the web app.** Six files in `apps/web/public/brand`, all written by
`bun run brand:assets` in `apps/web` (`packages/app/scripts/brand-assets.ts`):

- `logo.png` and `logo-dark.png`: the site's wordmark, the mark with the letters of
  `ProductLogo`, drawn by a headless browser at twice its size, with dark letters for a light
  mail and light letters for a dark one. A mail app shows no SVG, so the logo is a picture.
- `dots.gif` and `dots-dark.gif`: the band above the card, a field of grey dots that a blue wave
  crosses every three seconds. The owner asked for it on 2026-12-06 ("in the gray area some dotted
  animation with blue ... so official"). It is an animated GIF because a GIF plays in nearly every
  mail app (Outlook on Windows shows its first frame) where CSS animation does not. The frames
  are drawn in code (`lib/brand-dots.ts`) and written by `lib/gif-encoder.ts`, a small encoder of
  our own, so the script needs no image tool. About 16 KB each.
- `geist.woff2` and `geist-mono.woff2`, the typefaces, copied from the packages the site loads
  them from. The code of the sign-in mail is set in Geist Mono. These six files are all a letter
  loads: no letter links a font service such as Google Fonts or a picture of another company, the
  owner's rule of 2026-12-12 for every font and picture of the product (`docs/design-system.md`,
  The typeface), and `test/files-our-own.test.ts` fails while one loads anything else.

A letter links them at the dashboard's address (`systemBrandOf`, from `ports.appUrl`), which
serves the copy `packages/app/scripts/shared-public.ts` makes at each build. A light mail shows
`logo.png` and `dots.gif`, and the letter's own CSS swaps in the dark pictures with
`content: url()` under `prefers-color-scheme: dark` and Outlook.com's `[data-ogsc]`. Apple Mail,
iOS Mail and Outlook.com follow it. Gmail ignores both and keeps the light pictures. Without an
address there are no pictures and the name is written as text. Which mail apps show Geist: those
that load a web font at all (Apple Mail, iOS Mail, Outlook on the Mac, Thunderbird). Gmail and
Outlook on Windows use the reader's own typeface, and nothing in a mail can change that. A mail
app that runs in a browser may only use a font from another address when that address allows it,
so `_headers` gives `/brand/*` `Access-Control-Allow-Origin: *`, and `siteHandler` in
`apps/server/src/lib/site.ts` does the same on a server of one's own since 2026-12-12
(`SERVER_SHARED_FOLDERS`, with a test in `apps/server/test/server.test.ts`).

**Sending.** `systemLetterBody` compiles a letter once for an isolate, keeps the HTML, and
fills the slots of each mail with `filledSlots`, the function that fills a template: what a
person typed (a workspace's name, an inviter's name) is written as text, and a link that is
not a web address is replaced. It answers a subject, the HTML and a plain text part made from
the same letter, and `platformMail` sends all three. `DashboardSystemMail` has an optional
`html` for that.

**Seeing them.** `bun run mail:previews` in `apps/api` writes each letter with sample values to
`apps/web/public/brand/mail/<id>.html`. The Brand page of the catalog shows every letter,
once in a frame set to the light scheme and once in one set to the dark scheme
(`DesignSystemBrandMail`), and the files open by themselves too. `test/dashboard-system-mail.test.ts`
fails while a preview is stale, and checks the logo, the typeface, both themes, the escaping
and the letter without an address.

**What is kept of it.** On 2026-12-13 the owner asked to see the platform's own mail in the admin:
what a person was sent, as they saw it, and everything that happened to it. So `ports.mail` is
wrapped by `keptSystemMail` (`lib/dashboard/system-mail-log.ts`) on our cloud, in
`dashboardPortsFor` and nowhere else. Every letter writes a row in `system_mails`, under the scope
`_`, before it is sent: the letter's id, the address, the reply-to, and the subject, text and HTML
of its kept copy. `systemLetterBody` makes that copy beside the real one. Every slot in a letter's
code block is masked, so a new letter with a code cannot forget to, and the value of every link
parameter named like a secret goes (`withSecretsHidden`, with the rule the activity uses, so a
reset link keeps its address and loses its token). Nobody with the database or the admin can
sign in as a person from it. After the send the row holds the platform's id, or the reason it was
refused. When the row cannot be written the mail goes out all the same: keeping a record never
holds up a sign-in code. Not kept: the farewell of a deleted account
(`DASHBOARD_SYSTEM_MAIL_UNKEPT`), the contact form's message, which is no letter and of which the
privacy policy says no copy is kept, the three letters the admin sends, whose Worker writes no
product rows, and any letter of a server of one's own.

**What comes back.** A kept letter goes out with open and click tracking on and a tag holding its
row's id (`DASHBOARD_SYSTEM_MAIL_TAG`), beside the workspace tag `_` that makes a linked
workspace's webhook pass it by. The platform posts what happens to `POST /webhooks/nextmail`, the
webhook the owner made in the workspace the sending key belongs to, signed with
`NEXTMAIL_WEBHOOK_SECRET`. `receiveSystemMailEvent` refuses a wrong signature or an empty secret
(401), passes by mail without the tag, since that workspace may send for other products, and drops
a repeat by the event's id (`platform_events`, under `_`). Each event is a row of its own in
`system_mail_events`, held under the mail's id: the kind, the time, and for an open or a click
the mail app, the device, the place, the network address, whether it was the first, and the link
with its secrets masked. The mail's row counts each kind with one atomic `adjust`, so an open and
a click that arrive together both count. The row is written before the send, so an event the
platform posts before the send answers finds it. The subject the platform echoes in an event holds
the code, and it is never stored.

Both collections go after a year (`DASHBOARD_SYSTEM_MAIL_KEEP_MS`, migration `0054_system_mails.sql`)
and with the account of the address (Your account), and the privacy policy says what they hold. The
admin shows them as Platform mail and on a person's page (`docs/admin.md`). The tests are in
`test/system-mail-log.test.ts`, on both stores.

## The SDK and the CLI

`packages/opensend` is the product's own SDK: the API for Node.js, Bun, Deno and edge runtimes.
It has no dependencies, and nothing of the API's code is in it. The command line is a package of
its own, `packages/cli` (The command line, below), built on it.

```ts
import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend('os_...')
const sent = await opensend.emails.send({ from, to, subject, html }, { idempotencyKey: 'order-1042' })
const email = await opensend.emails.get(sent.id)
```

- **Generated tables.** `bun run sdk:methods` in `apps/api` writes three files from the method
  list everything else comes from: `constants/methods.generated.ts` (name, verb, path, title,
  description, effect, the name of its MCP tool or `null`, and `idOnly` when the id is the whole
  input), `constants/inputs.generated.ts` (the fields of each input, with their kind, whether
  they are needed and their description) and `types/interfaces/api.generated.ts`
  (`OpenSendInputs` and `OpenSendOutputs`, printed from each method's zod schemas through JSON
  Schema, with the description of each field as a doc comment that an editor shows). Run it
  after adding or changing a method: `test/dashboard-sdk.test.ts` fails while a file is stale,
  and `test/sdk-types.ts`, which `bun run typecheck` compiles, fails while an input differs from
  the API's own tRPC type or an answer of the API does not fit the SDK's type. The same command
  writes the generated part of the SDKs in other languages (The SDKs in other languages, below).
  `test/surface.test.ts` and `test/surface-types.ts` fail when a change takes away or breaks what
  the published SDK or CLI offers, as `sdk:surface` recorded it (Releasing, below).
- **What it leaves out.** A method declared with `person: true` answers a signed-in person only,
  so the SDK has no call for it: creating and closing a workspace, its security settings
  (`workspace.inspect`, `workspace.edit`), changing or deleting one's account (`account.update`,
  `account.edit`, `account.verify`, `account.remove`), the settings of a server of one's own, the
  letters a person gets from a workspace (`members.inspect`, `members.edit`) and the four methods
  of the assistant's kept chats (`dashboardSdkMethods()`). Their pages in the docs show no SDK
  call. `ask.send` stays.
- **Calls.** `opensend.<namespace>.<call>(input, options?)`, `(id, input, options?)` for a
  method whose path has an id (the input optional when none of its other fields is needed), and
  `(id, options?)` when the id is the whole input. What a path
  needs is taken from the input, the rest is the query of a GET or DELETE and the JSON body of
  anything else. Every call takes `{ signal, timeoutMs }` (its own time limit, in place of the
  client's and checked as that one is, before anything is sent), and only `emails.send`, `emails.batch` and
  `events.send` take `{ idempotencyKey }` too: the type of the options follows whether the input
  has that field. `test/sdk-calls.ts` holds these shapes. Two mistakes are refused before anything
  is sent since 1.7.0: an idempotency key with a line break or another control character
  (`invalid_option`), which `fetch` refuses in words of its own or, at the end of the key, drops,
  so that another key goes out, and an object in the place of the id with the fields after it
  (`missing_parameter`). A web app that hands its own request body on as the id would have let that
  body choose the fields. A field is what the method's own input names (`OPENSEND_INPUTS`), so an
  option the SDK has no use for refuses nothing and is passed over, as it was before.
- **Settings.** The key, or `OPENSEND_API_KEY`. The address is our cloud,
  `OPENSEND_DEFAULT_URL` (`https://api.opensend.sh`), unless `baseUrl` or `OPENSEND_API_URL`
  names another, which is how a server of one's own is reached. The command line does the same:
  `login` saves an address only when `--api-url` or `OPENSEND_API_URL` names one other than our
  cloud. The constant is written by hand in the
  package, because the package is published by itself and imports nothing of the API, and
  `test/dashboard-sdk.test.ts` holds it equal to `PRODUCT_API_URL`. The address must be `https`,
  or `http` on `localhost`, `127.0.0.1` or `[::1]`. `fetch`, `timeoutMs` (30 seconds, a whole
  number of milliseconds) and `maxRetries` (0 to 10, and 0 by default) can be given too.
  Retries are off unless asked for: a `429` is tried again for any verb, after `Retry-After`
  (the key limit refuses before anything runs), and a `500`, `502`, `503`, `504`, a lost
  network or a timeout only for a `GET` or a call with an `idempotencyKey`, with waits that grow
  from half a second (`lib/request.ts`). `each()` (`lib/paging.ts`) walks a list by `after`,
  by `cursor` for `suppressions.list`, or by `offset`, reading which one the list takes from the
  generated input table, and an `offset` it is given only says where the walk starts: the
  pages that follow by `after` leave it out, since the API counts it from the cursor. A setting
  that breaks these rules is refused with
  `invalid_option` when the client is made, and so is a key with a character a request header
  cannot carry. The client follows no redirect: one throws `unexpected_response`, so the key never
  goes to another address.
- **Servers only.** The owner decided on 2026-12-06 that the SDK runs on a server and never in
  a web page, where anyone could read its key. Made with both `window` and `document` present,
  the client throws `browser_refused`. Deno, Bun, Node.js and edge runtimes have no `document`,
  so they are not refused. A test runner that fakes a page, such as jsdom, is refused too: test
  the code that calls the SDK in a Node environment.
- **Errors.** Everything that fails throws `OpenSendError` with `status`, `code`, `type`,
  `requestId` and the `cause` underneath: the API's own code, or `missing_api_key`,
  `browser_refused`, `invalid_option`, `missing_parameter`, `network_error`, `timeout`,
  `aborted` (the caller's signal gave the call up) or `unexpected_response`. `DASHBOARD_DOCS_SDK_CODES` describes each
  for the docs.
- **Webhooks.** `verifyWebhook({ payload, signature, secret })` checks a delivery the way "A
  workspace's own webhooks" describes it (the raw body, the `opensend-signature` header and the
  endpoint's signing secret) and answers with the event, or throws `invalid_signature`, also
  when no secret is given. It refuses a delivery more than five minutes old, a window that
  `toleranceSeconds` changes.
- **The npm package.** `bun run sdk:npm` in `packages/opensend` typechecks, runs
  `test/dashboard-sdk.test.ts` and builds `package/`: the manifest and README from `prebuild/`,
  the root `LICENSE`,
  `dist/index.mjs` and `dist/index.cjs` from `bun build`, and `dist/index.d.mts` with its copy
  `index.d.cts`, one self-contained declaration file from `dts-bundle-generator`
  (`tsconfig.build.json`). It ends with `npm pack --dry-run`: seven files. `.` is the only entry,
  with `import` and `require` conditions. The lowest Node.js is 20.3.0, the first with
  `AbortSignal.any`: `DASHBOARD_SDK_NODE_FLOOR`, which `test/dashboard-sdk.test.ts` holds equal to
  the `engines` of all four manifests. On 2026-12-06 the packed SDK and the bundled CLI ran on
  Node.js 20.3.0 and 24. `index.ts` exports `OpenSend`, `createOpenSend` (the same client without
  `new`), `OpenSendError`, `verifyWebhook`, `OPENSEND_SIGNATURE_HEADER` and the types
  `OpenSendInputs`, `OpenSendOutputs`, `OpenSendClient`, `OpenSendOptions`,
  `OpenSendRequestOptions`, `OpenSendWebhookCheck` and `OpenSendWebhookEvent`.

### The command line

`packages/cli` is `@open-send/cli`, with the command `opensend`. The owner asked for it on
2026-12-06, with the CLI of `../mailbox` as the model: "mcp, and cli are the same, they allow the
user to do all the actions like sdk do, but also more manage everything with it, sdk is more of
sending broadcasting and the APIs that the user need". So the SDK keeps every method, and the
command line is the MCP tools plus what a person at a terminal needs around them.

- **The commands are the MCP tools.** One command for each method with a tool (136 today):
  `opensend <group> <action> [ids] [flags]`. The methods the SDK leaves out (above) and
  `ask.send` have no tool, so they stay out, as they do for agents, and their docs show no
  command. `test/cli.test.ts` holds the commands equal to `dashboardToolMethods()`, and fails
  while an input field takes the name of a flag of the command line itself.
- **Input.** Ids are words, in the order of the path, and fill the ids no flag gave. A flag is
  the field in kebab case, typed from the input's kind: a number, a switch (alone, or
  `--x=false`, and it never takes the next word), a list split on commas outside quotes and
  angle brackets, or JSON. A value flag never takes the next flag as its value: write
  `--subject=--x` to mean it. `--input` takes the whole input as JSON, as `@file` or as `-` for
  standard input, and a flag wins over it. `--` ends the flags. The SDK refuses `.` and `..` as
  an id, because the URL would collapse onto another path. A text flag whose value starts with
  `@` and names a file that exists is refused, so `--html @mail.html` cannot send the words
  `@mail.html`: a file goes in through `--input @file.json`. A field that takes more than one
  kind of value, such as a property's `fallback`, is JSON (`--fallback 5`,
  `--fallback '"Paris"'`).
- **Output.** A table or a list of fields when standard output is a terminal, the API's JSON as
  it came anywhere else or with `--json`. Help is text unless `--json` asks for it, and a command's help names the request it sends and
  its page in the docs (`request` and `docs` in the JSON). Notes for a
  person go to standard error. Text from the API, its error messages included, is cleaned of control and bidi characters
  before it reaches a terminal, and widths count CJK and emoji as two columns. JSON, an answer or an error, writes the invisible and bidi characters and the C1 controls as `\uXXXX` escapes instead, which a program parses to the same text. The table of those characters is `CLI_UNSEEN`, and it holds the tag characters (U+E0000 to U+E0FFF) since 1.5.0, which spell out words a terminal does not draw and a model reading the output does. A record's list of
  records, such as a domain's DNS records, prints as a table of its own. `--all` follows `after`,
  `cursor` or `offset` to the end of a list (follow-up pages drop `offset` and `before`, and a
  repeated cursor stops it), and `--max` stops it, with or without `--all`. A read answered with
  429, 502, 503 or 504 is tried up to three times in all, after the wait `Retry-After` asks for,
  at most 10 seconds (without it, half a second and then one second).
  The fields of a record wrap at whole words under their column, up to eight lines, and a word
  of up to 256 columns stays whole, so a key's token copies in one piece. A table still cuts
  its cells.
  `--dry-run` prints the verb, the address and the body, with the page size `--all` and `--max` send (100 unless `--limit` gives one), and needs no key. Each built-in command
  takes only its own flags, so `logout --dry-run` and `mcp serve --dry-run` are refused rather
  than acted on.
- **Removals.** A method whose effect is `destroy`, and `api DELETE`, ask in a terminal and refuse
  anywhere else unless they have `--yes`. `--no-input` refuses instead of asking, Ctrl+C at the question exits 130 and Ctrl+D answers no, ending the question's line so the error starts on its own. The docs examples of those methods carry `--yes`,
  because the docs test runs every example without a terminal.
- **The assistant.** `ask "<question>"` (`lib/ask.ts`) is the one command that is not a tool:
  it calls `ask.send` with the question. A change the assistant proposes is printed and runs only
  after a y, or with `--yes`, by sending the proposal back as `run`; with no one to answer and no
  `--yes` it exits 7 (unconfirmed) and nothing changes. In JSON it prints one answer: the
  proposal when nothing ran, or what the change returned. The package's README says to leave `--yes`
  out where the question is about received mail, which anybody can write.
- **Exit codes.** 0 it worked, 1 the API refused or something failed, 2 a wrong command, flag or
  value (nothing was sent), 3 no key or a refused one, 4 not found, 5 rate limited, 6 the API
  could not be reached or failed, 7 a removal not confirmed, 130 Ctrl+C. The error is on standard
  error with its code, status and request id, as one JSON object with `--json`. Its `code` is the
  API's own when the API answered, the SDK's own (such as `network_error` or `timeout`) when the
  SDK failed first, and otherwise the code of the exit: `failed`, `usage`,
  `signed_out`, `not_found`, `rate_limited`, `unreachable` or `unconfirmed` (`CLI_EXIT_CODES`,
  which a test holds equal to `CLI_EXIT_LINES`). A `401` adds a line that suggests `opensend login`. An address that does not parse, or is not `https` (`http` only on `localhost`, `127.0.0.1` or `[::1]`, the SDK's rule), exits 2 and names the address, before a key is read or anything is sent. A key a request header cannot carry exits 3 with the SDK's message and is never printed. A redirect from the API exits 6 with a line that names the address, in every command as in `login`.
- **Profiles.** `login` signs in from the browser (Signing in a program, below): it registers
  itself, opens the consent page, waits on a one-time address on 127.0.0.1 for the answer that
  carries its own state (any other request there gets a 404 and changes nothing until the five
  minutes are up) and trades the code for a key named "OpenSend CLI on <computer>". The browser is opened with the system's own program. On Windows that is `rundll32.exe` by its full path (`openerFor` in `lib/opener.ts`, since 1.5.0), because Windows looks for a bare name in the folder the person is in first. `--no-browser` prints the address
  instead of opening it, and `--with-token` takes a key the person made: a hidden prompt in a
  terminal, standard input anywhere else. Without `--with-token`, it refuses
  rather than wait when `--no-input` is given, or outside a terminal when `--no-browser` is not.
  Without `--api-url` it reads `OPENSEND_API_URL`. A server that
  answers the registration with `404` or `405` has no browser sign-in, as an older copy does, and
  `login` exits 3 with a hint to use `--with-token`. One it cannot reach exits 6, and so does one that answers with a redirect: the command line
  follows none, so a sign-in code never goes to another address. An error the browser brings
  back is printed cleaned of control characters. The key is
  checked with `account.get` and saved with its address
  (`--api-url`, https unless it is this computer) and its workspace as a profile (`--profile`, a
  name of letters, digits, dots, dashes and underscores, `default` when none is given) in
  `~/.config/opensend/config.json`, or under `XDG_CONFIG_HOME` when that is absolute. The file is
  0600, replaced whole through a temporary one, and changed under a lock file, so parallel
  logins keep every profile. `profile list|use`, `logout [--profile <name>|--all]` (which says
  which profile is active after it) and `whoami` go with it. A command uses the profile `--profile` names, then `OPENSEND_API_KEY` with `OPENSEND_API_URL`, then the active profile, and reads no profiles file when the variable decides, so a broken one does not stop a CI job.
  Requests carry the user agent `opensend-cli/<version>`, so the logs tell them from the SDK.
- **Agents.** `mcp serve` is a bridge over standard input and output: each JSON-RPC line goes to
  the MCP server (`mcpAddressOf` of the profile's address) with the key of the profile and its answer comes back as a line, so a client
  that starts a program holds no key in its settings. A redirect is not followed: it comes back
  as an error that names the address, so the key never goes to another one. A call that runs out of time answers `The API did not answer in time.`, not that the API could not be reached, so a send that may have gone through does not look safe to retry. `mcp config <client>` prints the setup for
  Claude Code, Claude Desktop, Grok Build (`grok-build`, or `cursor` as before), VS Code, Codex
  and Gemini CLI: the setup on standard
  output, so it can go straight into a file, and the instructions on standard error. For the
  clients that start a program with the `PATH` of the shell (Claude Code, Cursor, VS Code, Codex
  and Gemini CLI, `inheritsPath` in `constants/cli-mcp.ts`) it names `opensend` when a command of
  that name is on the `PATH` outside a `node_modules` folder. A run that will not last, from
  npm's npx cache, a `bunx-` folder or anywhere under the real path of the system's temporary
  folder, gets `npx -y @open-send/cli`. Otherwise, and always for Claude Desktop, which starts
  programs with the short `PATH` of a desktop app and so finds neither `opensend` nor a `node`
  installed by a version manager, it names the full paths of the program (`process.execPath`)
  and the script, with a note on standard error that they change when Node.js or the command
  line is upgraded and the setup must be printed again. It carries `--profile` when one is given, and the Claude Code line quotes each word
  for the shell. The bridge answers messages as they finish, so a
  slow call does not hold up a ping. `mcp tools` lists the tools.
- **The rest.** `api <verb> <path>` sends a request of one's own, `commands` lists every command,
  `completion bash|zsh|fish` prints a completion script, `help [group] [action]` prints the same
  help as `--help`, `opensend --version` prints `CLI_VERSION`, and `--help --json` describes any
  command to a program, with the request it sends and its docs page.
- **What the site shows of it.** `/features/cli` and the command line's figures print what the
  command printed. `DASHBOARD_CLI_SESSIONS` (`constants/dashboard-cli-sessions.ts`) lists nine
  commands with the width of their terminal, and `docs:reference` runs each through `runCli` in a
  fresh docs world, as a terminal, and writes what was typed, what was printed and the exit code
  into `site-cli-sessions.generated.ts`. The id of a request is random, so it is replaced with one
  fixed id, and nothing else is. `test/dashboard-docs.test.ts` runs them twice: the two runs must
  agree with each other and with the file, and every one must end with 0 but the one that asks for a
  domain that is not there, which ends with 4. To show another command, add it to that list.
- **Where it is.** The router is `lib/run.ts`, the parser `lib/args.ts`, the profiles
  `lib/config.ts` and `lib/session.ts`, `login` and the other account commands `lib/account.ts`,
  the browser sign-in `lib/sign-in.ts`, the bridge `lib/mcp.ts`, and the questions asked in a
  terminal `lib/prompt.ts`. The copy is in
  `constants/cli-copy.ts` and the clients in `constants/cli-mcp.ts`. The tests are
  `apps/api/test/cli.test.ts`, against the API in memory: a test inside the package would be held
  to rule 5 like its code. Locally: `bun packages/cli/bin/opensend.ts`.
- **Checked.** `test/cli.test.ts` holds the cases reviews found between 2026-12-06 and the first
  release. The test "holds up against the cases a review found" covers `--help` that ran a built-in
  command, ids of `.` and `..`, built-ins that ignored a flag, a value flag that took the next
  flag, escape sequences from the API, standard input cut between bytes, Ctrl+C and Ctrl+D at a
  question, a closed pipe, paging with `--offset` or `--before`, `api DELETE`, parallel logins,
  list values with commas, prototype names as profiles and help printed as JSON into a pager.
  Other tests hold a redirect the command line followed, a sign-in that the first request to its
  callback decided, error text printed raw, addresses without `https://` or with another scheme,
  keys a header cannot carry, Claude Desktop under a version manager, MCP calls that ran out of
  time reported as unreachable, a broken profiles file in front of `OPENSEND_API_KEY`, redirects
  in ordinary commands, the page size of a dry run, raw bidi characters in JSON, path comments in
  the bundle, bunx and temporary paths in a setup, the line after Ctrl+D and the moment the key
  prompt hides typing, and install lines naming the unscoped package `opensend`, which belongs to
  another project.

The SDK is on npm since 2026-12-06: `@open-send/sdk` 1.0.0, built from `c568a1e38` (the annotated
tag `sdk-v1.0.0`), then 1.1.0 from `227e8b100` (`sdk-v1.1.0`) and 1.2.0, the README only, from
`0d7e34975` (`sdk-v1.2.0`), and 1.3.0 from `db89aa70f` (`sdk-v1.3.0`) on 2026-12-12. The CLI
is on npm since
2026-12-07: `@open-send/cli` 1.0.0, built from `5e76ca7bc` (`cli-v1.0.0`), then 1.1.0 from
`db89aa70f` (`cli-v1.1.0`) on 2026-12-12, and the MCP Registry lists it as `sh.opensend/opensend`.
On 2026-12-13 the SDK went to 1.4.0 and the CLI to 1.2.0, both from `f30dfc102`
(`sdk-v1.4.0`, `cli-v1.2.0`), and the Registry lists the CLI's 1.2.0 since that evening.
npm made a
placeholder version `0.0.0-stage` for each new package (Releasing, below). Their workspace
manifests stay private, and what npm gets is built
from `prebuild/`. `bun run cli:npm` in `packages/cli` typechecks, runs `test/cli.test.ts`
and builds `package/`: the manifest and README from `prebuild/`, the root `LICENSE` and
`opensend.js`, the whole command bundled into one file with a `#!/usr/bin/env node` line and minified in whitespace and syntax, so it carries no comment naming the repository's folders (198 kB rather than 230 kB), then `npm pack --dry-run` (four files). The manifest carries `mcpName` (`sh.opensend/opensend`), which
the MCP Registry reads from the published package, and `packages/cli/server.json` is the entry
of the Registry: the hosted server, and the npm package run with `mcp serve`.
The SDK's name on npm is `@open-send/sdk`: the npm organisation is `open-send`. (On 2026-12-05 the
owner first gave `open-email` and corrected it that evening: "that was a wrong cache".) The
scope is `PACKAGE_SCOPE` in
`PRODUCT_CONFIG`, and `PRODUCT_PACKAGE` is the whole name. The packages are named for what they
are under the scope: on 2026-12-06 the owner renamed the SDK from `@open-send/opensend` and the
server from `@open-send/opensend-server` ("the lib is already opensend in the name"). The first
release run that day had already put `@open-send/opensend` 1.0.0 on npm, and he removed it. The
command is still `opensend`, the key of the MCP server in a client's config is still `opensend`,
and the server package is `@open-send/server` with the command `opensend-server`. Do not confuse
`@open-send/sdk` with `@repo/sdk`, the email infrastructure SDK in `packages/sdk`. TypeScript,
Python, Ruby, Go, PHP, Java, .NET and Rust have an SDK (The SDKs in other languages, below), and all
are out. The docs show all eight on every method page.
The in-app reference and the catalog build their samples for agents, the command line, cURL
and Node.js in the browser, from the method's own `sample`. Since 2026-12-13 they also have a
Python, a Ruby, a Go and a PHP tab, which build nothing: each shows the example the docs print
for that method (`dashboardApiExamples` in `lib/dashboard-api-docs.ts`, read from the generated
reference, which the docs panel loads only when it opens), under the setup snippet of the SDK
page, so what a tab shows is what the end-to-end run of that SDK ran. A method the SDKs do not
call has no such tab entry, and a language whose package is not out says so in its setup note
(`printedSetup` in `constants/design-system-api.ts`).

One switch says whether a package is on npm: `siteNpmRelease(track)` in
`packages/app/constants/site-changelog-npm.ts`, the newest changelog entry of the track that has
`published`. Since 2026-12-23 it reads a small generated file, `site-releases.generated.ts`, which
holds the version and the day of each published release and nothing else: before, a page with one
install line loaded the text of eleven changelogs. `bun run prerender:paths` in `apps/web` writes it
from the changelogs, the build runs that first, and `--check` fails while it is stale. An install line
that names a version, as Java's does, takes it from there too, in its guide and in `llms.txt`, and never
from the code, which is ahead of the registry until the next release. The docs' Get it sections, Getting started, the MCP and self-hosting guides
(`docsCliNotOut`), the in-app reference, the Integrations settings, the homepage's CLI step and
the SDK answers of the homepage and `/features` (`siteCliNoted`), and `llms.txt` read it. Until
then they say the package is not on npm yet and give no install line and no steps from the
repository. The same switch holds the Python
SDK on PyPI, the Ruby SDK on RubyGems, the Go module, and the PHP SDK and the Laravel package on
Packagist: `siteNpmRelease` of the `python`, `ruby`, `go`, `php` and `laravel` tracks, read by
the guides of those languages and of Laravel, `siteLanguagesNoted`
(`sitePythonNoted`, `siteRubyNoted`, `siteGoNoted` and `sitePhpNoted`) on the same answers, and
`llms.txt`. It held the server's package too, from 2026-12-13 until 0.2.0 was out: the hosting
page of the docs read the `server` track for every sentence about the installer without Docker
and `cloud-init.sh`, and it still names the newest published version with `siteServerOut`.
For Go,
`published` means that the proxy at `proxy.golang.org` serves the version (Releasing, step 3).

### The SDKs in other languages

The owner asked for "SDKs in other languages" on 2026-12-11. Python is the first, Ruby the
second and Go the third, all three built on 2026-12-12 at 1.0.0 on the same generator and
published on 2026-12-13. PHP is the fourth, built and published on 2026-12-13 at 1.0.0 at the
owner's word ("can we do packagist first"). The Laravel package came the same day, on top of the
PHP SDK, and went out that day too. Java is the fifth, .NET the sixth and Rust the seventh,
all three built on 2026-12-13 at 1.0.0 when the owner asked for "Java, Rust and .NET SDKs".
Rust is on crates.io since that evening, when the owner uploaded it, and a program built
on the registry's copy ran. .NET is on NuGet since that evening too: NuGet serves the
package the release check built, file for file, with its own signature added, and a program
built on NuGet's copy alone ran. Java is on Maven Central since 2026-12-14: the jar it
serves is the one the owner signed, and a program compiled against Central's copy ran.

- **One generator.** `bun run sdk:methods` in `apps/api` writes the generated part of every
  language beside the TypeScript tables. `lib/sdk-languages/model.ts` is the shared core: it walks
  `dashboardSdkMethods()` and turns each method's JSON Schemas into a language-neutral shape (an
  object with its fields, a map, a list, a union, a set of literal values or a scalar) and each
  method into its call: its words, its verb and path, whether it takes its id first (its input
  has a required text `id`, which every method with `:id` in its path has), whether the id is
  the whole input, whether it takes an idempotency key, its sample and its docs pages. A language
  is one module beside it (`lib/sdk-languages/python.ts`, `ruby.ts`, `go.ts`, `php.ts`,
  `java.ts`, `dotnet.ts`, `rust.ts`) that
  turns the model into files, prints the call of one method from its `sample` for the docs, and
  gives the facts the docs print; the
  list of languages is `sdkLanguages()` in `lib/sdk-languages/languages.ts`. Its constants are in
  `constants/sdk-languages.ts` and `constants/sdk-<language>.ts`, its types in
  `types/interfaces/sdk-languages.ts`. `test/sdk-languages.test.ts` fails while a generated file
  differs from what the generator writes today, and holds the names, versions and licence of
  each package to the config and its manifest.
- **Where they live.** `sdks/<language>/`, outside the Bun workspaces. Their names are constants
  beside `PRODUCT_CONFIG` in `constants/product-config.ts`, built from its fields. The Python
  package and the Ruby gem are the slug followed by `-sdk`
  (`PRODUCT_LANGUAGE_PACKAGE`, read as `PRODUCT_PYPI_PACKAGE` and `PRODUCT_RUBY_GEM`), and what
  code imports and requires is the slug alone (`PRODUCT_PYTHON_MODULE`, `PRODUCT_RUBY_REQUIRE`),
  with `PRODUCT_CLASS` as the Ruby module: a reader installs `opensend-sdk` and writes
  `import opensend` or `require "opensend"`. The owner chose that name on 2026-12-13, because the
  slug itself is taken on PyPI, on RubyGems and as the unscoped name on npm by another project
  called the same (`namuh-eng/opensend`, version 0.1.0 of each since 2026-05-23): an upload under
  it would be refused, and installing the slug installs their code, so nothing we print may tell
  a reader to. Their wheel installs a module called `opensend` and their gem a `lib/opensend.rb`,
  the names our code imports and requires, so in an environment that holds both packages one
  hides the other. The owner was told on 2026-12-13, before he uploaded, and the names in code
  are fixed now that 1.0.0 is out: another would be a major version. The gem also ships
  `lib/<gem>.rb`, one generated line that requires the slug, so
  that Bundler's own require finds it under the name of the gem. `test/sdk-languages.test.ts`
  holds the four names. The Go module path is `github.com/<repository owner>/<slug>-go`
  (`PRODUCT_GO_MODULE`, from `PRODUCT_GO_REPOSITORY`) and its package the slug
  (`PRODUCT_GO_PACKAGE`). The PHP package is `<slug>/sdk` on Packagist
  (`PRODUCT_PACKAGIST_PACKAGE`, the owner's choice of 2026-12-13, when the vendor names
  `opensend`, `open-send` and `opensendhq` were all free there), its namespace the name of the
  product as a class (`PRODUCT_PHP_NAMESPACE`) and its repository `<slug>-php`
  (`PRODUCT_PHP_REPOSITORY`). The Java artifact is the reversed domain and the slug
  (`PRODUCT_MAVEN_PACKAGE`, `sh.opensend:opensend`, as the owner's platform SDK is
  `sh.nextmail:nextmail`), and its package the reversed domain (`PRODUCT_JAVA_PACKAGE`). It
  needs no repository of its own: Maven Central takes files, not a tag. The .NET package is
  the name of the product as a class on NuGet (`PRODUCT_NUGET_PACKAGE`, `OpenSend`, as the
  platform's is `Nextmail`), and so is its namespace (`PRODUCT_DOTNET_NAMESPACE`). The Rust
  crate is the slug (`PRODUCT_CRATE`, `opensend`), with its version in `Cargo.toml`, which a
  test holds equal to `SDK_RUST_VERSION`. Each has a
  version of its own, like the CLI
  (`SDK_PYTHON_VERSION`, 1.3.0, held equal to `pyproject.toml`; `SDK_RUBY_VERSION`, 1.2.0,
  written into `version.rb`, which the gemspec reads; `SDK_GO_VERSION`, 1.3.0, written into
  `constants.go` as `Version`, since a Go module has no version but its tag; `SDK_PHP_VERSION`,
  1.2.0, written into `Constants.php` as `VERSION`, since Packagist takes a version from its
  tag too; Java, .NET and Rust at 1.2.0). These carry the plans of 2026-12-22 and are not
  published yet: each registry serves the minor version before, and the last of those went out on
  2026-12-17. Each has a changelog
  track of its own (The changelog).
- **Python.** `sdks/python`: `src/<module>/` holds a hand-written core (`_client.py`,
  `_errors.py`, `_webhooks.py`) and four generated files: `types.py` (a `TypedDict` for the input
  and the answer of every call, with the description of each field as an attribute docstring, a
  functional `TypedDict` where a field is named like a Python keyword such as `from`),
  `_resources.py` (a class per resource and the client, `OpenSend`, with each resource as a cached
  attribute), `_constants.py` (the names, the address, the environment names, the header and the
  messages it shares with the API and the TypeScript SDK) and `__init__.py`. It has no
  dependency outside the standard library and needs Python 3.11 or newer (`SDK_PYTHON_FLOOR`).
  A call is `opensend.<resource>.<call>(id?, input?)`: the words of the method list in the case
  Python writes (`opensend.api_keys.list()`), one dictionary with the field names of the API,
  `idempotency_key=` on `emails.send`, `emails.batch` and `events.send`, and the answer as plain
  dictionaries and lists. It mirrors the TypeScript client: the key from the argument or
  `OPENSEND_API_KEY`, the address from `base_url` or `OPENSEND_API_URL` (`https`, or `http` on
  `localhost`, `127.0.0.1` or `[::1]`), a `timeout` in seconds (30), `OpenSendError` with
  `status`, `code`, `type`, `request_id` and `retry_after`, the same client codes but `aborted`,
  no redirect followed, `max_retries` and `each` (Retries and every page of a list, below),
  refused under Pyodide in a web page (`window` and `document` present),
  and `verify_webhook` with the same scheme and the same five minutes. The type hints describe
  and never restrict. `pyproject.toml` builds with `flit_core`: a wheel and an sdist, with the
  README and the root `LICENSE` (a copy, held equal by the test). Its own unit tests are in
  `sdks/python/tests` (`unittest`, a local HTTP server, no dependency).
- **Ruby.** `sdks/ruby`, the gem `<slug>-sdk`: `lib/<slug>/` holds a hand-written core
  (`client.rb`, the settings, the request and the base of every resource; `error.rb`;
  `webhooks.rb`) and three generated files beside the generated `lib/<slug>.rb`, which requires
  them: `version.rb`, `constants.rb` (what it shares with the API and the TypeScript SDK, all but
  `VERSION` and `SIGNATURE_HEADER` private to the module) and `resources.rb` (a class per resource
  under `OpenSend::Resources` and an accessor for each on `OpenSend::Client`). It has no types
  (no RBS file: a call takes keywords or a hash and answers with hashes), no dependency outside the standard library (`net/http`, `json`,
  `openssl`, `uri`) and needs Ruby 3.3 or newer (`SDK_RUBY_FLOOR`, the oldest Ruby still
  maintained on 2026-12-12, and the one it ran on). A call is
  `opensend.<resource>.<call>(id?, params = nil, **fields)`: the words of the method list in the
  case Ruby writes (`opensend.api_keys.list`), keyword arguments with the field names of the API
  (`scheduledAt:`) or one hash of them, `idempotency_key:` on `emails.send`, `emails.batch` and
  `events.send`, a `Time` sent as an ISO 8601 date, and the answer as hashes with symbol keys. A
  resource or call named like a method every Ruby object has (`SDK_RUBY_RESERVED`, the public
  methods of `Object` but `send`, and the core's own names) takes a trailing underscore, so
  printing a resource never sends a request: `metrics.inspect_`, `imports.inspect_` and
  `opensend.methods_.list`. `send` keeps its name, as `Socket#send` does,
  and `runs.retry` is a keyword Ruby takes as a method name. It mirrors the TypeScript client
  as the Python one does, with `OpenSend::Client.new(key, base_url:, timeout:)`,
  `OpenSend::Error` (`status`, `code`, `type`, `request_id`, `retry_after`, `cause`), `Net::HTTP`
  with its own `max_retries` 0 (the client's `max_retries:` tries a call again itself), no
  redirect followed, a refusal under ruby.wasm in a web page and
  `OpenSend.verify_webhook(payload:, signature:, secret:)`. Every file starts with
  `# frozen_string_literal: true`, a magic comment the comment tool keeps. Its own tests are in
  `sdks/ruby/test` (`minitest`, which Ruby bundles, and a local HTTP server on `TCPServer`):
  `ruby -w -Ilib test/all.rb`, which also proves that no call is tried again unless
  `max_retries:` asks for it.
- **Go.** `sdks/go`, the module `github.com/<owner>/<slug>-go` with the package `<slug>`: a
  hand-written core (`client.go`: the options, the request and `call[T]`; `error.go`;
  `nullable.go`: `Nullable[T]` and the pointer helpers; `webhooks.go`; `browser_js.go` and
  `browser_other.go`) and four generated files: `go.mod` (the module path and the floor, and
  nothing else), and three that open with the `// Code generated ... DO NOT EDIT.` line that
  Go's tools read and the comment tool keeps: `constants.go` (`Version`, `SignatureHeader` and,
  unexported, what it shares with the API and the TypeScript SDK), `resources.go` (`Client` with
  a field per resource, and a type per resource with a method per call) and `types.go` (a struct
  for the input and the answer of every call). It has no dependency outside the standard library
  and needs Go 1.26 or newer
  (`SDK_GO_FLOOR`, the oldest Go still maintained on 2026-12-12; it ran on 1.27.4). A call is
  `client.<Resource>.<Call>(ctx, id?, input?)`: the words of the method list exported with Go's
  initialisms (`SDK_GO_INITIALISMS`, golint's list: `client.APIKeys.List`, a field `ID`), the
  caller's `context.Context` first, the id next for a method whose path has one, then a pointer to
  the input struct, and it answers `(*<Call>Output, error)`. A struct is named after the call and
  its place (`EmailsSendInput`, `EmailsSendInputAttachments`), per method and never shared, so
  that a method added elsewhere renames nothing; `types.go` holds 664 of them at 1.0.0, in
  7,823 lines.
  A required field is a plain value; one that may be left out is a pointer, a slice or a map
  with `omitzero`; one that may also be `null` is `Nullable[T]` (absent, `null` or a value, so an
  input can send `null` and an answer encodes back to the JSON the API sent); a union Go cannot say
  (`string | string[]`, `string | number`) is `any`, and an object with no known fields
  `map[string]any`, so no struct ever drops a field the schema names. A call or a resource named
  like a method Go treats specially (`SDK_GO_RESERVED_CALLS`, `SDK_GO_RESERVED_FIELDS`) would
  take `Call` or `Resource` at its end; none does today. It mirrors the TypeScript client with
  `NewClient(options...)` (`WithAPIKey`, `WithBaseURL`, `WithTimeout` as a `time.Duration`,
  `WithMaxRetries`, `WithHTTPClient`, the Go form of `fetch`), the key and the address from the
  environment when not given, `*Error` (`Code`, `Type`, `Status`, `RequestID`, `RetryAfter`,
  `Message`, `Cause` for `errors.Is`
  and `errors.As`), `aborted` when the caller's context gives the call up first and `timeout`
  when the client's own time runs out, a refusal under `js`/WebAssembly in a web page (checked
  under Node.js: without `window` and `document` it starts, with them it answers
  `browser_refused`) and `VerifyWebhook(payload, signature, secret, options...)`. The
  idempotency key of `emails.send`, `emails.batch` and `events.send` is the `IdempotencyKey`
  field of their input, which the API reads like the header. It sends each call once unless
  `WithMaxRetries` asks for more: its own transport opens one HTTP/1.1 connection per call and follows no redirect, because Go's
  transport resends a read on a reused connection that drops (`TestSendsNothingTwice` sees three
  requests when keep-alives are turned back on). A client given with `WithHTTPClient` keeps its
  transport, with its redirects turned off. The code carries no comments, so pkg.go.dev shows
  the types and signatures and no descriptions: the README and the docs describe it, a known gap.
  Its own tests are `*_test.go` (`testing` and `net/http/httptest`, 49 on 2026-12-16), and
  `package_test.go` also refuses any comment in a file of the package but `//go:build` and the
  generated-code line.
- **PHP.** `sdks/php`, the package `<slug>/sdk` with the namespace `OpenSend`: `src/` holds a
  hand-written core (`Client.php`, the settings and the request; `ResourceGroup.php`, the base of
  every resource; `OpenSendException.php`; `Webhook.php`) and the generated files: `Constants.php`
  (the version and what it shares with the API and the TypeScript SDK), `ClientResources.php` (a
  trait with one read-only property for each resource, which `Client` uses) and one class for
  each resource under `Resources/`, since Composer's autoloader finds a class by its file. It
  has no types beyond `array` (a doc block is a comment, and the repository has none), installs
  no other package and needs PHP 8.2 or newer with its `curl` and `json` extensions
  (`SDK_PHP_FLOOR`; it ran on 8.2.36 and on 8.6.0). A call is
  `$opensend-><resource>-><call>(id?, input?)`: the names of the method list unchanged
  (`$opensend->apiKeys->list()`, since PHP takes a keyword as the name of a method), one array
  with the field names of the API, `idempotencyKey:` on `emails.send`, `emails.batch` and
  `events.send`, a `DateTimeInterface` sent as an ISO 8601 date, an empty JSON object written
  `(object) []` (an empty PHP array is a list), and the answer as arrays keyed by the API's field
  names, where an empty object and an empty list are both `[]`. It mirrors the TypeScript client
  as the others do, with `new OpenSend\Client(apiKey, baseUrl:, timeout:)`,
  `OpenSend\OpenSendException` (`getCode()` holds the code, as `PDOException` does, beside
  `status`, `type`, `requestId`, `retryAfter` and `getPrevious()`), cURL with no redirect
  followed and no call tried again unless `maxRetries:` asks for it, `OpenSend\Client::each`, and
  `OpenSend\Webhook::verify(payload:, signature:, secret:)`. Three things are
  its own. `timeout` bounds the whole call, since cURL counts it that way. The key is held in a
  `WeakMap` beside the client and never in a property, so `var_dump`, `print_r`, `var_export`
  and a cast to an array cannot show it, and a client cannot be serialized. And it has no
  refusal in a web page: no PHP that runs in a browser was run here, and a check nobody ran is
  not shipped. The parameters that take the key, the headers and a webhook's secret carry
  `#[SensitiveParameter]` since 1.2.0, so PHP leaves them out of a stack trace too. Its own tests are in `sdks/php/tests`, with no framework to install:
  `php tests/all.php` runs every `test_*.php` on a small harness (`harness.php`) against a local
  HTTP server in a child process (`server.php`), counts a warning or a deprecation as a failure,
  and also proves that no call is tried again unless `maxRetries:` asks for it.
- **Laravel.** `sdks/laravel`, the package `<slug>/laravel` with the namespace
  `OpenSend\Laravel` (`PRODUCT_LARAVEL_PACKAGE`, `PRODUCT_LARAVEL_NAMESPACE`), built on
  2026-12-13 as the second half of the owner's "packagist first". It is not a fifth language: it
  holds no generated file and no call of its own, it requires the PHP SDK (`<slug>/sdk`,
  `SDK_LARAVEL_SDK_RANGE`) and is written by hand. Three things are in it:
  - A mail transport (`Mail/OpenSendTransport.php`, the mailer `opensend`). Laravel's own mail,
    a mailable, a notification or a `Mail::` call, becomes one `emails.send`: the sender with
    its name, the addresses of To, Cc and Bcc without their names, the first Reply-To, the
    subject, both bodies and the attachments. The envelope's `metadata` becomes `tags`, an
    `Idempotency-Key` header becomes the idempotency key, every other header goes into
    `headers`, and the ones the API reserves are left out (`RESERVED_HEADERS`, which a test
    holds equal to `DASHBOARD_EMAIL_RESERVED_HEADERS`). The id of the email becomes the message
    id of the sent message, a refusal is Symfony's `TransportException` with the
    `OpenSendException` as its previous one, and a mailer entry may carry a `key`, a `url` or a
    `timeout` of its own.
  - A facade (`Facades/OpenSend.php` over `OpenSend.php`). `OpenSend::emails()` gives a
    resource of the client, and `OpenSend\Client` is bound once from `config/opensend.php`:
    with a cached config Laravel loads no `.env`, so the SDK's own read of the environment
    would find no key.
  - A webhook route (`POST /opensend/webhook`, `Http/WebhookController.php`). It checks a
    delivery with the SDK's `Webhook::verify`, answers 400 with the SDK's sentence when that
    fails, and dispatches one event, `Events/WebhookReceived` (`id`, `type`, `data`,
    `payload`). There is one event class and not one for each event name, so a new event of the
    API needs no new version of the package. The route sits in no middleware group, so it asks
    for no session and no CSRF token, and `webhook.path` moves it or, with `null`, leaves it
    out.

  It runs on Laravel 12 and 13 (`SDK_LARAVEL_FRAMEWORKS`, the two still maintained on
  2026-12-13) with PHP 8.2 or newer, and its version is `SDK_LARAVEL_VERSION`, 1.3.0, written
  into the provider as `VERSION`. 1.3.0 is not published yet: it asks for 1.2 of the PHP SDK, which
  refuses an idempotency key with a line break, so that SDK goes out first. Its tests are PHPUnit on
  Orchestra Testbench (`tests/Unit`, 25
  on 2026-12-23, against a local HTTP server in a child process), and `tests/EndToEnd` holds
  what `bun run sdk:laravel` runs. `test/sdk-languages.test.ts` holds its names, its manifest,
  its config file and its licence to the config.
- **Java.** `sdks/java`, the artifact `<reversed domain>:<slug>` with the package of the same
  reversed domain (`sh.opensend:opensend`, `sh.opensend`), built on 2026-12-13 at the owner's
  word ("Java, Rust and .NET SDKs"). `src/main/java/sh/opensend` holds a hand-written core
  (`OpenSend.java`, the settings and the request; `Body.java`, which builds an input;
  `ResourceGroup.java` and `Sender.java`, the base of every resource and what it calls;
  `OpenSendException.java`; `Webhook.java`; and `Json.java`, a reader and a writer of JSON kept
  inside the package, since the JDK has none and the SDK installs nothing) and the generated
  files: `Constants.java`, `ClientResources.java` (one accessor for each resource, which
  `OpenSend` extends) and one class for each resource under `resources/`. It follows the
  owner's Java SDK of the platform in how a call reads: `opensend.<resource>().<call>(id?,
  input?)` with the names of the method list unchanged, a `Map<String, Object>` in, which
  `Body.of(name, value, ...)` builds in the order written and with `null` values, and a
  `Map<String, Object>` out, where an object is a `Map`, a list a `List`, a whole number a
  `Long` and any other number a `Double`. A method whose input may be left out has a form
  without it, and `emails.send`, `emails.batch` and `events.send` have a second form that takes
  the idempotency key. It needs Java 17 or newer (`SDK_JAVA_FLOOR`; it was compiled for 17 and
  run on a JDK 21) and uses the JDK's own `java.net.http` client, pinned to HTTP/1.1, with no
  redirect followed. Four things are its own. A whole call is bounded by `timeout`, a
  `Duration`, since the client waits on the answer for that long and gives it up. The JDK's
  client sends a read again when a kept connection had been closed under it, and never a call
  that changes something, so the SDK says it "never does a thing twice": it sends such a call
  again only with `maxRetries` set and an idempotency key. An interrupted thread ends a call with
  the code `aborted`, as a cancelled context does in Go. And `toString()` shows the address and
  the timeout and never the key. It carries no Javadoc, as no file carries a comment. Its own
  tests are in `sdks/java/src/test/java`, with no framework to install: `AllTests` runs them on
  a small harness (`Suite.java`) against a local HTTP server on a thread (`TestServer.java`),
  55 on 2026-12-16, and `pom.xml` skips them, so Maven only builds. My choices there, which the
  owner has not confirmed: the bare slug as the artifact (the name was free on Maven Central
  that day, and he had said "we keep opensend, or opensend-sdk"), maps in and out with no typed
  classes, and tests on a harness of their own.
- **.NET.** `sdks/dotnet`, the package and the namespace `OpenSend`, built on 2026-12-13 as the
  second of the three the owner asked for that day. `src/OpenSend` holds a hand-written core
  (`OpenSendClient.cs`, the request; `OpenSendOptions.cs`, the settings; `Body.cs`, an input
  that keeps the order it was written in; `ResourceGroup.cs`; `OpenSendException.cs`;
  `Webhook.cs`; and `Json.cs`, which writes an input with `Utf8JsonWriter` and no reflection,
  so the package can be trimmed) and the generated files: `Constants.cs`,
  `OpenSendClient.Resources.cs` (the other half of the partial client, one property for each
  resource) and one class for each resource under `Resources/`. It follows the owner's .NET
  SDK of the platform in how a call reads: `opensend.<Resource>.<Call>Async(id?, input?)`
  with the words of the method list in the case C# writes them, a `Body` or any
  `IReadOnlyDictionary<string, object?>` in, and a `JsonObject` of `System.Text.Json.Nodes`
  out. Where Java needs a second form, C# has a default: an input that may be left out is
  `null` by default, `idempotencyKey:` is a named argument of the three sends, and every call
  takes a `CancellationToken` last, whose cancelling ends the call with the code `aborted`.
  It targets `net8.0` alone (`SDK_DOTNET_FRAMEWORK`), which .NET 8 and every later one loads,
  and declares no package: it was built with the .NET SDK 10 and run on the .NET 10 runtime
  only. Three things are its own. It opens a connection for each call
  (`PooledConnectionLifetime` of zero), so that the handler never sends a request again on a
  connection that had gone stale, and it sends a call again only when `MaxRetries` asks for it.
  It gives the handler
  the address exactly as it built it (`DangerousDisablePathAndQueryCanonicalization`), since
  .NET otherwise turns `%7E` back into `~` and the query would differ from the one every
  other SDK sends. And `timeout` bounds the whole call through a cancellation of its own. It
  carries no XML documentation. Its own tests are in `sdks/dotnet/tests/OpenSend.Tests`, a
  console program on a small harness (`Suite.cs`) against a local HTTP server
  (`TestServer.cs`), 55 on 2026-12-23, with no test framework to restore. My choices there,
  which the owner has not confirmed: the name `OpenSend` (free on NuGet that day), `net8.0`
  alone and not also `netstandard2.0` as the platform's SDK has, which would need a package
  for JSON, and the harness.
- **Rust.** `sdks/rust`, the crate `opensend`, built on 2026-12-13 as the third of the three
  the owner asked for that day. `src` holds a hand-written core (`client.rs`, the request and
  the builder of a client; `error.rs`; `webhook.rs`; `text.rs`, which encodes an address and
  writes a number as JavaScript does; and `lib.rs`, the root) and the generated files:
  `constants.rs` and, under `resources/`, `mod.rs` (one function of the client for each
  resource) and one file for each resource. A call reads
  `opensend.<resource>().<call>(id?, input?)` with the words of the method list in the case
  Rust writes them, takes a `serde_json::Value` that holds an object and answers with one, in
  a `Result` whose error is `opensend::Error`. Rust has neither a default argument nor two
  forms of one name, so an input that may be left out is `impl Into<Option<Value>>`, which
  takes `None` or the value itself, and each of the three sends has a twin whose name ends in
  `_idempotent` and takes the key. A call that takes no input today has no such argument, so
  the day one of them gains its first optional field, its Rust call must keep its signature
  and get a twin that takes the input: a changed signature would break every caller, which
  only a major version may do. The calls block. The client is built on `ureq` 3 with
  rustls and the certificate roots it ships, so it needs no async runtime, and it also
  installs `serde_json`, `hmac` and `sha2` (`SDK_RUST_DEPENDENCIES`). It keeps no connection
  between calls (`max_idle_connections(0)`), follows no redirect and lets no status become an
  error of the transport, so it reads the answer of the API whatever its status. It does not
  switch on `preserve_order` of `serde_json`, which would change that crate for the whole
  program of whoever installs the SDK, so the fields of an input are sent in the order of
  their names. `Cargo.toml` is written by hand and held to the config by a test, with its
  floor (`rust-version`, 1.88, the highest any of its crates asks for), and `Cargo.lock` is
  committed, so its tests run on the versions it names (`cargo test --locked`). `cargo fmt`
  leaves the generated files alone (`#[rustfmt::skip]` on their two modules in `lib.rs`), so
  a contributor's formatter cannot make them stale. It carries no doc comment: the
  documentation of the crate is its README, which `lib.rs` includes, so `cargo test` also
  compiles the six programs the README prints. Its own tests are in `src/tests`, on Rust's
  own test harness against a local HTTP server (`server.rs`), 55 on 2026-12-16, and they are
  part of the crate. The comment tool learned Rust for it (`scripts/comments`: lifetimes, raw
  strings, nested block comments and strings over several lines), and the code blocks of the
  site its colours (`RUST_RULES` in `packages/ui/constants/docs.ts`). My choices there, which
  the owner has not confirmed: the name `opensend` (free on crates.io that day), a client
  that blocks and not an async one, `ureq` with rustls, JSON values in and out with no typed
  structs, and the two forms above.
- **Retries and every page of a list.** Since 2026-12-16 each of the seven has what the
  TypeScript SDK gained in 1.5.0, with the same behaviour: an option for how many times a call
  is tried again (Python `max_retries`, Ruby `max_retries:`, Go `WithMaxRetries`, PHP
  `maxRetries:`, Java `maxRetries(count)`, .NET `MaxRetries`, Rust `.max_retries(count)`: 0 to
  10, 0 by default, `invalid_option` otherwise), and a helper that walks a list (`each` in
  Python, `OpenSend.each` in Ruby and Java, `Each` in Go, `Client::each` in PHP,
  `OpenSendClient.EachAsync` in .NET, `opensend::each` in Rust). A `429` is tried again for any
  verb after the wait `Retry-After` names (seconds or an HTTP date, at most 30 seconds), and a
  `500`, `502`, `503`, `504`, a lost network or a timeout only for a `GET` or a call that
  carries an idempotency key, as its argument or as `idempotencyKey` in its input. Without
  `Retry-After` the waits grow from half a second, doubling, with jitter, up to 30 seconds. A
  cancelled context (Go), a cancelled token (.NET) or an interrupted thread (Java) stops a wait
  with `aborted`. The error of a refused call carries the wait `Retry-After` named, in seconds
  (`retry_after`, `RetryAfter`, `retryAfter`, `retryAfter()`, `retry_after()`). The numbers are
  the TypeScript SDK's (`OPENSEND_RETRIES_MAX`, `OPENSEND_RETRY_BASE_MS` and the rest), written
  into each generated constants file, and so is a table of the lists (`LISTS`, `listFields` in
  Go) with the paging fields each one takes, from `sdkListFields` in `lib/sdk-languages/model.ts`:
  `after` with the id of the last item, `cursor` with the `next` of the page (only
  `suppressions.list`), or `offset`. The helper asks for 100 items unless the input names a
  `limit`, stops at a page that is empty or says there is no more, refuses an input with
  `before`, and asks for a page only when the loop gets there: a generator, an `Enumerator`, an
  `iter.Seq2`, a PHP `Generator`, an `Iterable`, an `IAsyncEnumerable` and an `Iterator`. To
  learn which list it walks, six of them call the function they are given, and the client's own
  send path, which knows the name of the call, checks it against the table before anything is
  sent, through a value kept for the thread (a context variable in Python, a fiber local in
  Ruby, a static in PHP, a `ThreadLocal` in Java, an `AsyncLocal` in .NET, a `thread_local!` in
  Rust). So a function that makes one list call works as well as the call itself, which is how a
  list whose address holds an id is walked in the typed SDKs, and a call that is not a list is
  refused with `invalid_option` and sends nothing. Go reads it from the type of the answer: every
  list's answer has a generated unexported `listPage()`, and `Each[Item]` takes the type of an
  item, so the compiler refuses a call that is not a list or an item of another type. The tests
  of each language cover a `429` tried again after `Retry-After: 0`, a `500` on a write with and
  without an idempotency key, the date form of the header, paging by `after`, `cursor` and
  `offset`, a start at an `offset` that the pages by `after` leave out (the API counts it from
  the cursor, so keeping it would skip that many items on every page), a page asked for only
  when the loop gets there, and the refusals. My choices there,
  which the owner has not confirmed: the names, a helper that calls the list to learn its name
  (the TypeScript one reads a mark on the call, so it refuses a function that wraps one), the
  type argument of Go's `Each`, and counting an idempotency key given in the input as well as
  one given as an argument (the TypeScript SDK counts only its `idempotencyKey` option). A line
  break in a key writes no header of its own in any of them: PHP and .NET, whose HTTP clients wrote
  it into the request, refuse the key themselves since 1.2.0, the HTTP libraries of the TypeScript,
  Python, Ruby, Java and Rust SDKs refuse such a header, and Go sends the key in the body.
- **End to end.** `bun run sdk:python`, `sdk:ruby`, `sdk:go`, `sdk:php`, `sdk:java`,
  `sdk:dotnet` and `sdk:rust` in `apps/api` (`test/sdk-<language>.e2e.ts`) each run that SDK's
  own unit tests (47 in Python, 57 in Ruby, 49 in Go, 56 in PHP, 55 in Java, 55 in .NET and 55
  in Rust on 2026-12-23),
  then serve the API's handler on a loopback port the
  system picks (`src/testing/sdk-world.ts`), with a fresh docs world for each call
  (`POST /__sdk-world`, `SDK_PATHS.WORLD`, test code only), and run the language's own program
  with a plan on standard input: `sdks/python/tests/e2e.py`, `sdks/ruby/test/e2e.rb`,
  `sdks/go/testdata/e2e/main.go`, `sdks/php/tests/e2e.php`,
  `sdks/java/src/test/java/sh/opensend/E2e.java`,
  `sdks/dotnet/tests/OpenSend.E2e/Program.cs` and `sdks/rust/testdata/e2e/main.rs`. That
  program calls every method
  of the generated SDK with the method's own `sample` and compares the answer with the one the
  TypeScript SDK got for the same call (the answer the docs print), runs every example the docs
  print in that language and the six snippets of its guide, and checks the signed delivery
  the webhooks guide prints and a fresh one: 135 methods, 135 examples, 6 snippets and 2
  deliveries in each, in six to eight seconds once what it compiles is built. Without the
  language at its floor (Python 3.11, Ruby 3.3, Go 1.26, PHP 8.2 with curl, a JDK 17, the .NET
  SDK 8, Rust 1.88) a run fails and says which to install. None is part of
  `bun run test`, so the push gate needs no other language: the release check runs them. What
  differs by language:
  - Ruby passes each sample as a hash, and its printed examples use keyword arguments.
  - PHP reads the plan with its objects kept, so that an empty object in a sample is sent as
    one, passes each sample as an array, and runs the six snippets from a folder that holds an
    empty `vendor/autoload.php`, since each snippet starts by requiring it as a reader's script
    does. It ran on PHP 8.2.36 and on 8.6.0.
  - Go compiles what the others evaluate. It runs `gofmt -l`, `go vet` (also for `GOOS=js`) and
    `go test` in `sdks/go`, then makes a module in a temporary folder that requires the SDK
    through a `replace` of its folder and holds the program, a file that puts every printed Go
    example into a function of that program (the docs' own text), and the six snippets of its
    guide as programs of their own (the webhook one with a `main` the harness adds). That
    module must pass `gofmt -l`, so every example the docs print is formatted as Go formats it,
    then `go vet` and `go build`. The program calls each method by reflection, its sample
    decoded into the input struct with unknown fields refused and encoded back to compare with
    the sample, and compares each answer, encoded back to JSON, with the one the TypeScript SDK
    got. A copy with a field taken out of an answer, a `Nullable` turned into a plain pointer or
    a JSON tag misspelled fails it by name. It sets `GOPROXY=off` and `GOTOOLCHAIN=local`, so it
    downloads nothing.
  - Java compiles what the others evaluate, as Go does. It compiles the SDK for Java 17 with
    every warning on and as an error (`javac --release 17 -Xlint:all -Werror`), then a class
    that holds every printed Java example as a function of its own, and each of the six
    snippets of its guide inside a class the harness writes around it: the lines that start
    with `import` stay on top, the rest goes into `main`, and the webhook snippet, which is a
    method, goes beside `main`. The program (`E2e.java`) calls each method by reflection with
    its sample, picking the form that takes what the sample holds, and runs each snippet as a
    program of its own. It finds the JDK through `JAVA_HOME`, or `java` and `javac` on the
    PATH, and needs no Maven.
  - .NET compiles too. It builds the test project and then a project it writes in a temporary
    folder around the program of `sdks/dotnet/tests/OpenSend.E2e`: a class that holds every
    printed C# example as a function, and a class that holds each of the six snippets as a
    method, with its `using` lines taken off and the tail the harness adds, the webhook snippet
    as a local function. Both build with every warning as an error, into the temporary folder
    (`--artifacts-path`), so nothing is written into the repository. The snippets run inside
    the program, which sets their environment and reads what they print. It finds the SDK of
    .NET through `DOTNET_ROOT`, or `dotnet` on the PATH, and the first build fetches the
    reference pack of .NET 8 from NuGet when the machine has a newer SDK.
  - Rust compiles too, and has no reflection. The harness writes a cargo project in a
    temporary folder around the program of `sdks/rust/testdata/e2e`: a function that calls each
    method by its name (`calls.rs`, written from the model), one that holds every printed Rust
    example (`examples.rs`), and each of the six snippets as a program of its own under
    `src/bin`, with its `use` lines on top, its body inside a `main` that returns a `Result`
    and the tail the harness adds. The program runs each snippet as a process of its own and
    reads what it prints. A Rust value prints as JSON, so the lines it expects carry the
    quotes of a string. The SDK's tests (`cargo test --locked`, which also compiles the
    programs of the README) and the project build with every warning as an error into one
    target folder, `sdks/rust/target/e2e`, which git ignores, so the TLS library is compiled
    once and kept: a first run takes some minutes and a later one under a minute. It finds
    `cargo` on the PATH and hands on `CARGO_BUILD_JOBS`, which caps how many cores a build
    takes.

  `bun run sdk:laravel` (`test/sdk-laravel.e2e.ts`) does it for the Laravel package, which has
  no method list to walk. It installs what the package needs with Composer into
  `sdks/laravel/vendor-php<version>`, from a manifest it writes beside the real one
  (`composer.php<version>.json`, both ignored by git), which adds the PHP SDK of this repository
  as a path repository: the first run fetches Laravel and the test bench from Packagist, and a
  later one fetches nothing. It runs the unit tests, then `tests/EndToEnd` in a Laravel
  application against the same loopback API: a mailable sent through the mailer and read back
  with `emails.get`, the same idempotency key twice, a refusal with the API's code, the
  delivery the webhooks guide prints, and the four snippets of the Laravel guide. It ran on
  PHP 8.6.0 with Laravel 13.46 and on PHP 8.2.36 with Laravel 12.77. Both runs are in a test
  bench, so on 2026-12-13 the package was also installed by hand into a new application made
  with `composer create-project laravel/laravel` (13.46): Laravel discovered it, the route and
  the published config were there, a mail went through the API with the config read from `.env`
  and again with the config cached, and the route took a delivery, a bounce and a changed body
  over HTTP from `artisan serve` (200, 200 and 400), with a listener in the application's own
  provider.
- **Docs.** `docs:reference` prints each language's call of every method beside the TypeScript
  one (`example.python`, `example.ruby`, `example.go` and `example.php`, null where the SDK has
  no call) and the facts of each package (`DOCS_INDEX.languages.<language>`). The REST and SDK
  views of a method page show them. Each language has a guide of its own since 2026-12-22
  (`/docs/python`, `/docs/ruby` and so on, `constants/docs-guides-languages.ts`; The docs,
  Quickstarts), which took over the two sections it had on the SDK page. Its snippets are
  `apps/api/test/docs/<language>-*`, six for
  each (`.py`, `.rb`, `.go`, `.php`). The Ruby calls that take an underscore are read from the
  printed examples (`DOCS_RUBY_RENAMED_CALLS`). The Go call,
  `result, err := client.<Resource>.<Call>(ctx, ...)`, is printed with Go's own alignment by the
  generator, so the push gate needs no Go, and the Go snippets are whole programs a reader can
  run, all but the webhook handler. The PHP call is `$opensend-><resource>-><call>(...)`, and
  each PHP snippet is a script that starts by requiring Composer's autoloader. The in-app
  reference and the catalog show the same printed examples, in a tab for each language (the
  paragraph above this section). The Laravel package has its guide at `/docs/laravel`, with its
  facts in `DOCS_INDEX.laravel` and four snippets, `apps/api/test/docs/laravel-*.php`
  (`SDK_LARAVEL_SNIPPETS`): the mailer entry, a send, the facade and a webhook listener.
- **Published.** The three went out at 1.0.0 on 2026-12-13. The owner uploaded the wheel and the
  sdist to PyPI and the gem to RubyGems from his own terminal, the files `bun run release:check`
  built on `2c8598a39`, and each registry serves them with the SHA-256 of that build. He then
  pushed the tag `v1.0.0` to the Go module's repository. Each was installed from its registry
  into an empty folder and loaded that day: `pip install opensend-sdk` on Python 3.12,
  `gem install opensend-sdk` on Ruby 3.3.0 (loaded by `require "opensend"` and by the gem's
  name), and `go get` of the module on Go 1.27.4 with its default proxy and checksum database.
  No registry takes a version twice, so from here on the first change to what one of the three
  ships raises its version and adds a changelog entry without `published`, and later changes
  edit that entry until it is published. `test/sdk-published.test.ts` holds each of them to
  what was uploaded (Releasing, step 5): the three were recorded on 2026-12-13, after their files
  here were compared with the wheel, the sdist, the gem and the Go repository at its tag, and
  found the same. The PHP SDK followed the same day: the owner pushed the tag `v1.0.0` to its
  repository and submitted it on packagist.org, which lists `opensend/sdk` 1.0.0 since 09:54
  UTC. `composer require opensend/sdk:1.0.0` into an empty folder, with no cache, installed 35
  files on PHP 8.6.0, each equal to its file here and none of them a test, and its files were
  recorded after that.
  PyPI and RubyGems are the owner's, like npm. The release check builds the
  wheel, the sdist and the gem and tests them (Releasing), and uploads nothing; the deploy guard
  refuses an agent every upload (Releasing, step 4). A Go module is published by a version tag in
  the public repository at its module path, `github.com/opensendhq/opensend-go`. That repository
  exists since 2026-12-13: it was made for the owner at his word, from the folder
  `bun run release:check go` built on `92a32706f`, as one commit on `main`. No clone of it is kept on the owner's Mac since 2026-12-13: a release
  clones it fresh. A tag `v<version>` there is what publishes a version,
  and it stays the owner's (Releasing, step 3). A release replaces every file of that repository,
  so its community files are the organisation's defaults in `opensendhq/.github`, made the same
  day: the code of conduct, the security policy and the issue
  forms of this repository, and a contributing guide and a pull request template that send a
  change here, where the files are written.
- **PHP on Packagist.** Packagist reads a public repository, as the Go proxy does:
  `opensendhq/opensend-php`, made for the owner at his word on 2026-12-13 from the folder
  `bun run release:check php` built on `880842c31`, as one commit on `main`, cloned fresh for
  each release. Two steps there are his, and he took both that day:
  submitting the repository's address on packagist.org once, which also claimed the vendor name
  `opensend`, and pushing the tag `v1.0.0`, which is what publishes a version (Releasing,
  step 3). Its community files are the organisation's defaults in `opensendhq/.github`, as for
  the Go repository. Packagist learns of a new tag from a webhook of the repository, which it
  sets up itself once its GitHub application may reach the organisation (packagist.org, About,
  How to update packages), and without one it looks only once a week. The owner gave that
  access on 2026-12-13, and both Composer repositories carry the webhook since
  (`https://packagist.org/api/github`).
- **Laravel on Packagist.** It went out the same way, by a tag in a public repository of its own
  that Packagist reads (`<slug>-laravel`, `PRODUCT_LARAVEL_REPOSITORY`), after the PHP SDK,
  which it requires (Releasing, step 3). The repository is `opensendhq/opensend-laravel`, made
  for the owner at his word on 2026-12-13 from the folder `bun run release:check laravel` built
  on `53abe0cdb`, as one commit on `main`, with the settings of the PHP one, cloned
  fresh for each release. He pushed the tag `v1.0.0` there and submitted the
  address on packagist.org the same day, and Packagist lists `opensend/laravel` 1.0.0 since
  10:19 UTC. `composer require opensend/laravel:1.0.0` into an empty folder, with no cache,
  installed 10 files on PHP 8.6.0, each equal to its file here and none of them a test, with
  the PHP SDK from Packagist beside it, and its files were recorded after that.
- **To add a language.** A toolchain on the machine; `constants/sdk-<language>.ts` (its version,
  folder, files and templates) and its names in `constants/product-config.ts`, built from
  `PRODUCT_CONFIG` (the Python package and the gem are the slug followed by `-sdk`, the Go module
  `github.com/<repository owner>/<slug>-go`, the PHP package `<slug>/sdk` in the repository
  `<slug>-php`), each name checked to be free on its registry before anything prints it; a
  module in `lib/sdk-languages/` with
  `files`, `example` and `facts`, listed in `sdkLanguages()` and `sdkLanguageFacts()`; its
  member in `SdkLanguageIds` and `DashboardDocsLanguages`, its field in `DashboardDocsExample`
  and its line in `docsSamplesOf` and `DOCS_FACE_LANGUAGES`; the hand-written core and tests in
  `sdks/<language>/`; a test program like `tests/e2e.py` and a `bun run sdk:<language>` like
  `test/sdk-python.e2e.ts` (the harness and the plan are shared); its six snippets in
  `DASHBOARD_DOCS_SNIPPET_FILES`; its guide (The docs, Quickstarts); a changelog track, with its line in
  `packages/app/scripts/release-state.ts` and its share picture; its tab in the in-app reference
  (`DESIGN_SYSTEM_API_PRINTED_LANGUAGES`, with its label, icon and setup in
  `packages/app/constants/design-system-api.ts`); a release step; its root, version and shipped
  files in `constants/sdk-published.ts`; a refusal of what publishes it in
  `scripts/deploy-guard.jq`, an upload or a version tag, with its cases in
  `scripts/deploy-guard-tests`; its file extension in `GIT_CODE_FILE`
  (`scripts/git-rules/constants.ts`); and its file type in `scripts/comments` (Go, Python, Ruby,
  PHP, Java, C# and Rust are there). PHP is read
  by PHP's own tokenizer (`scripts/comments/php.ts` runs `PhpToken::tokenize` in a `php`
  process, as the platform's repository does), so a PHP file is checked on a machine that has
  PHP and reported as skipped on one that has none. Ruby's lexer
  (`scripts/comments/ruby.ts`: heredocs, percent literals, regexes, character literals,
  interpolation, `=begin` blocks and `__END__`) was checked on 2026-12-12 against Ruby's own
  parser, Prism, over the 3,127 files of Ruby 3.3's library and gems: it took no code for a
  comment, found every comment but those it keeps on purpose, and every file still parsed after
  stripping. Go's scanner (the C family's, with raw strings, runes and `go.mod`) was checked the
  same day against `go/scanner` over the 8,042 files of Go 1.27.4's library that parse: of 483,254
  comments it removed 431,157 and took no code; it kept the directives (`//go:`, `//line`,
  `//export`, the generated-code line: 14,051), the output an example checks (2,462) and every
  block of comments that holds a licence notice (35,584). Every stripped file still parsed, and a
  second pass found nothing. One of those rules keeps more than a notice: a block runs across
  blank lines, so the package comment under Go's licence header stays with it, and a prose line
  that starts `// Output:` keeps what follows it until the next code. Neither shows in this
  repository, whose Go files carry no notice and no output line.
  Rust's scanner (the C family's again, with lifetimes, raw strings with their hashes, C
  strings, nested block comments and strings that run over lines) was checked on 2026-12-13
  against rustc's own lexer (`ra-ap-rustc_lexer`) over the 2,309 Rust files of the crates the
  Rust SDK and that lexer install: of 154,915 comments it removed 148,452, changed no token of
  code in any file, and a second pass found nothing. The 6,463 it kept are the blocks of
  comments that hold a licence notice, with the doc comment under such a header, by the same
  rule as in Go. A doc comment (`///`, `//!`) is a comment and goes.

### Releasing

The versions follow the rule in AGENTS.md: the SDK and `DASHBOARD_API_VERSION` move to the same
new minor whenever a method, an optional field, a tool or an error code is added, and the
command line keeps a version of its own, raising its minor when it gains a command or a flag.
On 2026-12-07 the owner set the CLI's first release to 1.0.0 while the SDK was at 1.1.0: "cli is
not published at all, it doesn't follow the sdk". There are no patch versions: on 2026-12-06 he
asked for "1.1.0 1.2.0 no need to go low", so a fix ships in the next minor too.
`OPENSEND_VERSION` and `CLI_VERSION` are the versions, held equal to the manifests by the tests,
and each version has its changelog entry (The changelog). Until a version is out, a change to the
package edits that version's entry, since the changelog check refuses an older entry without
`published`.

1. Raise the versions and add the changelog entries, without `published`. Run the gates, commit
   and push `main`.
2. Wait until Workers Builds has shipped the API and the site.
3. Run `bun run release:check` at the root, or `bun run release:check sdk` (or `cli`) for one
   package. It fetches `origin/main`, clones that commit into a
   temporary folder (a plain clone, never a worktree or a branch), installs and compiles the
   messages. It releases each package whose newest changelog entry has the version in the code
   and no `published`, so a new version of one package goes out alone, and it stops when the code and
   a changelog disagree, when every package is already published, or when `security.txt`
   expires within 60 days. When the version in the code of your working copy differs from the one
   on `origin/main`, a check prints a note and a publish stops, since only what is pushed gets
   published. It then typechecks the API, the SDK and the CLI, runs the API tests,
   builds both packages, packs the ones it releases, installs those tarballs into a project of
   their own in another folder, imports the SDK as an ES module and from CommonJS, typechecks a
   program against it, and runs the CLI. The smoke runs use Node itself, found on the PATH without
   the `node` that `bun run` puts first (that one is Bun), and fail when they find Bun. It ends
   with what it built and the command that publishes it (step 4). Its
   clone and its smoke project are removed when it ends, however it ends (Ctrl+C included): a
   check that passes keeps only its tarballs, in a small folder of their own, for a publish by
   hand, and a publish keeps nothing. Until 2026-12-07 every run left its clone behind, 16 GB by
   then. No hook runs it.

   The server's package goes the same way as the SDK and the CLI
   (`bun run release:check server`), taken whenever the newest entry of its changelog has no
   `published`. The check runs `bun run server:npm` in the clone (the server's typecheck and
   tests, the portable build of the dashboard and the bundle), packs `package/`, installs that
   tarball with Bun into a project of its own in the clone, asks it for its version, then starts
   it on a free port with a data folder of its own and asks for `/v1/health` and for the page of
   the dashboard, so a package that loads and serves nothing fails here. It ends with the tarball
   and the tag `server-v<version>`. Nothing is recorded for it afterwards: npm takes a version
   once, and the image refuses a tag that exists. The image is published apart, by the owner
   (Hosting, In containers).

   The SDKs in other languages and the Laravel package are packages of their own
   (`bun run release:check python`, `ruby`, `go`, `php`, `laravel`, `java`, `dotnet` or
   `rust`), each taken whenever its
   newest changelog entry has no `published`. For each, the check runs `bun run sdk:<name>` in
   the clone, builds what its registry takes, and tries that by itself. It needs the language at
   its floor on the PATH (Python 3.11; Ruby 3.3 with its `gem` command; Go 1.26 with `gofmt`;
   PHP 8.2 with curl, and Composer; a JDK 17 with Maven; the .NET SDK 8; Rust 1.88) and says so
   otherwise. A publish uploads each of them too, as the end of each item below says (step 4).

   - **Python.** It builds the wheel and the sdist with `python -m build` in a virtual
     environment inside the clone (which fetches `build` and `flit_core` from PyPI), installs
     the wheel alone in a second one, checks its version and runs the unit tests on it. It ends
     with the two files, which a publish uploads to PyPI with `uv publish`.
   - **Ruby.** It builds the gem with `gem build --output` into the folder of the tarballs,
     installs it alone with `gem install --local` into a folder of the clone, loads it from
     there with `GEM_HOME` and `GEM_PATH` (the bundled gems after it, so `minitest` is found),
     checks its version and where it loaded from, and runs the unit tests on it with `ruby -w`.
     Nothing is fetched and nothing is written to the system's gems. It ends with the gem, which
     a publish pushes to RubyGems with `gem push`.
   - **Go.** It copies `sdks/go` into the folder of the tarballs as `<slug>-go` (the files the
     public repository holds at its root), checks that its `go.mod` names the module path of the
     config, runs `gofmt -l`, `go vet` and `go test` on the copy, and builds and runs a program
     in a folder of the clone that requires the copy through a `replace` and prints its
     `Version`, which must be the version in the code. Nothing is fetched (`GOPROXY=off`,
     `GOTOOLCHAIN=local`). It ends with the folder. A publish clones the public repository at
     the module path, puts the folder's files in place of the ones there, commits them as
     `chore(release): <version>`, tags that commit `v<version>` and pushes the commit and the
     tag in one atomic push (`repositoryReleased` in `scripts/release/registries.ts`), and
     `proxy.golang.org` fetches the version on the first request for it. A major version past 1
     needs `/v2` at the end of the module path, so the owner decides it with the path.
   - **PHP.** It copies `sdks/php` into the folder of the tarballs as `<slug>-php` (the files
     the public repository holds at its root), checks that its `composer.json` names the package
     of the config, runs `composer validate --strict` and the unit tests on the copy, then
     installs the copy with Composer into a project of its own in the clone, from a path
     repository with Packagist switched off and the network disabled
     (`COMPOSER_DISABLE_NETWORK`), loads it from there, checks its version and where it loaded
     from, and runs the unit tests on the installed package, which holds no tests of its own
     (`.gitattributes`). It ends with the folder, which a publish puts in the public repository
     as it does for Go, and Packagist reads the tag through its GitHub hook. A repository that
     Packagist has never seen is submitted on packagist.org once, by hand.
   - **Laravel.** It copies `sdks/laravel` into the folder of the tarballs as `<slug>-laravel`
     before anything runs there, so the copy holds what git tracks and nothing Composer wrote,
     then runs `bun run sdk:laravel` in the clone. It checks that the copy's `composer.json`
     names the package of the config, runs `composer validate --strict` on it, and makes a
     project of its own in the clone that requires the copy and the PHP SDK of the clone, each
     from a path repository, with the copy's tests beside it. Composer installs it with Laravel
     and the test bench, which come from Packagist, so this step is not offline. The check
     loads the package from there, compares its version and where it loaded from, and runs the
     unit tests on the installed package, which holds no tests of its own. It ends with the
     folder, which a publish puts in a repository of its own as it does for the PHP SDK, last of
     all and only once Packagist lists the PHP SDK at the version in the code, since the package
     requires it: the publish waits up to ten minutes for that, then stops and says so.
   - **Java.** It runs `bun run sdk:java` in the clone, builds the SDK there with Maven
     (`mvn -B -q -ntp package`: the jar, its sources and its Javadoc), copies the three with
     the pom, named as Maven Central wants them, into the folder of the tarballs as
     `<slug>-java`, compiles a program against the jar in a folder of its own and runs it,
     which prints the version and where the class was loaded from (both must be the jar's),
     and compiles and runs the unit tests against the jar. It needs a JDK 17 or newer
     (`JAVA_HOME`, or `java` and `javac` on the PATH) and `mvn` on the PATH. While `JAVA_HOME`
     is not set, the release sets it to Homebrew's `openjdk` when that is installed and puts
     its `bin` first on the PATH for every step, since macOS keeps a `java` and a `javac` on
     the PATH that only say no JDK is installed (the release of 2026-12-17 stopped there once). It ends with the
     folder. A publish makes the bundle Maven Central takes (`centralBundle` in
     `scripts/release/registries.ts`): the jar, its sources, its Javadoc and the pom, each
     signed by `gpg` with the key of the support address (`OpenSend <support@opensend.sh>`,
     ed25519, the owner's) into its `.asc`, which `gpg --verify` checks at once, and each with
     its `.md5`, `.sha1`, `.sha256` and `.sha512`, under `sh/opensend/opensend/<version>/` in
     one zip with no folder entries (`zip -D`). It posts the zip to the Portal's Publisher API
     (`/api/v1/publisher/upload` with `publishingType=AUTOMATIC` and the token as a Bearer
     value) and asks `/status` until the deployment says `PUBLISHING` or `PUBLISHED`; one that
     says `FAILED` stops the run with Central's errors, and one still checked after ten minutes
     stops it untagged, naming the deployment to watch. The signing reads `GPG_PASSPHRASE`
     from envless when it is set and hands it to `gpg` on its standard input
     (`--pinentry-mode loopback`); without it, `gpg` asks in a window of its own, which only
     someone at the Mac can answer. The namespace `sh.opensend` was proven to Central once,
     with a DNS record. Why the script makes the bundle, and not Maven: the `release` profile
     of the pom builds and signs (`verify`), but its upload step, the
     `central-publishing-maven-plugin` 0.9.0, packs files of Maven's own local repository into
     the bundle under Maven 3.10 (`maven-metadata-local.xml`, `_remote.repositories`), and
     Central refuses that bundle ("Bundle has content that does NOT have a .pom file"). So
     1.0.0 went up on 2026-12-14 as a bundle made by hand, and the publish makes the same
     bundle since 2026-12-17. A key sent over plain `hkp` did not arrive: send it over `hkps`.
     The public half of the key is on keyserver.ubuntu.com and keys.openpgp.org. A user token
     is made at `central.sonatype.com/usertoken` and shown once.
   - **.NET.** It runs `bun run sdk:dotnet` in the clone, packs the SDK with `dotnet pack`
     into the folder of the tarballs as `<slug>-dotnet`, and makes a project of its own in the
     clone that asks for exactly that version, with the folder as its first source and a
     package folder of its own, so that nothing cached answers for it. It runs that project,
     which prints the version and where the assembly was loaded from, and checks that the
     package was installed from the folder. It needs the .NET SDK 8 or newer (`DOTNET_ROOT`, or
     `dotnet` on the PATH). It ends with the package, which a publish pushes to NuGet with
     `dotnet nuget push --skip-duplicate`, and NuGet validates and indexes it within minutes.
   - **Rust.** It runs `bun run sdk:rust` in the clone, packs the crate with `cargo package`
     (without cargo's own build of it, since the next steps build it), copies the `.crate`
     into the folder of the tarballs as `<slug>-rust`, unpacks it, refuses one that carries
     anything but the SDK, runs the crate's own tests from the unpacked files, and builds and
     runs a program on them that prints the version. It needs Rust 1.88 or newer (`cargo` on
     the PATH). It ends with the crate. crates.io takes no file from a browser, and cargo
     uploads from the source, packing the same files again: a publish runs
     `cargo publish --locked` in `sdks/rust` of the clone, at the checked commit.
4. The publish. `bun run release:publish` runs the same check and then uploads what it built,
   each package to its registry, for every package that is ready, or for one package when it is
   given its name (`bun run release:publish rust`). An agent runs it since 2026-12-17, at the
   owner's word ("when we do releases you do that not me"). Before that day only the owner
   published, and the script uploaded to npm alone: every other registry was a step of his by
   hand, which he asked to end that day. With no name a run takes every package that is ready,
   so it needs each language that is ready on the machine (step 3), and since 2026-12-17 every
   one of them is on the Mac. On 2026-12-13 a run with no name stopped before publishing
   anything because the Java SDK was ready and the Mac had no JDK, which is why publishing took
   the npm packages alone until 2026-12-17. `bun run release:check` uploads nothing.

   A run that publishes first asks each registry whether it already serves the version in the
   code, anonymously: npm's abbreviated document, PyPI's JSON, the gem's download, NuGet's flat
   container, the index of crates.io, `maven-metadata.xml` on repo1, and `git ls-remote` for the
   tag of a public repository (`releaseServed` in `scripts/release/registries.ts`). It leaves
   out a package that is already there, so a run that stopped halfway is run again as it is,
   and a registry that does not answer stops the run. It then stops, before building anything,
   when a token the packages left need is empty, naming each with where to make it and the
   command that sets it, and when a tool is missing: `uv` for Python, and `gpg` with the secret
   key of the support address and `zip` for Java.

   The tokens live in envless, project `sdk`, environment `prod`, and they are the owner's: he
   makes each on its registry and sets it there with `envless var set <name> --workspace bfzli
   --product opensend --project sdk --env prod`, which asks for the value, so a token never
   passes through a chat or a command line, or types it in the envless dashboard.
   `bun run release:tokens` lists them by name, set or empty, never their values, and an agent
   may run it. It also keeps every name in place: it makes the environment `local` in the
   project when it is not there, and adds each token name that `prod` or `local` lacks with an
   empty value, without touching a value that is set, so the owner only fills the values in. The
   owner asked for that on 2026-12-17 ("we want ... same key as null"); no release reads `local`.
   It was made that day and given the names, and `prod` was given the names it lacked.
   `NPM_CONFIG_TOKEN` is for npm (a granular
   token limited to the `@open-send` scope, with publish rights and the two-factor bypass),
   `UV_PUBLISH_TOKEN` for PyPI (a token for the project), `GEM_HOST_API_KEY` for RubyGems (a key
   with the push scope; while the account's multi-factor level is UI and API every push asks for
   a code and the run stops there, and UI and gem signin lets the key push), `NUGET_API_KEY` for
   NuGet (a key that pushes, with the glob `OpenSend`), `CARGO_REGISTRY_TOKEN` for crates.io (the
   publish-update scope for the crate), `CENTRAL_TOKEN_USERNAME` and `CENTRAL_TOKEN_PASSWORD`
   for Maven Central (a user token), and `GPG_PASSPHRASE`, which is optional (Java, above). The
   Go module and the Composer packages need no token: their tags are pushed with the git sign-in
   of the machine. Each token reaches the one command that uploads with it and nothing else: the
   install, the checks, the tests, the builds, the packs and the smoke runs get an environment
   without any of them (`RELEASE_TOKEN_NAMES`). So a tool that prints or saves its environment
   holds none. It is not a wall against a hostile dependency: the release script itself has them for
   its whole run, macOS lets a program read the environment of another one of the same person, and
   such a program could ask envless for them as the script does. What an install or a build runs is
   trusted, and a release runs on a machine that is.

   The order is npm (the SDK first, then the CLI, then the server), PyPI (`uv publish`),
   RubyGems (`gem push`), the Go module and the PHP SDK (their public repositories), NuGet,
   crates.io, Maven Central, and the Laravel package last. Right after each upload the script
   tags the commit it built from with an annotated tag of the package (`sdk-v1.5.0`,
   `python-v1.2.0` and the like, `releaseTag`) and pushes that tag alone to `origin` with
   `--no-verify`: a tag carries no code, and the push hook would lint every file on disk, other
   sessions' unfinished files included. A tag that is already there is left as it is. It ends
   with what it uploaded, what was out before it ran, and the steps that follow (5 to 7).

   Each token has one name in all three of the owner's products (OpenSend, Nextmail and
   Mailbox): the name its own tool reads. So the npm token is `NPM_CONFIG_TOKEN`, which
   `bun publish` reads; it was `NPM_TOKEN` here until 2026-12-17, when the owner asked for one
   name everywhere, and `release:tokens` moved its value to the new name (`RELEASE_TOKEN_RENAMES`,
   by `token-move.ts`, which never prints a value). envless asks for a verification code to
   remove a variable, which only an interactive terminal answers, so the old name is removed by
   the owner. The report also asks npm's registry (`/-/whoami`, the call `npm whoami` makes)
   whether it takes the npm token, since a publish token of npm expires: on 2026-12-17 it
   refused the token of every product, a week after they were made.
   For npm the publish writes a temporary npm config that reads `NPM_AUTH_TOKEN`, which only
   `npm whoami` and `npm publish` are given, with the value of `NPM_CONFIG_TOKEN` (the file holds
   `${NPM_AUTH_TOKEN}`, never the token, and npm never sees a variable it would read as its own
   setting), and checks the token with `npm whoami` before building. It
   waits half a minute for npm to list each version, asking npm anonymously (an empty npm
   config), because npm shows a version it is still checking to its owner.
   npm checks every new version for malware before anyone can install it: its Versions tab says
   Validating, and `npm view` answers 404 to everyone but the owner until the check ends, which
   took three minutes for the SDK's 1.0.0 and can take most of an hour. A package that is new
   also gets a public placeholder version, `0.0.0-stage` ("Temporary package placeholder for
   staged publishing", two files), which npm makes itself, whoever publishes: both the token and
   the owner's own login got one on 2026-12-06. When npm does not list a version within the half
   minute, the script says npm is checking it and must not be published again, rather than
   failing. The owner may remove a placeholder within 72 hours with
   `npm unpublish <package>@0.0.0-stage`. npm plans to end direct publishing with a two-factor
   bypass token in January 2027 (such a token will only stage, and a maintainer approves with
   his second factor), and the script has to change with it.

   Agents publish by that one command and no other way. `scripts/deploy-guard.jq` lets
   `bun run release:publish`, `bun run release:tokens` and `bun run image:publish` through and
   refuses the release script's `--publish` run by hand, any command naming `NPM_CONFIG_TOKEN`,
   `NPM_TOKEN`, `NPM_AUTH_TOKEN`, `_authToken` or `.npmrc`, the envless projects `sdk` and `release` (named or behind a
   variable), `publish`, `unpublish`, `deprecate` and `dist-tag`, npm's `stage`, `owner`,
   `access`, `trust`, `token`, `org` and `team` in every abbreviation npm accepts (`pub`, `unp`,
   `dist-tags` and the like), whatever runs them. Since 2026-12-13, at the owner's word, two steps
   that follow a publication are an agent's to do as well: the CLI's listing in the MCP Registry
   (`mcp-publisher login` and `publish`, step 6) and the GitHub release of a version a registry
   serves (step 7). Since 2026-12-12 it also refuses what publishes the SDKs in other languages
   by hand: `twine upload` (`python -m twine`, `pipx run twine`, `uvx twine`), `uv`, `poetry`,
   `flit`, `hatch` and `pdm publish`, `gem push`, `yank` and `owner`, `rake release`, a
   `git push` that names a version tag such as `v1.0.0` (bare, under `refs/tags/`, under a
   folder such as `sdks/go/`, or as `HEAD:refs/tags/...`) or pushes `--tags`, `--follow-tags` or
   `--mirror`, and `gh release create` with such a version tag and no `--verify-tag`, which
   would make the tag and so publish the Go module or the Composer package. Since 2026-12-13 it
   also refuses Maven's `deploy` goal and the deploying goals of its plugins (`mvn`, `mvnw` and
   `mvnd`), `cargo publish`, `yank`, `owner` and `login`, `nuget push`, `delete` and
   `setapikey`, and any command naming `CARGO_REGISTRY_TOKEN`, `NUGET_API_KEY`, a
   `CENTRAL_TOKEN` value, a `GPG_PASSPHRASE` (Maven's included), `UV_PUBLISH_TOKEN`,
   `.cargo/credentials` or `.m2/settings.xml`. With `--verify-tag` the command refuses a tag that
   is not in the repository, so it can only describe a version that is already published, and an
   agent may run it since the owner's word of 2026-12-13 (step 7). For RubyGems it also refuses
   the prefixes RubyGems expands to those three commands (`gem pu`, `gem y`, `gem ow` and the
   like), `gem release` and `gem tag` of the gem-release plugin, and any command naming
   `GEM_HOST_API_KEY` or `.gem/credentials`. The refusal of a version tag is what covers the Go
   module and the PHP package by hand: a `v<version>` tag in its public repository publishes
   each (The SDKs in other languages). `scripts/deploy-guard-tests` holds what it refuses and
   what it lets through (`bun test deploy-guard` in `scripts`). The guard is a tripwire, not a
   lock: it reads the command an agent types, not what a script runs, and `npm login` leaves a
   session in `~/.npmrc`, so the owner signs out with `npm logout` after a release he made with
   his own login.
5. Once each registry serves its version to everyone, set `published` on the entries released, run
   `bun run prerender:paths` in `apps/web`, which hands that on to every page with an install line,
   run `bun run sdk:surface sdk` (or `cli`) in `apps/api` for each npm package released, which
   records that package's part and keeps the other's, commit, and push `main`. The publish has
   already tagged the commit and pushed each tag on its own (step 4). A tag it did not push (a
   run that stopped between an upload and its tag, or a version published by hand before
   2026-12-17) is made the same way, by name: `git tag -a sdk-v1.0.0 <commit> -m
   "@open-send/sdk 1.0.0"`, then `git push origin sdk-v1.0.0`. Never `git push --tags`: the
   local tag `mailbox-history` holds 1,135 commits of the old history that must not reach
   GitHub. The push rules check branches only, so tags pass.

   An SDK in another language, and the Laravel package, take the same step with a tag of
   their own (`python-v1.0.0`, `ruby-v1.0.0`, `go-v1.0.0`, `php-v1.0.0`, `laravel-v1.0.0`) and
   with `bun run sdk:published <name>` in `apps/api` in place of `sdk:surface`
   (`SDK_PUBLISHED_IDS`). That command records the files the package ships, as
   they are on that commit, in `apps/api/src/testing/surface/published-languages.json`: its
   version, the number of files and one SHA-256 over their paths and contents. The files are the
   code, the manifest, the README and the licence (`SDK_PUBLISHED_SHIPPED`), not the tests, which
   no package installs. It refuses a language whose changelog marks nothing published, and one
   whose code is past the version that went out. From then on `test/sdk-published.test.ts` fails
   when a recorded file changes while the version in the code is the recorded one, when a version
   goes back, and when a changelog marks a version published that has no recording: no registry
   takes a version twice, so a change to what a package ships, its README included, comes with a
   new version and a changelog entry that has no `published`.

   `sdk:surface` records what a package offers in `apps/api/src/testing/surface/`, under the
   newest version its changelog marks `published` (it reads that from `release-state.ts`, and
   refuses a package with none). `published.json` holds the SDK part since
   2026-12-06: every method with its verb, path, tool, scope and call shape (`idOnly`, and
   `idFirst` for a call that takes the id first), every input field down to the nested ones
   (`attachments[].path`) with its kind, whether it is required and its limits (lengths, numbers,
   items, pattern, format, the values it may take), every path of every answer, the SDK's own
   codes and the API's codes with their type and status. The CLI part (the command line: the
   commands, the flags of the built-in commands and of every command, and the exit codes with
   their JSON codes) came with the CLI's 1.0.0 on 2026-12-07. `published-types.generated.ts` is a
   copy of the SDK's types of the recorded version.

   From then on `test/surface.test.ts` fails when a published method, field, tool, scope, call
   shape, answer path or code is gone or changed, when an optional field became required, a new
   field is required or a limit is tighter, and when the recording is missing. When anything was
   added it requires the minor of `OPENSEND_VERSION` to be above the recorded one (the same for
   `CLI_VERSION` and the CLI's part), and a minor with nothing added, such as 1.1.0 with fixes
   only, passes.
   `test/surface-types.ts` fails the typecheck when a published method is gone, when an input a
   published caller sends no longer fits, when an answer no longer fits what a published caller
   reads, and when the copied types are empty. On 2026-12-11 the owner decided that a new value
   in an answer's union (a new step kind, a new webhook event name, a new status) is a minor
   version, like a new optional field: the API is shared, and a published caller meets such a
   value only once someone uses the new feature. So the check compares the answers with every
   text union read as text (`Widened`): a field or a path that is gone, or whose kind changed,
   still fails it, and a union that gains a value does not. Before that day a new value failed
   it, which is why the attachments of a received email were first one method,
   `inbound.inspect`; it was never published, and on 2026-12-12 the owner's brief made it
   `inbound.attachments` and `inbound.attachment`, which answer `attachment` objects (The
   platform, The files of received mail). A new call name, namespace or scope is still the
   owner's decision first: `methods.list` answers them as the unions of `DASHBOARD_NAMESPACES`,
   `DASHBOARD_CALLS` and `DASHBOARD_SCOPES`, so the check no longer stops one by itself. The scope
   `emails:write`, added on 2026-12-12 so that deleting received mail does not ride on a scope
   that means something else, went out with 1.3.0.
6. Each time the CLI goes out, and once npm serves it to everyone, list its version in the MCP
   Registry: `mcp-publisher validate`, then `mcp-publisher publish`, in `packages/cli`. It sends
   `server.json`, whose version the tests hold to the CLI's, and the Registry reads `mcpName` from
   the package on npm. The first time, prove the namespace `sh.opensend` with the DNS of
   `opensend.sh`, following the Registry's guide: make an Ed25519 key
   (`openssl genpkey -algorithm Ed25519 -out key.pem`), publish its public key as a TXT record on
   the apex, `v=MCPv1; k=ed25519; p=<public key>`, where the public key is
   `openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64`, check it with
   `dig TXT opensend.sh`, then run `mcp-publisher login dns --domain opensend.sh --private-key
   <hex>` with the key's 32 bytes in hex. Keep the key in envless beside `NPM_CONFIG_TOKEN`: the
   Registry's sign-in expires, and a later listing signs in again. The namespace was proven on
   2026-12-13 with that record on the apex, and since that day an agent may run the listing; the
   key is the owner's to keep. It was not kept the first time: the same evening the sign-in had
   expired and the key was gone, so a new key was made, the owner replaced the record on the
   apex with its public half, and 1.2.0 was listed with it. A key that is lost costs exactly
   that, one new record. The token the product's Cloudflare values hold cannot change DNS, so
   the record is the owner's to paste.
7. Once npm serves a version, give its tag a GitHub release on the public repository, with its
   changelog entry as the notes: `gh release create sdk-v1.3.0 -R opensendhq/opensend
   --verify-tag --notes-file <notes>`, the newest SDK release marked latest. The notes are the
   entry's title, summary and changes, read from `site-changelog-sdk.ts` or `site-changelog-cli.ts`,
   so the release says what the changelog says. Every version from the SDK's 1.0.0 and the CLI's
   1.0.0 got one on 2026-12-13, made by an agent at the owner's word. An SDK in another language
   gets one here under its own tag (`python-v1.0.0`, `ruby-v1.0.0`, `go-v1.0.0`, `php-v1.0.0`,
   and `laravel-v1.0.0` for the Laravel package),
   and the public repository of the Go module and of each Composer package gets one for the
   tag the owner pushed there: `gh release create v1.0.0 -R opensendhq/opensend-go --verify-tag
   --notes-file <notes>`. Those of `opensend-go`, `opensend-php` and `opensend-laravel` were made
   on 2026-12-13 the
   same way, when the owner asked for them ("also do this for me").

Since 2026-12-13 the manifests of the SDK, the command line and the server name the public
repository (`repository`, with the package's folder), which npm shows from the next version
each publishes: the SDK's 1.3.0 and the CLI's 1.1.0 went out without it. A repository link does
not bring provenance by itself: npm shows provenance only for a package published from CI with an
OIDC token (trusted publishing), and this repository has no workflows, by rule. A package
published by hand carries none.

`/.well-known/security.txt` says where to report a vulnerability: `support@opensend.sh`
(`PRODUCT_SUPPORT_EMAIL`, the `SUPPORT_MAILBOX` of `PRODUCT_CONFIG` at the domain), with an
`Expires` a year ahead (`SECURITY_TXT_EXPIRES` in `apps/api/src/constants/security-txt.ts`) and
the security page as its policy. The site Worker (`apps/web/worker.ts`) and the API Worker serve
it. A server of one's own serves none, since our address is not the one to write to about a
stranger's server. Both npm READMEs name the same address, and so does `SECURITY.md` in the
public repository. `test/dashboard-group.test.ts` fails while `Expires` is within
`SECURITY_TXT_RENEW_DAYS` of today.


## Signing in a program

On 2026-12-06 the owner asked for a browser sign-in for the command line and for MCP clients,
"somehow in background that generates then those tokens keys that were created for that". It is
an OAuth 2.1 authorization server inside the API, as the MCP authorization spec describes it. It
signs no person in: a person who is already signed in allows a program, and the program gets an
API key made for it.

| Address | Does |
| --- | --- |
| `/.well-known/oauth-protected-resource` | On the API's address, which server signs in for the API. On `mcp.opensend.sh`, which one signs in for MCP. Where MCP is at `/mcp`, that is `/.well-known/oauth-protected-resource/mcp` |
| `/.well-known/oauth-authorization-server` | The endpoints below, PKCE `S256`, public clients only, scopes `full` and `sending` |
| `POST /v1/oauth/register` | Dynamic client registration |
| `GET /v1/oauth/authorize` | Checks the request and sends the browser to the consent page; a broken request is answered by the API itself (400) unless the redirect is on this computer |
| `GET /v1/oauth/request` | What the consent page shows, and the workspaces of the person |
| `POST /v1/oauth/decision` | The person allows or denies, signed in, from the app's origin |
| `POST /v1/oauth/token` | Trades the code and its verifier for the key |

- **Nothing stored until the person allows.** A client id is the client's name and redirect
  addresses, signed with `AUTH_SECRET` (`ports.sign`), and so is the request the consent page
  carries (ten minutes). Registration writes nothing, so anyone may register. A `client_name` containing
  the product's name (ignoring case, spaces, punctuation and invisible characters) is refused,
  `invalid_client_metadata`, unless every redirect address is on this computer, and control and
  format characters are removed from every name. Without
  `AUTH_SECRET` the endpoints answer `temporarily_unavailable`.
- **Redirect addresses.** https, http on this computer (127.0.0.1, localhost, [::1], any port at
  sign-in, as RFC 8252 asks) or an app's own scheme. No fragment, and no `javascript:`, `data:`
  or `file:`.
- **The consent page** is `/authorize` in the app (`DashboardAuthorize`), outside the dashboard
  frame like the invitation page, so the early redirect sends a signed-out visitor to sign in
  and back. For a program on this computer it shows the client's name and lets the person pick the
  workspace and `full` or `sending`; for a website it is headed by its host, says
  the program chose its name itself, and offers `sending` first. An app with a scheme of its own is
  a third case since 2026-12-23 (`app` on the view): the page is headed "An app on this device",
  shows the address that opens it, scheme included and 120 characters at most (`shownRedirect`),
  and says to allow it only if the person started this in an app they trust. Before, it was headed
  by whatever stood where a host would, so an app could look like a website. A role that cannot
  make keys cannot allow. Framed
  inside another site it refuses to show the buttons.
- **Allow waits a second.** It works from one second after the page appears or comes to the front
  (`useSettledView`, `SETTLED_VIEW_MS`), so a click meant for a page that was over it a moment
  before allows nothing. Where a two-factor code is typed there is no wait, since typing it is
  proof enough. `test/consent-page.test.ts` holds both.
- **The grant** is a row in `oauth_grants`: the hash of the code, the client, the redirect, the
  PKCE challenge, the access and the person, for five minutes. The token endpoint needs
  `client_id` and `redirect_uri` (`invalid_request` without them), finds the grant by the hash and
  removes it before it checks anything (a code works once, even when the check fails), requires
  both to match, checks that whoever allowed it is still a member whose role may make keys, then
  makes the key with `createApiKey`, named after the client, live, with the access chosen.
- **The key is the token.** There is no refresh token: revoking it on the API keys page signs the
  program out. It has no expiry, unless the person asks programs for their two-factor code: then
  the consent page takes a code and the key lasts one hour (Two-factor authentication).
- **The key lives no longer than its person's access.** It is the one kind of key that carries
  `personId`, and `keyActor` asks `keyMakerOf` for that person on every request: an active member of
  the workspace whose role may make keys, the condition the token endpoint asks for too. When there
  is none, the key is removed and the request is answered 401. `members.remove`, `members.update` to
  a role that cannot make keys, a paid plan that ends and `account.remove` remove such keys at once,
  so the API keys page shows no dead one. A key made by hand, and one a program makes with
  `apiKeys.create`, carries no person and stays, and the two-factor rule of a workspace still stops
  no program.
- **Discovery.** A request without a key is answered 401 with
  `WWW-Authenticate: Bearer resource_metadata="..."`. The public endpoints answer CORS from any
  origin, without credentials, for clients that run in a browser. On a server of one's own,
  `apps/server` sends the `/.well-known/` paths to the API too.
- **Tests.** `test/oauth.test.ts` runs the whole flow against the API in memory, with the
  refusals, and `test/cli.test.ts` signs the command line in through a fake browser.

## The docs

The public documentation is served by the web app under `/docs`. It is developer documentation and
nothing else: 68 pages of prose, of which 38 are quickstarts and six are guides for coming from another
service, a page for each of the 26 API resources and a page for each of
the 153 methods (`bun run docs:reference` prints the last two counts). The owner asked for that shape on 2026-11-27, after an earlier version that sat
inside the marketing frame with a flat list of links ("no search no structure").

Four route modules in `packages/app/app/docs` draw the pages inside `DocsFrame`, which the fifth,
`layout.tsx`, draws as the layout route (`docsRoutes` in `app/route-groups.ts`):

| Route | Path | Draws |
| --- | --- | --- |
| `index.tsx` | `/docs` | the first page |
| `topic.tsx` | `/docs/<page>` | a page of prose (`DocsPageView`), whose text is loaded by its address (below) |
| `resource.tsx` | `/docs/api/<resource>`, `/docs/sdk/<resource>`, `/docs/cli/<resource>`, `/docs/mcp/<resource>` | a resource and the list of its methods, each with what it does (`DocsResourcePage`, `docsMethodSummary`) |
| `method.tsx` | `/docs/api/<resource>/<call>`, and the same under `/docs/sdk`, `/docs/cli` and `/docs/mcp` | one method (`DocsMethodPage`) |

The two reference modules serve four paths each (`DOCS_PAGE_ROUTES` gives each its own route id),
and read which view to draw from the address (`docsFaceOf`). The running dev server learns a new
route only when `apps/web/app/routes.ts` itself changes, so after adding one to the table, run
`bun run routes` in `apps/web`, which writes the stub of a new route module (The web app), then
save that file or restart the web side.

The frame is the docs' own, not the site's (`components/docs/docs-frame.tsx`):

- **The top bar** has the logo, five tabs and, on the right, in the order of the site's header:
  two quiet icon buttons, the status (`DocsStatusLink`, which opens the status page in a new tab)
  and the theme, which is the shared one-click `ThemeSwitch`, then the repository with its star
  count, Sign in as an outline button and Get started. The star count came back here on
  2026-12-05, when the owner asked for it everywhere, and it stays although the site's header lost
  its own on 2026-12-22, because the docs have no banner. From `lg` to `xl` it is left out, because
  the five tabs need the room.
  The tabs are the parts of the docs, Documentation, API reference, SDKs, CLI and MCP, and the bar
  marks the one the page belongs to. The owner asked for SDKs and MCP as tabs of their own, and for
  the theme and the status up here, on 2026-11-29. The CLI tab came with the command line on
  2026-12-06.
- **The sidebar** holds the search button and the pages of the open tab in groups, and ends in a
  band of pixels (`PixelField`), which is decoration and nothing else. In the four reference tabs
  a resource opens to its methods, with the verb beside each in the API reference. In the
  Documentation tab two rows open the same way: Quickstarts to its 38 guides under three small
  headings (Languages, Frameworks, Platforms), and Migrate to its six, each with its mark. A guide in
  such a row is `aside`: it has its place in the breadcrumb and the pager, and the search names the
  row it stands under. The MCP tab
  also lists the pages for each client under "Connect a client": those are pages of the site, so
  they carry an arrow and stay out of the pager. On a phone the same sidebar is a sheet behind the
  menu button, with the five tabs above it.
- **The rail** on the right lists the sections of the page and marks the one being read
  (`useDocsSpy`). A method page has its examples there instead. Below the `xl` width the same list
  folds open under the title (`DocsTocInline`). Its column has its width before the list is read
  (`DocsArticle` is a grid from `xl` up), because the list comes after the article in the page: until
  2026-12-23 a slow browser painted the article 80 pixels too wide and then moved it.
- **Copy page** beside the breadcrumb copies the whole page as Markdown, for an agent or a note
  (`lib/docs-markdown.ts`): the prose with its links made absolute, every example, every table,
  and on a method page its parameters, what it returns and the example with its answer. Since
  2026-12-05 the button has a second half that opens a menu (`DocsCopyPage`), which the owner
  asked for and called very important: Copy page, View as Markdown (the page's own `.md`
  address, Pages made at build time), Open in ChatGPT, Claude or Perplexity, each with a
  sentence that names that address (`MARKDOWN_ASSISTANTS` in `constants/markdown.ts`, addresses
  of the form `?q=`), and Connect an agent, which leads to the MCP guide. Each of the three shows
  its own mark, and Connect an agent shows MCP's. On the dev server the `.md` file does not
  exist, so View as Markdown opens the same text drawn in the browser.
- **The first page** (`/docs`) has a head of its own (`DocsStartHero`, `DocsStartLinks`): a
  framed band with the Docs tag, the title, a pixel field in the docs' blue, and six cells in
  the colours of their features that lead to the main guides. The owner asked for "some
  decoration on the initial page" on 2026-12-05. Every other docs page keeps the plain title
  with a line under it, which he asked for on 2026-11-29. The cells are navigation, so they are
  not in the page's Markdown. Its section on the SDK ends with the languages and their guides, the
  same grid as on Quickstarts (`docsView(DOCS_VIEWS.LANGUAGES)`).
- The first thing the Tab key reaches is a link that skips to the page (`DOCS_MAIN_ID`).

Everything the sidebar, the tabs, the pager, the breadcrumb and the search show comes from one
constant, `DOCS_NAV` in `constants/docs-nav.ts`: five tabs, each a list of groups, each a list of
items, and a resource item carries its methods. The groups of the four reference tabs follow the
dashboard's own menu (`DOCS_RESOURCE_AREAS`, by namespace, built by `docsAreaGroups(face)`), and a
resource that no area names yet lands in "More", so a new one never disappears.
`docsPlaceOf(path)` in `lib/docs.ts` answers where a page sits. The SDK, the command line and the
MCP pages of prose keep their addresses (`/docs/sdk`, `/docs/cli`, `/docs/mcp`) and open their
own tabs. The command line's tab has four pages of prose (`constants/docs-pages-cli.ts`): the
command line, sign in and profiles, commands and input, output and scripts. The MCP page has a
section on the skill for an agent that writes the code of an app (Pages made at build time, A skill
for an agent that writes code).

**A page loads its own text.** Since 2026-12-22 a guide no longer brings the text of every other one:
`DOCS_PAGE_LOADERS` (`constants/docs-page-loaders.ts`) has a line for each address, `DocsTopicPage`
waits for that one file (`docsPageLoading`), and what a page needs before its text comes, its title,
its description and its place in the navigation, is in its head (`DOCS_HEADS`, `DOCS_GUIDE_HEADS`,
`DOCS_MOVE_HEADS`). The list of all texts, `DOCS_PAGES` (`constants/docs-pages.ts`), is read by the
search, the Markdown twins and the tests, and by no page. The method reference is the heaviest file
of the docs (209 kB compressed that day), so only what shows a method loads it: the reference pages,
and a guide that
prints a method's example (`constants/docs-examples.ts`). A link that a visitor points at warms its
page (`lib/site-page-warm.ts`). `test/docs-pages.test.ts` opens every address through its loader,
and `test/web-separation.test.ts` fails when `topic.tsx` reaches a text by itself again.

**Search** is the dialog behind `mod+K` and `/` (`DocsSearch`, on the shared `SearchList`). Its
index is built in the browser the first time it opens (`lib/docs-search.ts`), from the same
constants the pages read: every page and every section with its text, every resource, every method
(found by its title, its path, its name, its command, its tool, its scope and the names of its
parameters), every error code, every webhook event and every scope. That index arrives as a file of
its own (`useDocsSearch`), and until it is there a search looks through the titles and first lines of
the pages (`lib/docs-search-pages.ts`), so the first letters typed already find something. An empty
search lists the
pages. Ranking is the shared `rankSections`, and each group shows its best `DOCS_SEARCH_LIMIT`.

**A method page** shows the method on the left (what it does, its address, the scope it needs,
its parameters split into path, query and body by `docsFieldGroups`, and what it returns) and the
example request and answer on the right, which stay in view while the page scrolls.

**One method, four views.** A method is one declaration behind REST, the SDK, the command line and
MCP (rule 12), so its page exists four times, and a switch under the title ("View as",
`DocsFaceSwitch`, on the shared `SegmentedLinks`) goes from one to the next. The set is
`DOCS_FACES` (`rest`, `sdk`, `cli`, `mcp`) and the examples of each are `DOCS_FACE_LANGUAGES`,
both in `constants/docs.ts`. The labels, paths and names of a view are in `constants/docs-faces.ts`,
and its bar, fields and notes come from `docsFacePieces`, `docsFieldSections` and
`docsReturnsNote` in `lib/docs.ts`:

| View | The bar shows | Fields | Examples | Also says |
| --- | --- | --- | --- | --- |
| REST | the verb and the path, with "Try it" | path, query and body | cURL, TypeScript, Python, Ruby, Go, PHP, CLI, MCP | |
| SDK | the call as the client takes it, `opensend.audiences.join(id, input)` | one list, "Input" | TypeScript, Python, Ruby, Go, PHP | that the call answers with the answer, a promise in TypeScript, and what it throws |
| CLI | the command with its ids, `opensend audiences join <id> <contact> [flags]` | one list, "Flags", each field as its flag | the command | its effect, how the answer prints and that a refusal ends with an exit code |
| MCP | the tool name | one list, "Arguments" | the `tools/call` | what the tool does to the world (its effect, which is the hint a client is given), and how an answer and a refusal come back |

- The SDK call is spelled by `docsSdkCall`, from the same rule as the client's types
  (`OpenSendCallOf` in `packages/opensend`): a required `id` goes first on its own, the rest
  is one object, and the object is marked optional when nothing in it is required. If that type
  changes, change `docsSdkArguments` with it.
- Under the bar, a Same method row (`DocsSameMethod`) names the method in every other view it
  has, each as its line (`docsFaceLine`), linked to that view (`docsOtherFaces`). The open view
  is not listed, and a method with no other view has no row.
- A method without a tool has no MCP view and no CLI view, and the 16 that only a signed-in
  person may call have no SDK view: the switch and the Same method row leave them out, the tabs
  do not list them, and their addresses show the missing page (`docsFaceMethods`). A resource
  with no tool at all, as the assistant (`ask`), has neither page.
- The tester is on the REST view only, because it sends an HTTP request.
- The tables of every method on the SDK, command line and MCP pages list only the methods that
  view has (`docsFaceMethods`) and link each row to its own view (`docsSurfaceTable`), in the
  page's Markdown too, and so do the tool and the command in the method table of a site
  page.
- Copy page copies the view that is open (`docsMethodMarkdown(method, resource, origin, face)`),
  with the Same method list after its line. A resource's Markdown links the same resource in its
  other views.
- Search lists a method once, on its REST page.

**The tester** is the "Try it" button on a method page (`DocsTester`). It sends a real request
from the browser to the API this web app is built for (`BACKEND_URL`) and shows the real answer:
the status, the time it took, the request id and the body.

- It asks as the person who is signed in (the session cookie, in their first workspace, because the
  docs cannot read the workspace the dashboard keeps on its own origin) or with an API key that is
  pasted in. The key lives in memory for the visit
  (`DocsTesterProvider`) and is never stored. The session is only looked up once the tester opens.
- Path and query values start empty, with the sample as a placeholder, and the body starts as the
  sample. The sample is read from the method's printed cURL (`docsTesterSample`), whose shape a
  test in `apps/api` holds.
- The address in the bar and the cURL under the answer follow what is typed. The cURL names
  `OPENSEND_API_KEY`, never a key.
- A method that changes, sends or removes says so above the form, because the request is real, and
  the button of one that removes is the destructive one. A method only a signed-in person may call
  has no tester.
- It works because the API accepts both a key and the session on `/v1`, and allows the web app's
  origin (The API group). A page served from another origin would be refused by the browser.

Nothing in the reference is written by hand. `bun run docs:reference` in `apps/api` writes six
files into `packages/app/constants`:

| File | Holds |
| --- | --- |
| `docs-index.generated.ts` | the resources and their methods in short, every scope with who has it, every error kind and code, every webhook event with a payload, one signed delivery, the facts of the SDK, of the SDKs in the seven other languages and of the command line, and the snippets the guides show |
| `docs-methods.generated.ts` | every method in full: its parameters and returned fields, and an example request for cURL, TypeScript, Python, Ruby, Go, PHP, the command line and MCP with the answer it got |
| `site-starters.generated.ts` | six ready-made templates drawn in one look each, with their HTML, and how many templates and looks there are. The homepage's Templates section shows them |
| `docs-stacks.generated.ts` | the files the quickstarts print, by framework, each with the version it ran on (Quickstarts, below) |
| `docs-moves.generated.ts` | the samples and the scripts of the migration guides (Coming from another service, below) |
| `site-cli-sessions.generated.ts` | what the command line printed for each command a terminal of the site shows (The command line, above) |

Where each part comes from:

- **Parameters and fields** are the JSON schema of the method's zod input and output, flattened
  (`lib/dashboard/docs-fields.ts`). The description of a field is the `.describe()` on its schema,
  so the same sentence is in the OpenAPI document, the MCP tool and the assistant's tool. A field
  without one fails `test/dashboard-docs.test.ts`. No test can tell whether a description is
  true. On 2026-12-13 the documentation audit compared the title, the description and every
  field of all 151 methods with what each method does, and 125 sentences were corrected: limits
  and refusal codes that were not named, fields that are ignored in a case nobody said, counts
  that count something else. The published packages carry those sentences (the SDK's types and
  input table, the command line's help, the Python type hints), so the corrections went out as
  the SDK and the API 1.4.0, the CLI 1.2.0 and the Python SDK 1.1.0, with no method, field or
  type changed. Sixteen findings of that audit were about code and not words. Six were fixed in
  the same release: the days of `metrics.get`, the cap of `contacts.update`, the paging of
  `audiences.list` for one contact, and the effect of the three methods that send a test or
  retry a run. One needed only words once its code had landed. Nine wait for the owner: what a
  domain's region is for, what removing a domain does to a key limited to it, the sample a
  webhook test posts, what removing an audience does to a broadcast scheduled for it,
  `importable` being `true` for everything, the effect of `imports.inspect` (a write, so the
  assistant asks before the key of another service is sent), the waits of an older version of
  an automation after a publish that drops them, the idempotent hint of `automations.publish`,
  and what a key may do in a workspace whose plan is `none`.
- **Examples** are the method's own `sample`, sent through the real SDK client into a stand-in
  world (`src/testing/docs-world.ts`): the demo seed, a fixed clock, ids that count up, the
  stand-in platform, and stand-ins for payments and the model. The answer printed is the answer
  that came back. A sample that is refused stops the build, so a sample always names a row that
  exists.
- **Webhook payloads** are what the real code posted when the world sent, scheduled, canceled and
  received mail and the stand-in platform reported each status.
- **Snippets in the guides** are files in `apps/api/test/docs`. The TypeScript ones are compiled
  with the API project and run in the tests, the request bodies are sent, and each command is run
  through the real command line. The Python ones (`python-*.py`), the Ruby ones (`ruby-*.rb`), the
  Go ones (`go-*.go`), the PHP ones (`php-*.php`) and those of Java, .NET and Rust are run by
  `bun run sdk:python` and its sisters, each with the call of its language printed on every method
  page (The SDKs in other languages). The files under `test/docs/stacks` are run by
  `bun run docs:stacks` (Quickstarts, below), and those under `test/docs/moves` by the tests (Coming
  from another service, below). Both folders hold files that belong in somebody else's project and
  import as that project does, so the lint's import rule leaves them out
  (`ALIAS_EXEMPT_DIRS` in `lint/constants.mjs`), and the typecheck of the API leaves out the stacks.
  `cli-release.yml` is the GitHub Actions job of the CLI pages: a test reads it as YAML, runs its
  command twice through the real command line and finds one email.

The tests then check every surface against the printed answer: the SDK call is evaluated, the cURL
and CLI lines are parsed by a real shell and sent, and the MCP call is posted, each in a fresh
world. A method that only a signed-in person may call is marked so, and the tests check that a key
is refused there.

The prose lives in typed constants, `packages/app/constants/docs-pages-*.ts` and `docs-guides-*.ts`,
as blocks (text,
list, steps, code, samples, note, table, view, walkthrough) that `components/docs/docs-blocks.tsx`
draws. The head of a guide (its slug, its title and its first line) is in `DOCS_HEADS`
(`constants/docs-heads.ts`), apart from its text, so that a page that only names or links the guides
loads none of them. A
number in the prose is read from the API's constants and an example from the generated files, so
neither can go stale. In text, backticks make code and `<page>words</page>` links to a page
(`DOCS_LINKS` in `constants/docs-nav.ts`). A page can bring links of its own in `links`, which is how
a migration guide points at the pages its facts come from without giving every page their names;
such a link leaves over https and may not take the name of a page of the docs. A code block of more
than 32 lines folds when it is given `fold` (`docs/design-system.md`, A long file), and the
Markdown twin and the copy button have all of it. The chrome (labels, table heads, everything the tester
says) is in `en.json` under `docs`. A new folder that holds Tailwind classes for these pages needs
a `@source` line in `apps/web/app/app.css`. A new page of prose is a head in `DOCS_HEADS`, a
constant in `docs-pages-*.ts` that starts with that head, one entry in a list of
`constants/docs-nav.ts`, from which the sidebar and the pager follow, its loader in
`DOCS_PAGE_LOADERS`, from which the page does, and the same place in
`DOCS_PAGES` (`constants/docs-pages.ts`), from which the search and the Markdown do.
`test/site-search.test.ts` and `test/docs-pages.test.ts` fail while the lists differ. Then run
`bun run prerender:paths` in
`apps/web`, add its address at the end of `SHARE_CARD_APPENDED_PATHS`, and run
`bun run share:pictures` there with `bun run dev` running (Pages made at build
time).

**Quickstarts.** The owner asked on 2026-12-22 for the row of languages and frameworks of Resend's
Docs menu, polished. A mark is worth having only with a page behind it, so there are 38: a guide for
each of 11 languages and runtimes, 20 frameworks and 7 platforms, at `/docs/<slug>`, and
`/docs/quickstarts` with all of them. Each takes a reader from an app they have to a sent email and a
webhook they can trust, in one order (`docsGuide` in `constants/docs-guides.ts`): before you start,
install, the key, send, webhooks, what is good to know, and where to go on.

- **The code was run.** A framework's files are in `apps/api/test/docs/stacks`, and
  `DASHBOARD_DOCS_STACKS` (`constants/dashboard-docs-stacks.ts`) lists them for each of the 30 with the
  path they have in a project and the version they ran on, which the page prints. `bun run
  docs:stacks` in `apps/api` (`test/stacks.e2e.ts`) makes a real project for each (`test/stacks/`):
  it installs the framework, puts the printed files in their places, starts the app against the API's
  own handler on a local port, calls the route that sends, looks up the email, and posts a signed
  delivery to the webhook, then one whose body was changed and one that is an hour old, which it has
  to refuse. It downloads from npm, PyPI, RubyGems,
  Packagist, Hex, Maven, NuGet and crates.io, so it is no part of `bun run test` and runs by hand:
  after a file changed, and before a version on a page is raised. `STACKS=nextjs,django` runs some of
  them, `STACKS_FOLDER=<folder>` keeps the projects for the next run, and one whose tool the machine
  does not have is skipped by name. All 30 passed on 2026-12-22. The guides of the languages that have
  an SDK print the snippets of that SDK instead, which its own end-to-end run holds (The SDKs in other
  languages), and those are the sections the SDK page used to have: that page now lists the languages
  and links to them, and its old anchors (`/docs/sdk#python`) still lead somewhere.
- **What was not run where it says.** The samples for Vercel, Netlify, AWS Lambda and Supabase ran in
  a stand-in for each on one machine, in Node.js or Deno, and the pages name that runtime and never
  say that they ran on the platform.
- **Nothing is written from memory.** Each was held against the framework's own documentation of that
  day, because four of the first drafts were a version behind. Read it again when a version is raised.
- **To add one:** its head in `DOCS_GUIDE_HEADS` and its group there, its mark in `BRANDS`
  (`packages/ui/constants/docs.ts`), its files and its line in `DASHBOARD_DOCS_STACKS`, its project in
  `test/stacks/projects-*.ts`, `bun run docs:reference`, its text in `constants/docs-guides-*.ts`, its
  loader and its place in `DOCS_PAGES`. The menu shows nineteen (The header, the footer and the pages
  behind them): a new guide is in the docs and on `/docs/quickstarts`, and joins the menu only in place
  of another.

**Coming from another service.** `/docs/migrate` says how a move goes, whatever the service, and six
guides stand under it: Resend, which has an import of its own (Coming from Resend), and SendGrid,
Mailgun, Postmark, Mailchimp and Customer.io, since 2026-12-22. Each has the call before and after, a
table of every field, scripts that bring the data over, the events, how the domain moves, what has no
counterpart and where all of it comes from.

- **The facts are the other company's own.** Every statement about its product was read in its own
  documentation on `DOCS_MOVE_READ_ON` (`constants/docs-moves.ts`), which each guide prints, and the
  page it was read on is linked under Where this comes from. When a guide is changed, read those pages
  again and move the day.
- **The scripts are short on purpose** (`test/docs/moves`, plain JavaScript for Node.js). A reader is
  about to run one with a key of each side, so it can be read first: it reads there and never writes,
  says what it did and can be run again. `move.mjs` holds what they share: waiting when a limit is
  reached, on either side, and never subscribing somebody again who left here in between.
- **An unsubscribe keeps its size.** Whoever left one group, stream or topic there leaves the topic
  that stands for it here, and only what stopped all mail there goes on the suppression list, which
  holds for the whole workspace. The first version of the Mailgun script got that wrong: it stopped
  everything for a person who had left one kind of mail.
- **How they are held.** `test/docs-moves.test.ts` runs every script and the sample of our call against
  our API in memory, with a stand-in for each service that answers as its documentation does
  (`test/moves/providers.ts`), and reads what arrived. The samples of the other services' calls were
  run by hand, once, on 2026-12-22, with those services' own libraries against a local server, and
  nothing runs them again: `@sendgrid/mail` 8.1.6, `mailgun.js` 14.1.2, `postmark` 5.1.1,
  `@mailchimp/mailchimp_transactional` 1.4.1 and `customerio-node` 5.14.0 in Node.js, and `sendgrid`
  6.12.5, `mailgun` 1.12.0, `postmark-python` 0.5.0, `mailchimp_transactional` 1.4.1 and `customerio`
  3.15.0 in Python.
- An import for these five inside the product, as Resend has one, is not built. It would be a
  decision of the owner's.

**Connect other tools.** On 2026-12-12 the owner agreed to a guide in place of the three
connections the Integrations tab of the settings marked Soon: `/docs/connections`
(`DOCS_PAGE_CONNECTIONS` in `constants/docs-pages-connections.ts`, in the Integrate group after
Webhooks). Its three sections have ids that the guide and the dashboard both read from a leaf
file, `DOCS_CONNECTIONS_SECTIONS` in `constants/docs-connections.ts`, whose slug is taken from
`DOCS_PATHS.CONNECTIONS`:

- **No-code tools** (`no-code`): n8n, Make and Zapier through the HTTP request step and the
  webhook trigger they all have, since no app of the product is in their marketplaces, and the
  page says so. The request of `emails.send` is printed as an HTTP request built from the
  method's verb, path and sample body, with a `sending` key and the idempotency header. Then the
  webhook trigger as an endpoint, with the events a workflow often starts on, a signature check
  for a step that runs code, in JavaScript and in Python with nothing but the language's HMAC,
  what to do where a tool cannot hand a step the raw body, and `events.send` to start an
  automation, which needs a `full` key.
- **Your database's sign-in emails** (`sign-in-emails`): a Supabase Edge Function behind
  Supabase's Send Email hook, which checks the hook's signature and sends with the SDK. It sends
  the confirmation of a sign-up, an invitation, a magic link and a password reset, and refuses
  any other kind by name, and the guide says that a secure change of address needs two emails.
  Then SMTP on a server of one's own for any service that takes an SMTP server, and the same
  pattern for other sign-in services. It says that our cloud has no SMTP yet.
- **A data warehouse** (`warehouse`): there is no built-in export, and the page says so first.
  A small function checks the signature and passes each event on to the ingest endpoint of the
  warehouse, keyed by the `id` of the event, and a nightly job pulls the day before with
  `emails.list`, `logs.list`, `metrics.get` and `metrics.inspect`, with a `full` key.

The samples are constants built from the registries and the config. `test/docs-connections.test.ts`
in `apps/api` runs both signature checks against the signed delivery the reference prints, and
checks that they refuse a changed body, another secret, no header and an old time. It also checks
that every method and event the prose names exists, that the methods it says need `full` access
are closed to a `sending` key, that the printed request passes the input schema of `emails.send`,
and that each connection of the settings opens a section of its own of a page the build renders,
on the site's address in the app's build. The three TypeScript samples were typechecked against
the SDK once, by hand, with Deno and `standardwebhooks` stubbed: nothing typechecks them on every
change.

**Settings, Integrations.** The Connections section lists the three with no badge. Each has Set
it up, an outline button that opens its section of the guide in a new tab, at
`SITE_SURFACE_ORIGIN` before `DOCS_PATHS.CONNECTIONS`, so the app links to the site by address and
imports no docs page (`DASHBOARD_SETTINGS_CONNECTIONS` in `constants/dashboard-settings.tsx`).
Nothing on the tab says a connection is made, since there is nothing to connect.

**Walkthroughs.** On 2026-12-07 the owner asked for guides that show the real screens while they
explain them, then on 2026-12-10 for all of the docs and on 2026-12-11 "robustly everywhere". Every
page with a screen behind it has one or more: Getting
started (making a key), Sandbox (making a test key, and finding test emails), Authentication
(inviting someone, two-factor authentication, revoking a key), Sending email (and moving a
scheduled email), Receiving email (and the files of a message), Domains (and tracking), Templates
(and the version history), Broadcasts and audiences (and properties, topics and sending on a
topic, and the page an unsubscribe link opens), Automations (and sending an event, and the runs),
Suppressions, Webhooks, Coming from Resend (enrolling a key, the import), the CLI's Sign in and
profiles (the page that allows a program in), MCP (that page, and the assistant), Self-hosting
(the setup form, and the settings of the server), Errors (the logs) and Limits (the usage). The
API and SDK pages have
none, since nothing in the dashboard belongs to them, and neither has Connect other tools, whose
steps happen in other products. A
walkthrough, `docsWalkthrough(label, tone, ...steps)`, is a picture on the feature's stage
(`FigureStage`) over numbered steps (`StepList` at its compact size). Its tone is the feature's
(`SITE_FEATURES_TONES`). Each step names a scene and a mark, and may name an icon of its own in
place of the one its mark has (`DOCS_SCENE_MARK_ICONS`):

- **A scene** (`DOCS_SCENES`) is a screen of the dashboard rebuilt from the components, columns
  and copy that screen uses, with sample rows, inside an inert `SiteWindow` of a fixed height, so
  the page does not move when the step changes. `DOCS_SCENE_PICTURES` in
  `constants/docs-scene-pictures.ts` names the component that draws each scene, and one component
  may draw several: it is given the scene and decides. Each component is loaded when it is first
  drawn (`drawnLater`), so a guide loads the pictures it shows and none of the others. The step's
  text changes at once, and the picture that is open stays until the next one has arrived
  (`useDeferredValue` in `DocsWalkthrough`). A key action is drawn with `bind={false}`,
  so no shortcut of the dashboard fires on a docs page, and a dialog is `DialogFrame` inside a
  `Dialog` root with no portal and no scrim of its own.
- **The kit** in `components/docs` keeps a new scene short. `DocsSceneWindow` is the window with
  the scene's label. `DocsScenePage` is a list page (title, description, search, tabs, the action
  and a table), `DocsSceneKeyAction` the marked action of a screen. `DocsSceneDialog` lays a
  dialog over a page in one grid cell, so the dimmed layer covers whatever is taller, with
  `DocsSceneSubmit` as its Cancel and marked button (`destructive` for a confirmation, as when a
  key is revoked). `DocsSceneCreate` is the create dialog of a screen with its fields filled in,
  with More options open (`moreOpen`) and one field ringed (`fieldMark`) when a step is about
  that field, `DocsSceneSecret` the dialog that shows a key or a signing secret once.
  `DocsSceneServerSending` is the form that says how a server sends, which the setup page and the
  Server tab of the settings both show. `DocsSceneSheet` is a panel that slides over a page from
  the right (the version history, one run). `DocsSceneStudio` is the real `Studio` bar around a body, for templates,
  broadcasts and automations: their pictures show the bar, the tabs and the Preview pane, the
  flow or the runs, and not the block editor. Give it `sheet` and the panel lies over the
  studio. `DocsSceneSignIn` is the form side of the pages a signed-out person sees (allowing a
  program in, the setup of a server).
- **Nothing is written twice.** A sentence the screen and the picture both show is a constant
  both read: `constants/dashboard-domain-copy.ts`, `dashboard-api-key-copy.ts`,
  `dashboard-mail-copy.ts`, `dashboard-webhook-copy.ts`, `dashboard-list-copy.ts` and the new
  names in `dashboard-import.ts`, `dashboard-logs.ts`, `dashboard-events.tsx`, `dashboard-live.ts`,
  `dashboard-server.ts` and `dashboard-ask.ts`. A part both draw is one component:
  `DashboardCreateFields` (the body of every create dialog), `DashboardApiKeyFields`,
  `DashboardApiKeyEnrollFields`, `DashboardFactsCard`, `DashboardEmailEvents`,
  `DashboardEventSendFields`, `DashboardTeamInviteFields`, `DashboardTemplateVersionChoices`,
  `DashboardUsageGroups`, `DashboardSignInBody`, `DashboardAuthorizeAccess`,
  `DashboardSetupInputs`, `DashboardServerSendingChoices`, `DashboardServerLimits`,
  `DashboardLogTitle`, `DashboardLogReason`, `DashboardAutomationInspector`, and `DashboardAsk`
  with `DashboardAskButton` (given a session that holds sample entries). The page an unsubscribe
  link opens is HTML the API writes, so its picture is the one the site's Audiences page shows,
  `SiteUnsubscribePage`, drawn with the API's own copy. So a picture never says something the
  screen does not. When a mark sits inside such a part, the picture puts the part together from
  the same pieces instead (the run, the tracking of a domain, the sign-ups of a server), or the
  part takes a wrapper for that one piece: `wrapField` on `DashboardCreateFields` and
  `DashboardAutomationInspector`, `wrapAnswer` on `DashboardAsk`, `wrap` on
  `SiteUnsubscribePage`.
- **Sample rows** come from what the site and the catalog already show (`constants/site-*.ts`,
  `design-system-data.tsx`), gathered in `constants/docs-scene-samples.ts`. The import's pictures
  read the answers the reference printed for `imports.inspect` and `imports.get`
  (`docsSceneInventory`, `docsSceneImport`), the usage reads the one for `workspace.get`
  (`docsSceneUsage`), the run the one for `runs.get`, the Server tab the one for `server.get`
  (`docsSceneServer`), and the assistant the question and answer printed for `ask.send` and the
  MCP example of `apiKeys.create` as the change it proposes (`docsSceneAskAnswer`,
  `docsSceneAskChange`). The step that attaches a file shows a question with a CSV and one card
  of `contacts.create` for three rows (`docsSceneAskFile`), its rows and its file's name in
  `constants/docs-scenes.ts`. These readers are in `lib/docs-scenes.ts`, which may import anything,
  as `constants/docs-scene-samples.ts` may. `constants/docs-scenes.ts` may not: the scripts that
  list the public pages load it through the guides, so it holds ids,
  labels, classes and plain strings only.
- **A table shows the columns a narrow screen shows** (`docsSceneNarrow` drops every column with
  a `hideBelow`), because the window is about 540px wide and the columns hide by the width of
  their container. A facts card takes two columns there (`DOCS_SCENE_FACT_COLUMNS`).
- **A mark** (`DOCS_SCENE_MARKS`) rings the control to press and shows the number of its step. Its
  value is the `data-demo` attribute of that control on the real screen, written there as a
  literal, and `test/docs-walkthrough.test.ts` in `apps/api` fails when the dashboard no longer
  has it. A field that a dialog or the automation editor builds from its definition carries it as
  `demo` in that definition, which `DashboardCreateFieldRow` and `DashboardAutomationFieldFrame`
  write as `data-demo`, and the test reads that form too. A part that is not one element passes it
  on: `data-demo` on `DashboardRemoveDialog` lands on the button that confirms
  (`ConfirmDestructive` takes it as `actionDemo`), and on `DashboardFactsCard` on the card. A mark
  around a block (a table, a card, the fields of a dialog) takes
  `DOCS_WALKTHROUGH_BLOCK_MARK_CLASS`. A ring inside a card or a table cell is clipped, so ring
  the whole block from outside.
- **The picture scrolls to its mark** when the step opens (`docsSceneScrollTop` in
  `lib/docs-blocks.ts`, called by `DocsWalkthroughPicture`). A block taller
  than the window stays where it is while its top is in the upper half, so a dialog keeps its
  title in view.
- The first step is open when the page is built, so the picture is in the HTML, and nothing in a
  first scene may need the browser to look right. A filter there is `DashboardFilterSelect`,
  which prints the chosen label itself for that reason, and `EmailBodyFrame` waits for the page
  to be live (`useHydrated`) before it fills its frame, because the server cannot lock the HTML
  of an email. A number there is under a thousand or goes through a formatter with a fixed
  locale, and a date is a written string. A search field in a picture takes `shortcut={false}`,
  so the slash key stays the page's own. The Markdown twin lists the steps with
  the label of each picture, and the search and the blog's word count read the steps.
- To add one: the label in `en.json` under `docs.scenes`, the scene and its marks in the two
  interfaces of `types/interfaces/docs.ts` and in `constants/docs-scenes.ts`, an icon for each
  new mark, the component with its `drawnLater` constant and its line in `DOCS_SCENE_PICTURES`, the
  `data-demo` on the real control, then the block in the guide.

After changing a method, a description, a sample, an error, a scope or a snippet:

```bash
cd apps/api && bun run sdk:methods && bun run docs:reference && bun run test
```

## The blog

The owner asked for it on 2026-12-05: posts in the look of the site, with authors and their
profiles, dates, and built to be found by search ("this is very important"). It lives at `/blog`
(`APP_PATHS.BLOG`), one page for each post at `/blog/:post`, one for each topic at
`/blog/topics/:topic`, one for each tag at `/blog/tags/:tag` and one for each author at
`/blog/authors/:author`. The route files are `packages/app/app/blog/`, and the pages are
`components/blog/`. One more route, `/blog/cover-sheet`, draws every cover and is what the cover
files are made from (below).

**A post is a typed constant**, like a docs page: one file, `constants/blog-post-<slug>.ts`,
that exports a `BlogPost` (`types/interfaces/blog.ts`), and one line in `BLOG_POSTS`
(`constants/blog-posts.ts`). Its body is the docs' own blocks (`docsText`, `docsList`,
`docsTable`, `docsWideTable`, `docsTally`, `docsCode`, `docsNote`), drawn by `DocsBlocks`, so a
table or a code sample in a post is the same component as in the docs. `docsTally` is a chart of
squares and `docsWideTable` a table that scrolls instead of folding into cards
(`docs/design-system.md`, Charts and Tables on a public page). The fields:

| Field | What it holds |
| --- | --- |
| `slug` | The address, in kebab-case, from `BLOG_SLUGS` (`constants/blog-slugs.ts`). Never rename it once it has shipped |
| `title`, `description` | The heading and the line under it, which is also the meta description and the card's summary |
| `published`, `updated` | Days as `YYYY-MM-DD`. `updated` only when the substance changed. No page prints it since 2026-12-22, when the owner asked for the line to go: search engines, the feed and the sitemap still read it |
| `author` | An id from `BLOG_AUTHOR_IDS` |
| `topics` | Ids from `BLOG_TOPIC_IDS`, the main one first. That one is the category in the breadcrumb over the title, and the post is listed on the page of each (Topics, below) |
| `tags` | Ids from `BLOG_TAG_IDS`, at least one, for what the post is about (Tags, below) |
| `cover` | The design of its picture: a tone, a scene, the scene's icons and words, and one or two stickers (The covers, below) |
| `tldr` | Two to five sentences that each stand alone. They are the first box on the page |
| `links` | Tag names for the text: `<pricing>the pricing page</pricing>` with `pricing: APP_PATHS.PRICING`. A path of the site or an `https` address. Every post takes `BLOG_LINKS` (`constants/blog-links.ts`), which also names each post, so posts link to each other |
| `sections` | What the page is made of: an id, a title and blocks each. Every section is an entry of the table of contents |
| `references` | The sources, each with a title, an `https` address and a publisher |

Rules for the writing, which every post follows: one question per post, the answer first, a
number only through the code that computes it, every outside claim with its source, the product
named through `PRODUCT_NAME` and the platform through `APP_NAME`, and what is not finished said
plainly. A post compares prices only through `homepageComparedAt` (`lib/homepage-compare.ts`), so
its table moves with `DASHBOARD_PLANS` and with the rivals' table, and it says where the other
service is cheaper. A slug that holds a name is built from the config
(`what-is-${PRODUCT_SLUG}`), and so is the file of its cover, which is one more thing a rename
has to make again.

There are eighteen posts. Ten are of 2026-12-05. The owner asked for the nine after the first in
one message: "resend alternative, resend but opernsource, what is opensend, waht is nextmail
and similar ones", made to be found by search.

| Constant | Question it answers | Where its facts come from |
| --- | --- | --- |
| `BLOG_POST_OPEN_SOURCE_ALTERNATIVE_TO_RESEND` | Why the product is released | The site and the plans |
| `BLOG_POST_WHAT_IT_IS` | What the product is | The feature pages, and the plan table through `homepagePricingRows` |
| `BLOG_POST_ALTERNATIVES` | Which services stand in for Resend | Each service's own pages, read on 2026-12-05, quoted and listed as sources. Prices only for the two rivals in `homepage-compare.ts` |
| `BLOG_POST_OPEN_SOURCE` | What an open source Resend has to do | `docs-pages-resend.ts`, with its examples from `docs-snippets.ts` |
| `BLOG_POST_MIGRATION` | How to move from Resend | `docs-pages-resend.ts`, with its examples from `docs-snippets.ts`, and the migration page |
| `BLOG_POST_PRICING` | What Resend costs | `HOMEPAGE_COMPARE_RESEND`, every number through the helpers |
| `BLOG_POST_PLATFORM` | What the platform underneath is | The platform page, and the platform's own features and pricing pages, read on 2026-12-05 |
| `BLOG_POST_SELF_HOSTED` | What hosting an email API takes | `docs-pages-hosting.ts`, with its commands from `docs-hosting.ts` |
| `BLOG_POST_AGENTS` | What an agent needs from an email API | The MCP page of the docs and the agents page |
| `BLOG_POST_TWO_KINDS` | How transactional and marketing email differ | The broadcasts and suppressions pages, and three outside sources for the law and the mailbox providers |

A sentence about another service is a quote of its own page or a fact that page states, with
the page among the sources. When one of those pages changes, the post is what goes stale: read
the source again before you touch such a sentence, and set `updated`. The day those pages were read is
`BLOG_SOURCES_READ_ON` (`constants/blog.ts`), which the alternatives post and the platform post
print. It is not the homepage's `HOMEPAGE_COMPARE_READ_ON`, which moved to 2026-12-06 when our
own plans were priced again, and for a day the two posts said their sources were read after
they were published. Both moved to 2026-12-17, when every outside fact of the posts was read
again. Five were corrected: Mailgun's free plan is quoted as its page words it, useSend does
not receive mail yet, Plunk sends through an Amazon SES account of one's own, only some of
Resend's SDKs take its address from the environment, and Resend sells by the month only. A
sentence about how Resend fills a variable, which no page of Resend states, became a sentence
about this API alone. On 2026-12-13 all ten posts were checked against the product and brought
up to date: the analytics this site loads, the command line on npm, the one-line installer and
its setup page, the contacts of the largest plan, automations counted as marketing, the seventh
difference from Resend and the key's own workspace on a server of one's own. On 2026-12-17
six of them were brought up to date again, when a check the owner asked for ("fix what is not
truth") found them still describing the days before the server's 0.2.0: they said that the
server was not on npm, that it did not carry the engine, that the installer without Docker
could not finish, and that mail leaves through the platform and nobody else. They now name
the three ways a server sends and the version that brought each, read from
`SITE_SERVER_ENGINE_VERSION` and `SITE_SERVER_OPEN_EMAIL_VERSION`, and the post on an open
source Resend no longer lists the inline image among what is refused. On 2026-12-23 the post on
the alternatives was corrected: it said that a reader sends with a key of their own account at the
platform, which holds for a server of one's own and not for our cloud. A release that changes
what a post says is a reason to read the posts again.

The other eight are of 2026-12-22 and by Arta. The owner asked for "some new blogs with a new author
called Arta", on topics that are "unique" and might "bring good things". Each answers a question
people type into a search, four with numbers nobody else had published, which is what other sites
link to, and four with a way out of a problem.

| Constant | Question it answers | Where its facts come from |
| --- | --- | --- |
| `BLOG_POST_STARTUPS` | What startups send their email with | Our own count, `blog-data-startups.ts` |
| `BLOG_POST_LOOKALIKES` | Who holds the misspellings of Gmail and four others | Our own count, `blog-data-lookalikes.ts`, and a study of 2017 |
| `BLOG_POST_VALIDATORS` | Whether two email checks agree on an address | Our own test, `blog-data-validators.ts`, and the standards |
| `BLOG_POST_NOT_FOUND` | Why a new DNS record is still not found | Our own count, `blog-data-not-found.ts`, and RFC 2308 |
| `BLOG_POST_MAGIC_LINKS` | Why a magic link is used up before anyone clicks it | What the makers of the scanners write, and how our own sign-in works |
| `BLOG_POST_PROMPT_INJECTION` | What an email can make an agent do, and what limits it | The EchoLeak report and the MCP page of the docs |
| `BLOG_POST_DUPLICATES` | Why the same email arrives twice | The page on idempotency keys, with its example from `docs-snippets.ts` |
| `BLOG_POST_INTEGRATION_TEST` | How a test email reaches real people, and what stops it | The press on HBO Max in June 2021, and the sandbox page of the docs |

**Numbers of our own.** Four posts print what we counted on 2026-12-22. Every number is a constant in
one of the four `blog-data-*.ts` files, with the day it was counted, and the text, the charts, the
titles, the covers and the tables read it from there (`lib/blog-data.ts` works out the shares). Only
the counts are in the repository: the answers behind them and the scripts that asked are not.

- The startups: 4,360 companies of Y Combinator with a website of their own, from the public copy of
  its directory (`yc-oss/api`), each domain once. A company counts for a service when its public DNS
  holds a record that service asks its customers to add (`record` in `BLOG_STARTUP_SERVICES`). A
  domain that answers every name with the same record was asked for a random name too, and such
  answers were dropped. That is 286,547 lookups. It misses who sends from another domain, and it
  counts Amazon SES and Postmark too low, because they give every customer other names.
- The misspellings: every name one slip away from five mail domains (a letter left out, doubled,
  swapped or replaced by a key beside it, and nine wrong endings), 247 in all. The DNS was asked for
  their mail servers, and the registries for the day they were registered and by which registrar.
  No mail was sent to one and no connection was opened to one, and that holds for whoever counts
  again.
- The checks: thirteen ways to check an address, each with its default rule, on 34 addresses. The
  `version` and the `call` of each are in `BLOG_VALIDATORS`.
- The missing records: the name server of 4,206 of the same companies' domains, asked for a name that
  does not exist. The time a resolver may keep that answer is the smaller of the two numbers in it.

A post names no company it found something about, only counts. To count one again, change its
constants and its day together and read the post from the top, because some sentences say a number in
words. `test/site-blog.test.ts` in `apps/api` makes the 247 names again and gives them to the check
the post prints, runs the column of our own validator against `EMAIL_ADDRESS_SHAPE`, and adds up every
table, so a number that no longer fits its neighbours fails there.

**Authors** are `BLOG_AUTHORS` (`constants/blog-authors.ts`): a name, a bio as messages under
`blog.authors.<id>`, a photo, `profiles`, the author's own links, which stand by the name on every
post and on the profile and are sent as `sameAs`, a `role` line, which may be `null`, and `team`,
which says whether search engines are told that the author works for the product. A photo is a square JPEG at
`apps/web/public/blog/authors/<id>.jpg` with its metadata removed. There are two. Benjamin is the
owner, under his first name and with no role line: on 2026-12-05 he asked for "Benjamin" in
place of a line that named the team, with his own links. There are four: his site, LinkedIn,
X and GitHub. Arta is the second, at the owner's word of 2026-12-22, with a picture (a cat) and a
LinkedIn profile, both from the owner. The bio is one plain line about what the posts cover. `team` is
off, because nobody has said where Arta works, and nothing else about the person is written anywhere.
To add an author: the id in `BlogAuthorIds` and
`BLOG_AUTHOR_IDS`, the entry, the messages, the photo, and the address of the page at the end of
`SHARE_CARD_APPENDED_PATHS`, then `bun run share:pictures` in `apps/web`.

**Topics** (`BLOG_TOPICS`, `constants/blog-topics.ts`) are the kinds of post. The owner asked for them
on 2026-12-22, with links of their own and for search first, from a picture of a blog whose topics
stand in a list beside its posts. There are six: Guides, Comparisons, Explainers, Open source, Resend
and Research, which came with the posts that hold numbers of our own. A topic has an id, which is its
address (`/blog/topics/open-source`), an icon, and a label, a title and a line as messages under
`blog.topics`. The line stands under the title and is the meta description too.

**Tags** (`BLOG_TAGS`, `constants/blog-tags.ts`) are what a post is about, whatever its kind. The owner
asked for them later that day ("somehow put tags somewhere on the blog"). There are nine: AI agents,
Deliverability, DNS, Email addresses, Email API, Pricing, Security, Self-hosting and Testing. A tag is
the same thing as a topic (`BlogGroup`), with its messages under `blog.tags` and its page at
`/blog/tags/dns`, and no word is a topic and a tag at once.

- `BlogNav` is the list of both, `ChoiceLinks` twice, with "All posts" first: a column that stays
  beside the posts from 1024 pixels. Below that the topics are a row above the posts and the tags
  (`BlogTagNav`) a row under them, so that the posts are not pushed off the first screen. Each entry
  is a link to a page, never a filter, so a crawler reaches every topic and tag from the index and
  every post from its own.
- The page of a topic or a tag is `BlogIndexPage` with a `topic` or a `tag`: a breadcrumb that ends
  on it, the title and the line over its posts. It leaves out the changelog band, which only the
  index has.
- A post links to its main topic from the breadcrumb over its title, to its tags under the title and
  to all its topics at its end (`rel="tag"`), and a row of a list links to the main topic. The link of
  a row that opens the post covers the whole row, and the topic lies over it.
- To add one: the id in `BlogTopicIds` and `BLOG_TOPIC_IDS`, or in `BlogTagIds` and `BLOG_TAG_IDS`, the
  entry, its three messages, its address at the end of `SHARE_CARD_APPENDED_PATHS`, and the id in at
  least two posts. Then run `bun run prerender:paths` and `bun run share:pictures` in `apps/web`. An id
  that has shipped is an address, so it is never renamed.

**The page of a post** starts with a breadcrumb, the blog and the category, both links. The category
is the main topic, drawn as a tag with its icon (a crumb with an `icon`). The owner asked on
2026-12-22 for it to be in the breadcrumb, where it had stood as a tag underneath, and did not see it
there as plain grey words the same day, so it has the shape of the tag again. The pages of a topic, a
tag and an author have the same breadcrumb. The post itself is not in the trail, since its title
stands right below (`Breadcrumbs ancestors`), and the `BreadcrumbList` for search engines ends on it.

What belongs to the post stands at its title: the links to share it at the right end of the
breadcrumb's row, behind the words "Share this post", and its tags (`BlogTagList`) under the line
below the title. What belongs to the author stands by the author: the photo, the name and the author's
own links (`BlogAuthorLinks`). The owner asked for that split on 2026-12-22, because the share links
under the author's name looked like the author's own profiles. Never put the two rows of marks
together again.

The page has two columns from 1280 pixels: the article, and `BlogPostAside`, which stays in view: the
author, the day of publication and the minutes it takes (`BlogPostAuthor`), and the list of the
sections. The owner asked for the author on the right on 2026-12-22 and sent the block he liked. Below
1280 pixels there is no room for the column, so the author, the day and the minutes are one line under
the tags (`BlogByline`) and the sections fold open in the article (`DocsTocInline`). On a phone the
share links are a row under the tags. At the end of every post stand its topics and the share links
once more. The dates, the
topic and the minutes are set by `BlogMeta`, which puts a dot between two of them and none at the
start or the end of a line that wraps.

A bar of squares under the header fills as the post is read (`SiteProgress`), and the terms, the
privacy policy and the accessibility statement have the same one (`docs/design-system.md`, How far a
page is read). It is full when the end of the author's card is on the screen, before the list of other
posts.

Under a post stand the four posts nearest to it (`blogPostsNear`, `BLOG_NEAR_POSTS`): the ones that
share the most topics and tags with it, the newest first among equals. Until 2026-12-22 every other
post was listed there, which was nine links when there were ten posts and would be seventeen now.

**Sharing** (`BlogShare`, since 2026-12-22, at the owner's word) is one link for each of
`BLOG_SHARE_NETWORKS` (`constants/blog-share.ts`): X, LinkedIn, Facebook, Reddit, WhatsApp and
Hacker News, and a button that copies the address of the post. Each opens that site's own form with
the address in it, and the title where the form takes one. They are plain links in a new tab, and
their marks are paths in our own bundle: no script, widget, counter or picture of theirs is on the
page, so none of them learns who reads a post until the reader opens one. Their paths are
`SOCIAL_SHARE_PATHS` (`vendor-paths.ts`). The links need the site's own address, so a build that
does not know it (`SITE_URL`) shows none. `test/site-blog.test.ts` in `apps/api` holds every link to
the address and the title of the post.

**What search and link previews read**, all built in `lib/blog-meta.ts` and all in the HTML
the build writes, with no script run: the title and the description, a canonical address,
`og:type` `article` with its times, author and section, the share image with its size, a
Twitter card that names the account in `PRODUCT_CONFIG.SOCIAL_HANDLE`, the link to the feed,
and one JSON-LD graph: the organisation and the site as every page has them (What a crawler reads in
the head, below), the `Blog`, the author as a `Person`, the `BlogPosting` with its dates, word count,
reading time and citations, and a `BreadcrumbList` that goes through its main topic. A program reads the main topic
of a post as its section (`article:section`, and `articleSection` of the `BlogPosting`), its tags as
`article:tag` and as the `keywords`, and both, with every topic, as the categories of the feed. The
index names its posts and their authors, the author page is a `ProfilePage`, and a topic or a tag a
`CollectionPage` with the list of its posts and a `BreadcrumbList` of its own. An author's page has a
share card like every other page, with the name and the bio, and its description says how many posts
there are, since a bio of one line is too short for a search result. The sitemap gives each of those pages the day
its newest post changed. A canonical address, `og:url` and the image need the site's own address, which
is `SITE_URL` (`packages/ui/constants/urls.ts`): `APP_URL` at build time, and empty when that
is unknown, in which case those tags are left out and nothing is guessed.

Since 2026-12-05, the day the domain was final and a look at the built pages showed that only
the blog named its own address, the homepage, the site pages, the docs and the templates get
their tags from `withShareMeta` (`lib/site-meta.ts`): it takes the tags a page already has and
adds the set described in Pages made at build time, What a crawler reads in the head.
`homepageSiteMeta`, `docsMeta`, `homepageMeta` and `lib/templates-meta.ts` call it. Each page's
image is its share card (A picture for every page, below), or the cover of `BLOG_SLUGS.WHAT_IT_IS`
when not even the homepage has one.
Without `SITE_URL` it adds nothing. A public page that gets a meta function of its own goes
through it too.

**The covers** are drawn by the product and photographed by a script, so no picture is made
by hand. The owner asked for that on 2026-12-05: thumbnails "our style that we generate and
have a system for", as his other site has.

- A post declares its cover, and a component draws it: `BlogCoverArt`
  (`components/blog/blog-cover-art.tsx`), 1200 by 630, on the solid colour of the post's tone,
  with a pixel field seeded from the slug, one scene and its stickers. It is made of the
  site's own pieces (`PixelField`, `Sticker`, the tone tokens) and of three small ones of its
  own: a plate, a tile and rows of bars.
- A scene is one of `BLOG_COVER_SCENES` (`constants/blog-cover-scenes.ts`), each a component
  in `BLOG_COVER_VIEWS`: `SWAP` (one thing into another), `STACK` (three layers with a word
  each), `WINDOW` (the console), `CODE`, `BARS`, `HUB` (one centre and four around it), `LANES`
  (two columns with a word each), `GRID` (eight cells and the one picked), `TALLY` (rows of squares,
  with `counts` for how many are filled and `total` for how many there are) and `LINE` (a line of large
  type with its second word marked). A scene reads the
  post's `icons` and `words` in order, and its sizes and tables are in
  `constants/blog-covers.ts`. A cover holds no title and no logo: the only words are the
  stickers' and the scene's own labels, which are messages under `blog.covers`.
- A sticker is shared: `constants/blog-cover-stickers.ts` holds the ones the posts use. The
  first sits top left and the second bottom right.
- `/blog/cover-sheet` (`BlogCoverSheetPage`) draws the cover of every post at full size. It is
  not indexed, not in the sitemap and not rendered at build time.
- `bun run blog:covers` in `apps/web` opens that page in a headless Chrome, with reduced
  motion and the light theme, and writes two files for each post: `public/blog/covers/<slug>.png`
  at 1200 by 630, which link previews and the JSON-LD name, and `public/blog/covers/2x/<slug>.png`
  at twice that. It removes the file of a post that is gone. It needs the site running: it reads
  `SITE_PORT` from `scripts/ports.sh`, or takes `--origin=<address>`. Chrome is found at
  the usual places (`SYSTEM_PATHS`) or at `CHROME_PATH`. The browser is driven by
  `lib/headless-browser.ts`, which nothing in the web app imports.
- The pages show the files, never the live component: `BlogCover` is an `<img>` with both
  sizes in `srcSet`, on the post and as the thumbnail of every row. So a list of posts costs
  one small image for each and no canvas, and what a reader sees is what a link preview shows.

After adding a post or changing a cover: start `bun run dev`, look at `/blog/cover-sheet`, run
`bun run blog:covers`, then `bun run prerender:paths`, which refuses a post while either file
is missing. The covers are about 40 KB each, and 90 KB at twice the size.

**The check.** `packages/app/scripts/prerender-paths.ts` reads every post before it writes anything
and stops on: a slug that is not kebab-case, taken or reserved, a date that is not a day, `updated`
before `published`, an author that does not exist, an empty `tldr`, an em dash, a `<tag>` in the
text that is not one of the post's links, a docs link (`DOCS_LINKS`), `<b>` or `<c>`, a link or a
source that is neither a page of the site nor `https`, a cover (either size) or a photo that is not
in `public`, and a post that names a topic or a tag twice. A topic or a tag needs two posts, since a
page with one is the post again, a name no other has, and a line of 110 to 144 characters, long
enough to say what is there and short enough for a search result and for the picture of a shared
link (`SHARE_CARD_LEDE_MAX`).

## The changelog

The owner asked on 2026-12-06 for "a changelog page for the platform, then tabs ... for the CLI and
the SDK as versions, we show the version number for them". The changelog has twelve tracks
(`SITE_CHANGELOG_TRACK_ORDER`): the platform by day at `/changelog`, and by version the SDK, Python,
Ruby, Go, PHP, the Laravel package, Java, .NET, Rust, the CLI and the server at `/changelog/sdk`,
`/changelog/python`, `/changelog/ruby`, `/changelog/go`, `/changelog/php`, `/changelog/laravel`,
`/changelog/java`, `/changelog/dotnet`, `/changelog/rust`, `/changelog/cli` and
`/changelog/server`. A track whose
registry is not one of the first five says so through one set of sentences that takes the
registry's name (`registryRest`, `registryStatus` and `registryChip` in
`constants/site-changelog.ts`, with `SITE_CHANGELOG_MAVEN_CENTRAL`, `SITE_CHANGELOG_NUGET` and
`SITE_CHANGELOG_CRATES`).
Their tabs are one `FigureLinks` strip, `wrapped` into rows of four (two on a phone) since the
eighth track, because eight cells in one row cut every name down to a letter and the version
with it. One route serves them all (`APP_PATHS.CHANGELOG_TRACK`, in a file of its own since
2026-12-23, `changelog.tsx`), so a switch between tracks keeps the page mounted: the line under the
tab slides, the hero's words fade in place and the scroll stays. Two route ids would remount the
whole frame. The eight version pages are `SITE_CHANGELOG_TRACK_LINKS`
(`constants/site-changelog-sets.ts`), which `homepageSitePage` finds after the menus and returns
with the Docs menu and the Changelog link as their parent, so the header marks Docs and the
breadcrumb reads Docs, Changelog, SDK changelog.

Each track names its registry in its chip and its sentences, with `status` in
`SITE_CHANGELOG_TRACK_DETAILS`: npm for the SDK, the CLI and the server (`-server.ts`, whose
version is `PRODUCT_SERVER_VERSION` and whose chip speaks of the package, while its first entry
also names the image), PyPI for Python (`-python.ts`),
RubyGems for Ruby (`-ruby.ts`), and Packagist for PHP (`-php.ts`) and for the Laravel package
(`-laravel.ts`). A Go module (`-go.ts`) is in no registry of its own, so its chip says Published
or Not published yet. The share cards of the four language tracks, of the Laravel one and of the
server's are in `SHARE_CARD_APPENDED_PATHS`, so they come after every other card and drawing
them changed no other card's tone. `SITE_CHANGELOG_UNPICTURED` is empty: it is for a
track added while no picture can be drawn, whose path then gets no card and shows the
changelog's, `changelog.png`.

**A release is typed data.** Each track's releases are a list in a file of its own, newest
first: `constants/site-changelog-platform.ts`, `-sdk.ts`, `-python.ts`, `-ruby.ts`, `-go.ts`,
`-php.ts` and `-cli.ts`. A release has a `date` (YYYY-MM-DD), on every track but the platform a
`version` and, once that version is published, a `published` day, a `title`, an optional
`summary` and its `changes`. A change has a `kind` (`breaking`,
`new`, `improved` or `fixed`, drawn in that order), an `area` (required on the platform, where it
feeds the area filter), a `lead`, a `line` and, when it changed a page, `to`. The link's label is
that page's own title (`siteChangelogMoreOf`) unless `more` names one. The copy is message keys
under `site.changelog.releases` and `site.changelog.notes`, a number in it is read from the
constant that holds it, and a line may hold `code` in backticks. A platform day lists at most
eight changes, so each is worth reading. The days 2026-12-12 and 2026-12-13 list 12 and 9, the
ninth added on 2026-12-15 for two fixes of sending that went out that night, and the check does not
enforce the cap. Say what a person can now do, and say plainly what is not published yet.

**Versions come from the code.** The versions are `DOCS_INDEX.sdk.version`, `DOCS_INDEX.cli.version`
and `DOCS_INDEX.languages.<language>.version`, which `bun run docs:reference` writes from
`OPENSEND_VERSION`, `CLI_VERSION`, `SDK_PYTHON_VERSION`, `SDK_RUBY_VERSION`, `SDK_GO_VERSION` and
`SDK_PHP_VERSION`, so nothing on the page types a version. While the newest release has no
`published` day, every place says Not on npm yet, or the words of the track's registry (Not on PyPI
yet, Not published yet for Go), beside Latest, the release reads Built {date} with a link to the
docs' Get it section, and no install command is shown. Setting `published` turns the chip into On
npm (On PyPI, On RubyGems, Published, On Packagist) and the date into Published {date}, and the
newest version's link to the
Get it section then reads How to install it.

**The check.** `prerender-paths.ts` runs `siteChangelogProblems()` before it writes anything and
stops the build on: a track with no release, two releases with one anchor, a newest release of a
track by version that is not the version in the code, a date or a `published` that is not a day, an
older version with no `published` day (only the newest may wait), a `published` day before the
release's `date`, a version on a platform day, or on another track a version that is missing or not
written x.y.z, a list that is not newest first, versions that do not climb, a release with no title
or no change, a platform change with no area, an em dash, and a link that is neither a page of the
site nor `https`, or that has no title to show. So a bump of `OPENSEND_VERSION`, `CLI_VERSION` or a
language's SDK version without its entry cannot ship.

**What the build writes.** Seven changelog feeds (`site-files.ts`): `/changelog/rss.xml` with
every track, and `/changelog/<track>/rss.xml` for each of the six tracks by version, an item per
release that links to its anchor, each track's feed described with its registry status
(`siteChangelogPublished`). The site route's `meta` reads `siteChangelogMeta` for the seven
pages: a longer description, `dateModified`, the feed as `<link rel="alternate">` behind
`SITE_FEEDS`, and a `SoftwareSourceCode` node for each SDK, with its language and runtimes, or a
`SoftwareApplication` node for the CLI. The sitemap gives each page its newest day as `lastmod`.
The Markdown twins are written from
the data (`siteChangelogMarkdown`), not from the HTML, and Copy page on the page uses the same
function. `llms.txt` lists the combined feed under For programs.

**The page.** `SiteChangelog` draws the hero with a pixel plate on every track, so all of them are
the same height: the version on a track by version (`SiteChangelogPlate`), a column of squares
per day for the platform (`SiteChangelogPulse`). That chart is as wide as its column of the page and
shows the newest 24 days (`SITE_CHANGELOG_PULSE_DAYS`), one square for each change, and
`siteChangelogPulse` makes the squares smaller once a day has more changes than fit at full size.
Under it come the track bar (`FigureLinks`, each
cell with its newest version or day and the official mark of its language in one colour, from
`SITE_CHANGELOG_TRACK_ICONS`; the platform has our own mark, and the command line and the server
keep an icon, since no other company stands behind them), the toolbar (the count, the platform's
area filter on a hard-edged `FilterSelect`, and Copy page), one `SiteChangelogRelease` per
release and an end row that links the other tracks. A release's meta cell holds its anchor, a copy-link button,
Latest, the registry status and Breaking when there is one. It sticks beside the body on a desktop
and pins under the header on a phone.

To add a release, put it at the top of its track's list with its keys in `en.json`, compile, and
run `bun run prerender:paths` in `apps/web`, which runs the check. A new SDK or CLI version needs
its entry in the same change as the version bump.

## The template gallery and the React Email page

The owner asked for them on 2026-12-05: "we want to show the templates publicly, and we want a
page for react email", with the homepage's templates leading to them ("view all") and
"all the seo things". They are public pages, rendered at build time like the rest of the site.

| Address | What it is | Route file in `packages/app/app/templates` |
| --- | --- | --- |
| `/templates` | Every ready-made template, grouped by kind | `index.tsx` |
| `/templates/category/:category` | The templates of one kind | `category.tsx` |
| `/templates/:template` | One template: a live preview in each look, its subject, its variables, the blocks it is built from, its plain text and the call that makes a template from it | `template.tsx` |
| `/react-email` | How React Email fits: sending a component of one's own, keeping it as a template, the blocks as data, and a way into the gallery | a site page (`components/site/pages/site-react-email.tsx`) |

The templates are the starters of the API (Templates, Start from a ready-made template), so
nothing is written twice. What the site needs from them is generated:

1. `bun run site:templates` in `apps/api` (`scripts/build-site-templates.ts`,
   `lib/dashboard/site-templates.ts`) writes `packages/app/constants/site-templates.generated.ts`:
   every starter with its name, description, kind, subject, preview line, default look,
   variables, the kinds of block it uses and its plain text, and no HTML. It also writes one
   file for each look of each starter, `apps/web/public/templates/preview/<id>/<look>.html`
   (378 files, 4.7 MB), which the template page shows in a frame. In those files every picture
   is a grey placeholder and no link can be clicked, so a preview loads nothing from another
   site and leads nowhere. Since 2026-12-11 they hold the dark rules of the starter (Starters),
   and the frame has no scheme of its own, so a browser that hands the visitor's dark mode to a
   frame shows the dark colours there. `test/dashboard-site-templates.test.ts` fails while the
   data or a preview is stale, and while a preview would load something from elsewhere.
2. `bun run templates:shots` in `apps/web` (`packages/app/scripts/template-shots.ts`)
   opens the default look of each in a headless Chrome, in the light scheme, and writes a
   thumbnail (`public/templates/thumbs/<id>.webp`, 640 by 800) and a share picture
   (`public/templates/cards/<id>.jpg`, 1200 by 630). It reads the files from disk, so it needs
   no dev server. The pictures there were drawn before the dark colours came, which change
   nothing in the light scheme, so they did not need drawing again.
3. `bun run prerender:paths` there lists the pages and refuses while a preview, a thumbnail or a
   share picture is missing.

So after a change to a starter or to a look: the three commands, in that order.

The pages (`components/templates/`) are built from the site's kit. The gallery shows
pictures, never live frames: 63 frames on one page would be heavy on a phone. Only the page of
one template holds a frame, and its switches (the look, desktop or phone) are `ChoiceChips`.
The labels of the kinds and the looks come from `constants/dashboard-starters.ts`, and the
looks themselves from the generated file, so a new look or a new kind reaches the pages with no
edit.

What search reads: each page has its own title and description, the canonical address and
share tags (`withShareMeta`, with the template's own share picture on its page), and one JSON-LD
graph, which `lib/templates-meta.ts` adds its part to: an `ItemList` on the gallery and on a kind,
and a `CreativeWork` on a template, each the `mainEntity` of its page (What a crawler reads in the
head, below). The gallery is "Free email templates, ready to send" in a search result
(`templates.searchTitle`) and keeps its short name everywhere else. Every page is
in the sitemap and has a Markdown twin. The pages link to each other: the gallery to the
kinds, a template to its kind and to three more of it, all of them to `/react-email`, and that
page back to the gallery.

Where they are linked from: the Docs menu of the site map ("Template gallery" and "React
Email"), so the header and the footer have them, and the Templates section of the homepage,
whose "View all templates" link is in the static part of the section. The cards of the
homepage's own small gallery lead to their template's page too, and since 2026-12-23 they are in
the HTML a crawler reads. Only the emails inside them wait until the gallery comes near. Four site pages show
finished emails with a way into their kind, and those are in the HTML: Templates, Broadcasts,
Marketing teams and Product teams (`SiteLetters`, whose templates and kinds are named in
`constants/site-letters.ts`, since 2026-12-22). A card there and in the gallery is one component
(`TemplateThumb`), and an address of the gallery is built in `lib/template-addresses.ts`, which
brings none of the gallery's data along.

The React Email page says only what exists: the API takes HTML, so a component is rendered
first with React Email's own `render`; a design's blocks are React Email components
(`DASHBOARD_DESIGN_KINDS`); and the project is not affiliated with React Email, which the page
says in its questions.

## Pages made at build time

Until 2026-12-05 the build wrote one empty HTML file, and every page was drawn by the browser.
A crawler that runs no script, which is every link preview and most assistants, read one word.
Now `react-router.config.ts` lists every public page in `prerender`, and the build writes each
as HTML of its own: 911 pages on 2026-12-22, the homepage, the site pages, the changelog, the
docs with the whole reference, the blog and the templates. The homepage is 3,100 words in that
file. A full build takes about twenty seconds.

- **The list** is `apps/web/prerender-routes.json`, written by
  `bun run prerender:paths` there (`packages/app/scripts/prerender-paths.ts`) from the site
  map, the changelog tracks, the docs' navigation, the blog and the templates. `bun run routes`
  and the build there run it, so a new
  page is in the list by itself, and `--check` fails while the file is stale. A public page
  that is not in the list still works and stays an empty shell for a crawler. The same script writes
  two small files that pages read in place of large ones: the releases that are out
  (`site-releases.generated.ts`, The SDK and the CLI) and the addresses that have a share card
  (`site-share-paths.generated.ts`).
- **The rule it brings.** A public page is rendered once with no browser. Nothing may read
  `window`, `document` or `localStorage` while it renders: effects and handlers are fine. The
  browser then takes over the markup it was given, so what is drawn first must not depend on
  the time, a random number or the size of the screen. Checked on 2026-12-05: 77 pages opened
  from a build, and the homepage, the blog and the sign-in page under `wrangler dev`, with no
  hydration error.
  Nor may it depend on the reader's time zone, or on an answer another part of the page
  already holds, or on which browser draws it. A sample time in a figure is drawn in UTC on
  the site: its root pins the zone (`pinSampleZone(SITE_SAMPLE_ZONE)` in
  `apps/web/app/root.tsx`), which `dashboardMoment` reads, while the dashboard never pins and
  keeps drawing the reader's own time. `dashboardMoment` also joins the day and the time
  itself (`DASHBOARD_MOMENT_JOIN`), because the engines do not agree on the words between
  them: Chrome and the build write "27 Nov 2026, 09:28" and Safari "27 Nov 2026 at 09:28"
  for the same request, while each writes the day and the time alike. And a value a
  request brings holds its first state until the place that draws it has been taken over
  (`useHydrated`), as the star count and the status link do (`useHomepageStars`,
  `useHomepageStatus`): a part of a page that is taken over late would otherwise draw an
  answer the header has already fetched. Before 2026-12-13 both were missing. `/developers`,
  `/features/logs` and `/features/automations` drew the sample times of their figures in the
  reader's zone, on a page the build had rendered in UTC, and the status card of `/support`
  drew "API online" where the page said "Checking the API", so React threw away the markup
  of those pages and drew them again (its error 418), the first three for every reader
  outside UTC. A build on a machine in the reader's own zone hides the first kind, which is
  why it went unseen: check with the browser in another zone (`TZ=America/New_York` in front
  of headless Chrome). Checked that day on a build with the browser in New York, in Tokyo and
  in UTC: 40 pages, no error, and the same text from Safari's engine as from the build.
  `apps/admin/test/app-sample-zone.test.ts` holds the pin and the join.
  Nor may it depend on the day. Until 2026-12-23 the sample contact of `/features/audiences`,
  `/marketing` and one guide had joined a number of days before today, so from the morning after a
  build React drew those pages again (error 418 once more), and the year in the footer would have done
  the same to every page on 1 January. A sample day counts from `SITE_SAMPLE_NOW`
  (`constants/site.ts`), which the same test holds, and the line with the year is
  `suppressHydrationWarning`: it keeps the year of the build until the next one. Check with the clock
  of the browser moved ahead.
- **The text is where it is read.** Once a page has grown past a few kilobytes, React's renderer
  takes the content of a `Suspense` boundary out of its place: it leaves a placeholder, writes the
  content in a hidden block at the end of the document, and a script puts it back. That helps a
  page that is streamed, and ours are files. So until 2026-12-22 the `<main>` of every page
  behind the menus was empty to a reader that runs no script, and its words came after the
  footer. `apps/web/app/entry.server.tsx` lifts the limit (`SITE_RENDER_INLINE_BYTES` in
  `constants/site-render.ts`): the 44 pages went from 2,000 words in `<main>` to 54,700.
- **What is painted first waits for no script.** React Router lists every script of a page in its
  head, 200 to 320 of them until 2026-12-23, before the style sheet and with nothing said about the
  typeface, so on a slow phone they took the line that the first text needed. `scriptsLast`
  (`lib/site-render.ts`, called by `entry.server.tsx`) moves those links to the end of the head with
  `fetchpriority="low"`, and the typeface is preloaded in their place (`docs/design-system.md`, The
  typeface).
- **Nothing is taken away while the scripts load.** The body of a page behind the menus and the text of
  a guide are files of their own. React used to take the page over before that file was there, so it
  put the loading panel where the text had been: every one of those pages was read, went blank and
  came back, and jumped as it did. Since 2026-12-23 `entry.client.tsx` waits for the file of the page
  that is open (`loadSitePage`, `lib/site-page-warm.ts`) before it takes over, and the page reads it
  with React's `use` from a promise that already has its value (`keptPromise`,
  `packages/ui/lib/kept-promise.ts`), so nothing suspends. A page with a new kind of file of its own
  goes into `loadSitePage`, or it has the old fault.
- **A file that cannot be had costs nobody the text.** A blocker, a bad connection or a crawler that
  leaves files out can take away any one of them. The page waits three seconds at most for its own file
  (`SITE_RENDER_TAKE_OVER_MS`). Then React takes over without it: the menus work, the text stays as the
  build wrote it, and a click in it asks for the file once more (`useKeptPromise`,
  `packages/ui/hooks`). A refusal is remembered for five seconds (`KEPT_REFUSAL_MS`), because React asks
  again the moment it fails: until 2026-12-23 a guide whose file was missing was asked for two thousand
  times a second. A figure whose code comes late is made with `lazyPart`
  (`packages/ui/lib/lazy-chunk.ts`) and never with React's `lazy`, which puts the error page in place
  of the whole page: what stood there stays. While a page waits, a change in a context above it makes
  React throw its text away, so `SidebarProvider` passes on that the window is a phone's through
  `useDeferredValue`. `test/late-files.test.ts` in `apps/api` holds the two helpers. To see the rest,
  serve a build that answers 404 for one file.
- **What a page loads is kept small.** What every page needs is bundled into three files, `react`,
  `vendor` and `shared` (`sharedByEveryPage` in `apps/web/vite.config.ts`), and everything else
  comes with the page that uses it. A constants file that every page reads holds nothing large: the
  form of a day and of an amount, the zone of the samples, the versions of the server, the views of
  the docs and the ids of the share cards each have a small file, taken out of the large one they
  were in. The browser's preferences are checked by hand (`uiPrefsOf`), so no page loads zod for them.
  `test/web-separation.test.ts` in `apps/api` fails when the root, the browser's entry or one of four
  kinds of page reaches the index of the docs, the templates, a changelog, a screen of the dashboard
  or zod again (`HEAVY_ON_EVERY_PAGE`). Measured on 2026-12-23, the scripts compressed, and the
  largest paint on a slow 4G line and a processor four times slower than the owner's Mac:

  | Page | Script before | Script now | Largest paint before | Largest paint now |
  | --- | --- | --- | --- | --- |
  | The homepage | 881 KB in 320 files | 685 KB in 189 | 1.8 s | 1.3 s |
  | Pricing | 713 KB in 216 | 521 KB in 69 | 1.6 s | 1.0 s |
  | A page behind the menus | 664 KB in 198 | 412 KB in 22 | 1.6 s | 1.1 s |
  | A guide of the docs | 792 KB in 272 | 581 KB in 123 | 6.3 s | 1.1 s |
  | A method of the reference | 877 KB in 262 | 673 KB in 109 | 1.2 s | 1.0 s |
  | A post of the blog | 834 KB in 272 | 635 KB in 130 | 1.7 s | 1.0 s |
- **Nothing jumps, while a page loads or after.** Search engines add up how far a page moves by itself
  for as long as it is open, and accept 0.1. Three things moved ours, each with its rule: a figure
  whose code comes late (The pages behind the menus, A figure whose code comes late is in the page
  first), a figure that turns by itself (`docs/design-system.md`) and the column beside a guide (The
  docs, The rail). Checked on 2026-12-23 at 390 and 1280 pixels on 36 pages, by scrolling through each
  and by resting on each of its sections for as long as two turns: the most any of 349 sections moved was
  0.03, where sixteen had been over 0.1. Loading alone shows none of it, so scroll and wait when you
  check a page.
- **Two files, not one.** `index.html` is now the homepage. The empty shell that every other
  address needs (the catalog, the sheets the picture scripts draw from, an unknown path) is
  `__spa-fallback.html`,
  and a host must answer with that one: React Router reloads the page for ever when it is
  handed the homepage's HTML at another address. `apps/web/worker.ts` does it on
  Cloudflare, with `html_handling: drop-trailing-slash` in `wrangler.jsonc` so that `/blog` is
  served as `/blog` and matches its canonical address, and `siteHandler` in
  `apps/server/src/lib/site.ts` does it on a server of one's own, with a test, and falls back
  to `index.html` when the build wrote no separate shell, which is the portable build's case.
- **Only on our cloud.** Some pages print the API's address: the MCP section of the homepage,
  the agent pages and the migration page. The site's build has it built in, so the text the
  build wrote and the text the browser draws are the same. The site is built for our cloud alone,
  and its build refuses to start without that address. A server of one's own ships the app
  instead (`build:portable` in `apps/dashboard`), which renders no page at build time and takes
  its address from the page it was opened from. `DASHBOARD_BUILD_ORIGIN` in `packages/client`
  lets the sign-in client load while there is no address, which no request ever uses.
- **The files beside the pages.** `packages/app/scripts/site-files.ts` runs last, after the Markdown
  twins, whose text it reads:
  `robots.txt` always (the catalog and the sheets the picture scripts draw from are closed to
  crawlers; the app's Worker answers a `robots.txt` of its own that closes the whole app),
  and, when `APP_URL` is set, `sitemap.xml` with the day each page changed (below) and the pictures of
  the blog and the gallery, `blog/rss.xml`, the headers, the API catalog and the files for agents
  (below), and `_redirects`. Without an address there is none of them, and the script says so. It also
  copies the Docker installer of a server of one's own, `apps/server/deploy/install-docker.sh`, to
  `install.sh`, which the site serves as a file at `/install.sh` (Hosting, Publishing the image).
  `_redirects` has a line for each depth a page can lie at (`SITE_FILES_REDIRECTS`): an address with a
  slash at its end goes to the one without it for good (301). Cloudflare would send it there as well,
  but for the time being (307), and a search engine then keeps both. A line names each part of the
  address, and a part is never empty, so `//other.example/` matches none and nobody can make an
  address of ours that leads somewhere else.
- **Which pages changed, and who is told.** Since 2026-12-23 the build writes `page-days.json`: for
  every page a digest of its Markdown twin and the day that text last changed. It reads the list the
  live site has and compares (`lib/site-page-days.ts`), so a page whose text stayed keeps its day, and
  a redraw or a new script changes nothing. A page nobody has seen change yet has no day, and the days
  of the blog, the changelog and the legal pages come from their own data (`SITE_LEGAL_DAYS` in
  `constants/site-legal.ts`). Search engines ignore a sitemap whose days are not true. After the
  deploy, `scripts/index-now.ts` sends the addresses that changed or went away to IndexNow, which
  Bing, Yandex, Seznam and Naver read, and Copilot, which searches through Bing. Google
  does not take part and reads the sitemap. The key is a file of the site
  (`opensend-index-now.txt`), public by design: it says that whoever sends an address also holds the
  site. The script never fails a deploy, tells nobody when no page changed or the list of the live
  site could not be read, which is so on the first deploy with it, and runs nowhere but at the end of
  the site's deploy. `test/site-page-days.test.ts` in `apps/api` holds the rules.
- **Crawlers are named, and told what they may do.** Since 2026-12-05 `robots.txt` has a
  second group that names the crawlers of search and of assistants (`SITE_FILES_ROBOTS_AGENTS`
  in `constants/scripts.ts`: OpenAI's three, Anthropic's three, Perplexity's two,
  Google-Extended, Applebot-Extended and five more) with the same rules as everyone, because a
  crawler that finds its own group reads no other. Both groups carry a content signal,
  `search=yes, ai-input=yes, ai-train=yes`: the site and the docs may be indexed, quoted in an
  answer and trained on. That last word was my choice, since a model that has read the docs
  writes working code for the SDK. It is one constant, `SITE_FILES_ROBOTS_SIGNAL`. The two
  drawing sheets (`/blog/cover-sheet`, `/share-sheet`) are closed like the catalog. One thing
  is outside the code: Cloudflare can block AI crawlers for a whole zone in its own dashboard,
  and that setting wins over this file.
- **What a crawler reads in the head.** `withShareMeta` (`lib/site-meta.ts`) gives every public
  page the same set: its canonical address, `robots` with `max-image-preview:large` (without
  it a search result shows a small picture), a link to its Markdown twin, the Open Graph and
  Twitter tags with the page's own picture, and one JSON-LD graph. The graph holds the
  organisation with its logo, its accounts and its support page, the site, and the page: a `WebPage`,
  a `TechArticle` for a docs page or an `APIReference` for one of the API reference, with a
  `BreadcrumbList` when the trail has two steps or more
  (Documentation, API reference, Emails, Send email). The homepage and the pricing page add a
  `SoftwareApplication` whose offers are the plans of `DASHBOARD_PLANS`, and the homepage adds
  a `FAQPage` of its 36 questions. Google no longer shows such questions under a result (read on
  2026-12-23), but other engines and assistants read them. The graph carries no rating and no review,
  because there are none. The site is given its other names, the domain and the name written apart
  (`PRODUCT_NAME_APART`), because that is how people type it. The helpers are in `lib/site-data.ts`,
  and since 2026-12-23 the blog and the templates build on them too: before, 77 pages carried two
  graphs that did not know of each other. A page with one main thing names it (`mainEntity`), and a
  part that is on another page is named by its id, never written twice.
- **A title and a description of its own for every page.** A search result shows both, and two
  pages that share one compete with each other. A page of the site has its description in
  `SITE_META_COPY` (`constants/site-meta-copy.ts`, messages under `site.meta`), by its path, and a
  title there when its name alone says too little: 110 to 160 characters, and none used twice. A
  guide of the docs has them as `meta` in `DOCS_HEADS`: the guide called Limits is "API limits"
  in a search result, and keeps its own title on the page and in the breadcrumb. A method, a
  resource and a template are described by their own text, which `siteDescriptionWithin`
  (`lib/site-description.ts`) cuts to 160 characters at the end of a sentence, or at a word when
  no sentence ends late enough. One method has four pages, so the SDK, command line and MCP ones
  begin with the call, the command or the tool (`docsMethodLine` and `docsResourceLine` in
  `constants/docs-faces.ts`): before 2026-12-22, 648 pages shared a description with another.
  Every title keeps its one form (`productTitle`). `test/site-search.test.ts` in `apps/api` fails
  for a page of the site with no description, for one that is too short, too long or used twice,
  and for a guide whose description is cut.
  Since 2026-12-23 a title in a search result says what people type, where the page itself may say it
  more freely. The homepage is "open source email API and Resend alternative" there
  (`homepage.meta.title`), the page of a client "Email MCP server for Claude", a migration page "Open
  source SendGrid alternative: how to migrate" (`site.meta.moveTitle`), the gallery "Free email
  templates, ready to send" and the blog "Blog on email APIs and deliverability". The headings on the
  pages stayed. The words were not the owner's, and he was told of them.
- **One first heading, and none in a picture.** A page has one `h1` and its headings go down one
  level at a time. A picture of the product has no heading at all (`docs/design-system.md`, The
  shell).
- **A picture for every page.** Until 2026-12-05 every page outside the blog showed the cover
  of one post when its link was shared. The owner asked for a picture of its own for each, in
  the look of the covers. `shareCards()` in `lib/site-share.ts` lists them, 87 that day: the
  homepage, every page of the site map, every guide of the docs, every resource of the API
  reference, the roots of the SDK and MCP references, the templates and the blog, and since
  2026-12-22 each topic and each tag of the blog and each quickstart and migration guide: 174 cards
  that day, and 176 since 2026-12-23, when each author got one. A card is the
  tone ground with the pixel cloud and one hard-edged plate: the logo, a stamp with the
  section, the page's title and its first line (`SiteShareCard`). There is room for two lines of
  it, so one over 144 characters (`SHARE_CARD_LEDE_MAX`) ends after the last sentence that fits.
  `/share-sheet` shows them all at full size, and with `bun run dev` running `bun run
  share:pictures` in `apps/web` draws each into `public/share/<id>.png` and removes the ones no page
  has any more (`packages/app/scripts/share-pictures.ts`, seven megabytes in all). `--origin=<address>`
  after the command draws them from any served copy of the site, such as a build that `bun run build`
  wrote, and needs no dev server. A page takes the
  card of its own address, or of the nearest address above it: a method of the reference shows its
  resource's picture, and an SDK or MCP page the picture of its tab. A blog post keeps its cover and
  a template its card. `site-files.ts` fails the build while a page names a picture the build does
  not hold, so a new page is never shared with a broken image. A card takes its colour from its
  place in the list, so a page added in the middle would move every card after it to another colour
  and redraw them all. Add new cards at the end, as the two Built for pages were on 2026-12-06
  (`builtForDrafts`), and the pictures already drawn stay as they are. A page whose list puts it in
  the middle, as a docs guide in its group, goes into `SHARE_CARD_APPENDED_PATHS`: `shareCards`
  takes it out of its place and puts it last, in the order of that list, which is how Connect other
  tools was added on 2026-12-12. The quickstarts and the migration guides
  (`SHARE_CARD_GUIDE_PATHS`) come after all of them, and each takes its colour from its own address and
  not from its place, so a new guide draws one picture and changes no other. Taking a card out moves
  every card after it in the same way, so a
  link that stops being a page of the site keeps its place in `SHARE_CARD_RETIRED_LINKS`, by its id,
  with the address its card had: `shareCards` still counts that place and draws no card for it. The
  status page went that way on 2026-12-12, when it moved to its own address, and every picture kept
  its colour. The sheet still loses that card's height, and a caption on it is not a whole number of
  pixels tall, so each card after it is drawn once more with its text moved by less than a pixel: 46
  files that look the same. Adding cards does it too (86 files on 2026-12-22, a few pixels each, by a
  shade nobody can see): put the older files back with git and commit the new ones alone. The
  constants file is `site-share.ts` because `app.css` gives Tailwind
  the files named `constants/site*`, and a class in a file it does not read is never written.
- **Icons a crawler can fetch.** The page's icon used to be an inline `data:` address, which a
  browser draws and a search engine cannot fetch, so a result would have shown no icon.
  `bun run brand:assets` in `apps/web` now also writes `favicon.ico` (the mark at 48
  pixels), `favicon.svg`, `apple-touch-icon.png`, `brand/icon-192.png` and `icon-512.png` on a
  white plate, and `site.webmanifest` with the name from the config. `DASHBOARD_ROOT_LINKS`
  points at those files, and the organisation's logo in the graph is the large icon.
- **An address that does not exist answers 404.** `apps/web/worker.ts` still sends the
  shell for an address that is not a file, so the browser draws the page that says so, and
  since 2026-12-05 it sends it with status 404 unless the address belongs to the app itself:
  `WEB_WORKER_APP_PATHS` in `constants/web-worker.ts` (the catalog and the two sheets; an address
  of the app is handed to `app.` before that, Hosting, Two apps). Before, every mistyped address answered 200, which a search
  engine reads as a real page with nothing on it. A new route that is drawn only in the
  browser goes into that list, or it answers 404 to a crawler while it works for a person.
  Tried against nine requests with a stand-in for the files, and on a built copy served
  locally. `siteHandler` in `apps/server` was not changed.
- **What the site tells a program before it reads a page.** Since 2026-12-22 the build adds rules
  to the `_headers` it copied from `apps/web/public` (`siteHeaderRules` in `lib/site-headers.ts`).
  They are not in that file because they name the site's own address, and because the app takes
  the file too and has none of these pages:
  - The `Link` header of the homepage names `llms.txt` (`describedby`), its Markdown twin
    (`alternate`) and the API catalog (`api-catalog`). Every page links `llms.txt` in its head as
    well (`SITE_LLMS_LINK`).
  - A Markdown twin is sent as UTF-8 and names the page it is a copy of as its canonical address,
    so a search engine that finds both keeps the page. `llms.txt` and `llms-full.txt` are sent as
    UTF-8 too.
  - `/.well-known/api-catalog` is the API catalog of RFC 9727, a linkset with two entries: the
    REST API (its OpenAPI document, its reference, the docs in one file and the status page) and
    the MCP server (its guide, and where its sign-in is described). `siteApiCatalog` builds it from
    the path registries. The file has no extension, so its rule gives its type.
  - It was checked that day by serving the built folder in Miniflare with no binding, as
    `separation:check` starts a Worker, and reading the headers of each address.
  - `/.well-known/ai-catalog.json` leads a program to the MCP server, and
    `/.well-known/mcp/server-card.json` is its card: its name in the MCP Registry, its address, its
    icons and the versions of the protocol it speaks. `lib/site-agent-files.ts` builds both from
    `packages/cli/server.json`, the entry the registry has, so they cannot say two things. On
    2026-12-22 they were left out as drafts. The card became a final part of the protocol after that
    (SEP-2127), and both are here since 2026-12-23. They answer any origin and are kept for an hour.
  - One thing is left out. Markdown in answer to `Accept: text/markdown` would need the Worker to
    run before every file, which turns each page view from a free file into a billed request:
    Cloudflare has a switch for it on the zone ("Markdown for Agents"), which is the owner's to
    turn on.
- **A skill for an agent that writes code.** `skills/<slug>/SKILL.md`, since 2026-12-23, is one file
  that tells a coding agent how to send with the SDK, retry without sending twice, read an error,
  check a webhook, and what to leave alone. The MCP server acts on an account. The skill is for the
  agent that writes the app. `npx skills add opensendhq/opensend` installs it from the repository,
  so a change to it reaches people with the push, and the site serves the same file under
  `/.well-known/agent-skills/` with an index that names it by its digest. It is written by hand, and
  `test/agent-skill.test.ts` in `apps/api` holds it to the product: every sample in it is one the
  tests of the docs run, every package, command, flag, environment value, test address and limit it
  names exists, and every address it gives answers. So a change to one of those fails there until the
  skill says the new thing. A second skill is a folder beside it and its name in `SITE_SKILL_NAMES`.
- **`llms.txt` starts with what to do.** Since 2026-12-23 it opens with one request that sends an email,
  the same one the docs run, and "Start here": the first guide, the docs in one file, the OpenAPI
  document and the MCP server at the API's address (`VITE_PUBLIC_BACKEND_URL` at build time,
  left out when it is empty), the skill, an install line for each SDK and the CLI once a release of its
  track has a `published` day (`siteNpmRelease`), the sitemap, the blog's feed and the
  changelog's feed. Then come the docs, the product, the blog, the reference and the templates. Before,
  what a program needs stood in the last lines, and an assistant that reads the start of a file never
  saw it.
- **A Markdown twin for every page.** The owner asked on 2026-12-05 for every public page to
  have a `.md`. `packages/app/scripts/site-markdown.ts` runs after the pages are built and writes,
  for each address of the list, the same page as Markdown at that address plus `.md`
  (`/pricing.md`, `/docs/sending.md`, and `/index.md` for the homepage: `markdownPathOf` in
  `lib/markdown.ts`). A docs page and a blog post are written from their typed blocks
  (`docsMarkdownAt` in `lib/docs-markdown-at.ts`, `blogPostMarkdown` in `lib/blog-markdown.ts`),
  which is exact. Every other page is converted from the HTML the build just wrote
  (`siteMarkdownOf` in `lib/site-markdown.ts`, on a tree read with Bun's own HTML parser in
  `scripts/site-html-tree.ts`, so there is no new dependency). The converter takes `<main>`,
  follows React's streamed blocks, leaves out what a reader cannot use (navigation, controls,
  what is hidden on a desktop, anything `aria-hidden`), writes a table, a list, a code block and
  a term list as Markdown, and writes an illustration as its label and not as its sample data:
  that is why a product window on the site is a `SiteWindow`, which is `role="img"` with a
  label. It also writes `llms.txt`, an index of the twins by group with one line each, which is the
  description in the head of the page, and `llms-full.txt`, the guides and the REST reference in
  one file. Measured on 2026-12-22: 911 twins, an index of 90 KB and a full file of 2.2 MB.
  A page that was rendered and gives no Markdown fails the build. Every public page names its twin
  in its head (`markdownAlternate`, added by `withShareMeta`). To keep a new page's twin good:
  put text in headings, paragraphs, lists and tables, keep an answer in the page when it is
  closed (`FaqList` does, see `docs/design-system.md`), and wrap a picture of the product in
  `SiteWindow`.

## Not built yet

In automations, a plan does not limit runs. In messages: an
email on a topic scheduled for later with a file given as content is checked once, when it is
accepted, while no file storage is connected (The email API, A scheduled email on a topic). Not
built for the block editor:
Tailwind classes, which the owner was told are left out because the inspector sets every style.
An image or a font is copied from its address (The email API,
Image hosting) or uploaded as a file, but a font file is not cut down to the letters an email
uses, and a person's picture, which belongs to no workspace, is not
counted toward the storage figure of a plan (a workspace's picture, copies, uploads and
received mail are, What the plan allows). For the files of received mail: the `content_id` and `content_disposition` of
a file are known only when the HTML of its message names a file by `cid:` and the message read
back matches its files (The platform, The files of received mail), and an image named by `cid:`
in CSS is not shown. Also:
SMTP on our cloud, whose relay and Compose file are ready since 2026-12-15 and which needs a small
server and a DNS name that only the owner can set up (Hosting, SMTP, Relay only), STARTTLS on the relay of a server of one's own, because Bun cannot turn an
accepted socket into a TLS one, and the picture a sent email shows by `cid:` in its preview,
since the files of a sent email are not kept. Other tools connect
through the API and webhooks, as the guide shows
(The docs, Connect other tools), but there is no app of the product in the marketplaces of n8n,
Make or Zapier, and no built-in export to a data warehouse. SDKs: the
Java SDK is on Maven Central since 2026-12-14. It is compiled for Java 17 and was run on
a JDK 21 and a JDK 27 only. The .NET SDK is on NuGet since 2026-12-13. It targets
.NET 8 and was run on the .NET 10 runtime only. The Rust SDK is on crates.io since
2026-12-13. It was built and run on Rust 1.100 and on
macOS only: 1.88 is the floor its crates ask for, and no older Rust was at hand to prove it.
Its calls block, so a program on an async runtime has to call it where blocking is allowed,
and there is no async client. The site's lists of languages name .NET and Rust since
2026-12-13 and Java since 2026-12-14, the days they went out. The
Python SDK, on
PyPI since
2026-12-13, was run on Python
3.12 only (3.11 is its floor, held by a grammar check), and its `timeout` bounds each wait on the network, as Python's `urllib` does,
and stops reading once it has passed, so a call that trickles in slowly can take longer than
`timeout` in all. The Ruby SDK, on RubyGems since 2026-12-13, was run on Ruby 3.3.0 only (its
floor), its `timeout` bounds each wait
the same way, through `Net::HTTP`'s own timeouts, it opens a new connection for every call, it
has no type signatures (RBS), and its client accepts no host with letters outside ASCII, which
Ruby's `URI` refuses. The Go SDK, tagged `v1.0.0` in its public repository since 2026-12-13,
was run on Go 1.27.4 only (1.26 is its floor), pkg.go.dev shows its types with no descriptions, a set of values is a plain
`string` with no named constants, a field the API adds to an answer after a version is left out
of its struct until the next version, and it opens a new connection for every call. The PHP SDK,
on Packagist since 2026-12-13, was run on PHP 8.2.36 and 8.6.0 only (8.2 is its floor), its
answers are arrays, in which an empty JSON object and an empty
list look the same, an input or an answer has no type beyond `array`, and it opens a new
connection for every call. The Laravel package on top
of it, on Packagist since 2026-12-13, was run on Laravel 12.77 with PHP 8.2.36 and on Laravel
13.46 with PHP 8.6.0 only, a picture embedded in a message arrives as an attachment before
1.2.0, which sends it with the content id its HTML names it by, its mailer
takes no template, no topic and no later time (the facade does), its facade has no type
hints, and its retries are the PHP SDK's, off unless `max_retries` in its config asks for them
(1.1.0, which needs the PHP SDK 1.1.0). In the assistant (Ask anything, Files): a scanned PDF with no text, a spreadsheet that is
not `.xlsx` and any other file that is not text or one of four kinds of image are refused, a file
goes with one question and is never kept,
an image reaches only a model whose name says it takes images. The dashboard marks each of these "Soon" or leaves it out instead of showing made-up
data. A data processing agreement, and any audit or test report, are the owner's to provide:
Settings, Documents lists only the pages the site publishes (The pages behind the menus, Legal),
and the security page says there is no certificate and no audit report. The platform statistics count
whole days in UTC with no time zone of a person's own, take one tag at a time, and answer
nothing under `PLATFORM_TENANCY=shared` (Platform statistics).
DNS connections (The platform, DNS connections): connecting works since 2026-12-15 and has run
against Cloudflare once, for the owner's own workspace, Cloudflare is the one provider, and a choice to replace the records in the way covers all of them
at once. Coming from Resend: Resend's OAuth is not used (the import takes a pasted key), and the
offer to publish a moved domain is made once, when the import moves it. The dialect's gaps are in
its table, and what the import cannot
bring (the events that were sent, the runs of an automation, an automation that would work
differently here) is in its own (The import, Automations from Resend).
Sending through Resend is not on this list, because it is not going to be built (the owner,
2026-11-28): a moved domain sends from here once its records are published.
An image of an email is kept in the format it came in, apart from what
the editor fits before an upload (an SVG becomes a PNG, and a picture it made smaller a PNG or a
JPEG): only the pictures of people and of workspaces are made WebP. Three methods have no place in the dashboard, because they are for
programs and the assistant: `emails.batch`, and `templates.edit` and `broadcasts.edit`, since the
block editor saves whole designs.
Every other method is behind a button or a screen.

Since 2026-12-12 anyone can clone the product from the public repository (Hosting, Open source),
and `CONTRIBUTING.md` tells a stranger what runs without our values. Even with the code, `bun run dev` reads the owner's values from envless and
stops without them. The way that needs none is `bun run start` at the root
(`scripts/start.sh`, since 2026-12-12), which does three steps: `bun install --frozen-lockfile`,
`bun run server:site` in `apps/server` (it is `bun run build:portable` in `apps/dashboard`),
then `bun run start` in `apps/server`. It needs `SERVER_URL` and `AUTH_SECRET` set, and the server
says so when one is missing, after the build. On 2026-12-10 the last two steps ran from this tree,
and the first-run setup, the dashboard and its server settings worked in a browser; on
2026-12-12 the script ran them all from this tree. Nobody has run it from a fresh clone.
Since 2026-12-13 `/self-host` prints the one line that installs the image, at the owner's word,
and the clone is on `/contribute`, whose commands end with `bun run dev:contributor`
(`SITE_CONTRIBUTE_CLONE`). `bun run dev` is printed nowhere on the site. There is no one-click
install: the self-host page says those for Hetzner, DigitalOcean and Fly.io are planned. Since
2026-12-22 the Self-host button of the homepage opens on the same line, with every other way beside
it (The homepage).

## Hosting

The site and the API run on Cloudflare since 2026-12-06: the site on `opensend.sh`, and the API
on `api.opensend.sh`, whose code went live at 07:51 UTC that day. The admin panel and its API run
on `adm.opensend.sh` and `api-adm.opensend.sh` since 2026-12-07 (`docs/admin.md`), and the app on
`app.opensend.sh` since 2026-12-12 (Two apps). On 2026-12-05 the owner decided how it will be
hosted and asked for the
pieces to be built: the same pipeline as the Workers of his `website` project, with the site on
the apex of the domain and the API on `api.`. Later that day he bought the domain,
`opensend.sh`, and asked for it everywhere. It is `DOMAIN` in `PRODUCT_CONFIG`, from which
`PRODUCT_SITE_URL` (`https://opensend.sh`), `PRODUCT_API_URL` (`https://api.opensend.sh`),
`PRODUCT_APP_URL` (`https://app.opensend.sh`) and `PRODUCT_STATUS_URL` (`https://status.opensend.sh`)
are derived. Those name our cloud where code has to: the SDK and the CLI call that API when
they are given no address, and the docs write it in their examples (their first page says that
a server of one's own has its own address, and the self-hosting page says how to set it). A
running copy still reads its addresses from its environment, and the `prod` environment of
envless holds the four of them since that day. The zone is on Cloudflare, in the same account
as the Workers.

### What ships it

Five Workers, all built from `opensendhq/opensend`, each with a `deploy` script that runs only
inside Workers Builds (`scripts/workers-ci` refuses anywhere else, because Workers Builds is what
sets `WORKERS_CI`), so a push to `main` is the only thing that ships:

| Worker | What it is | Config | Deploy command of its Workers Builds project | Build secrets |
| --- | --- | --- | --- | --- |
| `opensend-api` | The API: REST, tRPC, MCP, sign-in and the one-minute schedule | `apps/api/wrangler.dashboard.jsonc` | `cd apps/api && bun run deploy` | `ENVLESS_TOKEN`, `ENVLESS_KEY` |
| `opensend-web` | The site and the docs, as static files: each public page is HTML of its own, and `worker.ts` hands an address of the app to `app.` and answers every other path with the site's empty shell | `apps/web/wrangler.jsonc` | `cd apps/web && bun run deploy` | `ENVLESS_TOKEN`, `ENVLESS_KEY` |
| `opensend-dashboard` | The dashboard alone, at the root of `app.opensend.sh` (Two apps, below) | `apps/dashboard/wrangler.jsonc` | `cd apps/dashboard && bun run deploy` | `ENVLESS_TOKEN`, `ENVLESS_KEY` |
| `opensend-admin` | The admin panel, at `adm.opensend.sh` (`docs/admin.md`) | `apps/admin/wrangler.jsonc` | `cd apps/admin && bun run deploy` | `ENVLESS_TOKEN`, `ENVLESS_KEY` |
| `opensend-api-admin` | The admin API, at `api-adm.opensend.sh` (`docs/admin.md`) | `apps/api/wrangler.admin.jsonc` | `cd apps/api && bun run deploy:admin` | `ENVLESS_TOKEN`, `ENVLESS_KEY` |

Each project: branch `main`, root directory `/`, no build command, preview builds off, the API
token named OpenSend, which has D1 edit (step 3), and the build variables `BUN_VERSION` (the
`packageManager` version) and `HUSKY=0`. The envless CLI the
scripts call is a pinned dev dependency (`@goenvless/cli`), so a build machine has it after
`bun install`, and the two build secrets are what lets it read: the read-only machine key and
the workspace key, the same pair the `website` Workers use.

In Claude Code, the hook `scripts/deploy-guard.sh` and deny rules in `.claude/settings.json` also
refuse the wrangler commands that ship code and any command that sets `WORKERS_CI` (AGENTS.md,
Build & Deploy).

What `bun run deploy` does in `apps/api`, in order, each step stopping the rest when it fails:

1. `scripts/workers-ci` refuses outside Workers Builds.
2. `scripts/worker-separation`, which is also `bun run separation:check`, builds every Worker as
   a dry run, compares each bundle with the imports it walked, and starts each Worker in the
   runtime (the split check, `docs/admin.md`, and below). A Worker that throws when it starts
   stops the deploy here, before any migration.
3. `bun run db:migrate:prod` applies the migrations the database lacks
   (`wrangler d1 migrations apply opensend --remote`), before the code that needs them is
   live. The build's API token needs D1 edit for it, and the token Workers Builds makes by
   itself has none: it may edit Workers scripts, KV, R2 and routes and nothing else
   (Cloudflare's page on build configuration, read on 2026-12-05). Without it the build stops
   at this step, before anything is deployed.
4. `scripts/push-secrets.ts` sends the `prod` values of envless to the Worker as secrets
   (`wrangler secret bulk`), which is also `bun run secrets:push` on its own, the one part that
   may run from a machine. There it gives wrangler the token envless holds,
   `CLOUDFLARE_ADMIN_TOKEN`, because wrangler's own login on the owner's Mac does not see the
   account. Inside a build the build's token is already set, and it is the one used.
5. `wrangler deploy`.

**Why `wrangler.dashboard.jsonc` has an `alias`.** From the AI SDK 7 upgrade of 2026-12-07 until
2026-12-12 no push deployed the API: Cloudflare refused every upload at step 5 with
`Uncaught TypeError: ZodMiniLiteral is not a constructor`, while every test passed and
`wrangler dev` started on the owner's Mac. The cause is in the bundle esbuild writes, in every
version up to 0.28.2. The Polar SDK is imported only when billing runs, so esbuild wraps the
modules it reaches in lazy initialisers, and with the lockfile Polar shares zod 4.6.7 with the
AI SDK. The AI SDK imports `zod/v4/mini`, a side-effect-free file that only re-exports, and
esbuild drops the call that would initialise what it re-exports, so the AI SDK builds a schema
at its top level before zod's mini schemas exist. Polar reaches the same files through
`zod/v4-mini`, whose initialiser esbuild keeps. `"alias": { "zod/v4/mini": "zod/v4-mini" }`
sends the AI SDK through that path too. A Mac whose `node_modules` is older than the lockfile
gave Polar zod 4.1.1 instead, which is why it never failed there: run `bun install` to match the
build. Checked on 2026-12-12 on a fresh clone with `bun install --frozen-lockfile`: without the
alias the Worker fails to start under `wrangler dev`, with it it starts and answers 1.3.0. Bun's
bundler drops the same initialiser, so the server of one's own bundles with the same alias since
that day (On a server of one's own, The package), and a test in `apps/server` holds the two equal.
Since 2026-12-13 the Polar SDK (1.6) brings no zod of its own, so it no longer leads to those
files. The alias stays: what is loaded on demand changes with an upgrade, and the start check
below only says so after the fact.

**Why the split check starts every Worker.** Nothing caught that case before Cloudflare did: the
tests run the source on Bun, not the bundle, and by then the build had applied the migrations.
Since 2026-12-12 the split check (step 2) starts each Worker it built in workerd, the runtime
Cloudflare runs, before it removes the build's folder. It runs the Miniflare installed beside the
checkout's wrangler, on Node as wrangler runs (`scripts/worker-separation/start-worker.mjs`), with
the bundle's modules, the config's `compatibility_date` and `compatibility_flags` and no binding at
all, so the start reaches no database, no bucket and no secret. The Workers start one at a time,
each in under a second on the owner's Mac, which adds about a second to the check (3 to 5 s on a
fresh clone). A Worker that throws when it starts is a `startup` problem of that
Worker, with the first line of the error and the first frame that leads into a package or into the
repository, read back through the build's own source map. On that clone without the alias it reads
`Uncaught TypeError: ZodMiniLiteral is not a constructor, at zod/v4/mini/schemas.js:701:12`, and
with the alias all five Workers start. A Worker the check cannot start, because Node, Miniflare or
workerd is missing or the start runs past 30 seconds, is a problem too, never a pass. A Worker made
only of static files has no script, and nothing is started for it. `wrangler check startup` is not
used: it profiles the start inside a request, drops what the runtime logs, and exits 0 on that same
broken bundle.

**What the two API Workers may reach.** Both configs carry the flag
`global_fetch_strictly_public` beside `nodejs_compat` since 2026-12-23. Without it a request a
Worker makes to an address of our own zone goes past Cloudflare's front door, straight to whatever
serves that zone, and the admin's addresses are in it with Cloudflare Access in front of them. With
the flag such a request goes in as anybody's would. The API posts to addresses its customers choose
(webhooks, images to copy), so it has to. Keep the flag in both.

In `apps/web` it is the guard, then the split check, then `bun run build` (the `prod` values, so
`VITE_PUBLIC_BACKEND_URL` is built in), then `wrangler deploy`, and last `scripts/index-now.ts` of
`packages/app`, which tells search engines what changed and never fails the deploy (Pages made at
build time, Which pages changed). `apps/dashboard` runs the steps up to the deploy, and `apps/admin`
runs those and then `scripts/admin-smoke` (`docs/admin.md`).
`bun run deploy:admin` in `apps/api` is the guard, the split check, `push-secrets.ts --admin`,
`wrangler deploy -c wrangler.admin.jsonc` and `scripts/admin-smoke`, with no migration: the API's
build applies them.

Everything of ours runs on Bun, and wrangler alone starts on Node, as in the owner's `ip2geo`
project, whose `scripts/wrangler.ts` finds a Node for wrangler for the same reason, and in
`website`, whose functions Worker builds on Node 22. Every wrangler step of every deploy script goes
through `scripts/on-node.sh`, which drops Bun's own `node` from the `PATH` before it runs the
command: `bun run` puts that stand-in first, so wrangler's `#!/usr/bin/env node` would start it
on Bun. Wrangler on Bun 1.3.14 fails three ways, seen on 2026-12-06: `wrangler deploy` stops
before bundling while the build reports success, `wrangler dev` stops with
`Unexpected server response: 101`, and `wrangler secret list` prints nothing. Bun 1.4.5 fixed the
last two on a Mac, which is no proof for Linux, so wrangler keeps starting on Node. The
repository is on Bun 1.4.5 since 2026-12-13 (`packageManager` and the server image), and a
Workers Builds project builds with the Bun its `BUN_VERSION` names: 1.3.14 and 1.4.5 install the
same lockfile. A build that says Ready while the Worker answers `1101` is the first case: check
that the deploy step printed `Uploaded` and `Deployed`. `scripts/dev-dashboard-api.sh` and the
secrets sync drop the stand-in the same way.

### Two apps

On 2026-12-10 the owner asked for two apps that share everything: "homepage marketing and app
should be two apps, all shared same system". The question had waited since 2026-12-05, when he
first thought of moving the platform to `app.` as the version people host themselves.

**What there is.** `apps/web` is the site (marketing pages, docs, blog, templates, design system),
the Worker `opensend-web` on `opensend.sh`. `apps/dashboard` is the app (the dashboard with
sign-in, setup, invitation, password reset and the page that allows a program), the Worker
`opensend-dashboard` on `app.opensend.sh`, built by a Workers Builds project of its own since
2026-12-12. Both are thin: a root, the route table, the configs and a Worker. Every page,
component, constant and message is in `packages/app`, `packages/ui` and `packages/messages`, and
the route groups in `packages/app/app/route-groups.ts` decide which app serves what. Keeping the
site in `apps/web` was my choice: the live Worker, its domain, its 13 MB of public files and its
picture scripts stay where they are. The app's public files (icons, the manifest, the brand files
the product's mail loads, the fonts we host for a design, `_headers`) are copied from
`apps/web/public` by `packages/app/scripts/shared-public.ts` before every dev start and build, so
there is one copy in git.

**Each app holds its own part, and the app has no `/dashboard`.** On 2026-12-12 the owner asked
for the app to drop the prefix ("its not needed, the app its the dashboard path itself"), for the
app to hold only the dashboard and the site only the site, and for nothing old to stay. So the
dashboard's pages are at the root of `app.` (`APP_PATHS.DASHBOARD` is `/`, the emails are
`/emails`, the page that allows a program is `/authorize`), and the sign-in pages kept their
paths. The site has no route of the dashboard and no second mode: `SERVES_DASHBOARD` is true in
the app's build alone, the site's build refuses to start without `VITE_PUBLIC_APP_URL`, its 30
dashboard route files are gone, and so is its own portable build, which nothing used once a
server of one's own shipped the app. An old address still lands: `APP_PATHS.DASHBOARD_LEGACY`
(`/dashboard`) is kept for that alone, and `opensend.sh/dashboard/emails?x=1` and
`app.opensend.sh/dashboard/emails?x=1` both lead to `app.opensend.sh/emails?x=1`.

**An address is handed to the host that has it.** A path belongs to one app
(`WEB_WORKER_DASHBOARD_PATHS` in `packages/app/constants/web-worker.ts` lists the app's):

- The site's Worker answers an old dashboard address, a sign-in page (`/auth`, `/invitation`,
  `/setup`, `/reset-password`) and `/authorize` with a 302 to the same address on the app,
  without the old prefix (`WEB_WORKER_HANDOVER_PATHS`), the old `/sign-in`, `/login` and
  `/signup` with a 302 to `/auth` on the app (`WEB_WORKER_MOVED`), and `/status` with a 302 to
  the status page. The app's Worker answers the old three with a 301 to its `/auth`, `/dashboard`
  and what is under it with a 301 to the same address without it, a path
  that is not its own with a 302 to the site, and `/robots.txt` with a file that keeps every
  crawler out of the app.
- Before the first paint, the script in the page head (`DASHBOARD_BOOT_REDIRECT`) does the same
  in the browser, and guards the dashboard (Signing in, The home address and a signed-in
  visitor). However many slashes stand after an old `/dashboard`, one is left
  (`SURFACE_LEADING_SLASHES`, since 2026-12-23): two at the start of an address name another host,
  so such a link would have led off the server.
- For a link followed inside a page, each app's catch-all route draws `SiteMoved`, which asks
  `surfaceTargetOf` the same question, and draws the not-found page when the path is this app's
  and unknown.

Two paths are on both hosts and are never handed over: `/`, the homepage and the dashboard, and
`/templates`, the gallery and the dashboard's templates. So a link from one app into the other
names the other's address: `DASHBOARD_SURFACE_ORIGIN` before the path on the site, as Sign in
(`HOMEPAGE_SIGN_IN_PATH`), the docs' links to API keys, domains and webhooks, the contact page's
billing card and the catalog have it, and `SITE_SURFACE_ORIGIN` in the app, as Docs and Design
system in the account menu and every link of the template gallery (`lib/templates.ts`) have it.
Each is empty in the app it names. `packages/ui/constants/urls.ts` knows which part a build
serves (`SERVES_SITE`, `SERVES_DASHBOARD`) and where the other part is (`APP_URL`, `SITE_URL`),
from what its Vite config builds in, and an app with no site of its own, as on a server of one's
own, names the public site. The sidebar's logo leads from the dashboard's first page to the
homepage with `?noredirect=1`, and to that first page from everywhere else (`brandTargetOf`).
`apps/api/test/web-surfaces.test.ts` runs the script on both hosts and on a server of one's own,
asks `surfaceTargetOf` where a followed link leads and `brandTargetOf` where the logo leads, and
checks the app's route table: its root is the dashboard, and it has no index route.

**The API trusts two origins.** `SITE_URL` is a value beside `APP_URL`
(`dashboardWebOrigins` in `lib/dashboard/auth.ts`): sign-in, the origin check of a signed-in
change, CORS and the support form take both, because the docs tester and the contact form call
from the site. Links to the docs (MCP tool metadata, the OpenAPI document, the OAuth metadata)
use `ports.siteUrl`, which is `SITE_URL`, or the public site on a server of one's own, or
`APP_URL`. Links to the app (sign-in, invitation, password reset, the page that allows a program,
the return from billing, the product's own mail) are `APP_URL` and the app's root paths. The
signed-in marker cookie is set on `COOKIE_DOMAIN`, so both hosts read it. A visit counts as the
dashboard's when its page was sent from the app's own address (Visits).

**Where the cut-over stands.** It is done since 2026-12-12: the Workers Builds project
`opensend-dashboard` builds the app, `app.opensend.sh` is attached to it through the API, and
envless holds `APP_URL` `https://app.opensend.sh` and `SITE_URL` `https://opensend.sh` in `server`
`prod`, and `VITE_PUBLIC_APP_URL` `https://app.opensend.sh` in `web` `prod`. An address only the
app ever had, such as `opensend.sh/emails`, gets the site's empty shell with a 404, and its script
sends a browser on to the app. Google and GitHub sign-in need no change: their callbacks are on
the API's host.

**The app's values.** Since 2026-12-12 the app's dev server and build read the envless project
`dashboard`, and nothing of `web` (Where the values come from). Its `prod` environment holds
`VITE_PUBLIC_BACKEND_URL` (`https://api.opensend.sh`), `SITE_URL` (`https://opensend.sh`),
`VITE_PUBLIC_STATUS_URL` (`https://status.opensend.sh`, read by the account menu's Status and the
screen of an API that does not answer) and the app's three analytics IDs. Its `local` environment
needs `VITE_PUBLIC_BACKEND_URL` alone, a local address, because the dev script sets the rest from
the ports. The site's build reads `web`, and its dev script sets `VITE_PUBLIC_APP_URL` to the
app's local port.

**What the app carries.** The app's first load reaches no docs page, no catalog page and no
share picture. On 2026-12-12 it did: every visit, the sign-in page included, preloaded 3 MB of
script, most of it the docs and their method examples, and the cuts of that day brought it to
1.12 MB. The docs the app shows on purpose (the docs panel, the integrations of Settings, the
terms and the privacy page under Settings, the template gallery's starters) arrive with the page
or panel that shows them, and the dashboard's frame loads its docs panel when it opens
(`DASHBOARD_API_PANEL`, with `DashboardPanelLoading` while it arrives).

`test/web-separation.test.ts` in `apps/api` holds it: it bundles the app's root and the
dashboard's layout with Bun and fails when what they load first reaches a docs page, the docs'
navigation, the method examples, the share pictures, the template gallery, the blog or the
catalog. So `constants/homepage.ts`, `lib/homepage-site.ts` and the frame's components import
none of those, and what they once took from them lives elsewhere:

- `homepageSiteMeta` is in `lib/homepage-site-meta.ts`, and `lib/homepage-site.ts` keeps the
  links of the site's map and nothing that reaches the share pictures.
- What a section of the homepage needs of the API's languages, the npm changelog or the metrics
  lives with that section: the doors in `homepage-send.ts`, the questions in
  `homepage-questions.ts`, the console's events in `homepage-console.tsx`.
- A dashboard file reads `APP_PATHS.DASHBOARD`, never `DASHBOARD_PATH` from the catalog's list of
  pages, which would build every catalog page into the app.
- A link to a docs page goes through `DOCS_PATHS`, as the log page's link to the errors page
  does, never through the docs' navigation.

**What a page of the site carries.** On 2026-12-22 the site had the same done to it. Every blog
post and every guide loaded the whole of the docs with their examples, and every page behind the
menus loaded the text of the guides. Compressed, the script a page asks for before it can be used
went from 1.5 to 0.8 MB for a post, from 1.5 to 1.1 for a guide, from 0.94 to 0.67 for a page
behind the menus and from 1.16 to 0.88 for the homepage. The pages of the reference stayed where
they were, at 1.1. Later that day a guide's text became a file of its own (The docs), which took a guide
from 1.1 to 0.82 and up to 0.03 for its text, and a page of the reference to 1.02. The start page of the
docs is at 1.03, because it prints examples and those still bring the whole reference (0.2). The
new pages and their marks in the menus put 0.01 to 0.02 on every other page: the homepage was at 0.92
that evening, a page behind the menus at 0.69 and a post at 0.87. What keeps it so:

- The heads of the guides (`constants/docs-heads.ts`, `docs-guide-heads.ts` and `docs-move-heads.ts`)
  are apart from their text, and
  `constants/docs-nav.ts` reads the heads alone. The text comes in through `DOCS_PAGE_LOADERS`, one
  file for the page that is open, and through `DOCS_PAGES` for the search alone, once it is opened.
- An example that a page outside the docs shows is in a file of its own: the commands and the
  settings of the hosting guide in `docs-hosting.ts`, and what the blog and the migration page
  print in `docs-snippets.ts`. `docs-examples.ts`, which reads the generated methods, is for the
  guides alone.
- The helpers that the blog and the docs both draw with are in `lib/docs-blocks.ts`, apart from
  `lib/docs.ts`, which reaches the whole reference.
- The pictures of a walkthrough load one by one (The docs).
- Every page of the blog loads the text of every post, because the list counts the minutes from it and
  a post names the ones near it. With eighteen posts that was 52 kB compressed on 2026-12-22, of 0.88 MB
  for the page of a post. A long blog will want the text of each post apart, as the guides have it.

The same test holds the homepage, a page of the site and the pricing page to no text of the docs,
the reference or a post, the pages of the blog to no text of the docs, the route of a guide to no text
before it knows the address, the pages of the reference to no guide, and a guide that prints no
example to no reference. Every page still
carries the site map with the changelog's entries, which say what is out (`siteNpmRelease`), and
the marks of other products.

Each bundle is made in a process of its own (`test/web-separation.build.ts`): inside the full
test run Bun 1.3.14's bundler read through file handles that were no longer its own, took a
folder for a file or one file's text for another's, and the test failed about three runs in
four with nothing wrong in the app.

The app and its portable build (`build:portable`, what a server of one's own ships) have the
same 32 routes. On a server of one's own the app names our cloud only where it links to the
public site (the docs, the catalog, the template gallery), for the status page, and in example
answers of the docs panel.

**Checked, and not.** The split ran in a headless browser on 2026-12-10, and on 2026-12-12, after
the move to the root, against an API in memory. After the push of 2026-12-12 the live hosts were
asked for the addresses they hand over, not in a browser.

### The status page

On 2026-12-12 the owner made the status page, `https://status.opensend.sh` on incident.io, turned
its widget API on, and asked for it to be handled everywhere. The same day, shown the site's own
`/status` page, he said the main status is `status.opensend.sh` and that the page made no sense
there, and asked whether to delete it or keep it, reading from the status page and sending people
there. It was deleted, my choice, and he was told: `/status` on the site answers with a 302 to the
status page, so an old link still lands. The widget API is `GET <status page>/api/v1/summary`
(`INCIDENT_IO_PATHS`): no key, cached for 30 seconds by incident.io, sent with
`Access-Control-Allow-Origin: *`, so the site and the app read it from the browser. It answers the
incidents that are open, the maintenance in progress and the maintenance scheduled; a resolved
incident leaves it at once, so the history stays on the status page (incident.io's docs, read
that day).

- **Reading it.** `statusPageSummary` (`lib/status-page.ts`), through `useStatusPage`, once a
  minute while a page is open and only while `VITE_PUBLIC_STATUS_URL` is set. An entry with no
  name or a link that is not `https` is dropped, and a failed read, a widget that is off (404)
  or an answer that is not JSON reads as nothing, which leaves the light to the API check.
- **The light** (`useHomepageStatus`): a full or partial outage reported is an outage, a
  slowdown is a slowdown, maintenance in progress is maintenance, each named after what the status
  page calls it (`homepageReportedStatus`). An incident whose worst impact is `operational`, one
  being watched, changes nothing. The light is in the site's footer, on the support page and in
  the docs' bar, and on the pages for when something is wrong, which the app shows too.
- **Every Status link** opens the status page: `STATUS_PAGE_HREF` in
  `packages/ui/constants/urls.ts`, which is `VITE_PUBLIC_STATUS_URL`, or the config's
  (`PRODUCT_STATUS_URL`) in a build that has none. That is the footer, the docs' bar, the site's
  menu, the account menu of the dashboard (`DASHBOARD_USER_ACTIONS`), the cell of the pages for
  when something is wrong (`SITE_STATE_LINKS`), the support page's card and the screen of a
  dashboard whose API does not answer (`SiteOffline`). The app on a server of one's own is built
  with none, so its Status opens our cloud's status page, as it opened the site's `/status`
  before.
- `test/status-page.test.ts` in `apps/api` stands in for incident.io and checks the reading and
  the order of the states.

### Analytics

On 2026-12-12 the owner asked for Google Analytics, Microsoft Clarity and Hotjar on the site and
on the app, each with IDs of its own, installed "so it doesnt fail" after checking each vendor's
own instructions. Asked whether they should wait for a visitor's consent, he chose to load them
for everyone, with no banner.

- **What loads.** `useAnalytics` (`hooks/use-analytics.ts`), called by the root of each app
  (`apps/web/app/root.tsx`, `apps/dashboard/app/root.tsx`), starts the three once the page has
  hydrated (`lib/analytics.ts`): Google's tag (`gtag.js`, with `gtag('js')` and
  `gtag('config', id)`), Clarity's tag and Hotjar's tracking code, version 6, each added the way
  its vendor's own package adds it (`@microsoft/clarity` 1.0.2 and `@hotjar/browser` 1.0.9, read
  on 2026-12-12), with no package installed. A tool whose ID is empty is not loaded, and an ID
  that does not look like one is logged and skipped. A page change sends nothing by hand:
  Google's enhanced measurement counts history changes, and Hotjar and Clarity follow the address
  by themselves, so a manual call would count a page twice.
- **Which IDs.** The build bakes them in: `VITE_PUBLIC_GOOGLE_ANALYTICS_ID`,
  `VITE_PUBLIC_CLARITY_ID` and `VITE_PUBLIC_HOTJAR_ID`, the site's in `web` `prod` and the app's
  in `dashboard` `prod` (Where the values come from). `local` leaves them empty, so nothing loads
  in development. A portable build takes none, even from its shell, so a server of one's own
  never sends its people to our properties.
- **What is masked.** A build that serves the dashboard (`SERVES_DASHBOARD`) puts
  `data-clarity-mask="True"` and `data-hj-suppress` on `<body>` before the tools load. Both mask
  the element and everything inside it, by the vendors' docs, so recordings and heatmaps of the
  app show its layout, clicks and scrolling and no text: a key shown once, a signing secret and a
  customer's contacts stay out. The site serves no page of the dashboard and is not masked, but
  for the Try it window of the docs, which shows the person's address and the answers of their
  workspace: since 2026-12-17 its frame carries both attributes (`ANALYTICS_MASKED`).
  Elsewhere on the site only Clarity's own default applies (it masks input fields).
- **Where nothing loads.** A page whose address carries a secret or a program's request,
  `/invitation` and `/reset-password` (a token), `/setup` (the setup code), `/authorize` and
  the page a DNS provider sends back to (`ANALYTICS_HELD_PATHS`), loads none of them, and
  since 2026-12-17 neither does any page whose `next` names one of them, such as the sign-in
  page a signed-out person passes through on the way (`analyticsHeld`). They wait until the
  visitor moves on
  to another page, so no tool ever sees those addresses. A new page of that kind goes on the list
  (AGENTS.md). One token cannot be held that way, because it lands on a page of the dashboard:
  Polar adds `customer_session_token` to the address it sends a person back to after paying, and it
  opens their billing portal. Since 2026-12-23 the first line of the script in the page head
  (`DASHBOARD_BOOT_TOKEN_DROPPED`) takes it out of the address before anything else runs, the visit
  beacon included. Nothing of ours reads it.
- **What the choice costs.** Since 2025-10-31 Clarity needs a consent signal for visitors from
  the EEA, the UK and Switzerland. None is sent, because none was given, so Clarity sets no
  cookie for them, gives each page view an ID of its own, and their sessions do not join up.
  Google and Hotjar set their cookies for everyone. The privacy page names the three
  (`constants/site-privacy.ts`).
- **In the tools.** Google's data stream keeps enhanced measurement's page changes based on
  browser history events on, which is what counts the pages of both apps, and the app's stream
  redacts email addresses and the query parameter `q`, where a search of the dashboard is kept.
  Each Clarity project and each Hotjar site names the host it serves.
- **A stricter policy later.** The pages send `frame-ancestors 'self'` and no other
  Content-Security-Policy. One that limits scripts has to allow, per the vendors' pages:
  `https://www.googletagmanager.com` (scripts, images, connections), `https://*.google-analytics.com`
  (images, connections) and `https://*.google.com` (connections) for Google;
  `https://*.clarity.ms` and `https://c.bing.com` for Clarity; and `*.hotjar.com` for scripts and
  frames, by the README of Hotjar's package. Hotjar's own page on it refuses automated readers, so
  read it before writing such a policy.
- **Checked.** On 2026-12-12 the app was built with IDs of the right shape and opened in
  headless Chrome with every request to the three vendors blocked. On the sign-in page the three
  tags were added at those addresses, Google's queue held `js` and `config`, Hotjar's settings
  held the site and version 6, and `<body>` carried both attributes. On
  `/reset-password?token=...` and `/invitation?token=...` nothing was added. A portable build
  given the same IDs in its shell held none of them.

### Which values the Worker gets

`WORKER_SECRETS` in `apps/api/src/constants/worker-secrets.ts` gives every name of
`DashboardEnv` one of three fates, and its type makes that a compile error to forget: a new name
in `DashboardEnv` does not typecheck until it has one.

- **Required**: `AUTH_SECRET`, `API_URL`, `APP_URL`, `COOKIE_DOMAIN`. The push refuses while one
  is empty and names it.
- **Optional**: everything that switches a service on. Sent while it has a value, and removed
  from the Worker once it is emptied in envless, so switching a service off is emptying its
  value and running the push.
- **Never**: `AUTH_DEV_CODES`, `DASHBOARD_DEMO`, the four names only `apps/server` sets, and
  `ADMIN_APP_URL`, `ADMIN_API_URL` and `ADMIN_AUTH_SECRET`. They are for a developer's machine,
  a server of one's own or the admin API's Worker. The `prod` environment of envless
  still holds `AUTH_DEV_CODES` (`off`) from a local run on the real database that was removed on
  2026-12-06, and nothing reads it there. Local development has run on the real database again
  since 2026-12-12, with the switch forced off by the dev scripts.
  That is the reason the list exists: a script that pushed every value would hand the Worker a
  switch that is only for a local run. (The code would still show no code on a public host,
  since it also asks for a local address and no mail service.) The push removes any of them it
  finds on the Worker.

So the push is a sync: after it, the Worker holds the `prod` values of envless and nothing a
fate rules out. It reads the Worker's secret names first (`wrangler secret list`), sends every
set value in one `wrangler secret bulk`, then deletes what has to go (`wrangler secret delete`,
which answers its own question when nobody is at the terminal). A name on the Worker that
`WORKER_SECRETS` does not list is reported and left alone. When the names cannot be read, as
for a Worker that does not exist yet, it sends the values and removes nothing. It names no
value, only names. Run it from the root or from `apps/api` after changing a value in envless:

```bash
bun run secrets:push
```

A build runs the same script before every deploy, so a push to `main` syncs too. The script
runs wrangler on Node and not on Bun: under `bun run`, Bun puts its own `node` first on the
`PATH`, and wrangler run that way prints nothing for `secret list` while exiting cleanly, so
the script drops that entry from the `PATH` it hands wrangler, as `scripts/dev-dashboard-api.sh`
does. It was checked against the live Worker on 2026-12-06: a throwaway value put under an
empty optional name was removed, and the nine set values stayed.

`test/worker-secrets.test.ts` holds the rules, the removals included. The admin API's Worker has
a table of its own, `ADMIN_WORKER_SECRETS` in the same file, and a push of its own,
`bun run secrets:push:admin` in `apps/api`, which its deploy runs too. That push refuses an
`ADMIN_APP_URL` or `ADMIN_API_URL` that is not https. `test/admin-worker-secrets.test.ts` holds
its rules.

### What the Workers record

All five configs switch on the same observability, which the owner chose for `opensend-api` in the
Cloudflare dashboard on 2026-12-05: a log line for every request (`invocation_logs`, kept, at a
sampling rate of 1), traces (kept, at a rate of 1) and issue detection. A deploy sets all of it
from the config and replaces what the dashboard holds, so a setting changed in the dashboard is
written into all five configs (`wrangler.dashboard.jsonc` and `wrangler.admin.jsonc` in
`apps/api`, `wrangler.jsonc` in `apps/web`, `apps/dashboard` and `apps/admin`) in the same step,
or the next push undoes it.

- The dashboard prints the key of issue detection as `issue_detection`. Wrangler's key is
  `observability.issues`, and it needs wrangler 4.134.0 or later (Cloudflare's page on the
  configuration file, read that day). Every app pins 4.173.1 (Dependencies). An older wrangler
  warns about the key and may not send it.
- `redact_query_string` is on in all five, so a log keeps no query string: an address can carry a
  code or a token, as the callback of a sign-in provider does.
- On the site and the app only an address that is not a file reaches `worker.ts`, so only those
  requests are logged and traced. A page, a picture or a script is served without it. The admin
  panel's Worker runs before its files (`run_worker_first`), so every request to it is logged.

### Caching

There are three caches, and one of them is off on purpose.

Cloudflare answers every file of the site from its cache (`cf-cache-status: HIT`) and
compresses it with Brotli, but by default it tells a browser to check each file again on every
visit (`max-age=0, must-revalidate`). `apps/web/public/_headers`, which the build copies
into the static files, gives everything under `/assets/` a year and `immutable`: each of those
names carries a hash of its content, and a new build writes new names. Pages, pictures and text
files keep the default, so a new build shows at once. A first rule, `/*`, gives every answer
`Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options:
nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `Content-Security-Policy:
frame-ancestors 'self'`. It holds for what the static files answer, and likely for the app shell
`worker.ts` fetches through `ASSETS` (Cloudflare's docs do not say), not for the answers
`worker.ts` builds itself, and a server of one's own ignores the file. Two more rules give
everything under `/brand/` and `/fonts/` `Access-Control-Allow-Origin: *`, so that a mail app
running in a browser may load the typefaces the product's own mail asks for (The product's own
mail) and the fonts we host for a design (The email API, Fonts of a design). A server of one's own
sends the same header for those two folders from `siteHandler` (`apps/server/src/lib/site.ts`). Wrangler reads the file when it uploads
the site and does not serve it, and the file holds at most 100 rules. The build adds rules of the
site alone (`siteHeaderRules`, Pages made at build time). Among them, since 2026-12-23, the pictures of
the blog, the gallery and the shared links are kept for a day and may be shown for a week while a new
one is fetched (`SITE_PICTURE_PATHS`), so a list of posts does not ask for each cover again on every
visit. Their names carry no hash, so a picture that was drawn again can take a day to show. The app
serves the same
file, which `shared-public.ts` copies from `apps/web/public`. The admin panel has none: its Worker
sets its headers itself (`ADMIN_WORKER_HEADERS`, and a year and `immutable` under `/assets/`).
Workers Builds can also keep Bun's download cache between builds (Settings, Build, Build cache),
which shortens `bun install`: it is switched on for all five Workers in the dashboard.

Workers Cache, the Cache setting of a Worker, is off in all five configs (`"cache": { "enabled":
false }`), so that a deploy turns it off again if someone switches it on in the dashboard. On the
site it would cache nothing new, since its files are cached already, and it would bill every
request for a static file, which costs nothing today (Cloudflare's page on Workers Cache,
Pricing, read on 2026-12-06). On the API it would be a leak: with it on, a `200` that names no
`Cache-Control` is kept for two hours under its path, and a request from the dashboard carries
a session cookie, which does not make the cache step aside (only `Authorization` and a
`Set-Cookie` in the answer do). One person's data would be served to the next caller of the
same path. Only the copies of images under `/v1/files/` say they may be kept
(`DASHBOARD_FILE_HEADERS`, a year, `immutable`). Turning it on for the API needs every answer
that belongs to a person or a key to say `Cache-Control: private, no-store` first.

### What was set up on 2026-12-05, and what is still the owner's

That evening the owner asked for the first deploy to be prepared: he had made two repositories
and a Cloudflare token, and said he would connect the Workers to the repository himself. What
exists since then:

| Thing | State |
| --- | --- |
| The repository | `opensendhq/opensend` on GitHub, public, holding the whole tree since 2026-12-12, and `origin` since 2026-12-13. Its history starts with one commit of 2026-12-05: the tree here began as a copy of another product, and none of that product's 1,135 commits went there (locally their tip keeps the tag `mailbox-history`, which is never pushed). Until 2026-12-12 the tree lived in the private `opensendhq/os`, which the owner deleted on 2026-12-13 |
| The values | The envless product `opensend` (Where the values come from): `server` for the API and the admin API, `web` for the site and the admin panel, `dashboard` for the app since 2026-12-12, and `sdk` for the npm token of a release |
| The Cloudflare token | In envless as `CLOUDFLARE_ADMIN_TOKEN` (`server`, `prod`). It is not named `CLOUDFLARE_API_TOKEN` on purpose: the deploy script runs under the same values, and a build must keep the token Workers Builds gives it. From a machine: `scripts/envless.sh server prod sh -c 'CLOUDFLARE_API_TOKEN="$CLOUDFLARE_ADMIN_TOKEN" <the wrangler command>'` |
| The database | D1 `opensend`, every migration applied (The real database) |
| File storage | R2 bucket `opensend-files`, bound as `FILES` at the top level of `wrangler.dashboard.jsonc`. It needs no public access and no domain of its own: the Worker serves the copies itself under `<API_URL>/v1/files/`. Since 2026-12-11 it also holds the files of received mail, under `inbound/`, which only a signed link under `/v1/downloads/` (or `/v1/inline/` for a picture) answers |
| `opensend-api` | Live since 2026-12-06 at 07:51 UTC: Workers Builds builds it from `main` (item 1 below), with `api.opensend.sh` attached, and `mcp.opensend.sh` since 2026-12-22, and its secrets from the `prod` values of envless |
| `opensend-web` | Live since 2026-12-06. The owner made it that morning by importing the repository, and its first build put the site in it. `opensend.sh` and `www.opensend.sh` are attached to it |
| `opensend-dashboard` | Live since 2026-12-12: the app, with `app.opensend.sh` attached (Two apps) |
| `opensend-admin`, `opensend-api-admin` | Live since 2026-12-07: the admin panel on `adm.opensend.sh` and its API on `api-adm.opensend.sh` (`docs/admin.md`) |
| The zone | `opensend.sh` is in the same account. It holds mail records for the platform (MX, SPF, DKIM, DMARC), the records the custom domains made (`api.`, `mcp.` since 2026-12-22, `app.`, `adm.`, `api-adm.`, the apex and `www.`), and one redirect rule (phase `http_request_dynamic_redirect`) that sends `www.opensend.sh` to the apex with a 301, keeping the path and the query |

Every step is done:

1. **Done on 2026-12-06: `opensend-api` is connected to the repository** (Workers and Pages,
   the Worker, Settings, Builds), with the settings of What ships it, from `opensendhq/opensend`
   since 2026-12-13. `ENVLESS_TOKEN` is a read-only key from the envless dashboard that can read
   the product `opensend`, and `ENVLESS_KEY` the workspace key, under CI and machine access there.
2. **Done on 2026-12-06: `opensend-web` and its addresses.** `opensend.sh` and `www.opensend.sh`
   are attached through the Cloudflare API, as `api.` is, and the redirect rule above sends `www`
   to the apex. A deploy leaves a custom domain the config does not list alone, which is how the
   `website` API keeps its address.
3. **Done on 2026-12-13: build watch paths**, on each Worker (Settings, Build, Build watch
   paths), so that a push builds only the Workers it changes. `opensend-api` and
   `opensend-api-admin`, built from the same folder, include `apps/api/*`, `packages/sdk/*`,
   `packages/opensend/*` and `packages/cli/*` (its source imports both), `packages/tsconfig/*`,
   `scripts/*` (every deploy runs the guard, the split check and `on-node.sh` from there),
   `package.json`, `bun.lock`, `bunfig.toml` and `.nvmrc`, and exclude `apps/api/test/*` and
   `*.md`. `opensend-web` and `opensend-dashboard` include `*`, because they reach every package
   and the API's source through `@repo/api` (and the dashboard's build copies `apps/web/public`),
   and exclude `apps/api/test/*`, `apps/api/scripts/*`, `docs/*` and `*.md`, the dashboard also
   `apps/server/*`, and the site `apps/server/src/*`, `apps/server/test/*` and
   `apps/server/prebuild/*` only: its build serves `apps/server/deploy/install-docker.sh` as
   `/install.sh`, so a change of the installer alone has to build the site (found on 2026-12-13,
   when the site still excluded all of `apps/server/*`).
   `opensend-admin` is in `docs/admin.md`. No code imports a Markdown file, so skipping them
   misses nothing but one thing since 2026-12-23: the site serves the skill for coding agents
   (`skills/`), so a push that changes that file and nothing else leaves the site's copy as it was
   until the next build. Whoever installs the skill gets it from the repository and has the new one
   at once. A Worker this misses would not deploy a change that reaches it, so a new
   import of a package from a Worker's code goes on its list in the same change. The Builds API
   that sets these from a machine accepts only a token owned by a user: `CLOUDFLARE_ADMIN_TOKEN`
   is owned by the account, and the API answers it `Invalid token`, as Cloudflare's reference
   says it will.
4. **Done: the other services have the addresses.** The callbacks of Google and GitHub are under
   `https://api.opensend.sh`, Polar's webhook points at `https://api.opensend.sh/webhooks/polar`,
   and the Turnstile widget is made for `opensend.sh`. Since 2026-12-13 production sends through
   a workspace of the platform named OpenSend, whose webhook posts to
   `https://api.opensend.sh/webhooks/nextmail`, and its test delivery succeeded.
5. **Done on 2026-12-06: the services.** Every `prod` value of `server` is set: the platform key
   with `MAIL_FROM` (emailed sign-in codes and the product's own mail), Google and GitHub, the
   two Turnstile keys, the Polar values (Billing: Polar has not approved the account yet) and
   `OPEN_ROUTER_API_KEY`. A value changed later reaches the Worker with the next deploy or with
   `bun run secrets:push` in `apps/api`.
6. **Done on 2026-12-12: the public repository.** The site's GitHub links and star count read
   `PRODUCT_CONFIG`, which names `opensendhq/opensend`. It is public since 2026-12-06 and holds
   the whole tree since 2026-12-12 (Open source).

The API, the app and the site have to share the domain for two reasons: the session cookie stays
on the API's host, and a browser sends it only with a request from the same site, and the
signed-in marker is set for `COOKIE_DOMAIN`, so that the site and the app can read what the API
set (Signing in, The home address and a signed-in visitor).

The Worker imports tRPC, Hono, zod, Better Auth, the infrastructure SDK
and the AI SDK (`ai`), and loads the OpenRouter provider and the Polar SDK only when they are
used.

Everyone else runs the product on a server of their own, which is the next part.

### Open source: the move to the public repository

On 2026-12-12 the owner decided to make the whole repository public: "WE MOVE EVERYTHING TO
PUBLIC REPO", the docs and the app alike, so that "others can contribute the same way", with a
contributing file, and "lets make sure no api key is exposed". The public repository is
`opensendhq/opensend` (`PRODUCT_CONFIG`), which until then held only the README, the licence,
`SECURITY.md` and the logo, and holds the whole tree since that night. The private
`opensendhq/os` was deleted on 2026-12-13, and the five Workers build from
`opensendhq/opensend` since that day (below).

What was prepared that day:

- **No key in the code or its history.** gitleaks 8.30.1 scanned the 48 commits of `main` and
  the files on disk, and again that evening at `330ea1912`: every tracked file of the tree, and
  the 58 commits of `main` without the `*.generated.*` files, whose very long lines make it crawl
  for many minutes. Those files' every version was searched instead for the shapes our real
  secrets take (platform and product keys, `whsec_`, OpenRouter, GitHub, Polar, Google, AWS, npm,
  Turnstile, Cloudflare and private keys), and holds only two `whsec_` values, both made by the
  docs' world in memory (`docs-world.ts`). Every finding is a test value (the tests' shared
  secret `a-secret-that-is-long-enough-for-tests-...` and the sample idempotency key
  `receipt-2026-11-ada`), a placeholder in an example (a `whsec_...` in the generated docs index
  and a `key_live_...` in a sample of the design system) or a method name in this file
  (`opensend.api_keys.list()`). Every commit's author is the owner's GitHub no-reply address. A
  test value that looked like a personal address became `name@mail.co/`, in two tests, a test
  table and `docs/admin.md`.
- **`CONTRIBUTING.md`** at the root: the layout, how to run it with envless (`bun run env:setup`,
  then `bun run dev:contributor`), what runs without our values (the test suites,
  the typechecks and `bun run start`), the house rules in short, and commits and pull requests
  from a fork.
- **What GitHub's community standards ask for.** The owner asked on 2026-12-12 that the
  repository meet every item of GitHub's checklist. `CODE_OF_CONDUCT.md` is the Contributor
  Covenant 2.1 as published, with reports going to the support address, as in `SECURITY.md`.
  `.github/ISSUE_TEMPLATE` holds two issue forms, a bug report and a feature request, and
  `config.yml`, which turns off blank issues and sends a security report to the security policy
  and a question to the docs. `.github/PULL_REQUEST_TEMPLATE.md` asks for what `CONTRIBUTING.md`
  asks of a pull request: the Conventional Commit subject, the docs in the same change, the two
  checks and the tests, and no AI credit lines. `ACCESSIBILITY.md`, the one further file the
  checklist offers, says what the dashboard does for people who use a keyboard, a screen reader
  or reduced motion, what is not proven (no audit, no claimed WCAG level, the editor and the
  charts untested with a screen reader) and where a barrier is reported. It states only what the
  rules of `AGENTS.md` already hold the code to, so change it when one of those rules changes.
- **`TRADEMARKS.md`**: neither licence covers the name and the logo, and it says how a fork
  replaces them. `README.md` links it, `CONTRIBUTING.md` and `LICENSE`.
- **The git hooks let a fork use branches.** The one-branch rule (`AGENTS.md`, rule 14) holds
  where `origin`, or the remote a push goes to, belongs to the organisation in `PRODUCT_CONFIG`
  (`ownRepository` in `scripts/git-rules`, with its tests). A fork belongs to someone else, so
  its branches pass. The subject, the docs and the AI-credit checks hold for everyone.
- **`scripts/snapshot` is gone.** It made a filtered copy of a pushed commit for the public
  repository, and nothing is left out any more.
- **What is open source.** The owner then asked that the licence say "only the dashboard is open
  source, and its apis, and the sdk, mcp, and cli", and not what is "for marketing". `LICENSE`
  puts the product under MIT: the dashboard, the API with MCP, the SDKs, the command line, the
  server of one's own, the docs, the copy of the Nextmail SDK in `packages/sdk` and the tooling
  that builds them. It lists three parts that are published but not open source, under
  `LICENSE-PROPRIETARY` (read them, propose changes, nothing else without permission): `apps/web`
  (with an exception for the files the dashboard copies from it), the blog posts and the
  marketing copy kept in the shared packages (the `homepage`, `site`, `blog` and `templates`
  messages), and the admin panel with its API, its own constants and types, `admin-role.ts`, the
  admin scripts at the root (`admin-smoke`, `dev-admin-api.sh`, `dev-admin-web.sh`) and its
  messages. The admin's migrations stay MIT, because every server of one's own runs them. Those
  admin files and the `blog` and `templates` messages were added on 2026-12-15, when the owner
  asked for the open items to be cleared: which files fall under his words was read from the code
  and was not his choice.
  `apps/web/LICENSE` and `apps/admin/LICENSE` point there.
  `TRADEMARKS.md` keeps the name and the logo out of both. The line is drawn at whole folders and
  named files because the code is shared: the dashboard and the docs import about 70 modules from
  the homepage, site and design-system folders of `packages/app` (the sign-in frame's hero card,
  the error and not-found pages, the template gallery's frame), so those stay MIT, or no one could
  build the open dashboard. The admin is a clean line: `bun run separation:check` already proves
  no product Worker holds admin code. `packages/sdk` is Nextmail's code, whose package on npm is
  `UNLICENSED` and whose repository is private. The API cannot be built without it, and the owner
  chose MIT for it the same day ("sdk, cli, mcp become mit with the app dashboard too"), so the
  copy's `prebuild/package.json` says MIT. The same code in Nextmail's own repository and on npm
  is still `UNLICENSED` there. The Geist fonts the
  site and the dashboard ship came without their licence: `apps/web/public/brand/OFL.txt` is that
  licence, copied from the font's package, and the dashboard's build copies it too
  (`SHARED_PUBLIC_FILES`). The texts are plain words written for the owner, not reviewed by a
  lawyer.

Where the move stands:

1. Done on 2026-12-12 at about 23:00 UTC by the fonts session, on the owner's word ("move the os
   now to opensend repo as we decided"): `main` went to `opensendhq/opensend`, one branch and no
   tag, replacing its five commits, after a gitleaks run over the 60 commits found only what is
   listed above. `git -c http.postBuffer=524288000 push --force https://github.com/opensendhq/opensend.git main:main`
   needs the larger buffer, since GitHub refused the pack with HTTP 400 without it. The same
   night the repository got its website, the wiki off, secret scanning with push protection,
   Dependabot alerts and private vulnerability reporting, and the release tags (`sdk-v1.0.0` to
   `sdk-v1.3.0`, `cli-v1.0.0` and `cli-v1.1.0`) were pushed to it by name.
2. Done on 2026-12-13: the five Workers Builds projects (`opensend-api`, `opensend-web`,
   `opensend-dashboard`, `opensend-admin` and `opensend-api-admin`) build from
   `opensendhq/opensend`, branch `main`, with their settings as What ships it lists them, and
   preview builds stay off, so that a pull request from a fork never builds with our secrets.
   A trigger cannot change its repository: the dashboard only disconnects it, which empties its
   settings, and the Builds API's update refuses `repo_connection_uuid`, while a Worker holds
   one trigger for `main` (a second answers 409). So the owner connected `opensend-api` in the
   dashboard, whose first builds failed at `Not signed in` for want of the envless secrets, and
   the other four were made again through the Builds API, with a user token (`cfut_`; an account
   token gets `Invalid token`) and every setting copied from the old trigger. The owner entered
   `ENVLESS_TOKEN` and `ENVLESS_KEY` on all five, since a secret is never read back. All five
   use the build token named OpenSend, which has D1 edit, with build caching on. One build of
   `a1ca2821a` each, started through the Builds API at 07:04 UTC, deployed all five by 07:08,
   the API first.
3. Done on 2026-12-13: `origin` is `https://github.com/opensendhq/opensend.git`, set once `os`
   was gone. A push names a release tag by name and never uses `--tags` or `--mirror`, since the
   local tag `mailbox-history` holds 1,135 commits of the old history that must not reach GitHub.
4. The owner's: accept content reports (Settings, Moderation options, Reported content), the one
   item of GitHub's community standards that is a setting, not a file. Neither GitHub's REST API
   nor its GraphQL API can set it.

### On a server of one's own

`apps/server` (`@repo/server`) starts the same API on an ordinary machine, such as a server at
Hetzner. It holds no product code. It imports the API's two handlers
(`handleDashboardRequest` and `handleDashboardSchedule`, the ones the Worker exports) and gives
them what Cloudflare gives the Worker:

| The API needs | The Worker gets | `apps/server` gives |
| --- | --- | --- |
| A database (`DB`) | D1 | A SQLite file, `<data>/<product>.db`, through the wrapper the tests use (`lib/dashboard/sqlite-database.ts`) |
| Migrations | `wrangler d1 migrations apply` | The same SQL files, each applied once at start and recorded in `server_migrations` |
| File storage (`FILES`) | R2 | A folder, `<data>/files` |
| The one-minute schedule | A cron trigger | A timer in the process, which never runs twice at once |
| Work after the answer (`waitUntil`) | The Worker runtime | Kept by the process and finished before it stops |
| The caller's address | `cf-connecting-ip` | The address that connected, or the one a proxy on the same machine or in `SERVER_TRUSTED_PROXIES` reports |
| The web app | A static host | The built files, from the same address as the API |

The folder is a `DashboardBucket` like R2 (`apps/server/src/lib/bucket.ts`): one file for the
bytes and one for the key and the type, both named by a hash of the key. Since 2026-12-11 it
takes a stream as well as bytes, for the files of received mail: the stream is read into a file
beside its place and renamed when it ended well, so a copy that fails leaves nothing behind. It
also lists its keys by the start of a key, which is how a closed workspace loses its received
files. `Bun.write` is not used for the stream, because it never settles when the stream fails
(Bun 1.3.14, found that day). With the engine underneath, the platform's link to a received file
is the server's own address (`SERVER_URL`), which the server forwards to the engine, so the copy
needs that address to be a public `https` one, as a webhook does.

Everything the API answers is under `/v1`, apart from the MCP server at `/mcp`, the OAuth discovery
documents under `/.well-known/` (`SERVER_API_DISCOVERY`) and the webhooks services post to under
`/webhooks/`, and
no page of the web app is, so one address serves both: those paths go to the API and everything
else to the web app. The web app is
built for that with `bun run build:portable` in `apps/dashboard`, which builds no address in:
`BACKEND_URL` then is the address the page was opened from. Since 2026-12-10 that web app is the
dashboard alone (Two apps): the server ships no marketing page and no docs, an address that is
not the dashboard's is sent to the public site, and the docs links the API hands out
(`ports.siteUrl`) name the public docs on a server of one's own. Such a server has no contact
form, because the form is a page of the site, and nothing decides otherwise yet: `SUPPORT_EMAIL`
there only names where an answer to the server's own mail goes (the hosting page of the docs and
the package's README say so since that day). Its sidebar's logo stays in the app (since
2026-12-12): on our cloud the logo leads from the dashboard's first page to the homepage, and a
build with no site of its own, which is what `build:portable` makes (it takes no `SITE_URL` from
the shell either), leads it to that first page instead (`brandTargetOf` in
`packages/app/lib/web-surface.ts`, `SURFACE_HAS_SITE` in `constants/web-surfaces.ts`). Settings
has no Documents tab there either: the terms and the privacy page are the hosted service's, and
the privacy page says it does not cover such a server.

| Command | What it does |
| --- | --- |
| `start` | Starts the server and runs until it is stopped |
| `owner` | Says who owns the server. While nobody does it ends with an error and prints the address of the setup page with the setup code in it, which is what the installer shows at its end |
| `owner <email>` | Makes the account that owns the server, with a password, where no browser is at hand. For an account that exists it asks for no password and hands the server to it |
| `password <email>` | Gives an account a new password and signs it out everywhere |
| `two-factor <email>` | Turns two-factor authentication off for an account that lost its app and its backup codes, and signs it out everywhere (`resetInstanceTwoFactor`). It answers that nothing changed for an account without it |
| `setup --url <address>` | Writes the files of a Linux server (below). `--setup-code <code>` writes a setup code of one's own into the settings file |
| `relay` | Runs the SMTP relay alone, in front of the API at `SERVER_SMTP_API_URL`, with no database and no HTTP port (SMTP, below) |
| `version`, `help` | Show the version, or this list |

A password is asked for twice, or read from standard input with `--password-stdin`, which is how the
installer hands it over.

| Variable | Default | What it is |
| --- | --- | --- |
| `SERVER_URL` | required | The address people open. It becomes `API_URL`, `APP_URL` and the cookie domain |
| `AUTH_SECRET` | required | At least 32 characters. Signs every session |
| `SERVER_HOST`, `SERVER_PORT` | `127.0.0.1`, `3000` | Where it listens. It expects a proxy in front that does `https` |
| `SERVER_DATA_DIR` | `data` | The folder for the database, the files and the engine |
| `SERVER_SITE_DIR` | the packed site, or the build in `apps/dashboard` | The folder of the built dashboard app |
| `SERVER_SIGN_UPS` | `closed` | What a new server starts with. `open` lets anyone who reaches the address make an account |
| `SERVER_PLAN_LIMITS` | none | The limits a new server starts with, as `name=number` pairs with the names of `DASHBOARD_LIMIT_IDS` |
| `SERVER_ENGINE` | `on` | `off` never starts the engine, as on `localhost`, where it cannot start |
| `OPENEMAIL_API_KEY`, `OPENEMAIL_API_URL` | none, `https://api.open.email` | An account API key of OpenEmail for a server set up without the dashboard, read only where `NEXTMAIL_API_KEY` is not set, and the address of another OpenEmail deployment (OpenEmail, above). The group of containers and Coolify's file pass the key on |
| `SERVER_TRUSTED_PROXIES` | none | Addresses or ranges, such as `172.16.0.0/12`, whose `X-Forwarded-For` the server believes, besides the machine itself. The group of containers sets the private ranges, because its proxy reaches the server from another container (2026-12-07) |
| `SERVER_PRIVATE_HOSTS` | `off` | `on` lets webhooks, copied pictures and the files of received mail come from and go to names that lead inside the network of the server. Without it such a request is refused (below) |
| `SERVER_SETUP_CODE` | made from the secret | The code the setup page asks for, when the person who installs the server wants to choose it: at least 12 letters or digits, with dashes, dots and underscores allowed. A server refuses to start with a shorter one |
| `SERVER_SMTP_PORT` and the other `SERVER_SMTP_` values | none | SMTP: the port with TLS that turns it on, a port without TLS, the certificate and its key (SMTP, below) |

It reads plain environment variables, not envless: whoever hosts it has none. It always sets
`SELF_HOSTED` and `AUTH_PASSWORDS`, sets `AUTH_SIGN_UPS` and `PLAN_LIMITS` from the two settings
above, passes on the values the Worker reads when they are set (`SERVER_PASSED_ENV`), and passes
every `ENGINE_` value to the engine. In containers those values do not come by themselves: a group
hands a container only the settings it names, and `compose.yaml` names none of the engine's but the
path of its certificate and key. So the hosting guide puts them into a `compose.override.yaml` beside it, which
Docker reads by itself and `upgrade` leaves alone. Naming them in `compose.yaml` instead would ship
with a new version of the server, and is not done.

**What the server reaches.** Everybody in a workspace may name an address the server then calls: a
webhook, a picture to copy. On a Worker there is nothing behind such an address, and a server of
one's own stands in a network, beside a router, a database or a cloud's metadata service. So since
2026-12-23 the server looks a name up before each such request and sends nothing unless every
address it leads to is public (`publicHosts` in `apps/server/src/lib/public-host.ts`, with the
closed ranges in `SERVER_CLOSED_RANGES`, the same ones written as IPv6 included). The API asks it
through `opens`, one of the facts about the host (`instanceHosted`), and a refused delivery is
kept and tried again like any other that failed. Somebody whose receiver is inside the network sets
`SERVER_PRIVATE_HOSTS=on`, which opens it for everybody on that server. The reason a delivery or a
picture keeps names the setting (`DASHBOARD_PRIVATE_ADDRESS`), and nobody on our cloud ever reads
it, since only a server of one's own has `opens`. The time a request may take includes its lookup,
so a name server that never answers holds nothing up longer than a slow receiver does. One address
passes with no lookup: the scheme, name and port of `API_URL`, for the files of received mail and
nothing else (`ownOriginOf` in `ports.ts`), because the engine hands its files out at the address of
the server, which often leads to a private address from inside. A webhook or a picture at that same
address is looked up like any other. The lookup and the request
are two steps, so a name that changes its answer between them could still pass: a server with
something to protect beside it belongs behind a firewall of its own. What the owner of the server
sets (`NEXTMAIL_API_URL`, `OPENEMAIL_API_URL`) is not looked up. `test/server.test.ts` in
`apps/server` and `test/dashboard-outbound.test.ts` in `apps/api` hold it.

**What opens a document.** A PDF or a spreadsheet somebody hands the assistant is a stranger's file,
and a PDF of 2 KB can ask for gigabytes of memory (Ask anything, Files). The server is one process
for everybody, so since 2026-12-23 it opens each document in a process of its own
(`documentReader` in `apps/server/src/lib/document-reader.ts`): it starts its own program again
with the internal command `read-document` and the file's type, gives it the file on its standard
input and nothing of the environment, so no secret is in reach of what reads the file, and takes
the text from its standard output. One document is open at a time and eight wait
(`SERVER_READER_LANES`, `SERVER_READER_WAITING_MAX`). The process is ended after 15 seconds, or once
it holds more than 400 MB (`SERVER_READER_MS`, `SERVER_READER_MEMORY_BYTES`, looked at every 10 ms):
honest files of up to 1,100 pages took at most 227 MB. A document that could not be read, or found
the queue full, is refused with `ask_file_unreadable`. It runs with `--no-install`, because Bun
otherwise downloads from npm a package that code asks for and does not find, and pdf.js looks for
one. `test/server.test.ts` in `apps/server` hands it an honest file, a hostile one and a full
queue.

**What its pages say.** The server sends the headers the site's Worker sends with every page and
file of the dashboard: `X-Content-Type-Options`, `Referrer-Policy`, `Content-Security-Policy:
frame-ancestors 'self'`, and `Strict-Transport-Security` when `SERVER_URL` is `https`
(`SERVER_SITE_HEADERS`, `SERVER_SITE_SECURE_HEADERS`, since 2026-12-23). An address a proxy
forwards is taken only when it is one, with or without a port behind it (`forwardedAddress`), so
text in that header never becomes a network of its own for the limits. A request over 32 MB is
refused by the server before the API sees it (`maxRequestBodySize`; The email API, How much a
request may carry).

A backup is the data folder (the database with its `-wal` file, `files/` and `engine/`) together with
`AUTH_SECRET`, which seals the saved platform key and signs every session. Copy the folder while the
server is stopped, since the database is SQLite in WAL mode. The image keeps a secret it made in
`/data/auth-secret`, so its volume holds both.

Eight things about the machine reach the API in the process and not as values: a setup code its
settings give, whether the engine is installed, how the server sends right now, where its
settings say the platform and OpenEmail are, where it takes mail over SMTP, which addresses it may
call, and what opens a document (`instanceHosted` in
`lib/dashboard/instance.ts`, kept for each store in `lib/dashboard/host.ts`). They are not names of `DashboardEnv`, because no Worker has them, so
nothing has to be added to envless or to the Worker's secret table for them.

**The owner and who else gets in.** A new server can send no mail, so no code can reach the
first person. The owner is made on the setup page (below) or, where no browser is at hand, by
`owner <email>` with a password, and the sign-in page then asks for an email and a password
(Signing in). That account owns the server (its id is written into the server's settings), and
the command run for another account that exists hands the server over. Sign-ups are closed
until the owner opens them, so everyone else comes in by invitation: the owner copies the link
beside a waiting invitation on the Team tab and sends it by hand, and the person chooses a
password and joins (Signing in, An invitation link).

**The setup page.** The owner asked on 2026-12-06 for "a first-run setup screen on the server's
port: the company name, the owner's account, then workspaces", with no billing and no sign-up,
and then the choice of how to send. While a server has no owner, its sign-in page sends every
visitor to `/setup` (`useDashboardSetupRedirect`, which asks only where passwords are on, so our
cloud makes no extra request). The page has two steps
(`components/dashboard/dashboard-setup.tsx`):

1. **The account.** The setup code, the company, a name, an email and a password. `POST
   /v1/sign-in/setup` (`lib/dashboard/setup.ts`) makes the account, writes it into the server's
   settings as the owner, gives the first workspace the company's name and answers 201. The page
   then signs in with the password.
2. **How the server sends.** The same form as the Server tab (below), with the platform chosen
   first, as the owner asked, and a Later button.

A setup page that anyone could finish would give the server to whoever finds its address first,
so finishing it needs the **setup code**. It is the first 16 characters of an HMAC of the word
`setup` with `AUTH_SECRET`, in four groups, so nothing is stored and every start of the same
server prints the same code. The server writes it to its log when it starts without an owner
(`setup_needed`, with the address of the page and the code in it as `?code=`, which the page
reads into the field), `owner` prints the same line, and the installer ends with it. A person
who cannot read the server's output, as at a first boot, gives a code of their own instead
(`SERVER_SETUP_CODE`, or `SETUP_CODE` in the first-boot file and in the group of containers).
The code is compared in constant time with spaces, dashes and letter case ignored, ten wrong
tries in fifteen minutes stop a network and 200 stop everyone, and once the server has an
owner the page says so and the request answers 409 (`setup_done`): the code is of no use
after that. `GET /v1/sign-in/setup` says only whether setup is needed. Neither request is a
method or a tool, for the reason signing in is not: a person does it, once.

**The server's settings.** One row in the collection `server` (`lib/dashboard/server.ts`) holds
who owns the server, whether sign-ups are open, the limits, and since 2026-12-06 how the server
sends (`sending`) with the platform's key, sealed (`platformKey`; `0029_server_sending.sql`
gives the rows that were there both fields, empty). `server.get` reads it for
anybody in a workspace and says whether the caller is the owner. `server.update` changes it and
answers only the owner, signed in: a key gets 403 (`server_owner_only`) whatever its access,
because a key belongs to one workspace and these settings govern all of them, and the method
is not a tool. A change is made over the row as it is when it is written, and only while the caller
still owns the server (`changedRow`, Storage). A new key is asked about at the email service first,
which can take seconds, and until 2026-12-23 the row that was read before that was then written back
whole: sign-ups that had just been closed came back open, and an owner who had just been replaced with
the `owner` command got the server back. The owner is written by `serverOwnerNamed` alone, which the
setup page calls for a server nobody owns, so two setups at the same moment make one owner.
`server.inspect` (`GET /v1/server/sending`) says how the server sends, and since
2026-12-12 whether it takes mail over SMTP and on which ports (SMTP, below), to a signed-in
person only. Where the product is not hosted by a team itself, `server.get` says so
(`selfHosted: false`, no limits) and `server.update` answers `not_self_hosted`. The dashboard
shows the settings as the Server tab of Settings, on such a server only
(`components/dashboard/dashboard-settings-server.tsx`): everybody sees them, the owner changes
them, and the tab says when opening sign-ups cannot let anybody in yet because the server
offers no emailed code, no Google and no GitHub.

`SERVER_SIGN_UPS` and `SERVER_PLAN_LIMITS` are what a new server starts with, and nothing more.
While no settings are stored the API answers with them (`serverSeed`). Making the owner, on the setup
page or with `owner <email>`, stores them, and from then on the dashboard holds them. A server whose settings file
says something else than what is stored writes `settings_overruled` in its log at every start,
naming the setting, so a change of the file that does nothing is never silent. `setup` no
longer writes `SERVER_SIGN_UPS` into the file for that reason.

**Plans.** A workspace made on such a server is on the `self_hosted` plan: the limits of the
server's settings, and no limit on what is not named. A changed limit holds for every workspace
at once, the ones that exist already included (What the plan allows). The Server tab offers the
five limits that stop something (`DASHBOARD_SERVER_LIMIT_IDS`): `transactional`, `marketing`,
`contacts`, `domains` and `members`. `received`, `requests` and `storage` can still be given a
number in `SERVER_PLAN_LIMITS`, where they are only shown.

**Sending.** There are three ways, and the owner of the server chooses between them in the
dashboard, on the setup page or on the Server tab (`DashboardServerSending`): the platform with
one of its API keys, the engine on the server itself, or, since 2026-12-13, OpenEmail with an
account API key of it (OpenEmail, above). The order
of the first two is his of 2026-12-06: the platform "selected by default", the engine as the
other choice. Those two carry the platform's mark (`AppMark`, in its own colour) before their
name, at the owner's request of 2026-12-12, and OpenEmail its own mark (`OpenEmailMark`), in
the one list (`DashboardServerSendingChoices`) that the setup page, the Server tab and the docs'
scene share. Until 2026-12-16 OpenEmail had a paper plane there, on the thought that its mark
was not ours to show. That day the owner asked for its logo everywhere it is named: OpenEmail
is his own project. The engine's choice is greyed out while its package is missing,
and it reads "Coming soon. An update of this server brings it, with nothing to install.", the
owner's word of 2026-12-12 that nobody is asked to install it. Both installers take the engine
through `ENGINE_PACKAGE`, the image as a build argument and `install.sh` as a variable. The owner
kept both empty on 2026-12-13 ("Keep it out for now") and launched the engine on 2026-12-15:
since 0.2.0 the image's argument names the engine (`SERVER_ENGINE_IMAGE_PACKAGE`, which is
`@nextmail/engine@0.1.0` in 0.2.0 and `@nextmail/engine@0.2.0` from 0.3.0) and `install.sh` adds
`@nextmail/engine` unless the variable is set empty, so a server from 0.2.0 on offers the engine
wherever an installer set it up. The engine is on npm since 2026-12-12.

Below the three, the same list shows what is coming (`DASHBOARD_SERVER_SENDING_SOON`): one row
today, Cloudflare Email (the name the product shows since 2026-12-16 for sending through
Cloudflare Email Service), with Cloudflare's mark, greyed out, and the line "Coming soon, for
transactional email. An update of this server brings it." (the words "for transactional
email" since 2026-12-17, because Cloudflare takes nothing else; a server shows them from its
next version). The owner asked for the row on 2026-12-13 for this branch
(What the page promises). It is a row and no more: it is no value of `sending`, the radio it
shows cannot be chosen, `server.update` knows nothing of it, and no code sends through
Cloudflare. A way that gets built leaves that list and joins the choices.

The hosting page of the docs (`docs-pages-hosting.ts`) is where a self-hoster chooses: its
first table lists the four ways, `Choose how it sends` sets the platform and OpenEmail side by
side (what each is, what it costs, how much it sends, the records, opens and clicks, the
schedule, mail that arrives, the suppression list, statistics, several workspaces), and each
of the two has a section of its own with its steps and a table of how it is. Since 2026-12-22 the
engine has one too, `/docs/self-hosting#engine`: what it is, how to turn it on, the five records, the
letter to a host that opens port 25, how it tries again, how it is, and its settings. It says first
that the engine is new and that nobody has measured yet where its mail lands. `/providers/engine` is
drawn from that section (The pages behind the menus). A change to any of the three
layers that a self-hoster would feel is a change to those tables.

- **What decides.** A choice saved in the dashboard decides (`sending` in the server's
  settings). While there is none, the settings the server started with do, as before: with
  `NEXTMAIL_API_KEY` it uses the platform, without one and with `OPENEMAIL_API_KEY` it uses
  OpenEmail, without either and with the engine's package installed it starts the engine, and
  with none of the three it cannot send and the product says so. A key in the
  settings file that the dashboard has overruled is named in the log at every start
  (`settings_overruled`), like the other two settings.
- **The key.** `server.update` takes `sending` and `platformKey`. The key is asked about at
  the platform before it is kept (`platformKeyRefused`: one `GET` of who the key is, `/keys/self`,
  which every key may ask, and a 401 or 403 means no. Until 2026-12-13 it asked for the list
  of workspaces, which the platform gives only to a key with `account:read`, so a key that held
  every scope the product uses and not that one was refused on the setup page and the Server
  tab. The stand-in of the tests took no scope for that list, which hid it, and takes one now), sealed with `AUTH_SECRET` like every other secret, and never returned:
  `server.inspect` says only that one is saved. A platform that cannot be reached at that
  moment does not stop the save. OpenEmail's key is `openEmailKey`, kept sealed in a field of
  its own on the row (`openEmailKey`, read as none on a row from before, so it came with no
  migration), so each key survives a change to the other way and back. It is asked about with
  `ports.openEmailKeyProblem` (one `GET` of who the key is), and one that is refused is not
  kept: the answer names why, and the form says the key has to be an account key with no
  limits. `server.inspect` says with `openEmailKey` whether one is saved.
- **The key's own workspace.** With the platform, the server sends every workspace through the
  platform workspace the key belongs to: it hands the API `PLATFORM_TENANCY=shared` unless its
  settings name a tenancy (`platformTenancyOf` in `apps/server/src/lib/server.ts`). The owner's
  word of 2026-12-12: "if they are self hosting they put an api key with full access". So nothing
  is made in the owner's platform account and any plan works, the free one included. What the
  shared tenancy gives up holds here too: the workspaces
  share one suppression list, one set of limits and one reputation, the Platform statistics view
  answers `connected: false`, and DNS records are published by hand. `PLATFORM_TENANCY=own` in the
  settings gives each workspace a profile of its own inside the key's workspace. A domain that
  workspace already holds is added here by the owner of the server alone (The platform). The engine has no
  profiles yet, so there it makes a platform workspace for each one, with no plan to stop it.
- **The engine.** The server starts it in the same process (`runEngine`) and hands the API its
  address and its first key, so nobody copies either. The engine's API stays on the machine.
  Its tracking links and its download links are public, so the server forwards the paths the
  engine names (`publicPaths`) to it. The engine's secret is made once and kept in
  `<data>/engine/secret`. It can be chosen only where its package is installed, which the form
  says.
- **The switch happens at once.** `apps/server` reads the choice at every start
  (`instanceSending`, the one place the key is unsealed) and again the moment `server.update`
  changes it (`instanceSendingChanged`): it starts or stops the engine, hands the API a new
  environment over a new view of the same database, so that the store, the platform link and
  the sign-in are all built again, and only then lets the answer and the next request through.
  A way that cannot start leaves the server running without sending and writes
  `sending_failed` to the log. At start it is different: an engine that cannot start stops the
  server, and the error ends with how to start without it (`serverEngineStartFailed`:
  `SERVER_ENGINE=off`). That is what a server on `localhost` meets, since the engine needs the
  full host name. Sessions are in the database and outlive the switch.
- **Not once there are domains.** A domain is registered with one way of sending, with DNS
  records of its own, and each workspace is linked to it (`platform_links`). So the way can
  change only while no workspace of the server has a domain: `server.inspect` gives the count
  to the owner of the server (anybody else gets `null`), the form says so, and `server.update`
  refuses otherwise. A change frees the links of the way
  that is left, so every workspace is linked again where the mail now goes. A new key for the
  same way needs none of that.

The server's own mail, which is sign-in codes and invitations, needs `MAIL_FROM`. On our cloud
it leaves with the platform key of the product itself. On a server of one's own the domain of
`MAIL_FROM` was verified by a workspace in the dashboard, and the engine, like the platform,
only lets the workspace that holds a domain send from it. So there `platformMail` sends with
the key of the workspace that has that domain verified (`senderKeyOf` in
`lib/dashboard/platform-send.ts`), and with the server's own key when no workspace has it.
Until 2026-11-30 it always used the server's own key, and a code could not be emailed through
the engine at all (`mail_failed`).

**The package.** `bun run server:npm` in `apps/server` builds the dashboard app in its portable
form and writes `package/`: the whole server as one bundle (`server.js`), the built dashboard, the
migrations, the manifest and README of `prebuild/`, the two installers and their first-boot files
(`cloud-init.sh`, `cloud-init-docker.sh`), the group of containers and Coolify's file (In containers,
below). The bundle is written by `src/bundle.ts`
with `Bun.build` and one plugin, which resolves `zod/v4/mini` as `zod/v4-mini`
(`SERVER_BUNDLE_ALIASES`), the alias the API's Worker has for the same fault (Hosting, What ships
it). Without it a bundle made from a clean install (`bun install --frozen-lockfile`, as the image
does) stops at its first line with `ZodMiniLiteral is not a constructor`, whatever the command.
`bun run server:pack` makes
`package/open-send-server-<version>.tgz`. The engine is an optional peer, so a server that
sends through the platform installs one package and one that sends by itself installs two.
The version is `PRODUCT_SERVER_VERSION` (`apps/api/src/constants/server-package.ts`), which
`SERVER_VERSION` here and the server's changelog on the site both read, and
`test/container.test.ts` holds the manifest and Coolify's image tag to it. The engine is on npm
since 2026-12-12 and the server's package since 2026-12-13, at 0.1.0: the owner published it
with the release script (Releasing, steps 3 and 4). That day he decided that npm starts at 0.1.0,
the number the image carries, and goes on from there ("incremental, no skipped version"), so the
next version of both is 0.2.0. The package is built from that day's code and the 0.1.0 image
from `92a32706f`, before the sign-in library moved to 1.7.30 (Signing in): the image carries
that upgrade only once it is built again, as 0.2.0. 0.2.0 was cut on 2026-12-15, when the owner
asked for the open items to be cleared: `PRODUCT_SERVER_VERSION`, the manifest in `prebuild` and
`coolify.yaml` name it, and its entry in the server's changelog has its `published` day since
the owner published the image and the package on 2026-12-15.
It brings OpenEmail, the fixes that came with it and the image built from the same code as the
package. `coolify.yaml` names the new image from the push that cut the version, so the image is
published right after that push, then the package, and the entry is marked once both are served.
0.3.0 was cut on 2026-12-17, at the owner's word that it goes out with the next release of
everything ("Include it in 'publish everything'"). It brings what the dashboard and the API
gained from 15 to 17 December, the engine at 0.2.0 (the image's argument, and `^0.2.0` in
`peerDependencies`: the engine that keeps pictures in place by content id and counts statistics
in a time zone), and that day's fixes of `upgrade`, the installers and the settings Docker
passes on. Its cut is pushed with its release, so that `coolify.yaml` on `main` never names an
image the registry does not have: it was published that day, the image from `d6a4f6959` right
after its push and then the package, by an agent at the owner's word ("publish everything").
The package's README, which npm shows, says the server sends with its own engine, or through
the platform or OpenEmail, and that the installer adds the engine beside the package.

**A Linux server.** `setup --url https://mail.example.com` writes, and never overwrites the
first: the settings file with a new secret (`/etc/<product>/server.env`, readable by root only),
a systemd service that runs as its own user and may bind port 25, a proxy entry for Caddy, a
unit and a timer that copy Caddy's certificate to where the engine reads it for STARTTLS (and
the SMTP relay for its port with TLS, once that is on), and a
wrapper, `<product>-server`, that adds `status`, `logs`, `start`, `stop`, `restart` and
`upgrade` and runs every other command as the service user with the settings loaded.
`upgrade` runs `bun add` of the server's package at `@latest`, and, when the engine is
installed, of the engine at the range that server's `peerDependencies` asks for. Until
2026-12-17 it ran `bun update`, which stays inside the range `bun add` wrote (`^0.2.0`), so a
0.2 server never reached 0.3 by `upgrade`: the wrapper a 0.2 server wrote still does, and its
owner runs `bun add @open-send/server@latest` once in `/opt/<product>` (the server's README says
so). The two Docker files, `compose.yaml` and its copy in `install-docker.sh`, and
`coolify.yaml` hand the server `SERVER_ENGINE`, `PLATFORM_TENANCY`, `NEXTMAIL_API_URL` and
`OPENEMAIL_API_URL` from `.env` since that day; before, setting them there did nothing.
`deploy/install.sh https://mail.example.com` is the one line for a new Debian or
Ubuntu server: it installs Caddy and Bun, makes the user and the folders, installs the server's
package, runs `setup`, starts everything and ends with the address of the setup page and its
code, which it asks the program for (`owner`). It installs the engine (`@nextmail/engine`)
unless `ENGINE_PACKAGE` is set empty (since 2026-12-15, Sending, above), in a second `bun add`
that may fail without stopping anything, at the range the installed server's `peerDependencies`
asks for (since 2026-12-17; before, it took the newest engine, 0.2.0 from 2026-12-16, while
server 0.2.0 asks for `^0.1.0` and its image carries 0.1.0; server 0.3.0 asks for `^0.2.0` and
its image carries 0.2.0), and its last lines follow what is installed: with the
engine, port 25 and the PTR record, and without it a key of the platform or of OpenEmail on the
setup page. `install-docker.sh` asks the server it has just started for its version: from 0.2.0
on, whose image carries the engine, its line names all three ways, and on a 0.1 image, which
has neither the engine nor OpenEmail, the platform alone, so the line is right whichever image
`latest` or `OPENSEND_VERSION` names. The owner asked for OpenEmail in those lines on 2026-12-15, before 0.2.0 went out: the
server's package ships both installers and the two first-boot files, so what they say is fixed
with each version, and so is its README.
It takes `@open-send/server` from npm, where it is since 2026-12-13, and `SERVER_PACKAGE` names
another package instead, such as one built with `bun run server:pack`.
With an email as a second word and a terminal
it asks for the owner's password instead, as it did before the setup page existed. Run a second
time it keeps the settings, asks the program whether the server has its owner, and starts the
service again so that what it just installed is what runs. `SETUP_CODE` in its environment is
handed to `setup`, and a code that is too short or holds anything a shell could read stops it
before it installs anything. Since 2026-12-12 the settings file also names that copy of the
certificate for SMTP (`SERVER_SMTP_CERT`, `SERVER_SMTP_KEY`), which nothing reads while no SMTP
port is set, and the installer's last lines say how to turn SMTP on (SMTP, below): once the copy
exists, add `SERVER_SMTP_PORT=465` to the settings file, open port 465 and restart. A settings
file written before that day has neither line, and `upgrade` adds none, because `setup` never
rewrites that file.

Three things in those files were changed on 2026-12-06, when they first ran on Linux (below):

- **`upgrade` writes the files again.** It updates the server's package, and the engine's when
  it is installed (since 2026-12-12, so that a server without the engine upgrades), runs `setup` with the
  address in the settings file, reloads systemd and restarts the service, so a new version
  brings its own service, proxy entry, certificate unit and wrapper. Until then it only
  updated the packages, and a server kept the files of the version it was installed with. It takes
  the new version from npm, which serves `@open-send/server` since 2026-12-13.
- **`setup` replaces a file, it does not write into it.** Each file is written beside the old
  one and moved over it. `upgrade` runs from the wrapper, and a shell that is reading a file
  must not have it rewritten under it.
- **The certificate unit copies the newest certificate.** Caddy keeps one folder for each
  authority it got a certificate from, and it falls back to a second authority when the first
  one fails. The unit used to name every folder at once, which fails as soon as there are two.
  It now takes the newest certificate and the key beside it. In a unit file `$$` is a dollar
  sign and `%%` a percent sign, and a test runs the line with two folders and with none.

Two more since 2026-12-23. The service may write to its data folder and to nothing else
(`ProtectSystem=strict` with one `ReadWritePaths`), sees no home folder and shares no temporary
one, and can gain no rights it was not started with (`NoNewPrivileges`). And the wrapper goes to the
server's own folder before it runs a command, because Bun reads settings from the folder it is
started in, and that folder could be somebody else's.

**A cloud server, at its first boot.** The owner asked on 2026-12-05 for self-hosting "with one
click on hetzner, digitalocean, and similar services". `deploy/cloud-init.sh` is the installer
with two lines added, `SERVER_URL=https://mail.example.com` on its third line and `SETUP_CODE=`
on its fourth, so it needs no arguments: a host that takes user data runs it once, as root,
when the server starts for the first time. `bun run server:first-boot` in `apps/server` writes it from `install.sh`
(`firstBootScript` in `src/lib/first-boot.ts`), and a test fails while the two differ. Like
`install.sh` it installs the server's package from npm, which serves it since 2026-12-13.
Neither has been run on a real server since then, so the first-boot file that is proven is
still `cloud-init-docker.sh` (In containers, below). Nothing
is fetched from an address of ours, on purpose: the repository's address was a guess until that
day, and a first boot that downloads a script and runs it as root must not depend on a guess.
What a person does:

1. Change the address on line 3, and write a setup code of their own on line 4: at least 12
   letters or digits, which only they know.
2. Give the file to the host as user data, in the form of its console or with its tool:
   `hcloud server create --name <name> --type <type> --image <image> --ssh-key <key> --user-data-from-file cloud-init.sh`,
   or `doctl compute droplet create <name> --image <image> --size <size> --ssh-keys <key> --user-data-file cloud-init.sh`.
   Both flags are from the hosts' own references, read on 2026-12-05.
3. Point the name at the server. Caddy asks for the certificate again by itself until it gets one.
4. Open the address, where the setup page asks for that code and makes the owner. Nothing
   needs a terminal any more. With line 4 left empty the server makes its own code, and
   `ssh root@<server> <product>-server owner` prints the address with it.

What happened is in `/var/log/cloud-init-output.log` on the server. It is not one click: no host
has a link that carries user data, and a marketplace entry needs a listing with the host. The
setup code in the user data is what removed the terminal step, built on 2026-12-06 after the
owner chose the setup screen. A code in user data can be read by whoever can read the server's
metadata, which is the same people who could read a password there, and unlike a password it
is of no use once the owner exists.

A first boot has no terminal, no home folder and a package manager that is often busy, and the
installer was written for none of the three. Since 2026-12-05 it sets `HOME` when there is none
(Bun's own installer stops without one, after it has unpacked the program), tests the terminal
by opening it (the old test passed with no terminal, and the script then stopped before it
started the service), waits for `apt-get` and tries again, refuses the example address, starts
the service whether or not an owner was made, and says where the server is set up. A wrong password no
longer stops it either. `INSTALL_ROOT` puts everything under another folder, which is how the
tests run it.

**In containers.** The owner chose "Docker image first" on 2026-12-06. On 2026-12-12 he asked
for "a image or install script that people would do this like coolify and other platforms", and
since then the image is the one thing a release of the server ships for every place it runs: the
installer with Docker, Coolify, and any platform that runs a container. Seven files in
`apps/server/deploy` are that way: `Dockerfile`, `docker-entrypoint.sh`, `compose.yaml`,
`compose.build.yaml`, `coolify.yaml`, `install-docker.sh` and its first-boot form
`cloud-init-docker.sh`.

- **The image** is `ghcr.io/opensendhq/opensend` (`PRODUCT_IMAGE` in the config), tagged with the
  server's version and `latest`. It is built from the repository, in two stages. The first
  installs the workspace and runs `bun run server:build` in `apps/server`, which is `server:npm`
  without the typecheck and the tests. It runs on the platform that builds
  (`--platform=$BUILDPLATFORM`): what it makes is the same for every machine, so one build serves
  `amd64` and `arm64`. The second holds Bun, the package that build made, placed where npm would
  put it (`/opt/<product>/node_modules/<package>`), and the start script under the name of the
  server's command, so `docker compose exec <product> <command> owner you@example.com` is the
  same command as on a Linux server. It runs as the image's own user (uid 1000) and not as root,
  keeps everything in `/data`, listens on 3000, and has a health check that asks `/v1/health` on
  the port the server listens on. `.dockerignore` at the root keeps the build to the files the
  repository tracks. It is 291 MB, and on 2026-12-12 it built in 96 seconds in a machine with 4 GB
  and no swap. `ghcr.io` has no IPv6 address (no AAAA record on 2026-12-12, while Docker Hub's
  registry has one), so a server with IPv6 alone cannot pull it, as it cannot fetch Bun for
  `install.sh`: the docs ask for an IPv4 address. Publishing the image to Docker Hub as well
  would lift that for the Docker way.
- **The engine is a build argument.** `ENGINE_PACKAGE` names what `bun add` installs beside the
  server, and `install.sh` reads a variable of the same name (On a server of one's own,
  Sending). It names `@nextmail/engine@0.2.0` from 0.3.0 and `@nextmail/engine@0.1.0` in 0.2.0
  (`SERVER_ENGINE_IMAGE_PACKAGE`, which
  `test/container.test.ts` holds the Dockerfile and `compose.build.yaml` to), and set empty it
  leaves the engine out. The image of 0.1.0 has none, and it sends through the platform with
  `NEXTMAIL_API_KEY`, or says that sending is not connected. The order the owner gave for a new
  server stands: the platform first, the engine as the other choice.
- **The start script makes the secret.** With no `AUTH_SECRET` it writes one to
  `/data/auth-secret` at the first start, readable by the server's user only, and hands the
  same one to every later start and every command, so nobody has to invent a secret to try the
  image. A secret that is given is used, and then no file is written. Since 2026-12-12 it also
  takes `PORT` as the port while `SERVER_PORT` is not set, which is what Railway, Render and
  platforms like them give, and the health check follows it. And it stops with a sentence that
  says what to do (give the folder to uid 1000, or use a named volume) when it cannot write
  `/data`, which is what a folder mounted from the host as root does.
- **The group** (`compose.yaml`) is three containers: the server, Caddy in front of it for
  `https`, and a third from the server's image that copies Caddy's certificate to where the
  engine and the SMTP relay read it, as the timer does on a Linux server (`<command> certificate <name>`: the
  newest certificate and its key, again every twelve hours). It runs as root, because Caddy's
  files are root's, and it sees two volumes and nothing else. `SERVER_NAME` is the one value
  the group needs: `SERVER_NAME=mail.example.com docker compose up -d`. Since 2026-12-12 the
  group pulls the image by its name (`OPENSEND_IMAGE` and `OPENSEND_VERSION` choose another name
  or a version, `latest` by default), so an upgrade is `docker compose pull` and the same command
  again, and `compose.build.yaml` builds it from the repository instead:
  `docker compose -f compose.yaml -f compose.build.yaml up -d --build`. The data, the secret and the proxy's
  certificates are in named volumes and outlive the containers. The server believes the
  client address Caddy forwards (`SERVER_TRUSTED_PROXIES`, set to the private ranges, since
  nothing but the proxy reaches port 3000 there). Until 2026-12-07 it believed only a proxy on
  the same machine, so in containers every visitor had Caddy's address, and every limit per
  address, on sign-in codes, passwords and second steps, was one limit for the whole server.
  Every setting a container can use reaches the server from the `.env` beside the group: the
  platform's key and addresses, OpenEmail's key, the Google, GitHub and Turnstile values, the assistant's key and
  model (`OPEN_ROUTER_API_KEY`, `AI_CHAT_MODEL`),
  `SERVER_SIGN_UPS` and `SERVER_PLAN_LIMITS` (`CONTAINER_TEST_SETTINGS`, which a test holds both
  files to, the group and Coolify's). Until 2026-12-13 only the platform's three reached it, so
  the rest worked without Docker alone. A change is taken with `start`, since `restart` keeps
  the containers as they were made, and a server installed before that day gets the new group by
  running the install line again: `upgrade` fetches the image and keeps the group. Since 2026-12-23
  it says so when it matters: it compares the group on the server with the one in the image it just
  started (`CONTAINER_SHIPPED_GROUP`), and prints every line the server's file lacks. It writes
  nothing itself, because the file may hold somebody's own changes. The command a server got before
  that day says nothing, so there the install line has to be run once more.
  `SETUP_CODE` beside
  `SERVER_NAME` gives the setup page a code of one's own. Without it,
  `docker compose exec <product> <command> owner` prints the address of the setup page with the
  server's code, and the server's log has the same line (`setup_needed`). The group opens no port of
  the server itself, only Caddy's, and the one-line `docker run` of the README and the docs opens it
  on `127.0.0.1` since 2026-12-23: Docker writes its own firewall rules, so `-p 3000:3000` would
  answer the internet over plain http whatever the machine's firewall says. `SMTP_PORT=465`
  beside them turns SMTP on (SMTP, below): the group maps port 465 and hands the server the
  copied certificate in `/tls` (`SERVER_SMTP_CERT`, `SERVER_SMTP_KEY`), and the image exposes
  the port (since 2026-12-12). Set it once the copy is there (`docker compose exec <product> ls
  /tls` lists `cert.pem` and `key.pem`) and run `docker compose up -d` again: with the port set
  and no certificate the server does not start, and its container would start again and again
  until the copy arrived.
- **The installer with Docker** (`install-docker.sh`) is the one line for a Linux server, run as
  root: `curl -fsSL https://opensend.sh/install.sh | sudo bash -s mail.example.com`, with the name
  as its first word or `SERVER_NAME`, asked for at a terminal when neither is given. It installs
  Docker with Docker's own script when the server has none (`get.docker.com`, which serves Debian,
  Ubuntu and the other distributions it lists), writes `/opt/<product>/compose.yaml` (the group
  above, word for word, which a test holds) and `/opt/<product>/.env` (the name, `SETUP_CODE` when
  given, and `OPENSEND_IMAGE` or `OPENSEND_VERSION` when given, readable by root only), puts the
  command `<product>-server` in `/usr/local/bin`, fetches the image, starts the group, waits for
  the health check and ends with the setup page and its code, as `install.sh` does. The whole
  script is one function, `main`, called on its last line, so under `curl | bash` nothing runs
  until the file has arrived whole, and a command inside it that reads its input, as
  `docker compose exec` does, finds it empty instead of eating the rest of the script. Until
  2026-12-13 it was not, and the first run on a real server lost its last three lines that way.
  Run again, with or without the name, it keeps the settings, changes the name when given another
  one, and starts what it fetched, so it is the upgrade too. It writes `compose.yaml` anew each
  time, and since 2026-12-23 it keeps the one before as `compose.yaml.old` when the two differ, and
  says that a change of one's own belongs in `compose.override.yaml`. It refuses the example name, a name
  that is not a host, a weak setup code, ports 80 and 443 held by another program on a new server,
  and a server already set up without Docker, before it writes a file, and all of them but the
  ports before it installs Docker. Its command does `status`, `logs`, `start`, `stop`, `restart`
  and `upgrade` (`docker compose pull`, then `up -d`) and hands every other word to the server's
  own command in its container (`owner`, `password <email>`, `two-factor <email>`, `version`). It
  is a second installer and not a replacement: `install.sh` stays the way without Docker, for
  whoever installs the npm package. Docker's script is fetched to a file, never piped, and tried
  up to ten times six seconds apart, because at a first boot the package manager is often busy and
  the script then stops. `cloud-init-docker.sh` is the same installer with the address on its
  third line and a setup code on its fourth, for a host's user data, as `cloud-init.sh` is for
  `install.sh`: `bun run server:first-boot` writes both, and a test holds each to its installer
  and runs it with no terminal and no home folder. The installer takes the name from `SERVER_URL`
  too for that. A Hetzner Cloud server ran `cloud-init-docker.sh` at its first boot on 2026-12-13
  (Checked, below).
- **Coolify** (`coolify.yaml`) gets a group of one container, pasted into Coolify's Docker
  Compose Empty, because Coolify brings its own proxy and certificates.
  `SERVICE_URL_<PRODUCT>_3000` makes Coolify give the service an address and send it to port
  3000, `SERVER_URL` takes that address, `SERVER_SETUP_CODE` takes a password Coolify makes
  (`SERVICE_PASSWORD_SETUPCODE`, shown with the service's values), the private ranges are
  trusted for the client address as behind Caddy, and `/data` is a named volume. It names the
  image of the server's version, since Coolify asks a template for a fixed version, and a test
  holds the two equal. Coolify's own list of one-click services takes a project only once it has
  1,000 stars on GitHub, and its page said on 2026-12-12 that outside contributions are paused,
  so for now the file is pasted, and a setting that is new in a version, such as
  `SERVER_PRIVATE_HOSTS`, needs its line pasted too. SMTP and the engine are not offered there: Coolify's proxy
  serves `https` only and keeps its certificates.
- **Fly.io** (`fly.toml`, since 2026-12-15, at the owner's word) runs the image on one machine
  that never stops, since the schedule runs every minute, with the data on a volume at `/data`
  and Fly's proxy in front for `https`. Its `app` and `SERVER_URL` are examples to change, the
  volume is made with `fly volumes create opensend_data` and the setup code set with
  `fly secrets set SERVER_SETUP_CODE=...` before `fly deploy`. It names the image of the
  server's version, as `coolify.yaml` does, and `test/container.test.ts` holds it to the
  version. SMTP and the engine are not offered there: the file serves `https` only. It has not
  been run on Fly.io yet, so the site and the public docs give neither the file nor a command for it
  until a run on a Fly.io account proves it, and the homepage's Self-host panel marks Fly.io Soon.
- **Any other platform that runs a container** (Dokploy, Railway, Render, Portainer and the
  like) needs four things: the image, port 3000 or its own `PORT`, a lasting volume on `/data`,
  and `SERVER_URL` set to the address it gives. Behind its proxy, `SERVER_TRUSTED_PROXIES` set
  to the proxy's range keeps the limits per visitor. The image does not trust a private range
  by itself, because a container whose port is published straight to visitors could then be
  told any address.

**Publishing the image.** It is published like the packages: by `bun run image:publish`, which an
agent runs since the owner's word of 2026-12-17 ("when we do releases you do that not me"), and
by nothing else. `bun run image:publish` in `apps/server` (`src/image.ts`) takes the pushed `main` (`git fetch` and
`git archive` of `origin/main`, so nothing that is not pushed gets in), reads the version from
that commit's `prebuild/package.json`, refuses a version the registry holds already, builds it for
`linux/amd64` and `linux/arm64` with the `org.opencontainers.image` labels, and pushes the version
and `latest`. The labels sit on each platform's image and not on the index the two share, so
GitHub did not link the package to the repository from `source`: the owner linked it by hand on
2026-12-13, once, and the link holds for every later version. It needs Docker with a builder that
makes both platforms and a login to `ghcr.io` with a token that may write packages. Docker 29 with
its containerd image store (its default on a new install) builds both with its own builder, given
QEMU for the steps of the other platform (`qemu-user-binfmt` on Ubuntu, or `tonistiigi/binfmt`);
an older one needs `docker buildx create --use`. The script asks the builder before it builds and
stops with what to do when a platform is missing. The build itself needs about 4 GB of memory.
`bun run image:check` builds the same commit for the machine it runs on and starts it once
(`version`), and anybody may run it: it is the check that would have caught the bundle that did
not start. On 2026-12-12, after the push that took the API live again, it passed on the pushed
`main` (`d7bf12e0c`) in 77 seconds, and the same commit built for both platforms with no push, in
a Docker 29 machine with 4 GB. The deploy guard lets `bun run image:publish` through and refuses
`image.ts publish` run by hand, a push or a login to a registry and the other ways to put an
image there to every agent (`CLAUDE.md`). The script uses the machine's own login to `ghcr.io`,
which stays the owner's to make. The owner
published 0.1.0 on 2026-12-13 at 00:20 UTC, from `92a32706f`, once
`gh auth refresh -h github.com -s write:packages` had given his token the scope the push needs.
The same day he allowed public packages in the organisation's settings, where they were off, made
the package public and linked it to `opensendhq/opensend`. The name
(`ghcr.io/opensendhq/opensend`, GitHub's registry under the public repository's owner and name)
was a choice made while building it, not his words, and it is one line of the config. The image
went out before the server's npm package and without the engine, which is on npm since 2026-12-12.
0.2.0 carries the engine: he published it on 2026-12-15, the image first and the package after it,
from `4f4a4b977`, with one script that starts the builder, signs in to the registry with his
GitHub login, runs `image:publish` and the release of `server`, and skips a step whose version
the registry already holds. An agent wrote that script and he ran it, since both commands were
refused to agents until 2026-12-17. The address of the installer is his
choice of 2026-12-12, made looking at Coolify's `curl ... | sudo bash`: the site serves
`install-docker.sh` at `https://opensend.sh/install.sh` (`APP_PATHS.SELF_HOST_INSTALLER`), copied
at every build of the site by `site-files.ts` from `apps/server/deploy`, so the file in the
repository stays the only one, and a client runs
`curl -fsSL https://opensend.sh/install.sh | sudo bash`, with the name after `-s` or typed when
the installer asks for it. The site's docs show that line, and it installs the published image.

Checked:

- `bun test` in `apps/server`, in five files: the settings, the database file and its migrations,
  the file folder, the API and the site on one address, a page made at build time served as itself
  with the empty shell for every other path, the owner made at setup signing in with a password
  and still there after a restart on the same folder and port, who owns the server before and
  after, a stranger refused, limits from the settings, settings changed in the dashboard that hold
  after a restart and are named in the log, an invited person joining by link, a new password, the
  caller's address, an engine that is started, stopped and reached, the generated files of a Linux
  server, the install script's syntax and names, and the script and the first-boot file run from
  start to end with stand-ins for the system's commands, in a session with no terminal and no home
  folder: it reaches the line that starts the service, waits for a busy package manager and
  refuses the example address, and on a server that has its owner it starts the service again and
  says nothing about an owner. The certificate unit's line is run with two authorities and with
  none. The stand-ins prove the order of the steps, not the steps. Since 2026-12-06 also: a new
  server says where it is set up and with which code, the browser's request makes the owner and
  names the workspace, the code is gone after that and after a restart, a code from the settings
  is taken and a short one refused, the installer hands a code to `setup` and refuses a weak one
  before it installs anything, the owner switches from the engine to the platform and back while
  the server runs, the saved key is used after a restart and never appears in the log, and a way
  that cannot start leaves the server up without sending. Since 2026-12-12 also: the settings file
  names the certificate for SMTP, and read back through the server's own settings reader it leaves
  SMTP off.
- `test/dashboard-setup.test.ts`, `test/dashboard-server-sending.test.ts` and
  `test/dashboard-invitation-age.test.ts` in `apps/api` (19 tests, two of them OpenEmail's:
  its key kept beside the platform's, and a key that is asked about and refused): the setup request from a
  wrong code to a second try, the limit on guessing, a key that is sealed, asked about at the
  platform and never returned, the engine only where it is installed, no change of way while a
  domain exists, the migration, and an invitation that is seven days old.
- By hand on 2026-12-06, in headless Chrome against the built package on this machine, 24
  checks, all passed: a visitor of a new server lands on `/setup`, a wrong code, an empty
  company and a weak password are each named on their field, the link from the log fills the
  code in, the account step is followed by the sending step with the platform chosen and the
  engine said to be missing, a key the stand-in platform refuses is not kept and one it accepts
  opens the dashboard in a workspace named after the company, the Server tab says how the
  server sends and that a key is saved, there is no Billing tab, `/setup` then says the server
  is set up, and a signed-out visitor gets the sign-in page. No page logged an error.
- `test/dashboard-instance.test.ts` in `apps/api`: passwords and changing one while signed in,
  closed sign-ups with an invitation, the limit on guessing, the self-hosted plan, the server's
  settings and who may change them, limits that reach workspaces that exist, the owner and handing
  the server over, invitation links from first copy to a used, replaced, revoked or expired one,
  an invitation mailed again, and the daily limits on invitation mail.
  `test/dashboard-platform.test.ts` has the server's own mail leaving through the workspace that
  verified the sender's domain.
- By hand on 2026-11-29, with the two packed tarballs installed into an empty folder: the
  installed command made the owner and started the server with the real engine underneath, a
  stranger was refused, the owner signed in, added a domain and sent an email that arrived DKIM
  signed at a receiving server and turned `delivered` in the product, and a headless Chrome
  signed in on the page, saw that email in the list, and made every call to the address it was
  opened from. Fifteen checks, all passed. That run is not a test in this tree, because the
  engine's package was not on npm then and is no dependency here.
- By hand on 2026-11-30, the same way, 32 checks, all passed. In headless Chrome the owner
  opened sign-ups and saved two limits on the Server tab, which the workspace and its Usage tab
  showed at once, invited someone and copied the link; that person opened it, was told a weak
  password is weak, chose a good one, landed in the dashboard, saw the server's settings without
  being able to change them, and changed the password on the profile page. A used link said so.
  After a restart with `MAIL_FROM` and a settings file that disagreed with the dashboard, the
  log named both settings, a stranger was emailed a code through the engine, DKIM signed, and
  signed in with it, and an invitation was emailed as well. No page logged an error.

- By hand on 2026-12-06, on two Linux servers: virtual machines on the owner's Mac (Lima, arm64),
  each with 1 CPU, 1 GB of memory and 20 GB of disk, which is the smallest size the site names.
  The two packages came by name from a stand-in for npm on the Mac, since neither was published
  then, and the address was `https://mail.opensend.localhost`, a name Caddy signs with its own
  authority.
  - Ubuntu 24.04, `install.sh` with an address and an email: 36 seconds from a bare server to
    a running one. It asked for the owner's password at the terminal and made the account.
    Caddy answered on 80 and 443 and sent 80 to 443, the service ran as its own user on
    3000 with the engine on port 25, the certificate was copied and STARTTLS on port 25 used
    it, and mail for another domain was refused. From the Mac: the sign-in options offered a
    password and nothing else, a wrong password got 401, the owner signed in, the workspace
    was on the `self_hosted` plan with sending and receiving connected through the engine, a
    test key sent an email that ended `delivered`, and a headless Chrome signed in on the
    page, saw that email and called no other host. A second run kept the settings, said
    nothing about an owner and started the service again. With a newer version in the
    stand-in, `upgrade` installed it, wrote the files again and restarted, `password` changed
    the password and the old one was refused, and after a reboot everything was up with its
    data.
  - Debian 12, the first-boot file with the address on its third line, run at the first boot
    with no terminal and no home folder: it ended with the service running and said that
    nobody owns the server. `owner` said the same until `owner <email>` asked for a password
    at a terminal and made the account. After a reboot everything was up.
  - The service held about 75 MB of memory once settled and 140 MB at its peak, the installed
    packages took 68 MB of disk, and the whole server used 1.3 GB of its disk.
- By hand the same day, in containers: Docker 29 in a third virtual machine (3 CPUs, 4 GB).
  The image built from the repository in under two minutes and is 318 MB, or 363 MB with the
  engine. `docker compose up -d --build` started the three containers. The server answered
  through Caddy on 443 with 80 sent there, ran as the image's own user, had made its secret,
  and the engine answered on port 25 with STARTTLS from the copied certificate. The owner was
  made with `docker compose exec` at a terminal, signed in, and a test key sent an email that
  ended `delivered`. After the containers were removed and made again, the secret, the owner
  and the data were still there. Without the engine the same image started, said that sending
  and receiving are not connected, and listened on no mail port. The server's container held
  about 100 MB of memory. The commands of the guide were then run word for word, with the name
  in a `.env` file beside `compose.yaml`.
- By hand on 2026-12-07, on two new virtual servers of the same size, with the package built
  that day and the engine as it was on 2026-11-29:
  - Ubuntu 24.04, `install.sh` with an address only: 35 seconds, and it ended with the
    address of the setup page and its code. In headless Chrome, 23 checks, all passed: the
    page found by every visitor, a wrong code, an empty company and a weak password each
    named, the link filling the code in, the sending step with the engine installed and
    running, the engine kept, the workspace named after the company, the Server tab, no
    Billing tab, `/setup` done afterwards. Then over the API: a password sign-in, the
    `self_hosted` plan with sending and receiving connected through the engine, and a test
    key whose email ended `delivered`. The log held `setup_needed` once and
    `sending_changed` once.
  - Debian 12, the first-boot file with an address on line 3 and a code of our own on line
    4, run at the first boot with no terminal and no home folder: it ended with the setup
    page and that code, the code was in the settings file, and the same 23 checks passed
    with the code typed by hand in capitals with spaces. No terminal was opened on either
    server.
- **Building the image needs far more memory than running it.** The build that goes into the server
  peaks at about 1.3 GB (`bun run server:build` on the owner's Mac, 2026-12-12). The image builds in
  a 4 GB machine with no swap and is stopped for memory in a 3 GB one (exit 137 in the build stage).
  A server of the smallest size the site names pulls the published image and does not build it.
- By hand on 2026-12-12, from this tree, after the owner asked whether the server is ready to
  publish:
  - The package, packed and installed into an empty folder, started on `http://localhost:7777`
    with a folder of its own. In headless Chrome, 15 checks, all passed: every visitor sent to
    `/setup`, the link filling the code in, an empty company and a weak password named, the
    sending step saying the engine is not installed, Later, a workspace named after the
    company, a test key made from the session and an email sent with it over REST that ended
    `delivered` in test mode, the Server tab and no Billing tab, `/setup` done. After a real
    restart, four more: the sign-in page for a signed-out visitor, the owner signing in with
    the password, the email still there, no page error. `owner` named the owner.
  - The image, in a virtual machine (Docker 29, arm64, 2 CPUs, 4 GB). The first build stopped
    at start with `ZodMiniLiteral is not a constructor` (The package, above); with the bundle
    script it started. As one container with a named volume, the way a platform runs it: the
    same 19 checks, with the container removed and made again in between. It ran as uid 1000
    with the secret at mode 600, followed `PORT=8080` with a healthy health check, and refused
    a folder owned by root with its sentence.
  - The installer with Docker on that machine, with the image in a registry inside it: 15
    seconds to three containers. Over `https` through Caddy with its own authority
    (`mail.opensend.localhost`): the health answer, `http` sent to `https`, the setup made over
    the API, `owner`. Run again without a name it kept its settings and said nothing about an
    owner. The certificate copy reached `/tls`, `SMTP_PORT=465` turned SMTP on, which answered
    over TLS with its greeting and EHLO, and a message sent with a test key through Python's
    `smtplib` became an email that ended `delivered`. `upgrade`, `stop` and `start`, and
    `password --password-stdin` through the command worked. The server's container held about
    86 MB and Caddy's 13 MB.
  - The installer with Docker on a new Debian 12 machine (2 GB): it installed Docker 29 and
    Compose with Docker's script in 48 seconds, enabled it, wrote its files and stopped at the
    fetch with its sentence, since no image was published then. With the image in a registry inside
    the machine, run again with no name, it took 13 seconds to a healthy group and printed the
    setup page. The setup was made over `https`, and after a reboot the three containers came
    back with the owner, who signed in with the password.
  - `cloud-init-docker.sh` with an address and a code filled in, on another new Debian 12
    machine (3 GB), run as root with no terminal and no home folder (`env -i`, `setsid`, standard
    input closed): it installed Docker in about a minute, took the name and the code from its
    third and fourth lines into `.env`, wrote its command, and stopped at the fetch of the
    image, not published then, with its sentence, which names the image.
  - The `amd64` image, on that arm64 machine through QEMU (`tonistiigi/binfmt`): its last stage
    built for `linux/amd64` in 6 seconds from a built package, and the x64 runtime started it,
    applied the 49 migrations, answered the health check and printed the setup page. The whole
    image cannot be built in 3 GB (above). The multi-platform build as `image:publish` makes it
    ran later that day in 4 GB, without the push (Publishing the image, above).
- The same tests cover the start script of the container: it parses in `sh`
  and `bash`, makes a secret once and hands the same one to a later command, writes none when
  one is given, and copies the newest of two certificates with its own key. The image and the
  group are held to the names the program uses, and since 2026-12-12 the group to the SMTP
  names, the copied certificate and port 465, and the image to exposing that port.
  `docker-compose config` rendered the group with `SMTP_PORT` empty (SMTP off) and set. Since
  2026-12-12 they also cover `PORT`, a data folder the server cannot write, the group pulling
  the image the config names and `compose.build.yaml` building it, Coolify's file at the
  server's version, and the bundle's alias against the Worker's; and `test/docker-install.test.ts`
  runs the installer with Docker against stand-ins for `docker`, `curl` and the system: Docker
  installed when it is missing and tried again while the package manager is busy, the group
  carried word for word, the settings kept and renamed on a second run, every refusal before
  anything is touched, its command, and `cloud-init-docker.sh` refused untouched and run to the
  end with an address and a code, with no terminal and no home folder. Since 2026-12-13 it also
  runs the installer once through its standard input, as `curl | bash` does, with a `docker`
  stand-in that reads its input as `docker compose exec` does, and fails on a script that is not
  one function.
- On real servers on 2026-12-13, with the published image: two Hetzner Cloud servers (`cx23`,
  x86, Ubuntu 24.04.5). On the first, the line as the site shows it,
  `curl -fsSL https://opensend.sh/install.sh | sudo bash -s <name>`, installed Docker, fetched
  `ghcr.io/opensendhq/opensend:latest` with no sign-in, started the three containers healthy and
  ended with the setup page, in 68 seconds. Caddy got a certificate from Let's Encrypt, `http`
  answered 308 to `https`, the certificate copy reached `/tls`, `owner <email> --password-stdin`
  made the owner, who then signed in with the password. Run again it kept the settings and the
  running containers in 7 seconds, and run with no name once the server had its owner it said
  nothing about one. After a reboot the three containers came back healthy. The second took `cloud-init-docker.sh` as its user data, with its address and a code
  on lines 3 and 4, and installed itself at its first boot with nothing typed. Its setup page
  refused a wrong code (403) and a weak password (422), made the owner with the code (201),
  refused a second setup (409), and the owner signed in. The first run found one fault: under
  `curl | bash` the owner check's `docker compose exec` read the rest of the script, so its last
  three lines never printed. The script is one function since then, and the same line through a
  pipe printed them all. Both servers were deleted the same day.

Not proven, or not built:

- **The installer without Docker has run on one server, from a package built here.** On
  2026-12-12 a Hetzner Cloud server (x86, Debian 12) ran it with the engine: Caddy got a
  certificate from a public authority, mail from Google Workspace and Hotmail arrived on port 25
  with SPF, DKIM, DMARC and ARC passing, it sent to itself and to a second engine, and then it
  sent and received through the platform with a key. Hetzner blocks outgoing ports 25 and 465 on
  a new account. Still untried: npm itself. `upgrade` took a newer version from the stand-in,
  and has not been run against npm, where the server's package is since 2026-12-13.
- **Coolify's file has run only as the plain container it amounts to, never inside Coolify.**
- **What the hosts allow, read on 2026-12-11.** The owner asked that day for the release: the
  packages and an image published, the installer run on a real server with delivery tested to
  Gmail and Outlook, and one-click installs on Hetzner, DigitalOcean and Fly. Each needs something
  only he can do, and the hosts set limits the engine meets first:
  - Sending on port 25. Hetzner blocks outgoing ports 25 and 465 on every new cloud account and
    opens them on request, case by case (its FAQ, as its customers quote it). DigitalOcean blocks
    SMTP ports 25, 465 and 587 on Droplets by default and points to a sending service instead
    (its page "Why is SMTP blocked?"). Fly blocks no port, a member of its staff wrote in its
    forum, but its shared outgoing addresses have no reverse DNS, so receivers refuse them. So the
    engine can deliver from a Hetzner server whose ports were opened, and from neither of the
    others. The platform way sends over `https` and works on all three.
  - What Gmail and Outlook ask of a sender. Gmail asks every sender for SPF or DKIM, a reverse DNS
    name for the sending address whose forward lookup gives the same address, and TLS, and
    enforces it more strictly since November 2025 (its "Email sender guidelines"). Outlook.com
    sends the mail of a domain that sends more than 5,000 a day to its consumer addresses to Junk
    unless SPF, DKIM and DMARC pass, since 5 May 2025. A delivery test from a server of one's own
    therefore needs, besides the records the dashboard shows for the domain, the server's reverse
    DNS set to its name in the host's console.
  - SMTP coming in, read on 2026-12-12. The relay takes mail on port 465, so a host's firewall
    has to let 465 in. Hetzner's block is on outgoing ports. DigitalOcean's page names its three
    ports without saying which way, and its staff and customers speak of mail going out, so a
    Droplet taking 465 from outside is untried, and a 1-Click image would open 465/tcp in its
    firewall. Fly can end TLS at its edge for a TCP service (`handlers = ["tls"]`) and hand the
    plain connection to the machine, which fits the port without TLS (`SERVER_SMTP_PLAIN_PORT`,
    with `SERVER_SMTP_PLAIN_HOST=0.0.0.0`). That port takes a sign-in only from a trusted peer,
    and without the `proxy_proto` handler the machine sees Fly's proxy as the peer, which one
    forum report places in `172.16.0.0/12`: that range would go in `SERVER_TRUSTED_PROXIES`.
    None of it has run on Fly.
  - Listings. Hetzner's one-click apps are its own, built on its own CI, and its "Deploy to
    Hetzner Cloud" link (`console.hetzner.com/deploy/<app>`) opens only those: no way for another
    company to list one was found. DigitalOcean's 1-Click Apps are images a vendor builds with
    Packer (its `marketplace-partners` repository) and submits in its vendor portal for review.
    Fly has no listing: `fly launch --from <repository>` starts the app a public repository
    describes with a `fly.toml` and a Dockerfile or an image.
  - The engine is on npm since 2026-12-12 and the image is public since 2026-12-13. The files each
    host needs for a one-click install are not built, so the first-boot file above stays the way on
    Hetzner and DigitalOcean, and the site's answer says one-click installs are planned.
- **A forgotten password on a server that sends no mail is the operator's to reset**, with
  `password <email>` on the server. Once the server sends its own mail (`MAIL_FROM`), the
  sign-in page offers a link by email (Signing in, A forgotten password), built on 2026-12-06.
  No run has mailed that link through a real engine yet: the tests take it from a stand-in for
  the mail port.
- **An invitation link does not prove an address.** Whoever the owner hands a link to becomes
  that address on the server. That is why only the owner is given links.
- **`server.inspect` answers keys since 2026-12-15.** How the server sends is a tool, a command
  (`server inspect`) and a method of every SDK: SDK 1.5.0 with API 1.5.0, CLI 1.3.0, Python 1.2.0
  and Ruby, Go, PHP, Java, .NET and Rust 1.1.0, all cut that day at the owner's word ("complete
  all the code things") and all published by 2026-12-17. It was left out of the minor version
  of 2026-12-13 (SDK 1.4.0) for two reasons found that day, both fixed on 2026-12-15. Its `domains` counted the
  domains of every workspace on the server, which a key of one workspace must not read: it is
  now `null` for anybody but the owner of the server (`serverOwns`), and on our cloud. And on our
  cloud nothing notes a host, so it said `running: null`, a server that cannot send: it now says
  `platform` while the platform is connected (`ports.deliver`). A key always gets `domains`
  `null`, since no key is the owner of the server.
- **A key of another account of the platform is not noticed.** A new key for the same way is
  taken as the same account. Workspaces that were linked under the old account keep their old
  links, so a move to another account means removing the domains first, like a change of way.

Closed on 2026-12-06: the Billing tab is not shown on such a server any more
(`dashboardSettingsTabs`), and an invitation that is seven days old no longer admits someone
who signs in by code, on a closed server or an open one (`invitationOpen` in
`lib/dashboard/membership.ts`, which the request for a code and `acceptInvitations` both ask).
- **The names are the owner's**, and so is the install line's address
  (`https://opensend.sh/install.sh`, 2026-12-12). The licence is MIT: `LICENSE`
  at the root and in the public repository `opensendhq/opensend`, his choice of 2026-12-06, and
  since 2026-12-12 it covers the product only: `LICENSE` lists what is published but not open
  source, and `TRADEMARKS.md` keeps the name and the logo out (Open source, above).

### SMTP

The owner asked for it on 2026-12-11, "robustly everywhere": a relay for anything that speaks
SMTP. It was built on 2026-12-12 in `apps/server`, because a Worker accepts no TCP connection.
Our cloud has no SMTP until the owner gives it a host, a certificate and a DNS name (Not built
yet), and the site says exactly that.

**What it is.** A protocol adapter that holds no product rule. Each message it accepts becomes one
`POST /v1/emails` (`emails.send`) with the SMTP password as the bearer key, handed to the same
in-process handler the HTTP side uses (`toApi` in `lib/server.ts`), with the client's address as
the caller's. So the scopes of the key, a key limited to one domain, the plan, the sandbox of a
test key, suppressions, idempotency and the request log hold as they do for the API, from the
one copy of those rules. The relay starts before the database is opened, so that the ports it
bound are known to the API, and its calls wait until the in-process handler exists. The code:
`lib/smtp-relay.ts` (the listeners, the conversation, the limits, the certificate),
`lib/smtp-message.ts` (a message to the input of `emails.send`), `lib/smtp-api.ts` (the check
of a key, the send and the replies), `lib/smtp-settings.ts` and `constants/smtp.ts`. The values
the docs and the dashboard show as well are in `apps/api/src/constants/dashboard-smtp.ts`.

**Why the conversation is ours.** Under Bun 1.3.14 the usual library, `smtp-server`, takes plain
connections but never finishes TLS, neither STARTTLS nor TLS from the first byte: it wraps the
accepted socket in `tls.TLSSocket`, which hangs. `Bun.listen({ tls })` works, so the relay
speaks SMTP itself on it, and `mailparser` (3.15.4, a dependency of `apps/server`; nodemailer
10.6.6 is its test client) reads the message. Bun cannot turn an accepted socket into a TLS one,
so STARTTLS is not offered: TLS starts with the first byte, as on port 465.

| Variable | Default | What it is |
| --- | --- | --- |
| `SERVER_SMTP_PORT` | none | The port that speaks TLS from the first byte. Setting it turns SMTP on |
| `SERVER_SMTP_HOST` | `0.0.0.0` | Where that port listens |
| `SERVER_SMTP_CERT`, `SERVER_SMTP_KEY` | none | The certificate and its key, as PEM files. A port with TLS without both is refused with the settings (`settings_invalid`), and files that cannot be read or do not match stop the start with a sentence that names both settings (`start_failed`). A file that is read but holds no PEM is found when the port opens: Bun 1.3 calls that error `ERR_BORINGSSL` and Bun 1.4 one of the `ERR_OSSL_` codes, and both are read as a certificate problem, not as a port that is taken (fixed on 2026-12-15, for 0.2.0) |
| `SERVER_SMTP_PLAIN_PORT` | none | A port without TLS, for a program on the machine or a proxy in front that ends TLS. It may be the only port |
| `SERVER_SMTP_PLAIN_HOST` | `127.0.0.1` | Where that port listens |
| `SERVER_SMTP_API_URL` | none | For the `relay` command only: the API it sends to |

- **The certificate is read again every hour** (`SMTP_CERT_CHECK_MS`). When it changed and a
  throwaway listener on `127.0.0.1` accepts the pair, the port is bound again with it, so a
  renewal by Caddy and the copy of the certificate unit reach it without a restart. Bun refuses
  two listeners on one port, so for a few milliseconds new connections are refused. A pair that
  is half copied is refused by the throwaway listener and tried again an hour later. On a server
  the installer set up, the engine's copy in `/var/lib/<product>/tls` serves; in the group of
  containers, `/tls`.
- **The port without TLS** takes AUTH only from the machine itself and from a peer in
  `SERVER_TRUSTED_PROXIES` (`isTrustedPeer`, the same test as for a forwarded address). Anybody
  else is offered no AUTH in the answer to EHLO and gets `538 5.7.11` for it, so no client is ever
  invited to send a key in clear over a network. Bound to loopback, the default, every peer is
  the machine.

**The conversation.** EHLO and HELO, AUTH PLAIN and AUTH LOGIN (with an initial answer or
without, `*` cancels), MAIL FROM (with `SIZE`, `BODY=7BIT` or `BODY=8BITMIME`, and `AUTH=`, which
is ignored), RCPT TO, DATA with dot-unstuffing, RSET, NOOP and QUIT. VRFY answers `252`, as RFC
5321 asks of every server, STARTTLS `502` with a sentence, and the rest `502`. EHLO offers
`SIZE`, `8BITMIME`, `PIPELINING`, `ENHANCEDSTATUSCODES` and, where it is taken, `AUTH PLAIN
LOGIN`. Every reply but the greeting, the answer to EHLO or HELO and the `334` and `354` ones
carries an enhanced status code. Commands sent ahead are read from one buffer and answered in
order, the socket is paused while the API answers, and a message ends with CRLF, a dot and CRLF
only: a bare line feed ends nothing, which leaves no room for SMTP smuggling.

**Signing in.** The password is an API key. The user name is not checked, and the docs name
`DASHBOARD_SMTP_USER`, the product's slug. The key is checked when AUTH arrives, with
`GET /v1/methods?namespace=emails`, which every kind of key may call: `401` is a bad key
(`535 5.7.8`), a `5xx` or no answer is `454 4.7.0`, and anything else signs in. That request is
in the workspace's log like any other. The key lives in memory for the connection only, and no
log line carries it, which a test checks. A send the API answers with `401` (a key revoked
meanwhile) signs the connection out.

**The message.** `mailparser` reads it without making text from HTML, with `cid:` links left as
they are, an attached message kept as a file and no checksums (`SMTP_PARSER`).

- `from` is the From header, its name quoted when it needs to be. A message without one is
  refused by the API's own rule.
- The envelope decides who gets the email. An address of To or Cc that is not in the envelope is
  dropped, and an envelope address in neither header is a `bcc`. Names in To and Cc are lost,
  because `emails.send` takes addresses.
- **Nobody in To** (the "undisclosed recipients" case): the Cc addresses take its place, which
  shows them to nobody who could not see them already. With Cc empty too, each recipient gets an
  email of their own with only their address in To, so nobody sees anybody else. That is one
  request for each, counted by recipient as before. Those requests go one after the other and
  stop at the first refusal, whose reply names the emails that went out before it. With an
  idempotency header each copy gets the key and a colon and 16 hex characters of a hash of its
  address, so sending the message again sends only the copies that are missing.
- The subject, the text, the HTML, Reply-To (its first address) and the attachments are mapped,
  each file with its name, made safe of slashes and line breaks or `attachment-<n>` when it has
  none, and its type. Since 2026-12-16 a file whose `Content-ID` the HTML names as `cid:` keeps
  it as its `contentId` (`htmlNamesContentId` and `lenientContentIds` in
  `lib/dashboard/content-ids.ts`, renamed as the Resend dialect renames an id this API would
  refuse), so a picture the message shows stays in place. A file the HTML does not show goes
  as an ordinary attachment, whatever its headers say.
- Headers go along when `emails.send` takes them (its own name and value patterns and reserved
  list, `DASHBOARD_EMAIL_HEADERS_MAX` at most, the first of a name), and never a `Content-`
  header, which describes a body the platform builds again.
- Two headers are instructions, named from the config and taken off the message:
  `<Product>-Idempotency-Key` (`DASHBOARD_SMTP_IDEMPOTENCY_HEADER`), because a client repeats a
  DATA whose answer timed out and a repeat must not send twice, and `<Product>-Topic-Id`
  (`DASHBOARD_SMTP_TOPIC_HEADER`), the `topicId` of the email.

**Replies.** `250 2.0.0` names each email with its status and mode, one line each when there are
several. A refusal of the API carries its sentence and its request id: `554 5.7.1` for a `403`
(what the key or the plan may not do), `552 5.3.4` for a `413`, and `554 5.6.0` for any other
`4xx`. `451 4.7.0` answers a `429`, `451 4.3.0` a `5xx` and `idempotency_busy`, and `451 4.4.1`
an API that does not answer. A message over the size is `552 5.3.4` and a recipient over the
count `452 4.5.3`.

**Limits**, each a constant of `dashboard-smtp.ts` with a test:

| Limit | Value | Past it |
| --- | --- | --- |
| A line, its CRLF included | 1,000 bytes, commands too | A command line: `500 5.5.2` and closed. A line of a message: `500 5.5.2` after the dot, and the connection goes on |
| A message | 16,056,576 bytes: the 10 MiB of files `emails.send` takes and its two bodies at three bytes a character, in Base64 with line breaks, and 64 KiB of headers | `552 5.3.4`, at `SIZE=` or after the dot |
| Recipients | 50, the API's own | `452 4.5.3` |
| Commands on one connection | 1,000 | `421 4.7.0` and closed |
| Failed sign-ins on one connection | 3 | `421 4.7.0` and closed |
| Idle time | 5 minutes, as RFC 5321 asks | `421 4.4.2` and closed; a TLS handshake that never ends is cut |
| Open connections | 50 | `421 4.7.0` and closed |
| Messages read and sent at once | 4, so that a few large ones cannot take a small server's memory | The others wait their turn |

**Relay only.** `relay` (`bin.ts`) reads the SMTP settings and `SERVER_SMTP_API_URL`, opens no
database and no HTTP port, greets with the machine's host name, and sends each request to that
address (`remoteApi`, two minutes at most) instead of the in-process handler. It is meant to
stand in front of our cloud, and it works with any API of the product. Since 2026-12-15
`compose.relay.yaml` runs it in containers: the image as `relay`, which greets with
`SERVER_NAME` (the container's host name) and sends to `SMTP_API_URL`, Caddy in front only to get
and renew the certificate of that name, and the image's `certificate` command copying it to
`/tls`, as `compose.yaml` does; the relay has no HTTP port, so its health check is off. For our
cloud, a small server runs that file with `SERVER_NAME=smtp.opensend.sh` and
`SMTP_API_URL=https://api.opensend.sh` once the name points at it; then `SMTP_HOST` in the `prod`
values names it and `bun run secrets:push` sends it, `server.inspect` answers `smtp` on our cloud
(`cloudSmtpOf`) and the Integrations tab says On. The server and the DNS record are the owner's,
and the site's SMTP page keeps saying that our cloud has none until that day.

**In the dashboard.** Since 2026-12-12 `server.inspect` answers `smtp`: the server's name, the
port with TLS, and the address and the port without TLS, or `null` while SMTP is off. It is a
new answer field, and since 2026-12-15 the method is a tool, a command and a method of every
SDK, in the versions cut that day (the item on `server.inspect` above). The
server notes it with its other facts (`DashboardHost.smtp`, given to `openInstance` from the
ports that were bound). The Server tab shows it last (`DashboardServerSmtp`, which the docs
scene of that tab draws too), and the Integrations tab says On or Off on such a server, and on
our cloud On once `SMTP_HOST` names a running relay and Soon until then.

**Checked.** `test/smtp.test.ts` in `apps/server` (26 tests, with nodemailer as the client over
real sockets on `127.0.0.1`, and a certificate made with `openssl` while the tests run): the
settings and their refusals, a port that is taken already; through the real server with the in-process API and its SQLite
file, a message with text, HTML and a file as one email over TLS, the plain port with AUTH
LOGIN, the envelope deciding, nobody in To both ways, the idempotency header sending once and
leaving the message, a bad key, a sender whose domain is not verified, a test address with a live
key, a topic that does not exist, a client that leaves in the middle of DATA, a test key past its
allowance, and the owner reading the ports from `server.inspect`; on the relay alone in front of
a stand-in API over HTTP, the answer to EHLO, every way of signing in, commands sent ahead and
after the dot, the fields sent and every mapping of an answer, every limit, the port without TLS
for a peer beyond the machine and for a trusted proxy, the cap on messages at once, a renewed
certificate, and a stop that tells a connected client so. `test/dashboard-server-sending.test.ts` in `apps/api` has the new field. The
bundle (10.26 MB, made by `bun build` before the bundle script of the same day) took a message on
its port with TLS, on its port without, and as the `relay` command in front of the bundled
server's own API, with nodemailer 6.10.1. In the group of containers, set up by the installer
with Docker on the same day, port 465 answered over TLS with the certificate copied from Caddy,
and a message sent with Python's `smtplib` became an email (In containers, Checked).

Not proven: no other mail client (Outlook, Thunderbird, Apple Mail, Postfix as a smarthost), no
certificate of a public authority and no server on the internet.

## Dependencies

Every dependency moved to its newest version on 2026-12-12 and 2026-12-13, at the owner's
request ("upgrade everything ... apply their requirements and changes"), in waves. What the next
upgrade has to know:

- `ua-parser-js` stays on 1.x (1.0.42), the last line under the MIT licence: from 2.0 it is
  AGPL-3.0, which the product's own licence cannot take in.
- `react-hotkeys-hook` stays on 5.1.0. From 5.2 to 5.4.0, the newest, a shortcut on a shifted
  symbol no longer fires (the `?` that opens the list of shortcuts; an upstream fix is open), a
  letter no longer falls back to its physical key on a keyboard layout that is not Latin, and every
  shortcut stops while a toggle, a slider or an option has focus. Move once a release fixes the
  first two.
- `react`, `react-dom` and `wrangler` are pinned in each app and again in the root `overrides`,
  which wins. Change both together, then remove every `node_modules` and install again: Bun
  1.3.14 left motion, virtua, react-hook-form and three others linked to React 19.2.3 after the
  override moved to 19.3.1, and the site's dev server then failed with "Cannot read properties of
  null (reading 'useState')". A production build hid it, because the configs dedupe React.
- `better-auth` is at 1.7.30 with `drizzle-orm` 0.45.4 since 2026-12-13, from 1.3.34, which
  had thirty published advisories once the repository was public. What moved with it, for the
  next upgrade: `createAuthMiddleware` comes from `better-auth/api`; the internal adapter's
  `deleteSessions` takes session tokens and `deleteUserSessions` a person; `createUser` takes
  where the person comes from (`DASHBOARD_USER_SOURCE`) and `createSession` no longer takes the
  request; the sender of a code no longer decides anything and a sign-up by code could carry a
  name and a picture (Signing in, The rules); in a test run the library skips its origin check
  unless `advanced.disableOriginCheck` is `false`, which both instances set, so the tests check
  what production does; its rate limiter keys on the client address in a test run too (before, a
  test run counted every caller as `127.0.0.1`), so a test of its limit sends from one address;
  `sign-out` without a session answers 200, so the admin API looks for the session itself and
  keeps answering `admin_signed_out`; the admin's own wrapper that made a code row single-use
  is gone, since the library takes a code with one `DELETE ... RETURNING` (`consumeOne`); and
  the limiter needs `key` unique on both rate-limit tables (migration 0055, which empties them
  first: they hold nothing but counters of the last minute). Nobody is signed out by the
  upgrade. On 2026-12-13 it was run inside workerd with a local D1 database and every
  migration, not only under Bun: a sign-in by code, a wrong and a repeated code, five at once,
  both limits and a sign-out.
- `hono` is at 5.0.2, `jose` at 6.3.1 and `@polar-sh/sdk` at 1.6.0 since 2026-12-13, from
  4.13.23, 5.10.0 and 0.49.0, and the Polar SDK at 1.7.0 since 2026-12-17, which changed nothing
  the product calls. What moved with them, for the next upgrade. Hono 5 has no
  `c.req.routePath`: the admin's log lines read the pattern of the route with `routePath(c)`
  from `hono/route`. Its `c.req.query()` says that a name may be missing, and
  `DashboardResendRequest.query` says the same. It is ESM only. Jose 6 has no `KeyLike`: a key
  is a `CryptoKey`. The Polar SDK is a new one. Its client is `createPolar` from a dated
  entry, `@polar-sh/sdk/2026-10`, and it sends that date as the `Polar-Version` header
  (`POLAR_API_VERSION` in `constants/polar.ts`). The admin's own reads of Polar send the same
  header since that day: before, they sent none and followed whichever version was current.
  Every field is written as the API writes it (`external_customer_id`, `return_url`,
  `invoice_number`), a list answers with `items`, a time is text, and `timeout` is in seconds.
  The SDK also has a queue that sends usage events in the background, which a Worker cannot
  wait for, so the client is made with `eventQueue: null` and `events.ingest` sends at once.
  It brings no zod of its own any more, and the API Worker's bundle got about an eighth
  smaller (4.96 MB to 4.35 MB minified by Bun's bundler, which is close to the build's).
  `test/dashboard-billing-polar.test.ts` runs the real SDK against a fake network, which no
  test did before: the checkout, the portal, the invoices, the usage reports, the dated
  header and what a failure becomes. `test/dashboard-billing-workerd.test.ts` runs the same
  calls inside workerd, bundled, since the SDK is loaded on demand and the start check never
  reaches it.
  `scripts/billing-sync.ts` moved with it and was typechecked, not run: it needs the Polar
  token.
- **Polar removes a dated version of its API.** It keeps three at a time, one in development,
  the current one and a deprecated one, and moves them in the first week of January, April,
  July and October: the deprecated one is removed and answers 404 from then on, which the
  product shows as billing that cannot be reached. 2026-10 is the current one on 2026-12-13,
  becomes the deprecated one at the next move and is removed at the one after, around the
  first week of April 2027. Before that, move the entry of the SDK and `POLAR_API_VERSION`
  to the version that is current by then (2027-01 is in the SDK and still in development),
  read what it changes, and run the test above, which holds the two to each other. A request
  that names no version gets the current one, which becomes 2027-01 on 2027-01-11, so nothing
  that calls Polar may leave the header out: the SDK, the admin's reads and
  `scripts/billing-sync.ts` all send it.
- **The webhook endpoint has a version of its own.** Polar sends each event in the shape of the
  `api_version` set on the endpoint, not the client's. The one endpoint,
  `https://api.opensend.sh/webhooks/polar`, is on 2026-10 (checked on 2026-12-17), and it moves
  with `POLAR_API_VERSION`: `PATCH /v1/webhooks/endpoints/{id}` with `api_version`, which keeps
  its secret and applies to events made after it.
- `react-router` and `@react-router/dev` are at 8.5.4 and `vite` at 8.4.2 since 2026-12-13,
  from 7.18.7 and 6.3.5, and no page changed for it. Vite 8 reads the `paths` of a tsconfig by
  itself (`resolve.tsconfigPaths` in the three `vite.config.ts`), so `vite-tsconfig-paths` is
  gone. The nuqs adapter is the one for React Router 8 (`nuqs/adapters/react-router/v8`).
  Vite 8 types an environment value as text that may be missing, which the admin's
  `ADMIN_API_ORIGIN` now says. React Router 8 asks for Node 22.22 or newer, so `.nvmrc`
  names Node 24, the one the builds were tried on. How it was proven, for the next upgrade:
  the site was built on the old and on the new versions and all 1,504 files outside `assets`
  were compared, 682 the same byte for byte and the 822 pages the same but for their script
  tags and the names of asset files; six pages of the site and seven screens of the
  dashboard, the dashboard against the API in memory, were drawn in headless Chrome from both
  builds and compared pixel by pixel (the dashboard's within 16 pixels, the site's the same
  but for the moving pattern of a hero, which differs as much between two captures of one
  build); and the dev servers of the site and of the dashboard were opened. A first load of
  a cold dev server can still fail once to fetch a route module while Vite prepares its
  dependencies, and loads on the reload, as before.
- `react-day-picker` is at 10.0.3, `react-resizable-panels` at 4.27.3, `@xyflow/react` at
  13.1.0, `virtua` at 0.56.0 and `motion` at 15.0.2 since 2026-12-13, from 8.10.1, 2.1.7,
  12.12.0, 0.41.2 and 12.4.7, and no screen changed for it. What moved with them, for the next
  upgrade:
  - The calendar (`Calendar` in `packages/ui`). Version 10 names its parts anew
    (`month_caption`, `month_grid`, `weekdays`, `week`, `day` for a cell and `day_button` for
    the button in it) and puts what a day is (`selected`, `today`, `outside`, `disabled`) and
    `aria-selected` on the cell, so those classes reach the button through the cell. Its own
    arrows are off (`hideNavigation`), since the caption is ours, and `initialFocus` is
    `autoFocus`.
  - The panels (`ResizablePanelGroup` in `resizable.tsx`). Version 4 has a `Group`, a `Panel`
    and a `Separator`, an `orientation` where there was a `direction`, and reads a bare number
    as pixels, so the wrapper turns a number into a share of the group (`panelSize`) and a
    screen still writes 52 and 48. A group no longer saves by itself: the wrapper saves through
    `useDefaultLayout`, into the person's settings as before, only what a person moved, under
    the ids of the panels (`DASHBOARD_STUDIO_PANEL_IDS`). A split somebody had dragged before
    that day starts at its default once, because the old library kept it under ids React made
    up. A separator says what it is doing in `data-separator` (`hover`, `active`) and which way
    it lies in `aria-orientation`, and the classes of the handle read those. An arrow key moves
    a split by 5 points where it moved 10, and the library has no setting for it. `minPx`,
    `maxPx` and `solo` went, with the two helpers behind them: no screen used them.
  - The flow canvas (`FlowCanvas`). Version 13 ships its styles in a cascade layer, `xyflow`,
    so `globals.css` names the order of the layers first (`theme, base, xyflow, components,
    utilities`) and our utilities keep winning over it. It reads a bare number as pixels of
    room around a fitted flow, so the room is a share of the canvas (`FLOW_FIT_SIDE`), which
    gives the view it gave before. It follows the reader's colour scheme unless told
    otherwise, so the canvas is told `light` (`FLOW_COLOR_MODE`), as it always was, and takes
    every colour that shows from our tokens. And its stepped edge now rounds the corner under
    a step as much as the far one, so the edge is drawn by `flowEdgePath`
    (`packages/ui/lib/flow-edge-path.ts`, tested in `apps/admin/test/ui-flow-edge-path.test.ts`,
    the suite that sees `packages/ui`): a stem of `FLOW_EDGE_TURN`, a tight corner where a path
    leaves it (`FLOW_EDGE_SPLIT_RADIUS`) and a round one above the next step
    (`FLOW_EDGE_RADIUS`), smaller when the step is close.
  - `virtua` takes the room it keeps drawn beyond the view in pixels (`bufferSize`): three
    rows, as before.
  - motion 15 draws what starts at opacity 0 at 0.001 on the server and at first paint, so
    that a browser counts it as painted. The Markdown twins of the pages did not change.

  How it was proven: the site built on the old and on the new versions has the same 1,504
  files outside `assets`, three pages apart only in that opacity and in the order of one class
  list. Each part was drawn from both builds in headless Chrome, scrolled into view, and
  compared pixel by pixel: the calendar, the open date field, the panels and the site's flow
  figure are the same, the virtual grid differs as little as two captures of one build do,
  and the template studio, the broadcast studio, the metrics and the templates of the
  dashboard against the API in memory are the same. The flow editors are the same but for
  the fringe of an edge (single pixels, at most 13 levels of 255), since
  a straight edge is one line now where the old library wrote it in five pieces. And they
  were used: a day and the month arrows of the calendar, a drag of the studio's split, its
  reload and its arrow keys.
- The mail is rendered with `@react-email/render` 2.3.2 and its parts at their last versions
  (`body` 0.3.0, `button` 0.2.1, `code-block` 0.2.1 and the rest, in `apps/api/package.json`)
  since 2026-12-13. `@react-email/markdown` stays on 0.0.15: from 0.0.16 it stops escaping
  inline code, which would let HTML into a mail. What moved with them:
  - `Body` wraps everything in a full-width table and puts its style on that table's cell, so
    the dark rule of a design reaches the cell too (`DASHBOARD_DESIGN_BODY_SELECTOR`), and
    `designFromHtml` takes exactly that table off again (`unwrapBodyTable`), or every turn of a
    design to HTML and back would nest one more table.
  - `CodeBlock` writes each space of plain code as a no-break space and two invisible marks,
    which the text cleanup took for an invisible run, so it turns them into spaces first
    (`DASHBOARD_DESIGN_CODE_SPACE`).
  - render's `plainText` option is deprecated. The plain text is `toPlainText` of the rendered
    HTML, whose defaults skip the title and the preview and put each table cell on its own
    line, so only `span.cio` is left in `DASHBOARD_DESIGN_TEXT_SELECTORS`. The 378 texts of the
    starters are the same as before, byte for byte.
  - `Button` writes its padding as given plus the four longhands, which looks the same.
  - The package has a `workerd` export now, its edge build, where the Worker took the browser
    build before.
- `marked` 7.0.4 is a dependency of `apps/api` since 2026-12-23, at the version
  `@react-email/markdown` brings with it: `lib/dashboard/design-markdown.ts` measures a text with it
  before the block is drawn (The email API, Designs), so the two move together.
- `bun audit` named fifteen advisories on 2026-12-23. `defu` (6.1.5), `semver` (7.8.6 and 6.3.2),
  `source-map-js` (1.2.2), `yaml` (2.8.3), `picomatch` (4.0.7 for `unplugin` too) and `browserslist`
  (4.28.7, with the lists of browsers it reads) were raised in the lockfile and nothing else moved,
  each to the lowest version that is clean. Six are left, all in `domutils`: `htmlparser2` holds
  it below the version that is clean, that version does not fit the rest of what turns HTML into
  text, and nothing here calls the functions that were named.
- paraglide is at 3.5.1 since 2026-12-13, from 2.1.0. Both `compile()` calls in
  `packages/messages/scripts/compile.ts` pass `includeEslintDisableComment: false` and
  `emitReadme: false`, so its output carries no comment and no README.
- TypeScript is there in two versions since 2026-12-13. Every typecheck runs TypeScript 7.0.2,
  the compiler written in Go, as `node_modules/@typescript/native/bin/tsc` (`"@typescript/native":
  "npm:typescript@7.0.2"` at the root, in place of the preview `tsgo`). The `typecheck` script
  of each project and the push hook call it by that path, because `node_modules/.bin/tsc` may be
  either version. `typescript` itself is 6.0.3 everywhere, for the tools that read code through
  the compiler's JavaScript API, which version 7 does not have: the comment tool, the message
  check, the Worker separation check and dts-bundle-generator, which takes a TypeScript below 7.
  The wrapper package `@typescript/typescript6` does not work under Bun: its own
  `npm:typescript@^6` resolves to the wrapper itself, which then exports nothing. Run a typecheck
  from the root of the repository (`git rev-parse --show-toplevel`), or the two spellings of its
  path on this Mac read as two files (TS1149).
  - dts-bundle-generator 10.0.0 has no `--export-referenced-types`: it leaves referenced types
    unexported by itself, and the SDK's bundle is the same as 1.4.0's, byte for byte.
  - `packages/sdk/tsconfig.json` has no `baseUrl`, which version 7 dropped. Its `paths` were
    relative already.
  - `@types/node` is 24 in the apps and the internal packages, and 20 in the published SDK and
    CLI, which support Node.js from 20.3. prettier-plugin-tailwindcss is at 0.8.1.
- Bun is at 1.4.5 since 2026-12-13, from 1.3.14: `packageManager` at the root and the two
  stages of the server's `Dockerfile` (`oven/bun:1.4.5` and `1.4.5-slim`). It reads the same
  `bun.lock` as 1.3.14 without a change, so a build on either version installs the same
  packages. The vendored `packages/sdk` names 1.4.5 in its own `packageManager` line too since
  2026-12-15, at the owner's request. The line changes no build and no lockfile.
- oxlint is at 1.97.0 since 2026-12-13, from 1.80.0, in the hooks, `bun run lint`, the
  house-lint hook of Claude Code and every page that names the command. The `house/` plugin
  loads in it unchanged. Its new findings were three: two `react(purity)` (the footer reads the
  year once when its module loads, and the calendar keeps the current year in state) and one
  `no-accumulating-spread` (`startsOf` in `pixel-glyphs.ts` pushes into its array).
- Since React Router 7.18, `react-router typegen` loads each app's `vite.config.ts` as a
  production build does. The three configs refuse to start without their envless values, except
  for `typegen` (`typegenOnly`), which reads none of them and which the push hook runs with no
  envless.

## Checks

`.husky/pre-commit` runs the first three lines, `.husky/commit-msg` the fourth and `.husky/pre-push`
the rest, in this order. The push hook runs the git rules, the lint (in the background), the
comment check and the split check on every push, and each other line only when the push touches
what it covers. A change to `bun.lock`, the root `package.json` or `tsconfig.json`, or
`packages/tsconfig` runs them all.

```bash
cd scripts && bun git-rules/index.ts branch
cd scripts && bun comments/index.ts --staged
bunx oxlint@1.97.0 --deny-warnings
cd scripts && bun git-rules/index.ts commit-msg <the message file>
cd scripts && bun git-rules/index.ts push --refs <refs> --shas <commits> --remote <remote>
cd scripts && bun comments/index.ts --all --check
bun run separation:check
cd scripts && bun test worker-separation admin-smoke
cd apps/api && bun run typecheck
cd packages/opensend && bun run typecheck
cd packages/cli && bun run typecheck
cd apps/api && bun run test
cd apps/web && bun ../../packages/app/scripts/generate-route-stubs.ts --check
cd apps/dashboard && bun ../../packages/app/scripts/generate-route-stubs.ts --check
cd apps/web && bun ../../packages/app/scripts/prerender-paths.ts --check
cd apps/web && bun ../../packages/messages/scripts/compile.ts && bunx react-router typegen && bun run typecheck
cd apps/dashboard && bunx react-router typegen && bun run typecheck
cd apps/admin && bun ../../packages/messages/scripts/compile.ts && bun run typecheck && bun run test
cd scripts && bun test git-rules
bun scripts/messages/index.ts
cd scripts && bun test messages
bun install --frozen-lockfile --dry-run --ignore-scripts
```

The two route checks say whether the route files of `apps/web` and `apps/dashboard` are current,
and `prerender-paths.ts --check` whether the list of pages the build renders is, which also checks
every blog post, the templates and the changelog.
`bun run separation:check` is the split check (`docs/admin.md`): it builds every Worker as a dry
run, compares each bundle with the imports it walked, and starts each Worker in workerd with no
binding, so a Worker that Cloudflare would refuse because it throws when it starts fails here first
(Hosting, What ships it). The push hook runs it on every push and every `deploy` script runs it
before anything ships, and `cd scripts && bun test worker-separation` holds it to its fixtures,
among them one Worker that starts and two that throw at their top level.

`bun scripts/messages/index.ts` is the check of rule 7, since 2026-12-12. It fails while a key of
`en.json` is read by no code, and while a file in `packages/app/components/dashboard` holds bare
English in its JSX text, in a string child or in a copy prop (`label`, `title`, `placeholder`,
`aria-label`, a name that ends in `Label` or `Description`, and the like). A key counts as read
when it is written in quotes in any source file under `apps`, `packages`, `scripts` or `lint`, or
when a template begins with its start, as `` m[`demo.rows.${count}`] `` does for `demo.rows.one`
in the check's tests (no key of the product is built that way today). Bare English is a word of two
letters or more that is not a MIME type. It takes about a second, the push hook runs it whenever
`apps/`, `packages/` or `scripts/messages/` changes, and `cd scripts && bun test messages` holds
it to its fixtures.

No hook runs these. The inventory check says whether the catalog's inventory is current, the SDK
runs need their languages, and of the tests of the scripts the push hook runs only those of
`git-rules`, `worker-separation`, `admin-smoke` and `messages`, when their folders change:

```bash
cd apps/server && bun run test && bun run typecheck
cd apps/web && bun ../../packages/app/scripts/generate-design-system-inventory.ts --check
cd apps/api && bun run sdk:python
cd apps/api && bun run sdk:ruby
cd apps/api && bun run sdk:go
cd apps/api && bun run sdk:php
cd scripts && bun test
node_modules/@typescript/native/bin/tsc --noEmit -p scripts/tsconfig.json
```

`sdk:python` runs the Python SDK's unit tests and its end-to-end run and needs Python 3.11 or
newer; the release check runs it for a Python release. `sdk:ruby` does the same for the Ruby SDK
and needs Ruby 3.3 or newer; the release check runs it for a Ruby release. `sdk:go` does the same
for the Go SDK, with `gofmt` and `go vet` too, and needs Go 1.26 or newer; the release check runs
it for a Go release. `sdk:php` does the same for the PHP SDK and needs PHP 8.2 or newer with its
curl extension; the release check runs it for a PHP release. `bun test` in `scripts` runs the
tests of the scripts, the comment tool, the
deploy guard and the git rules among them, and the `tsc` line typechecks them from the root of
the repository. `scripts/tsconfig.json` maps the SDK's own `@/` prefixes and `@repo/api` as the
web app's does, because a script that reaches the API reaches `packages/sdk` too, and no hook
runs that typecheck. `bun run test` in `apps/api` already holds the
generated files of the seven SDKs in other languages to the method list (`test/sdk-languages.test.ts`), and needs
none of the seven languages: the generator writes Go as `gofmt` would. One test runs Python when
`python3` is there and is skipped when it is not: the signature check that the guide to connecting
other tools prints for a step that runs code (`test/docs-connections.test.ts`).

Every one of them is at zero, so a type error or a lint finding you see is yours. The API
typecheck covers its tests and its scripts, and the web one covers `packages/app` and what it
imports. `packages/opensend` is held to the house lint rules like every other package.

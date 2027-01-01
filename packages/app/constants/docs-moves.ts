import {
  DOCS_BASH,
  DOCS_KEY_ENV,
  DOCS_TS,
  docsCode,
  docsList,
  docsSamples,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_HOOK_TIMEOUT_SECONDS, DOCS_RETRY_WAITS } from '@/constants/docs-deliveries'
import { DOCS_MOVES } from '@/constants/docs-moves.generated'
import type { DocsCodeBlock, DocsSection } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_SCHEDULE_MAX_MS,
} from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_IMAGES_PER_SAVE } from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
} from '@repo/api/constants/dashboard-key-requests'
import {
  DASHBOARD_WEBHOOK_DELIVERY_HEADER,
  DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
} from '@repo/api/constants/dashboard-webhooks'
import {
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
} from '@repo/api/constants/product-config'
import { CODE_SAMPLE_LANGUAGES } from '@repo/ui/constants/code-samples'

export const DOCS_MOVE_READ_ON: string = '22 December 2026'

export const DOCS_MOVE_SHARED_FILE: string = 'move.mjs'

export const DOCS_MOVE_FILE_RUN: string =
  "node suppressions-csv.mjs bounces.csv\nnode suppressions-csv.mjs complaints.csv 'Email Address'"

export const DOCS_MOVE_DAY_MS: number = 86_400_000

export const DOCS_MOVE_A_MINUTE: number =
  (DASHBOARD_KEY_REQUESTS_LIMIT * 60) / DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS

export const docsMoveFile = (file: string): DocsCodeBlock => ({
  ...docsCode(DOCS_TS, DOCS_MOVES[file] ?? '', file),
  fold: true,
})

export const docsMoveRun = (...files: string[]): DocsCodeBlock =>
  docsCode(DOCS_BASH, files.map((file) => `node ${file}`).join('\n'))

const bothOf = (name: string): DocsBlock =>
  docsSamples([
    { language: CODE_SAMPLE_LANGUAGES.TYPESCRIPT, code: DOCS_MOVES[`${name}.mjs`] ?? '' },
    { language: CODE_SAMPLE_LANGUAGES.PYTHON, code: DOCS_MOVES[`${name}.py`] ?? '' },
  ])

const beforeAndAfter = (
  there: string,
  before: string,
  here: string,
  after: string,
): DocsBlock[] => [docsText(there), bothOf(before), docsText(here), bothOf(after)]

export const docsMoveCall = (source: string, before: string): DocsBlock[] =>
  beforeAndAfter(`One email with ${source}:`, before, 'And the same email here:', 'after')

export const docsMoveCalls = (source: string, before: string, after: string): DocsBlock[] =>
  beforeAndAfter(
    `A person, an event and an email with ${source}:`,
    before,
    'And the same three here:',
    after,
  )

export const DOCS_MOVE_LANGUAGES: string =
  'The fields have the same names in <ruby>Ruby</ruby>, <go>Go</go>, <php>PHP</php>, <laravel>Laravel</laravel>, <java>Java</java>, <dotnet>.NET</dotnet> and <rust>Rust</rust>, and <quickstarts>Quickstarts</quickstarts> has a page for each framework.'

export const DOCS_MOVE_BARE_ADDRESSES: string =
  '`to`, `cc`, `bcc` and `replyTo` take addresses alone. `Ada <ada@example.com>` is refused there, and only `from` may carry a name.'

export const DOCS_MOVE_RECIPIENTS: string = `\`to\`, \`cc\` and \`bcc\`: addresses alone, ${DASHBOARD_RECIPIENTS_MAX} together in one email`

export const DOCS_MOVE_FROM: string = '`from`, as one text: `Acme <billing@mail.example.com>`'

export const DOCS_MOVE_REPLY_TO: string = '`replyTo`, one address without a name'

export const DOCS_MOVE_BATCH: string = `One email. Up to ${DASHBOARD_BATCH_MAX} go in one request with \`emails.batch\``

export const DOCS_MOVE_ATTACHMENTS: string = `\`attachments\`, up to ${DASHBOARD_ATTACHMENTS_MAX}: \`filename\`, \`contentType\` and \`content\` in Base64, or \`path\`, an \`https\` address`

export const DOCS_MOVE_INLINE: string =
  '`contentId` on the attachment, shown in the HTML with `cid:`'

export const DOCS_MOVE_HEADERS: string = `\`headers\`, up to ${DASHBOARD_EMAIL_HEADERS_MAX}`

export const DOCS_MOVE_TAGS: string = `\`tags\`, up to ${DASHBOARD_EMAIL_TAGS_MAX}: a name and a value, such as \`{ "kind": "receipt" }\`. Letters, digits, \`_\` and \`-\``

export const DOCS_MOVE_SCHEDULED: string = `\`scheduledAt\`, a time with its offset such as \`2026-12-24T09:00:00Z\`, up to ${DASHBOARD_SCHEDULE_MAX_MS / DOCS_MOVE_DAY_MS} days ahead`

export const DOCS_MOVE_CANCEL: string =
  '`emails.cancel`, or `emails.update` for another time, with the id of the email'

export const DOCS_MOVE_TRACKING: string =
  'Two switches on each domain, `openTracking` and `clickTracking`'

export const DOCS_MOVE_TEST_KEY: string = 'A test key: <sandbox>Test emails</sandbox>'

export const DOCS_MOVE_VARIABLES: string =
  '`template.variables`: a text or a number for each name, and no lists or objects'

export const docsMoveFields = (source: string, call: string, ...rows: string[][]): DocsBlock =>
  docsTable(`The fields of ${call} and what they are called here`, [`At ${source}`, 'Here'], rows)

export const DOCS_MOVE_LIVE_KEY: string =
  'Give them a live key of this workspace with full access, because a test key keeps its data apart.'

export const DOCS_MOVE_AGAIN: string =
  'Run a script again whenever you like. What is here already stays as it is, and what is new is added. Run each once before the switch, and once after it for whoever left in between.'

export const DOCS_MOVE_BY_NAME: string =
  'A script finds a topic or an audience by its name, so rename one after the last run.'

export const DOCS_MOVE_PACE: string = `Each address or person takes a request or two, and a workspace makes ${DASHBOARD_KEY_REQUESTS_LIMIT} requests in any ${DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS} seconds at most, so a script brings up to ${DOCS_MOVE_A_MINUTE} a minute and waits by itself. On a server of your own, the service it sends through can take addresses more slowly, and a script waits for that too. Contacts and requests count toward your plan: <limits>Limits</limits> has the numbers.`

export const DOCS_MOVE_SERVER: string =
  'On a server of your own, broadcasts, opens and clicks, and received mail depend on the service it sends through. <selfHostingChoose>Choose how it sends</selfHostingChoose> sets the services side by side.'

export const DOCS_MOVE_LEFT_OUT: string =
  'An address that is not one, such as `ada@@example.com`, is printed and left out.'

export const DOCS_MOVE_AUTOMATIONS: string =
  'A new contact fires `contact.created`. Publish an automation that starts on it after the people are over, or it starts for everybody you bring.'

export const docsMoveInstall = (keys: string[] = []): DocsCodeBlock =>
  docsCode(
    DOCS_BASH,
    [
      `npm install ${PRODUCT_PACKAGE}`,
      `export ${DOCS_KEY_ENV}=${PRODUCT_KEY_PREFIX}...`,
      ...keys.map((key) => `export ${key}`),
    ].join('\n'),
  )

export const docsMoveData = (source: string, keys: string[], ...extra: string[]): DocsSection => ({
  id: 'data',
  title: 'Bring the data over',
  blocks: [
    docsText(
      `The scripts on this page read ${source} with its own API and write here with the SDK. They need Node.js 20.3 or later, the package and a key for each side. ${DOCS_MOVE_LIVE_KEY}`,
    ),
    docsMoveInstall(keys),
    docsText(`Save this file as \`${DOCS_MOVE_SHARED_FILE}\`. Every script below imports it.`),
    docsMoveFile(DOCS_MOVE_SHARED_FILE),
    docsList(
      `Nothing is changed or deleted at ${source}: the scripts only read there.`,
      DOCS_MOVE_AGAIN,
      'Somebody who unsubscribed here is never subscribed again by a script.',
      DOCS_MOVE_BY_NAME,
      DOCS_MOVE_LEFT_OUT,
      DOCS_MOVE_PACE,
      DOCS_MOVE_AUTOMATIONS,
      ...extra,
    ),
  ],
})

export const DOCS_MOVE_DRAFTS: string =
  'Each one arrives as a draft under its own name. The script prints its alias, which is how you send it, and after `look at` every tag it could not turn into a variable. Look through each draft in the <templates>editor</templates>, then publish it. A template that is not published is refused with `template_missing`.'

export const DOCS_MOVE_SLOTS: string =
  'A variable here is one name of letters, digits and `_`, so `{{user.firstName}}` becomes `{{user_firstName}}`. Give its value under that name.'

export const DOCS_MOVE_LOGIC: string =
  'There are no conditions and no loops. Make one template for each case, or build a list, such as the lines of an order, in your code and send it as `html`. <reactEmail>React Email</reactEmail> is one way to write it.'

export const DOCS_MOVE_ESCAPED: string =
  'A value is always escaped in the HTML, so a value cannot bring markup of its own.'

export const DOCS_MOVE_MISSING_VALUE: string =
  'An email without a value for a variable is refused with `template_variable_missing`. Give the variable a default where it may be missing, an empty one too.'

export const DOCS_MOVE_IMAGES: string = `Images on a public \`https\` address, up to ${DASHBOARD_IMAGES_PER_SAVE} in one template, are copied to our storage after the draft is saved, so they go on showing when the old account is closed.`

export const docsMoveEvents = (source: string, ...rows: string[][]): DocsBlock =>
  docsTable(`The events of ${source} and what they are called here`, [`At ${source}`, 'Here', 'Note'], rows)

export const docsMoveWebhooks = (
  source: string,
  events: DocsBlock,
  ...differences: string[]
): DocsSection => ({
  id: 'webhooks',
  title: 'Move the webhooks',
  blocks: [
    docsText(
      `Add an endpoint under <dashboardWebhooks>Webhooks</dashboardWebhooks> with an address of its own, beside the one ${source} posts to. While both services send, each posts to its own.`,
    ),
    events,
    docsList(
      ...differences,
      `The \`${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}\` header signs the raw body with the secret of the endpoint. \`verifyWebhook\` in the SDK checks it and gives the event.`,
      `Answer with any \`2xx\` status within ${DOCS_HOOK_TIMEOUT_SECONDS} seconds. Anything else is tried again after ${DOCS_RETRY_WAITS}, with the same \`${DASHBOARD_WEBHOOK_DELIVERY_HEADER}\` header each time.`,
    ),
    docsText(
      '<webhooks>Webhooks</webhooks> has a handler to copy, every event and the check by hand.',
    ),
  ],
})

export const DOCS_MOVE_RECEIVED: string =
  'Mail to any address on a domain is kept here as a received email, and your endpoint gets `email.received` with its id and the list of its files. `inbound.get` answers the text and the HTML, and `inbound.attachments` a link to each file. For an address your team answers, such as `support@`, make an <inboxes>inbox</inboxes>: it groups the emails into threads.'

export const DOCS_MOVE_MX: string =
  'The `MX` record of a host says who takes its mail, so receiving moves in one step. Change it when your code reads the new event.'

export const docsMoveDomain = (source: string, ...blocks: DocsBlock[]): DocsSection => ({
  id: 'domain',
  title: 'Move the domain',
  blocks: [
    docsText(
      `A domain can be verified in two places at once. Its records here have hosts of their own, so they stand beside those of ${source}, and mail goes on leaving from there until your code calls this API.`,
    ),
    docsSteps(
      'Add the domain under <dashboardDomains>Domains</dashboardDomains> and publish the records it shows, beside the ones you have.',
      'Verify it. It turns `verified` when the records for sending are found.',
      'Change your code. From then on mail from that domain leaves from here.',
      `Take the records of ${source} out once nothing is sent from there any more.`,
    ),
    ...blocks,
  ],
})

export const DOCS_MOVE_DMARC: string =
  'A domain has one `_dmarc` record. Keep the one you have: it holds for every service that signs with your domain.'

export const DOCS_MOVE_SPF: string =
  'A host has one `TXT` record that starts with `v=spf1`. Where one of ours goes beside one of theirs on the same host, put both `include` parts in one record.'

export const docsMoveOrder = (...steps: string[]): DocsSection => ({
  id: 'order',
  title: 'The order of a move',
  blocks: [docsSteps(...steps)],
})

export const docsMoveSources = (source: string, ...items: string[]): DocsSection => ({
  id: 'sources',
  title: 'Where this comes from',
  blocks: [
    docsText(
      `What this page says about ${source} was read in its own documentation on ${DOCS_MOVE_READ_ON}. Every script was run on the answers printed there, and every call was made with the libraries of that day.`,
    ),
    docsList(...items),
    docsText(
      `${source} is a trademark of its owner. ${PRODUCT_NAME} is an independent project, and the two are not connected.`,
    ),
  ],
})

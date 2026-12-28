import {
  DOCS_API_URL,
  DOCS_KEY_ENV,
  DOCS_URL_ENV,
  docsList,
  docsTable,
  docsText,
  docsView,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  DASHBOARD_PAGE_SIZE,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_SEARCH_MAX,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_VERSIONS_PAGE,
  DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '@repo/api/constants/dashboard-emails'
import { PRODUCT_KEY_PREFIX, PRODUCT_SITE_URL } from '@repo/api/constants/product-config'
import { DASHBOARD_ID_PREFIXES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_INBOUND_FILE_ID_PREFIX } from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_PROPERTY_ID_PREFIX } from '@repo/api/constants/dashboard-people'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { DocsPage } from '@/types/interfaces/docs'
import { DOCS_SAMPLE_EMAILS_LIST } from '@/constants/docs-samples/emails.generated'

export const DOCS_ID_PREFIX_ROWS: string[][] = [
  ['Email', DASHBOARD_ID_PREFIXES.EMAIL],
  ['Received email', DASHBOARD_ID_PREFIXES.INBOUND],
  ['File of a received email', DASHBOARD_INBOUND_FILE_ID_PREFIX],
  ['Inbox', DASHBOARD_ID_PREFIXES.INBOX],
  ['Thread', DASHBOARD_ID_PREFIXES.THREAD],
  ['Draft', DASHBOARD_ID_PREFIXES.DRAFT],
  ['Label of an inbox', DASHBOARD_ID_PREFIXES.LABEL],
  ['Note on a thread', DASHBOARD_ID_PREFIXES.NOTE],
  ['Domain', DASHBOARD_ID_PREFIXES.DOMAIN],
  ['Template', DASHBOARD_ID_PREFIXES.TEMPLATE],
  ['Image', DASHBOARD_ID_PREFIXES.IMAGE],
  ['Broadcast', DASHBOARD_ID_PREFIXES.BROADCAST],
  ['Audience', DASHBOARD_ID_PREFIXES.AUDIENCE],
  ['Contact', DASHBOARD_ID_PREFIXES.CONTACT],
  ['Contact property', DASHBOARD_PROPERTY_ID_PREFIX],
  ['Topic', DASHBOARD_ID_PREFIXES.TOPIC],
  ['Automation', DASHBOARD_ID_PREFIXES.AUTOMATION],
  ['Run', DASHBOARD_ID_PREFIXES.RUN],
  ['Webhook', DASHBOARD_ID_PREFIXES.WEBHOOK],
  ['Event', DASHBOARD_ID_PREFIXES.EVENT],
  ['Receipt of an event you sent', DASHBOARD_ID_PREFIXES.RECEIPT],
  ['API key', DASHBOARD_ID_PREFIXES.API_KEY],
  ['Import', DASHBOARD_ID_PREFIXES.IMPORT],
  ['Log entry', DASHBOARD_ID_PREFIXES.LOG],
  ['Member', DASHBOARD_ID_PREFIXES.MEMBER],
  ['Workspace', DASHBOARD_ID_PREFIXES.WORKSPACE],
  ['Request', DASHBOARD_ID_PREFIXES.REQUEST],
].map(([what = '', prefix = '']) => [what, `\`${prefix}_\``])

export const DOCS_PAGE_API: DocsPage = {
  ...DOCS_HEADS.API,
  sections: [
    {
      id: 'requests',
      title: 'Requests',
      blocks: [
        docsText(
          `Every method is one HTTP request to the API, under \`${API_PATHS.DASHBOARD}\`. The examples write the address as \`$${DOCS_URL_ENV}\`, which is \`${DOCS_API_URL}\` on our cloud, and the key as \`$${DOCS_KEY_ENV}\`.`,
        ),
        docsText(
          `Send the key in the \`Authorization\` header, as \`Bearer ${PRODUCT_KEY_PREFIX}...\`. <authentication>Authentication</authentication> explains keys and what each may do. A client written for any 1.x version of the API keeps working.`,
        ),
        docsList(
          'A `GET` or `DELETE` takes its input in the query string.',
          'A `POST` or `PATCH` takes its input as a JSON object in the body, with `Content-Type: application/json`. Anything else is refused with `body_invalid`.',
          'A value in braces in a path, such as `{id}`, is part of the address.',
        ),
        docsExample(DOCS_SAMPLE_EMAILS_LIST),
      ],
    },
    {
      id: 'answers',
      title: 'Answers',
      blocks: [
        docsText(
          'An answer is JSON. Everything the API keeps, such as an email or a domain, says what it is in `object` and carries an `id`. A list says `list` in `object` and holds its items in `data`, and `templates.render` and `workspace.create` answer without `object`. A time is an ISO 8601 string in UTC. A field that has no value is `null` rather than left out. The reference marks the few that can be absent as optional.',
        ),
        docsTable(
          'The start of an id says what it names',
          ['Thing', 'Id starts with'],
          DOCS_ID_PREFIX_ROWS,
        ),
        docsText(
          'A failed request answers with a `4xx` or `5xx` status and an `error` object. <errors>Errors</errors> lists every code.',
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Lists and pages',
      blocks: [
        docsText(
          `A method that lists things answers with one page of them, newest first. \`limit\` is how many you get, from 1 to ${DASHBOARD_PAGE_SIZE_MAX}, and ${DASHBOARD_PAGE_SIZE} when you leave it out. \`automations.versions\` takes the same and gives ${DASHBOARD_AUTOMATION_VERSIONS_PAGE} without it, but a page holds ${DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX} at most, since one version can be a megabyte: \`hasMore\` says when to ask again. \`offset\` is how many to skip. \`q\` keeps only what contains a text of up to ${DASHBOARD_SEARCH_MAX} characters.`,
        ),
        docsAnswer(DOCS_SAMPLE_EMAILS_LIST),
        docsText(
          '`total` is how many there are in all, and `hasMore` says whether another page follows. To read everything, raise `offset` by `limit` until `hasMore` is `false`.',
        ),
        docsText(
          'Some lists take a period: `range` is `today`, `week`, `month`, `year`, `all` or `custom`, and `custom` needs `from` and `to` as dates. Most lists also take `after` or `before`, the id of the last or the first item you have, which reads a long list without skipping or repeating an item when it changes meanwhile. The suppression list pages with `cursor` and `next` instead, explained in <suppressions>Suppressions</suppressions>, and the starters of templates and the versions of templates and of automations page with `limit` and `offset` alone. The emails of a thread come oldest first, and a page holds 50 at most, since each has its text and its HTML.',
        ),
      ],
    },
    {
      id: 'idempotency',
      title: 'Safe retries',
      blocks: [
        docsText(
          `A read can always be repeated. To repeat a send safely, give it a key of your own in the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header: a repeat with the same key answers with the first result and sends nothing. <sending>Sending email</sending> has the rules.`,
        ),
      ],
    },
    {
      id: 'request-ids',
      title: 'Request ids',
      blocks: [
        docsText(
          `Every answer has a \`${DASHBOARD_REQUEST_ID_HEADER}\` header, and an error repeats it as \`requestId\`. Send the header yourself, as up to 64 letters, digits, \`_\` or \`-\`, and your value is used. Quote it when you report a problem: it finds the request in the server logs.`,
        ),
        docsText(
          'Requests made with a key are also kept as <refLogs>log entries</refLogs>, with the path, the status and how long each took.',
        ),
      ],
    },
    {
      id: 'machine',
      title: 'For tools',
      blocks: [
        docsList(
          `\`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is the whole API as an OpenAPI document. It needs no key. Each operation links its page in these docs (\`externalDocs\`), and names its SDK call (\`x-sdk\`), its MCP tool (\`x-tool\`) and its command (\`x-command\`) when it has one. It also names the scope a key needs (\`x-scope\`) and what the call does to your data (\`x-effect\`).`,
          `\`${PRODUCT_SITE_URL}${APP_PATHS.API_CATALOG}\` names that document, the API, the MCP server and the status page of our cloud, for a program that knows only the domain. The format is RFC 9727.`,
          `\`GET ${API_PATHS.DASHBOARD_HEALTH}\` answers when the API is up. It needs no key.`,
          'The <refMethods>method catalog</refMethods> lists every method with its schemas. It needs a key.',
        ),
        docsText(
          'This reference, the OpenAPI document, the SDK, the command line and the MCP tools are all written from the same list of methods, so they cannot disagree.',
        ),
      ],
    },
    {
      id: 'resources',
      title: 'Resources',
      blocks: [docsView(DOCS_VIEWS.RESOURCES)],
    },
  ],
}

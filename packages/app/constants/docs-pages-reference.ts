import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_PACKAGE,
  DOCS_SETUP_SDK,
  DOCS_TS,
  DOCS_URL_ENV,
  DOCS_VIEWS,
  docsAnswer,
  docsCode,
  docsExample,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsView,
} from '@/constants/docs'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_MCP_BATCH_MAX,
  DASHBOARD_MCP_BATCH_VERSIONS,
  DASHBOARD_MCP_CHECK_KEY,
  DASHBOARD_MCP_DOCS_KEY,
  DASHBOARD_MCP_EFFECT_KEY,
  DASHBOARD_MCP_HTTP_KEY,
  DASHBOARD_MCP_METHOD_KEY,
  DASHBOARD_MCP_VERSIONS,
  DASHBOARD_NAME_MAX,
  DASHBOARD_PAGE_SIZE,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_SEARCH_MAX,
  DASHBOARD_TEXT_MAX,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_IDEMPOTENCY_HEADER,
} from '@repo/api/constants/dashboard-emails'
import {
  PRODUCT_ENV_PREFIX,
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
} from '@repo/api/constants/product-config'
import { DOCS_HOOK_TIMEOUT_SECONDS, DOCS_RETRY_TRIES } from '@/constants/docs-pages-guides'
import { DASHBOARD_HTTP_METHODS, DASHBOARD_ID_PREFIXES } from '@repo/api/constants/dashboard-sets'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
import type { DocsPage } from '@/types/interfaces/docs'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { docsCliNotOut } from '@/constants/docs-pages-cli'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'

const numbered = (value: number): string => value.toLocaleString('en-US')

const errorNamed = (code: string) => DOCS_INDEX.errors.find((error) => error.code === code)

export const DOCS_ERROR_BODY: string = JSON.stringify(
  {
    error: {
      type: errorNamed('domain_taken')?.type ?? '',
      code: 'domain_taken',
      message: errorNamed('domain_taken')?.message ?? '',
      requestId: 'req_5f2c81d09ab3',
    },
  },
  null,
  2,
)

export const DOCS_MCP_SIGN_IN_COMMAND: string = `claude mcp add --transport http ${DOCS_INDEX.cli.bin} ${DOCS_API_URL}${API_PATHS.DASHBOARD_MCP}`

export const DOCS_MCP_SIGN_IN_CONFIG: string = JSON.stringify(
  { mcpServers: { [DOCS_INDEX.cli.bin]: { url: `${DOCS_API_URL}${API_PATHS.DASHBOARD_MCP}` } } },
  null,
  2,
)

export const DOCS_MCP_CONFIG: string = JSON.stringify(
  {
    mcpServers: {
      [DOCS_CLIENT]: {
        type: 'http',
        url: `${DOCS_API_URL}${API_PATHS.DASHBOARD_MCP}`,
        headers: { Authorization: `Bearer ${PRODUCT_KEY_PREFIX}...` },
      },
    },
  },
  null,
  2,
)

export const DOCS_ID_PREFIX_ROWS: string[][] = [
  ['Email', DASHBOARD_ID_PREFIXES.EMAIL],
  ['Received email', DASHBOARD_ID_PREFIXES.INBOUND],
  ['Domain', DASHBOARD_ID_PREFIXES.DOMAIN],
  ['Template', DASHBOARD_ID_PREFIXES.TEMPLATE],
  ['Broadcast', DASHBOARD_ID_PREFIXES.BROADCAST],
  ['Audience', DASHBOARD_ID_PREFIXES.AUDIENCE],
  ['Contact', DASHBOARD_ID_PREFIXES.CONTACT],
  ['Automation', DASHBOARD_ID_PREFIXES.AUTOMATION],
  ['Webhook', DASHBOARD_ID_PREFIXES.WEBHOOK],
  ['Webhook event', DASHBOARD_ID_PREFIXES.EVENT],
  ['API key', DASHBOARD_ID_PREFIXES.API_KEY],
  ['Log entry', DASHBOARD_ID_PREFIXES.LOG],
  ['Member', DASHBOARD_ID_PREFIXES.MEMBER],
  ['Workspace', DASHBOARD_ID_PREFIXES.WORKSPACE],
  ['Request', DASHBOARD_ID_PREFIXES.REQUEST],
].map(([what = '', prefix = '']) => [what, `\`${prefix}_\``])

export const DOCS_PAGE_API: DocsPage = {
  slug: 'api',
  title: 'API reference',
  lede: 'Every method of the API, with its parameters, its answer and an example that was run before it was printed.',
  sections: [
    {
      id: 'requests',
      title: 'Requests',
      blocks: [
        docsText(
          `Every method is one HTTP request to the API, under \`${API_PATHS.DASHBOARD}\`. The examples write the address as \`$${DOCS_URL_ENV}\`, which is \`${DOCS_API_URL}\` on our cloud, and the key as \`$${DOCS_KEY_ENV}\`.`,
        ),
        docsList(
          'A `GET` or `DELETE` takes its input in the query string.',
          'A `POST` or `PATCH` takes its input as a JSON object in the body, with `Content-Type: application/json`. Anything else is refused with `body_invalid`.',
          'A value in braces in a path, such as `{id}`, is part of the address.',
        ),
        docsExample('emails.list'),
      ],
    },
    {
      id: 'answers',
      title: 'Answers',
      blocks: [
        docsText(
          'An answer is JSON. Every object says what it is in `object` and carries an `id`. A time is an ISO 8601 string in UTC. A field that has no value is `null` rather than left out. The reference marks the few that can be absent as optional.',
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
          `A method that lists things answers with one page of them, newest first. \`limit\` is how many you get, from 1 to ${DASHBOARD_PAGE_SIZE_MAX}, and ${DASHBOARD_PAGE_SIZE} when you leave it out. \`offset\` is how many to skip. \`q\` keeps only what contains a text of up to ${DASHBOARD_SEARCH_MAX} characters.`,
        ),
        docsAnswer('emails.list'),
        docsText(
          '`total` is how many there are in all, and `hasMore` says whether another page follows. To read everything, raise `offset` by `limit` until `hasMore` is `false`.',
        ),
        docsText(
          'Some lists take a period: `range` is `today`, `week`, `month`, `year`, `all` or `custom`, and `custom` needs `from` and `to` as dates. Most lists also take `after` or `before`, the id of the last or the first item you have, which reads a long list without skipping or repeating an item when it changes meanwhile. The suppression list pages with `cursor` and `next` instead, explained in <suppressions>Suppressions</suppressions>, and the versions and the starters of templates page with `offset` alone.',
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
          `Every answer has a \`${DASHBOARD_REQUEST_ID_HEADER}\` header, and an error repeats it as \`requestId\`. Send the header yourself and your value is used. Quote it when you report a problem: it finds the request in the server logs.`,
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
          `\`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is the whole API as an OpenAPI document. It needs no key. Each operation links its page in these docs (\`externalDocs\`), and names its SDK call (\`x-sdk\`), its MCP tool (\`x-tool\`) and its command (\`x-command\`) when it has one.`,
          `\`GET ${API_PATHS.DASHBOARD_HEALTH}\` answers when the API is up. It needs no key.`,
          'The <refMethods>method catalog</refMethods> lists every method with its schemas, as the API itself.',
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

const sdkInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
    ? [
        docsCode(DOCS_BASH, `npm install ${DOCS_PACKAGE}`),
        docsText(
          `\`bun add ${DOCS_PACKAGE}\`, \`pnpm add ${DOCS_PACKAGE}\` and \`deno add npm:${DOCS_PACKAGE}\` work the same way.`,
        ),
      ]
    : [
        docsNote(
          `The package is not on npm yet. It will install as \`${DOCS_PACKAGE}\`, and <changelogSdk>its changelog</changelogSdk> says when it is out.`,
        ),
      ]

export const DOCS_PAGE_SDK: DocsPage = {
  slug: 'sdk',
  title: 'SDK',
  lede: 'The API as a typed TypeScript client: every method a key may call, with the same names and the same input.',
  sections: [
    {
      id: 'install',
      title: 'Get it',
      blocks: [
        ...sdkInstall(),
        docsText(
          `It runs wherever \`fetch\` does: Node.js ${DOCS_INDEX.sdk.node} or newer, Bun, Deno and edge runtimes, as ES modules or CommonJS. It has no dependencies. This is version ${DOCS_INDEX.sdk.version}.`,
        ),
      ],
    },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsNote(
          'It runs on a server. In a web page it refuses to start, with `browser_refused`, because anyone who opens the page could read the key: call your own server from the page, and the SDK from there.',
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_KEY_ENV}\` and calls our cloud, at \`${DOCS_API_URL}\`. Set \`${DOCS_URL_ENV}\` to reach a server of your own.`,
        ),
        docsCode(DOCS_TS, DOCS_SETUP_SDK),
        docsText('Or give them yourself.'),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkOptions),
        docsTable(
          'The options of the client',
          ['Option', 'Meaning'],
          [
            [
              '`baseUrl`',
              `The address of the API. Without it the client reads \`${DOCS_URL_ENV}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeoutMs`',
              `How long to wait for an answer. Without it the client waits ${DOCS_INDEX.sdk.timeoutSeconds} seconds.`,
            ],
            ['`fetch`', 'A `fetch` of your own, for a proxy or a test.'],
          ],
        ),
        docsText(`\`create${DOCS_CLASS}(key, options)\` makes the same client without \`new\`.`),
      ],
    },
    {
      id: 'calls',
      title: 'Call a method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>.<method>(input)\`, and it answers with what the API answers. A method that acts on one thing also takes the id first.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkCalls),
        docsText('The last argument holds what belongs to this one call.'),
        docsTable(
          'The options of one call',
          ['Option', 'Meaning'],
          [
            [
              '`idempotencyKey`',
              `Sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, so a retry sends nothing twice.`,
            ],
            ['`signal`', 'An `AbortSignal` that gives the call up early.'],
          ],
        ),
        docsText(
          'The input and the answer of every method are typed, from the same schemas the API checks them with.',
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Errors',
      blocks: [
        docsText(
          `A call that fails throws \`${DOCS_CLASS}Error\`. Its \`code\` is the one to branch on, \`status\` is the HTTP status, \`message\` says what is wrong, and \`requestId\` finds the request in the logs.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkErrors),
        docsText(
          'The API has its own <errors>error codes</errors>. The client adds these for what goes wrong before or without an answer, with `status` set to `null`.',
        ),
        docsTable(
          'The codes the client adds',
          ['Code', 'Meaning'],
          DOCS_INDEX.sdk.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      blocks: [
        docsText(
          `\`verifyWebhook\` checks the signature of a request to your endpoint and returns the event. <webhooks>Webhooks</webhooks> shows a whole handler. The name of the header, \`${DOCS_INDEX.sdk.signatureHeader}\`, is exported too, as \`${PRODUCT_ENV_PREFIX}_SIGNATURE_HEADER\`.`,
        ),
      ],
    },
    {
      id: 'versions',
      title: 'Versions',
      blocks: [
        docsText(
          'The SDK follows semantic versioning. A minor version adds methods, optional fields and error codes. A major version is the only one that removes or changes one, or raises the lowest version of Node.js.',
        ),
        docsText(
          'The hosted API keeps every 1.x version working, so a client you installed keeps working while the API grows. <changelogSdk>The SDK changelog</changelogSdk> lists every version and the day it reached npm.',
        ),
      ],
    },
    {
      id: 'languages',
      title: 'Other languages',
      blocks: [
        docsText(
          `TypeScript is the only SDK there is. From any other language, call the API over HTTP: <api>the reference</api> shows every request as cURL, and \`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is an OpenAPI document that a generator can turn into a client.`,
        ),
      ],
    },
    {
      id: 'methods',
      title: 'Every method',
      blocks: [
        docsText(
          "The six methods that only a signed-in person may call have no call here: `workspace.close` and `server.update`, and the assistant's `ask.chats`, `ask.chat`, `ask.save` and `ask.forget`.",
        ),
        docsView(DOCS_VIEWS.METHODS),
      ],
    },
  ],
}

export const DOCS_PAGE_MCP: DocsPage = {
  slug: 'mcp',
  title: 'MCP',
  lede: 'An agent can use the API as tools, one for each method apart from the few named below, and the key decides what the agent may do.',
  sections: [
    {
      id: 'connect',
      title: 'Connect a client',
      blocks: [
        docsText(
          `The MCP server is part of the API, at \`${API_PATHS.DASHBOARD_MCP}\`. It speaks MCP over HTTP and takes the key in the \`Authorization\` header, like every other request. Most clients need only the address and that header. This is the entry for Claude Code, in \`.mcp.json\`.`,
        ),
        docsCode(DOCS_JSON, DOCS_MCP_CONFIG),
        docsNote(
          'Give an agent a key of its own. A `sending` key lets it send and nothing else, and revoking the key cuts the agent off.',
        ),
        docsText(
          `A client that starts a program instead of calling an address can run the command line: \`${DOCS_INDEX.cli.mcpServe}\` speaks MCP over standard input and output and passes each message on to this server, with the key of your active profile. The settings of the client then hold no key, and \`${DOCS_INDEX.cli.bin} mcp config <client>\` prints them. <cli>Command line</cli> lists the clients it knows.`,
        ),
        ...docsCliNotOut(),
      ],
    },
    {
      id: 'sign-in',
      title: 'Sign in from the browser',
      blocks: [
        docsText(
          'A client can also connect with the address alone. The server answers that a sign-in is needed, and the client opens the dashboard in your browser. You choose the workspace and whether it may do everything or only send, then allow it. A key is made for that client, named after it, and handed to it. The key is on the API keys page like any other, and revoking it signs the client out.',
        ),
        docsCode(DOCS_BASH, DOCS_MCP_SIGN_IN_COMMAND),
        docsCode(DOCS_JSON, DOCS_MCP_SIGN_IN_CONFIG),
        docsNote(
          'If your profile page asks programs for your two-factor code, the browser asks for it before you allow the client, and its access lasts one hour. After that the client signs in again by itself, and asks for a new code.',
        ),
        docsTable(
          'Where a client finds the sign-in',
          ['What', 'Address'],
          [
            ['The protected resource', `\`${API_PATHS.OAUTH_RESOURCE_METADATA_MCP}\``],
            ['The authorization server', `\`${API_PATHS.OAUTH_SERVER_METADATA}\``],
            ['Registration', `\`${API_PATHS.DASHBOARD_OAUTH_REGISTER}\``],
            ['Authorization', `\`${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}\``],
            ['Token', `\`${API_PATHS.DASHBOARD_OAUTH_TOKEN}\``],
          ],
        ),
        docsList(
          'It follows the authorization of the MCP spec: a client registers itself, then signs in with an authorization code and PKCE (S256), as a public client with no secret.',
          'The scope is `full` or `sending`, and the person can narrow it on the consent page.',
          'The token is an API key. It does not expire, so there is no refresh token: revoking it ends it.',
          'A request without a key is answered with 401 and a `WWW-Authenticate` header that names the first address of the table.',
        ),
      ],
    },
    {
      id: 'tools',
      title: 'Tools',
      blocks: [
        docsText(
          'A tool is named after its method: `emails.send` is `emails_send`, and `apiKeys.create` is `api_keys_create`. Its input is the input of the method, and its description says what it does. Each tool also says whether it only reads, whether it destroys something, and whether it reaches outside the workspace, as sending does.',
        ),
        docsText(
          '`tools/list` gives the tools the key may use and no others: a `sending` key sees the tools that send, and a full key sees them all. A call the key may not make still gets an answer, an error with the code `forbidden`.',
        ),
        docsText(
          `Each tool carries the name of its method under \`_meta\`, as \`${DASHBOARD_MCP_METHOD_KEY}\`, and its request, as \`${DASHBOARD_MCP_HTTP_KEY}\`, such as \`${DASHBOARD_HTTP_METHODS.POST} ${API_PATHS.DASHBOARD_EMAILS}\`, so a program can tie a tool to the same method in this reference. When the server knows the address of its site, \`${DASHBOARD_MCP_DOCS_KEY}\` holds the address of the tool's page in these docs.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.mcpCall),
        docsText(
          'The answer holds the result twice: as `structuredContent`, and as text for clients that read only text. A refused call has `isError` set and says why as text. It also carries the error as `structuredContent.error`, with the `type`, `code` and `message` the REST API answers with, so a program can branch on the code.',
        ),
      ],
    },
    {
      id: 'check',
      title: 'Check a call first',
      blocks: [
        docsText(
          `To learn whether a call would be taken without running it, send it with \`${DASHBOARD_MCP_CHECK_KEY}\` set to \`true\` under \`_meta\`, next to \`name\` and \`arguments\`.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.mcpCheck),
        docsText(
          'The server checks that the key may use the tool and that the input is valid, runs nothing, and answers. An input that would be refused comes back as the same error a real call gives. It cannot tell you what only running can, such as a domain that is already added.',
        ),
        docsNote(
          `This is an addition of ${PRODUCT_NAME}, not a part of MCP. The server names it under \`capabilities.experimental\` when it answers \`initialize\`, so a client can look before it relies on it.`,
        ),
      ],
    },
    {
      id: 'protocol',
      title: 'Protocol',
      blocks: [
        docsList(
          `One \`POST\` to \`${API_PATHS.DASHBOARD_MCP}\` carries a JSON-RPC 2.0 message, or a list of them, and the answer is plain JSON.`,
          `The server speaks the protocol versions ${DASHBOARD_MCP_VERSIONS.map((version) => `\`${version}\``).join(', ')}. A request whose \`MCP-Protocol-Version\` header names another one is refused with \`400\`.`,
          'Each tool carries hints: `readOnlyHint` when it only reads, `destructiveHint` when it overwrites, removes or sends something that cannot be taken back, `idempotentHint` when repeating it changes nothing more, and `openWorldHint` when it reaches beyond the workspace, such as by sending email or calling another service.',
          `\`_meta\` names the method behind each tool, as \`${DASHBOARD_MCP_METHOD_KEY}\`, its request, as \`${DASHBOARD_MCP_HTTP_KEY}\`, and what it does to your data, as \`${DASHBOARD_MCP_EFFECT_KEY}\`: \`read\`, \`write\`, \`send\` or \`destroy\`. When the server knows the address of its site, \`${DASHBOARD_MCP_DOCS_KEY}\` is the address of the tool's page in these docs.`,
          `A list of messages in one request, a batch, is taken only from a client that speaks ${DASHBOARD_MCP_BATCH_VERSIONS.map((version) => `\`${version}\``).join(' or ')}, and holds at most ${DASHBOARD_MCP_BATCH_MAX} messages. From \`2025-06-18\` on, MCP has no batches. Every tool call in a batch has its own row in the logs and counts as one request.`,
          'It answers `initialize`, `ping`, `tools/list` and `tools/call`. It has tools only: no resources and no prompts.',
        ),
      ],
    },
    {
      id: 'not-tools',
      title: 'What is not a tool',
      blocks: [
        docsText(
          'Three groups of methods are not tools. Closing a workspace is not one, so a mistake of a model cannot wipe one. Changing the settings of a server of your own is not one either: a key belongs to one workspace, and those settings govern them all. And the assistant and its kept chats are not tools, since the assistant is not one of its own tools.',
        ),
      ],
    },
    {
      id: 'assistant',
      title: 'The assistant',
      blocks: [
        docsText(
          `${PRODUCT_NAME} has an assistant of its own, and it is a client of this same server. It starts a connection, reads \`tools/list\` and calls the tools like any other agent, so a tool that exists here is one the assistant can use, with nothing else to set up. It acts as the person who asks, with their permissions.`,
        ),
        docsText(
          'Ask it a question and it looks the answer up. It never changes anything by itself: it checks a change first, the change comes back as a proposal, and it runs only when you send it back.',
        ),
        docsExample('ask.send'),
        docsAnswer('ask.send'),
      ],
    },
    {
      id: 'every',
      title: 'Every tool',
      blocks: [docsView(DOCS_VIEWS.TOOLS)],
    },
  ],
}

export const DOCS_PAGE_ERRORS: DocsPage = {
  slug: 'errors',
  title: 'Errors',
  lede: 'A request that fails says so with an HTTP status and a code your program can branch on.',
  sections: [
    {
      id: 'body',
      title: 'The answer of a failed request',
      blocks: [
        docsText('The status is `4xx` or `5xx`, and the body is one `error` object.'),
        docsCode(DOCS_JSON, DOCS_ERROR_BODY),
        docsList(
          '`code` is what went wrong. Branch on it: it stays the same when the wording changes.',
          '`message` says it in words, for a person. A wrong input names the field.',
          '`type` is the family the code belongs to.',
          `\`requestId\` names the request. It is also in the \`${DASHBOARD_REQUEST_ID_HEADER}\` header.`,
        ),
      ],
    },
    {
      id: 'kinds',
      title: 'Kinds of errors',
      blocks: [
        docsText(
          'Every error is one of these kinds, and the kind decides the status. Where nothing more exact can be said, the kind is the code itself, as with `unauthorized`, `forbidden`, `not_found` and `validation_error`.',
        ),
        docsView(DOCS_VIEWS.KINDS),
      ],
    },
    {
      id: 'retry',
      title: 'What to try again',
      blocks: [
        docsList(
          'A `503` means a service behind the API did not answer, or is not connected. When the message says it is safe to try again, nothing was sent or charged.',
          'A `429` and `idempotency_busy` pass by themselves. Wait a little and repeat.',
          'A `422`, `403`, `404` or any other `409` will fail the same way again. Change the request first.',
          'When a send fails without an answer at all, repeat it with the same idempotency key. <sending>Sending email</sending> explains how.',
        ),
      ],
    },
    {
      id: 'codes',
      title: 'Every code',
      blocks: [
        docsText('These are the codes a method can answer with beyond the kinds above.'),
        docsView(DOCS_VIEWS.ERRORS),
      ],
    },
  ],
}

export const DOCS_PAGE_LIMITS: DocsPage = {
  slug: 'limits',
  title: 'Limits',
  lede: 'How large a request can be, what a plan allows, and how long things are kept.',
  sections: [
    {
      id: 'sizes',
      title: 'Sizes',
      blocks: [
        docsTable(
          'The largest a request can be',
          ['What', 'Limit'],
          [
            [
              'Recipients of one email',
              `${DASHBOARD_RECIPIENTS_MAX}, counting \`to\`, \`cc\` and \`bcc\``,
            ],
            ['Subject', `${numbered(DASHBOARD_TEXT_MAX)} characters`],
            ['HTML body, and text body', `${numbered(DASHBOARD_BODY_MAX)} characters each`],
            ['Headers of your own', `${DASHBOARD_EMAIL_HEADERS_MAX}`],
            ['Tags', `${DASHBOARD_EMAIL_TAGS_MAX}`],
            ['Attachments', `${DASHBOARD_ATTACHMENTS_MAX} files, 10 MB together`],
            ['Emails in one batch', `${DASHBOARD_BATCH_MAX}`],
            ['Scheduling ahead', '30 days'],
            ['Names', `${DASHBOARD_NAME_MAX} characters`],
            ['Items on one page of a list', `${DASHBOARD_PAGE_SIZE_MAX}`],
            ['Idempotency key', '256 characters, kept for 24 hours'],
          ],
        ),
        docsText(
          'A request past one of these is refused with `422`, and the message names the field.',
        ),
      ],
    },
    {
      id: 'plans',
      title: 'What a plan allows',
      blocks: [
        docsView(DOCS_VIEWS.PLANS),
        docsText(
          'A new domain, member or contact past the number of the plan is refused, with `domain_limit`, `member_limit` or `contact_limit`.',
        ),
        docsList(
          'Emails and API requests are counted by calendar month, in UTC, and the counts start again on the first.',
          'On a plan that stops at its limits, an email, a batch or a broadcast that would pass the number of the month is refused with `email_limit`. An automation that would send pauses itself and says so.',
          'On a plan that charges, sending goes on. Each email past a limit is counted, and the workspace shows the count and what it costs so far as `extra`.',
          'Mail that arrives is never turned away. Past the limit it is still stored, and on a plan that charges it counts as extra.',
        ),
        docsExample('workspace.get'),
      ],
    },
    {
      id: 'rate',
      title: 'Requests',
      blocks: [
        docsText(
          'There is no fixed number of requests per second. The assistant is the one exception: a workspace that asks a lot within an hour gets `429` with the code `ask_busy`.',
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      blocks: [
        docsList(
          `Your endpoint has ${DOCS_HOOK_TIMEOUT_SECONDS} seconds to answer.`,
          `A delivery is tried up to ${DOCS_RETRY_TRIES} times.`,
          'A delivery is kept for 30 days.',
        ),
      ],
    },
  ],
}

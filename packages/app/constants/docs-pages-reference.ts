import {
  DOCS_BASH,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_API_URL,
  DOCS_PACKAGE,
  DOCS_SETUP_SDK,
  DOCS_TEXT,
  DOCS_TS,
  DOCS_URL_ENV,
  DOCS_VIEWS,
  docsAnswer,
  docsCode,
  docsExample,
  docsList,
  docsMethodNamed,
  docsNote,
  docsTable,
  docsText,
  docsView,
} from '@/constants/docs'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_MCP_CHECK_KEY,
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
import { DASHBOARD_ID_PREFIXES } from '@repo/api/constants/dashboard-sets'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
import type { DocsPage } from '@/types/interfaces/docs'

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

export const DOCS_CLI_LOGIN: string = [
  `${DOCS_INDEX.cli.bin} login --key ${PRODUCT_KEY_PREFIX}...`,
  `${DOCS_INDEX.cli.bin} whoami`,
  `${DOCS_INDEX.cli.bin} logout`,
].join('\n')

export const DOCS_CLI_CONFIG_PATH: string = `~/${DOCS_INDEX.cli.configFolder}/${DOCS_INDEX.cli.bin}/${DOCS_INDEX.cli.configName}`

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
          'Some lists take a period: `range` is `today`, `week`, `month`, `year`, `all` or `custom`, and `custom` needs `from` and `to` as dates. The suppression list is the one list with a cursor, explained in <suppressions>Suppressions</suppressions>.',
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
          `\`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is the whole API as an OpenAPI document. It needs no key.`,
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

export const DOCS_PAGE_SDK: DocsPage = {
  slug: 'sdk',
  title: 'SDK',
  lede: `The API as a typed TypeScript client: every method, with the same names and the same input.`,
  sections: [
    {
      id: 'install',
      title: 'Get it',
      blocks: [
        docsNote(
          `The package is not on npm yet. Until it is published, use it from the repository, where it lives in \`packages/${DOCS_CLIENT}\`. After that it installs as \`${DOCS_PACKAGE}\`.`,
        ),
        docsText(
          `It runs wherever \`fetch\` does: Node.js 20 or newer, Bun, Deno and edge runtimes. It has no dependencies. This is version ${DOCS_INDEX.sdk.version}.`,
        ),
      ],
    },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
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
      blocks: [docsView(DOCS_VIEWS.METHODS)],
    },
  ],
}

export const DOCS_PAGE_CLI: DocsPage = {
  slug: 'cli',
  title: 'Command line',
  lede: 'Every method of the API as a command, for a terminal or a script.',
  sections: [
    {
      id: 'install',
      title: 'Get it',
      blocks: [
        docsNote(
          `The command comes with the SDK package, which is not on npm yet. Until it is published, run it from the repository, in \`packages/${DOCS_CLIENT}\`.`,
        ),
        docsCode(DOCS_TEXT, DOCS_INDEX.cli.usage),
      ],
    },
    {
      id: 'login',
      title: 'Sign in',
      blocks: [
        docsText(
          'Give the key once. It is checked with a request, then saved. On a server of your own, give its address as well, with `--url`. Leave the key out and the command asks for it.',
        ),
        docsCode(DOCS_BASH, DOCS_CLI_LOGIN),
        docsList(
          `The key and the address are saved in \`${DOCS_CLI_CONFIG_PATH}\`, or under \`$${DOCS_INDEX.cli.configHomeEnv}\` when that is set. Only you can read the file.`,
          `\`${DOCS_KEY_ENV}\` and \`${DOCS_URL_ENV}\` in the environment win over the saved values, which suits a script or a CI job.`,
          '`whoami` says who the key belongs to, and `logout` forgets the saved values.',
        ),
      ],
    },
    {
      id: 'commands',
      title: 'Run a command',
      blocks: [
        docsText(
          `A command is \`${DOCS_INDEX.cli.bin} <group> <action>\`, then the id when the method acts on one thing, then the input as flags. A flag is the name of the field with dashes: \`scheduledAt\` is \`--scheduled-at\`.`,
        ),
        docsCode(DOCS_BASH, DOCS_INDEX.snippets.cliCommands),
        docsTable(
          'How a flag takes its value',
          ['Field', 'Flag'],
          [
            ['Text or a number', '`--subject "Your receipt"`, `--limit 20`'],
            ['A switch', '`--click-tracking` for yes, `--click-tracking false` for no'],
            ['A list', '`--to a@example.com,b@example.com`, or the flag once per value'],
            ['An object', '`--tags \'{"category":"receipt"}\'`, as JSON'],
          ],
        ),
        docsList(
          '`--json` takes the whole input as one JSON object. A flag beside it wins over the same field in it.',
          '`--help` after a command lists its flags and marks the ones it needs.',
          `\`${DOCS_INDEX.cli.bin} <group>\` lists the actions of a group, and \`${DOCS_INDEX.cli.bin} methods\` lists every command.`,
        ),
      ],
    },
    {
      id: 'output',
      title: 'Output',
      blocks: [
        docsText(
          'A command prints the answer of the API as JSON and ends with status 0. When it fails it prints the code and the message of the error on the error stream and ends with status 1, so a script can stop on it.',
        ),
        docsCode(DOCS_BASH, `${docsMethodNamed('emails.get')?.example.cli ?? ''} | jq -r .status`),
      ],
    },
    {
      id: 'every',
      title: 'Every command',
      blocks: [docsView(DOCS_VIEWS.COMMANDS)],
    },
  ],
}

export const DOCS_PAGE_MCP: DocsPage = {
  slug: 'mcp',
  title: 'MCP',
  lede: 'An agent can use the API as tools. Each method is one tool, and the key decides what the agent may do.',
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
          `Each tool carries the name of its method under \`_meta\`, as \`${DASHBOARD_MCP_METHOD_KEY}\`, so a program can tie a tool to the same method in this reference.`,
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
          `The server speaks the protocol versions ${DASHBOARD_MCP_VERSIONS.map((version) => `\`${version}\``).join(', ')}.`,
          'It answers `initialize`, `ping`, `tools/list` and `tools/call`. It has tools only: no resources and no prompts.',
        ),
      ],
    },
    {
      id: 'not-tools',
      title: 'What is not a tool',
      blocks: [
        docsText(
          'Closing a workspace is not a tool, so a mistake of a model cannot wipe one. The assistant and its kept chats are not tools either: the assistant is not one of its own tools.',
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

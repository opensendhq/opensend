import {
  AGENT_INSTALL_CHATGPT_SECTION,
  AGENT_INSTALL_CHATGPT_URL,
  AGENT_INSTALL_CLAUDE_SECTION,
  AGENT_INSTALL_CLAUDE_URL,
} from '@/constants/agent-installs'
import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_DOTNET,
  DOCS_GO,
  DOCS_JAVA,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_LARAVEL,
  DOCS_PHP,
  DOCS_PYTHON,
  DOCS_RUBY,
  DOCS_RUST,
  DOCS_SETUP_SDK,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import {
  DOCS_MCP_CHATGPT_URL,
  DOCS_MCP_CONFIG,
  DOCS_MCP_URL,
  DOCS_SERVER_BEFORE_CHATGPT,
} from '@/constants/docs-snippets'
import { SITE_SKILL_INSTALL } from '@/constants/site-agent-files'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DASHBOARD_ASK_DISMISS, DASHBOARD_ASK_TITLE } from '@/constants/dashboard-ask'
import { CheckCircle, Paperclip } from '@phosphor-icons/react'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_FILLED_MAX,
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
  DASHBOARD_RANGE_DAYS_MAX,
  DASHBOARD_RECIPIENTS_MAX,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_SEARCH_MAX,
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
  DASHBOARD_TEXT_MAX,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_VERSIONS_PAGE,
  DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_TEXT_MEGABYTES } from '@repo/api/constants/dashboard-text'
import { DASHBOARD_CHATS_KEPT } from '@repo/api/constants/dashboard-ask'
import { DASHBOARD_REQUEST_MAX_MEGABYTES } from '@repo/api/constants/dashboard-requests'
import {
  DASHBOARD_ASK_BATCH_MAX,
  DASHBOARD_ASK_FILE_SHOWN_MAX,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_BATCH_CHARS_MAX,
  DASHBOARD_BATCH_MAX,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_TAGS_MAX,
  DASHBOARD_IDEMPOTENCY_HEADER,
} from '@repo/api/constants/dashboard-emails'
import {
  PRODUCT_ENV_PREFIX,
  PRODUCT_KEY_PREFIX,
  PRODUCT_MCP_REGISTRY_NAME,
  PRODUCT_NAME,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { fillPath } from '@repo/api/constants/paths'
import { DOCS_HOOK_TIMEOUT_SECONDS, DOCS_RETRY_TRIES } from '@/constants/docs-deliveries'
import { DASHBOARD_HTTP_METHODS, DASHBOARD_ID_PREFIXES } from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_INBOUND_DOWNLOAD_MINUTES,
  DASHBOARD_INBOUND_FILE_ID_PREFIX,
  DASHBOARD_INBOUND_FILE_MAX_MEGABYTES,
} from '@repo/api/constants/dashboard-inbound'
import { DASHBOARD_IMAGE_MAX_MEGABYTES } from '@repo/api/constants/dashboard-images'
import {
  DASHBOARD_PROPERTIES_MAX,
  DASHBOARD_PROPERTY_ID_PREFIX,
  DASHBOARD_TOPICS_MAX,
} from '@repo/api/constants/dashboard-people'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
  DASHBOARD_RETRY_AFTER_HEADER,
} from '@repo/api/constants/dashboard-key-requests'
import type { DocsPage, DocsSection } from '@/types/interfaces/docs'
import {
  docsDotnetInstall,
  docsGoInstall,
  docsJavaInstall,
  docsLaravelInstall,
  docsPhpInstall,
  docsPythonInstall,
  docsReleased,
  docsRubyInstall,
  docsRustInstall,
  docsSdkInstall,
} from '@/constants/docs-installs'
import { docsCliNotOut } from '@/constants/docs-pages-cli'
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

export const DOCS_MCP_SIGN_IN_COMMAND: string = `claude mcp add --transport http ${DOCS_INDEX.cli.bin} ${DOCS_MCP_URL}`

export const DOCS_MCP_SIGN_IN_CONFIG: string = JSON.stringify(
  { mcpServers: { [DOCS_INDEX.cli.bin]: { url: `${DOCS_MCP_URL}` } } },
  null,
  2,
)

export const DOCS_ID_PREFIX_ROWS: string[][] = [
  ['Email', DASHBOARD_ID_PREFIXES.EMAIL],
  ['Received email', DASHBOARD_ID_PREFIXES.INBOUND],
  ['File of a received email', DASHBOARD_INBOUND_FILE_ID_PREFIX],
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

export const DOCS_PERSON_ONLY_CALLS: string = DOCS_INDEX.resources
  .flatMap((resource) => resource.methods)
  .filter((method) => method.signedIn)
  .map((method) => `\`${method.name}\``)
  .join(', ')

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
        docsExample('emails.list'),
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
        docsAnswer('emails.list'),
        docsText(
          '`total` is how many there are in all, and `hasMore` says whether another page follows. To read everything, raise `offset` by `limit` until `hasMore` is `false`.',
        ),
        docsText(
          'Some lists take a period: `range` is `today`, `week`, `month`, `year`, `all` or `custom`, and `custom` needs `from` and `to` as dates. Most lists also take `after` or `before`, the id of the last or the first item you have, which reads a long list without skipping or repeating an item when it changes meanwhile. The suppression list pages with `cursor` and `next` instead, explained in <suppressions>Suppressions</suppressions>, and the starters of templates and the versions of templates and of automations page with `limit` and `offset` alone.',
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

const docsLanguagePointer = (
  id: string,
  title: string,
  install: DocsBlock[],
  rest: string,
): DocsSection => ({ id, title, blocks: [...install, docsText(rest)] })

export const DOCS_PAGE_SDK: DocsPage = {
  ...DOCS_HEADS.SDK,
  sections: [
    {
      id: 'install',
      title: 'Get it',
      blocks: [
        ...docsSdkInstall(),
        docsText(
          `It runs wherever \`fetch\` does: Node.js ${DOCS_INDEX.sdk.node} or newer, Bun, Deno and edge runtimes, as ES modules or CommonJS. It has no dependencies. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.SDK, DOCS_INDEX.sdk.version)}.`,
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
            [
              '`maxRetries`',
              'How many times to try a call again, from 0 to 10, and 0 without it. A call refused for going too fast is tried again after the wait the API names, and a call that failed on the way or on the server only when a second try cannot do it twice: a read, or a write with an `idempotencyKey`.',
            ],
          ],
        ),
        docsText(
          '`each(client.contacts.list, input)` walks every page of a list and hands you one item at a time, in a `for await` loop that you may leave whenever you like.',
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
              `Sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, so a retry sends nothing twice. \`emails.send\`, \`emails.batch\` and \`events.send\` take it.`,
            ],
            ['`signal`', 'An `AbortSignal` that gives the call up early.'],
            [
              '`timeoutMs`',
              "How long each try of this call may take, in milliseconds, in place of the client's `timeoutMs`.",
            ],
          ],
        ),
        docsText(
          'The input and the answer of every method are typed, from the same schemas the API checks them with.',
        ),
        docsText(
          'The client follows no redirect, so the key never goes to another address: a redirect ends in `unexpected_response`. It sends a call again only when `maxRetries` asks for it. To repeat a send safely yourself, give it the same `idempotencyKey`.',
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Errors',
      blocks: [
        docsText(
          `A call that fails throws \`${DOCS_CLASS}Error\`. Its \`code\` is the one to branch on, \`type\` is the family the code belongs to, \`status\` is the HTTP status, \`message\` says what is wrong, and \`requestId\` finds the request in the logs. When the API could not be reached, \`cause\` holds what failed.`,
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkErrors),
        docsText(
          'The API has its own <errors>error codes</errors>. The client adds these for what goes wrong around the answer. Only `unexpected_response` carries the HTTP status, and the others have `status` set to `null`.',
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
      id: 'types',
      title: 'Types',
      blocks: [
        docsText(
          `\`${DOCS_CLASS}Inputs\` and \`${DOCS_CLASS}Outputs\` name the input and the answer of every call, by group and method: \`${DOCS_CLASS}Inputs['emails']['send']\` is what \`emails.send\` takes, and \`${DOCS_CLASS}Outputs['emails']['send']\` is the email it answers with. \`${DOCS_CLASS}\` is the type of a client, \`${DOCS_CLASS}Options\` and \`${DOCS_CLASS}RequestOptions\` are the settings of a client and of one call, and \`${DOCS_CLASS}WebhookEvent\` is what \`verifyWebhook\` returns.`,
        ),
        docsList(
          'The types use the fetch types (`Request`, `Response`, `AbortSignal`). The `DOM` library of TypeScript has them, and so does `@types/node` 20.10 or newer.',
          `An app that loads both the ES module and the CommonJS build has two \`${DOCS_CLASS}Error\` classes. Check \`error.name === '${DOCS_CLASS}Error'\` there in place of \`instanceof\`.`,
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
        docsText(
          'The Python, Ruby, Go, PHP, Java, .NET and Rust SDKs each keep a version of their own, by the same rules, and raise their major version to drop a version of their language. As with every Go module, a new major version of the Go SDK comes with an import path that ends in `/v2`. Their changelogs list every version: <changelogPython>Python</changelogPython>, <changelogRuby>Ruby</changelogRuby>, <changelogGo>Go</changelogGo>, <changelogPhp>PHP</changelogPhp>, <changelogJava>Java</changelogJava>, <changelogDotnet>.NET</changelogDotnet> and <changelogRust>Rust</changelogRust>.',
        ),
      ],
    },
    docsLanguagePointer(
      'python',
      'Python',
      docsPythonInstall(),
      `It runs on Python ${DOCS_PYTHON.floor} or newer and needs nothing outside the standard library. <python>Send email with Python</python> has the client, its options, lists, errors and webhooks, and <django>Django</django>, <flask>Flask</flask> and <fastapi>FastAPI</fastapi> have a page each.`,
    ),
    docsLanguagePointer(
      'ruby',
      'Ruby',
      docsRubyInstall(),
      `It runs on Ruby ${DOCS_RUBY.floor} or newer and needs nothing outside the standard library. <ruby>Send email with Ruby</ruby> has the client, its options, lists, errors and webhooks, and <rails>Ruby on Rails</rails> has a page of its own.`,
    ),
    docsLanguagePointer(
      'go',
      'Go',
      docsGoInstall(),
      `It runs on Go ${DOCS_GO.floor} or newer and needs nothing outside the standard library. <go>Send email with Go</go> has the client, its options, the types, lists, errors and webhooks.`,
    ),
    docsLanguagePointer(
      'php',
      'PHP',
      docsPhpInstall(),
      `It runs on PHP ${DOCS_PHP.floor} or newer and needs no other package. <php>Send email with PHP</php> has the client, its options, lists, errors and webhooks, and <symfony>Symfony</symfony> has a page of its own.`,
    ),
    docsLanguagePointer(
      'laravel',
      'Laravel',
      docsLaravelInstall(),
      `The Laravel package sits on the PHP SDK and runs on Laravel ${DOCS_LARAVEL.frameworks.join(' and ')}. <laravel>Send email with Laravel</laravel> has the mailer, the facade and webhooks as events.`,
    ),
    docsLanguagePointer(
      'java',
      'Java',
      docsJavaInstall(),
      `It runs on Java ${DOCS_JAVA.floor} or newer and has no dependency. <java>Send email with Java</java> has the client, its settings, lists, errors and webhooks, and <springBoot>Spring Boot</springBoot> has a page of its own.`,
    ),
    docsLanguagePointer(
      'dotnet',
      '.NET',
      docsDotnetInstall(),
      `It runs on .NET ${DOCS_DOTNET.floor} or newer and has no dependency. <dotnet>Send email with .NET</dotnet> has the client, its options, lists, errors and webhooks, and <aspnetCore>ASP.NET Core</aspnetCore> has a page of its own.`,
    ),
    docsLanguagePointer(
      'rust',
      'Rust',
      docsRustInstall(),
      `It runs on Rust ${DOCS_RUST.floor} or newer, with calls that block and need no async runtime. <rust>Send email with Rust</rust> has the client, its settings, lists, errors and webhooks, and <axum>Axum</axum> has a page of its own.`,
    ),
    {
      id: 'languages',
      title: 'Other languages',
      blocks: [
        docsText(
          `Any other language calls the API over HTTP, as <elixir>Elixir</elixir> does: <api>the reference</api> shows every request as cURL, and \`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is an OpenAPI document that a generator can turn into a client. <quickstarts>Quickstarts</quickstarts> lists every language and framework with a page of its own.`,
        ),
      ],
    },
    {
      id: 'methods',
      title: 'Every method',
      blocks: [
        docsText(
          `The methods that only a signed-in person may call have no call here: ${DOCS_PERSON_ONLY_CALLS}.`,
        ),
        docsView(DOCS_VIEWS.METHODS),
      ],
    },
  ],
}

export const DOCS_PAGE_MCP: DocsPage = {
  ...DOCS_HEADS.MCP,
  links: {
    claudeAdd: AGENT_INSTALL_CLAUDE_URL,
    chatgptPlugins: AGENT_INSTALL_CHATGPT_URL,
  },
  sections: [
    {
      id: 'connect',
      title: 'Connect a client',
      blocks: [
        docsText(
          `The MCP server is at \`${DOCS_MCP_URL}\`. On a server of your own it is at \`${API_PATHS.DASHBOARD_MCP}\` on that server's address. It speaks MCP over HTTP and takes the key in the \`Authorization\` header, like every other request. Most clients need only the address and that header. This is the entry for Claude Code, in \`.mcp.json\`.`,
        ),
        docsCode(DOCS_JSON, DOCS_MCP_CONFIG),
        docsNote(
          'Give an agent a key of its own. A `sending` key lets it send email and read the method catalog and its account, and revoking the key cuts the agent off.',
        ),
        docsText(
          `A client that starts a program instead of calling an address can run the command line: \`${DOCS_INDEX.cli.mcpServe}\` speaks MCP over standard input and output and passes each message on to this server, with the key of your active profile. The settings of the client then hold no key, and \`${DOCS_INDEX.cli.bin} mcp config <client>\` prints them. <cli>Command line</cli> lists the clients it knows. The server is listed in the MCP Registry as \`${PRODUCT_MCP_REGISTRY_NAME}\`, with both ways in.`,
        ),
        ...docsCliNotOut(),
      ],
    },
    {
      id: AGENT_INSTALL_CLAUDE_SECTION,
      title: 'Add it to Claude',
      blocks: [
        docsText(
          '<claudeAdd>Add to Claude</claudeAdd> opens Claude with the name and the address filled in.',
        ),
        docsSteps(
          `Check that the address is \`${DOCS_MCP_URL}\`, then choose Add.`,
          'Choose Connect. Your browser opens on the dashboard.',
          'Pick the workspace and what Claude may do, then allow it. The page starts on sending only, so choose Everything to have every tool.',
        ),
        docsText(
          'On a Team or Enterprise plan of Claude an owner first adds it for everyone, in the organization settings under Connectors, and each person then connects their own account. A free plan allows one connector of this kind. <agentClaude>The page for Claude</agentClaude> has the same steps by hand, and how to use a key instead.',
        ),
      ],
    },
    {
      id: AGENT_INSTALL_CHATGPT_SECTION,
      title: 'Add it to ChatGPT',
      blocks: [
        docsText(
          `ChatGPT has an address of its own, \`${DOCS_MCP_CHATGPT_URL}\`, and you add it once by hand. ChatGPT decides who may add an MCP server, and in a ChatGPT workspace an admin may have to allow it first.`,
        ),
        docsSteps(
          'Open <chatgptPlugins>Plugins in ChatGPT</chatgptPlugins>, choose the plus button, then Add custom MCP server.',
          `Name it \`${PRODUCT_NAME}\`, and under Connection enter \`${DOCS_MCP_CHATGPT_URL}\`.`,
          'Choose OAuth as the way to sign in, read the warning ChatGPT shows, then choose Create as a plugin.',
          'Your browser opens on the dashboard. Pick the workspace, choose Everything, and allow it.',
          `Start a new chat, type \`@\` and choose ${PRODUCT_NAME}.`,
        ),
        docsText(
          `It is the same server with the same sign-in and fewer tools. Making API keys and webhooks, inviting people, changing the plan, moving from another service and the settings of a server of your own are left out, and stay in the dashboard. On a server of your own the address is \`${API_PATHS.DASHBOARD_MCP_CHATGPT}\` on that server's address, in every version after ${DOCS_SERVER_BEFORE_CHATGPT}.`,
        ),
      ],
    },
    {
      id: 'sign-in',
      title: 'Sign in from the browser',
      blocks: [
        docsText(
          'A client can also connect with the address alone. The server answers that a sign-in is needed, and the client opens the dashboard in your browser. You choose the workspace and whether it may do everything or only send, then allow it. For a client that runs in the cloud, such as Claude or ChatGPT, the page starts on sending only. A key is made for that client, named after it, and handed to it. The key is on the API keys page like any other, and revoking it signs the client out. It is signed out too when you leave the workspace, when your role there can no longer make keys, or when you delete your account.',
        ),
        docsCode(DOCS_BASH, DOCS_MCP_SIGN_IN_COMMAND),
        docsCode(DOCS_JSON, DOCS_MCP_SIGN_IN_CONFIG),
        docsWalkthrough(
          'Allow a client in the browser',
          FEATURE_TONES.VIOLET,
          {
            id: 'access',
            title: 'Choose what it may do',
            text: 'The browser opens on a page that names the client. Choose whether it may do everything or only send.',
            scene: DOCS_SCENES.AUTHORIZE_MCP,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ACCESS,
          },
          {
            id: 'allow',
            title: 'Allow it',
            text: 'Press Allow or Enter. A key is made for the client and handed to it, and you can close the tab.',
            scene: DOCS_SCENES.AUTHORIZE_MCP,
            mark: DOCS_SCENE_MARKS.AUTHORIZE_ALLOW,
          },
        ),
        docsNote(
          'If your profile page asks programs for your two-factor code, the browser asks for it before you allow the client, and its access lasts one hour. After that the client signs in again by itself, and asks for a new code.',
        ),
        docsTable(
          'Where a client finds the sign-in',
          ['What', 'Address'],
          [
            ['The protected resource', `\`${DOCS_MCP_URL}${API_PATHS.OAUTH_RESOURCE_METADATA}\``],
            ['The authorization server', `\`${DOCS_API_URL}${API_PATHS.OAUTH_SERVER_METADATA}\``],
            ['Registration', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_REGISTER}\``],
            ['Authorization', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}\``],
            ['Token', `\`${DOCS_API_URL}${API_PATHS.DASHBOARD_OAUTH_TOKEN}\``],
          ],
        ),
        docsList(
          'It follows the authorization of the MCP spec: a client registers itself, then signs in with an authorization code and PKCE (S256), as a public client with no secret.',
          'The scope is `full` or `sending`, and the person can narrow it on the consent page.',
          'The token is an API key, and there is no refresh token: revoking the key ends it. It does not expire, unless your profile page asks programs for your two-factor code: then the token answer gives its hour in `expires_in`.',
          'A request without a key is answered with 401 and a `WWW-Authenticate` header that names the first address of the table.',
        ),
      ],
    },
    {
      id: 'ask',
      title: 'What to ask',
      blocks: [
        docsText(
          'Write what you want in your own words, and the client picks the tool. Each of these works once the client is connected, with your own domains and names in it.',
        ),
        docsTable(
          'Things to ask and the tool that answers',
          ['Ask', 'Tool'],
          [
            ['Add updates.example.com and tell me which DNS records to publish.', '`domains_create`'],
            ['Send a test email from hello@mail.example.com to me.', '`emails_send`'],
            ['Which emails bounced this week?', '`emails_list`'],
            ['Draft a broadcast called December product update for the Newsletter audience.', '`broadcasts_create`'],
            ['Show the failed requests from today.', '`logs_list`'],
          ],
        ),
        docsNote(
          'A client that may only send email can do the second one. The others need a key that may do everything.',
        ),
      ],
    },
    {
      id: 'skill',
      title: 'A skill for the agent that writes your code',
      blocks: [
        docsText(
          'The tools above act on your account. An agent that writes the code of your app needs to know the API instead, and there is a skill for that: one file that says how to send an email, how to make a retry safe, how to check a webhook and which mistakes to avoid, with samples that were run.',
        ),
        docsCode(DOCS_BASH, SITE_SKILL_INSTALL),
        docsText(
          `The command asks which of your agents should have it. The same file is at \`${PRODUCT_SITE_URL}${fillPath(APP_PATHS.AGENT_SKILL, { skill: PRODUCT_SLUG })}\`, for an agent that reads an address.`,
        ),
      ],
    },
    {
      id: 'tools',
      title: 'Tools',
      blocks: [
        docsText(
          'A tool is named after its method: `emails.send` is `emails_send`, and `apiKeys.create` is `api_keys_create`. Its input is the input of the method, and its description says what it does. A large shape is written out once: a field that takes the same one elsewhere, such as the `design` of `templates_update`, names the tool that shows it. Each tool also says whether it only reads or changes something, so a client can ask you before a change, and whether it reaches outside the workspace, as sending does.',
        ),
        docsText(
          '`tools/list` gives the tools the key may use and no others: a `sending` key sees the tools that send email, with `methods_list` and `account_get`, and a full key sees them all. A call the key may not make still gets an answer, an error with the code `forbidden`.',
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
          `One \`POST\` to \`${DOCS_MCP_URL}\` carries a JSON-RPC 2.0 message, or a list of them, and the answer is plain JSON.`,
          `The server speaks the protocol versions ${DASHBOARD_MCP_VERSIONS.map((version) => `\`${version}\``).join(', ')}. A request whose \`MCP-Protocol-Version\` header names another one is refused with \`400\`.`,
          'Each tool carries hints: `readOnlyHint` when it only reads, `destructiveHint` when it creates, changes, sends or removes something, though not when it only adds something at the address for ChatGPT, `idempotentHint` when repeating it changes nothing more, and `openWorldHint` when it reaches beyond the workspace, such as by sending email or calling another service.',
          `\`_meta\` also names what a tool does to your data, as \`${DASHBOARD_MCP_EFFECT_KEY}\`: \`read\`, \`write\`, \`send\` or \`destroy\`.`,
          `A list of messages in one request, a batch, is taken from a client that names no version or speaks ${DASHBOARD_MCP_BATCH_VERSIONS.map((version) => `\`${version}\``).join(' or ')}, and holds at most ${DASHBOARD_MCP_BATCH_MAX} messages. From \`2025-06-18\` on, MCP has no batches. Every tool call in a batch has its own row in the logs and counts as one request.`,
          'It answers `initialize`, `ping`, `tools/list` and `tools/call`. It has tools only: no resources and no prompts.',
        ),
      ],
    },
    {
      id: 'problems',
      title: 'When something is wrong',
      blocks: [
        docsList(
          `The client gets no answer from the address: check that it is \`${DOCS_MCP_URL}\`, with nothing after it, or \`${DOCS_MCP_CHATGPT_URL}\` for ChatGPT. A client that runs in the cloud, such as Claude on the web, reaches a server of your own only at a public address on https, never at localhost.`,
          'The client asks you to sign in again: its key was revoked, or your profile page asks programs for your two-factor code, which gives access for one hour. Sign in once more.',
          'Only a few tools are listed: the key may only send email. Disconnect the client, connect it again and allow everything.',
          'A call is refused with `forbidden`: the key may not use that tool, or it is limited to one domain. The text of the answer says which.',
          'A call fails for another reason: the answer says what to change, and <errors>Errors</errors> lists every code. The Logs page of the dashboard shows each call with its tool, its key and its error.',
        ),
        docsText(
          'If it still does not work, write to us from <support>the contact page</support> with the time of the call and the name of the tool, never with the key.',
        ),
      ],
    },
    {
      id: 'not-tools',
      title: 'What is not a tool',
      blocks: [
        docsText(
          'No tool overrides an opt-out. A tool cannot switch off `respectUnsubscribes`, add a step that subscribes people again, make an automation that emails people because they unsubscribed, or put everyone who unsubscribed through one. Such a call is refused with `validation_error` and the reason, and what you saved yourself stays as it is. You can still do these in the dashboard, over REST and with the SDKs.',
        ),
        docsText(
          'A few groups of methods are not tools. Making a workspace and closing one are not, so a mistake of a model can neither pile them up nor wipe one. Changing the settings of a server of your own is not one either: a key belongs to one workspace, and those settings govern them all. The two-factor rule of a workspace is not one, so neither a leaked key nor an agent can switch it off or learn who has no second step. Your own name, picture, sign-in address and the emails you get belong to a person, and so does deleting your account: a key is not one. Finishing a DNS connection is not one either: only the person who allowed it at the DNS provider, signed in, can. And the assistant and its kept chats are not tools, since the assistant is not one of its own tools.',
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
        docsText(
          `A question can carry up to ${DASHBOARD_ASK_FILES_MAX} files, under \`files\` on the last message: text files in UTF-8 (plain text, CSV, JSON, Markdown, HTML or an email saved as \`.eml\`) of up to ${DASHBOARD_ASK_TEXT_FILE_MEGABYTES} MB each, PNG, JPEG, WebP or GIF images of up to ${DASHBOARD_ASK_IMAGE_FILE_MEGABYTES} MB, and PDFs with text and Excel spreadsheets (\`.xlsx\`) of up to ${DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES} MB, ${DASHBOARD_ASK_FILES_MEGABYTES} MB together. A PDF is read as the text of its pages and a spreadsheet as each sheet in CSV, so a scanned page with no text is refused. The model is shown the first ${numbered(DASHBOARD_ASK_FILE_SHOWN_MAX)} characters of a text file, with what looks like a secret hidden. It is shown an image only when it takes images: otherwise the question is refused with \`ask_image_unseen\` and the model is not asked. A file is read for its question and not kept, and a kept chat holds its name and size.`,
        ),
        docsText(
          `A change it wants from a file is still a proposal. Asked for the same change for many rows of a file, such as a contact for each line of a CSV, it proposes them together, up to ${DASHBOARD_ASK_BATCH_MAX} in one card: \`proposal.batch\` holds every input. Send them back as \`run.batch\` and each runs in turn, and the answer says which were refused.`,
        ),
        docsText('In the dashboard it opens beside every page. Choose a step to see its screen.'),
        docsWalkthrough(
          'Ask the assistant in the dashboard',
          FEATURE_TONES.VIOLET,
          {
            id: 'open',
            title: 'Open it',
            get text() {
              return `Press ${DASHBOARD_ASK_TITLE()} at the foot of any page. It opens beside the page, with a few questions to start from.`
            },
            scene: DOCS_SCENES.ASK,
            mark: DOCS_SCENE_MARKS.ASK,
          },
          {
            id: 'ask',
            title: 'Ask a question',
            text: 'Type a question and press Enter, or press the number of an example. It reads your workspace with the tools of this server, then answers in words and names what it looked at.',
            scene: DOCS_SCENES.ASK_ANSWER,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
          },
          {
            id: 'confirm',
            title: 'Confirm a change',
            get text() {
              return `Ask for a change, and the answer is a card that says what would be done, with what. Nothing runs until you press its button, and ${DASHBOARD_ASK_DISMISS()} drops it.`
            },
            scene: DOCS_SCENES.ASK_CHANGE,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
            icon: CheckCircle,
          },
          {
            id: 'file',
            title: 'Attach a file',
            text: 'Press the paperclip beside the field and choose a list, an email or a screenshot, then ask. Ask for the same change for every row and the answer is one card for all of them.',
            scene: DOCS_SCENES.ASK_FILE,
            mark: DOCS_SCENE_MARKS.ASK_ANSWER,
            icon: Paperclip,
          },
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
  ...DOCS_HEADS.ERRORS,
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
      id: 'logs',
      title: 'Find a failed request in the dashboard',
      blocks: [
        docsText(
          'Every request a key made is kept in the logs forever, with the reason when it was refused. Choose a step to see its screen.',
        ),
        docsWalkthrough(
          'Find a failed request in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Logs',
            text: 'Open Logs in the sidebar. Each row is one request with its status. Search by path, or narrow the list by key, status, method and date.',
            scene: DOCS_SCENES.LOGS,
            mark: DOCS_SCENE_MARKS.LOGS_LIST,
          },
          {
            id: 'reason',
            title: 'Read why it failed',
            text: 'Press a row. The page of the request names the code and the kind of the error, the key that asked and the request id.',
            scene: DOCS_SCENES.LOG,
            mark: DOCS_SCENE_MARKS.LOG_REASON,
          },
        ),
        docsText(
          'A program reads the same list. `outcome` keeps the requests that ended as `client_error` or `server_error`, `keyId` those of one key, `resourceId` those that made or changed one thing, such as an email, and `tool` the MCP calls of one tool.',
        ),
        docsExample('logs.list'),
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
        docsText(
          'One of them is never the answer of a request. `topic_opted_out` is the `error` of one entry in the answer of a batch: that email was kept as `failed` and not sent, because nobody it was for gets its topic. <sending>Sending email</sending> explains it.',
        ),
        docsView(DOCS_VIEWS.ERRORS),
      ],
    },
  ],
}

export const DOCS_PAGE_LIMITS: DocsPage = {
  ...DOCS_HEADS.LIMITS,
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
            [
              'HTML body, and text body',
              `${numbered(DASHBOARD_BODY_MAX)} characters each, and ${numbered(DASHBOARD_FILLED_MAX)} once the variables are filled in`,
            ],
            ['Headers of your own', `${DASHBOARD_EMAIL_HEADERS_MAX}`],
            ['Tags', `${DASHBOARD_EMAIL_TAGS_MAX}`],
            ['Attachments', `${DASHBOARD_ATTACHMENTS_MAX} files, 10 MB together`],
            [
              'Emails in one batch',
              `${DASHBOARD_BATCH_MAX}, with ${numbered(DASHBOARD_BATCH_CHARS_MAX)} characters of HTML and text together once the variables are filled in`,
            ],
            ['A whole request', `${DASHBOARD_REQUEST_MAX_MEGABYTES} MB`],
            ['Scheduling ahead', '30 days'],
            ['Names', `${DASHBOARD_NAME_MAX} characters`],
            ['Items on one page of a list', `${DASHBOARD_PAGE_SIZE_MAX}`],
            ['A custom period', `${numbered(DASHBOARD_RANGE_DAYS_MAX)} days`],
            ['Idempotency key', '256 characters, kept for 24 hours'],
            ['An image or a font', `${DASHBOARD_IMAGE_MAX_MEGABYTES} MB`],
            ['Files of one received email', `${DASHBOARD_INBOUND_FILE_MAX_MEGABYTES} MB together`],
            ['Topics of a workspace', `${DASHBOARD_TOPICS_MAX}`],
            ['Contact properties of a workspace', `${DASHBOARD_PROPERTIES_MAX}`],
          ],
        ),
        docsText(
          'A request past one of these is refused with `422`, and the message names the field. Past the topics or the contact properties of a workspace it is refused with `403` and `topic_limit` or `property_limit`. A received email is kept whatever its files weigh, and a file past the limit is listed as `too_large` and not stored.',
        ),
      ],
    },
    {
      id: 'plans',
      title: 'What a plan allows',
      blocks: [
        docsView(DOCS_VIEWS.PLANS),
        docsText(
          'A new domain, member or contact past the number of the plan is refused, with `domain_limit`, `member_limit` or `contact_limit`. The free plan has one seat, yours, so teammates come with a paid plan.',
        ),
        docsText(
          'One person has one free workspace, and closing it to start again does not start a new month. Another one is paid for before it exists: `workspace.create` takes the plan to buy and answers with the address of a checkout page, and the workspace is made when the payment arrives. Asking for another workspace without a plan answers `workspace_limit`. When a paid plan is over for good, cancelled or left unpaid, the teammates of the workspace and its open invitations are removed. A renewal that failed and is still being retried removes nobody. Without its plan the workspace goes back to the free plan when its owner has no other free workspace, and otherwise it is locked until its owner chooses a plan or closes it: nothing is sent or added, and a person who opens it gets `403` with the code `limit_reached` for anything but its settings and billing. A server of your own sells no plans, so every workspace made on it works at once, on the `self_hosted` plan with the limits its owner sets under Settings, Server.',
        ),
        docsList(
          'Emails and API requests are counted by calendar month, in UTC, and the counts start again on the first.',
          'At the limit of a plan sending stops. An email, a batch or a broadcast that would pass the number of the month is refused with `email_limit`, until the count starts again or the workspace moves to a larger plan. A broadcast that is going out waits, and an automation that would send pauses itself. Both say so with `limit` in `pausedReason`, and both go on by themselves when there is room again. No plan has a daily limit.',
          'No plan charges for extra emails, and none changes by itself: you choose the larger plan. `extraEmailCents` and `extra` are still in the answers, always empty, so that programs written before 22 December 2026 go on working.',
          'A larger plan starts as soon as it is paid, and what is left of the period you paid for counts toward its price. A smaller plan starts when that period ends, and until then `workspace.get` names it as `next`. A cancelled plan runs to the end of the period, which is its `endsAt`. While a payment that failed is tried again, the paid plan waits in `onHold`.',
          'Mail that arrives is never turned away. Past the number of the plan it is still stored, and nothing is charged for it.',
          `A workspace on the free plan may write ${DASHBOARD_TEXT_MEGABYTES} MB a month: its emails, templates, contacts, events and logs, and what those start. Past that a request that writes is refused with \`403\` and \`limit_reached\`, automations wait and webhooks are not posted, until the first of the month or a paid plan. Reading, deleting and changing a contact go on. A paid plan has no such limit, and a server of your own has none.`,
          'The images you upload and the copies of images, the picture of the workspace, and the text, the HTML and the files of received mail, count toward the storage of the plan. Once it is full no new copy is made: an image is left out of the email until there is room, a received file is listed as not kept, a received email is kept without its text and HTML and says why in `bodyReason`, and an upload is refused with `storage_full`. Nothing already stored is deleted, and deleting an image, a received file or a received email frees its room.',
          'The owner and the admins of a workspace get an email when four fifths of the emails of a month are used, and again at the limit, for what programs send and for marketing apart. They hear about contacts the same way, and about the last domain or seat when it is taken, on a plan that includes more than one.',
          'The owner and the billing address get an email when the plan starts, changes, renews or ends, when a payment fails or arrives, when a cancellation is set or undone, and seven days before a plan paid by the year renews, with what a year costs.',
          'Each person can turn off, for each workspace, the emails that ask nothing of them: about a limit that is close, and the updates about the plan. The switches are on the profile page, under Letters, and `members.inspect` and `members.edit` read and change them for the person signed in. The emails that need someone, such as a payment that failed or a limit that was reached, always come.',
        ),
        docsExample('workspace.get'),
        docsWalkthrough(
          'See what the workspace used in the dashboard',
          FEATURE_TONES.NEUTRAL,
          {
            id: 'usage',
            title: 'Open the usage',
            text: 'Open Settings, then Usage. Each line shows what the workspace used this period against what its plan allows, and says so when a limit is near.',
            scene: DOCS_SCENES.USAGE,
            mark: DOCS_SCENE_MARKS.USAGE_METERS,
          },
        ),
        docsText(
          'The plans are data too. `billing.plans` lists them with their prices and marks the one the workspace is on, `billing.checkout` answers with the address of a checkout page for a plan, or, for a workspace that pays already, of the page where its plan is changed, `billing.portal` with the page where the card and the plan are managed, and `billing.invoices` with what the workspace was charged.',
        ),
        docsExample('billing.plans'),
      ],
    },
    {
      id: 'rate',
      title: 'Requests',
      blocks: [
        docsText(
          `The API keys of one workspace may make ${DASHBOARD_KEY_REQUESTS_LIMIT} requests in any ${DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS} seconds between them, whichever key sends them. Past that a request gets \`429\` with the code \`rate_limited\` and a \`${DASHBOARD_RETRY_AFTER_HEADER}\` header that says how many seconds to wait, and nothing is done, so it is safe to send it again after the wait. What the dashboard asks for a signed-in person is not counted, and a server of your own sets no such limit. Two things have a limit of their own. A workspace that asks the assistant a lot within an hour gets \`429\` with the code \`ask_busy\`, and too many invitation emails in a day, from one workspace or to one address, get \`429\` with the code \`rate_limited\`.`,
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
          'A delivery is kept forever.',
        ),
      ],
    },
    {
      id: 'kept',
      title: 'How long things are kept',
      blocks: [
        docsText(
          'Nothing in this list is deleted by itself, however old it is: it stays until the workspace is closed, or until you delete it where the list says so.',
        ),
        docsList(
          'Every email you sent or received, with each event that happened to it. A received email can be deleted. One that arrived while the storage of the plan was full is kept without its text and HTML.',
          'Every file of a received email that was stored, until you delete it or its email.',
          'Every request a key made, in the <refLogs>logs</refLogs>.',
          'Every delivery to a webhook, with what your endpoint answered.',
          'Every event your app sent, and every run of an automation with what each step did.',
        ),
        docsText('A few things are short-lived on purpose.'),
        docsList(
          'An idempotency key is kept for 24 hours.',
          'The content of an attachment you send is not kept once the email is sent.',
          `A link to download a file of a received email, or to show its picture in place, works for ${DASHBOARD_INBOUND_DOWNLOAD_MINUTES} minutes.`,
          `A template keeps its last ${DASHBOARD_TEMPLATE_VERSIONS_MAX} versions, and the assistant keeps the ${DASHBOARD_CHATS_KEPT} latest chats of each person.`,
          'The key of a program that signed in with your two-factor code ends after one hour.',
        ),
      ],
    },
  ],
}

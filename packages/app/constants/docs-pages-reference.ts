import {
  DOCS_API_URL,
  DOCS_BASH,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_DOTNET,
  DOCS_DOTNET_CODE,
  DOCS_ERROR_CLASS,
  DOCS_GO,
  DOCS_GO_CODE,
  DOCS_JAVA,
  DOCS_JAVA_CODE,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_LARAVEL,
  DOCS_PACKAGE,
  DOCS_PHP,
  DOCS_PHP_CODE,
  DOCS_PY,
  DOCS_PYTHON,
  DOCS_RB,
  DOCS_RUBY,
  DOCS_RUST,
  DOCS_RUST_CODE,
  DOCS_SETUP_SDK,
  DOCS_TS,
  DOCS_URL_ENV,
  DOCS_VIEWS,
  DOCS_XML,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsView,
  docsWalkthrough,
} from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { DOCS_MCP_CONFIG, DOCS_MCP_URL } from '@/constants/docs-snippets'
import { DASHBOARD_ASK_DISMISS, DASHBOARD_ASK_TITLE } from '@/constants/dashboard-ask'
import { CheckCircle, Paperclip } from '@phosphor-icons/react'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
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
  DASHBOARD_TEMPLATE_VERSIONS_MAX,
  DASHBOARD_TEXT_MAX,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_VERSIONS_PAGE,
  DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_CHATS_KEPT } from '@repo/api/constants/dashboard-ask'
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
} from '@repo/api/constants/product-config'
import { DOCS_HOOK_TIMEOUT_SECONDS, DOCS_RETRY_TRIES } from '@/constants/docs-pages-guides'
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
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { SDK_PHP_ERROR, SDK_PHP_WEBHOOK } from '@repo/api/constants/sdk-php'
import {
  SDK_JAVA_BODY,
  SDK_JAVA_CLIENT,
  SDK_JAVA_ERROR,
  SDK_JAVA_MANIFEST,
  SDK_JAVA_WEBHOOK,
} from '@repo/api/constants/sdk-java'
import { PRODUCT_MAVEN_ARTIFACT, PRODUCT_MAVEN_GROUP } from '@repo/api/constants/product-config'
import {
  DASHBOARD_KEY_REQUESTS_LIMIT,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
  DASHBOARD_RETRY_AFTER_HEADER,
} from '@repo/api/constants/dashboard-key-requests'
import {
  SDK_DOTNET_BODY,
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_ERROR,
  SDK_DOTNET_WEBHOOK,
} from '@repo/api/constants/sdk-dotnet'
import {
  SDK_RUST_CLIENT,
  SDK_RUST_DEPENDENCIES,
  SDK_RUST_ERROR,
  SDK_RUST_IDEMPOTENT,
  SDK_RUST_WEBHOOK,
} from '@repo/api/constants/sdk-rust'
import type { DocsPage } from '@/types/interfaces/docs'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { docsCliNotOut } from '@/constants/docs-pages-cli'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'

const numbered = (value: number): string => value.toLocaleString('en-US')

const retriesRow = (option: string): [string, string] => [
  option,
  'How many times to try a call again, from 0 to 10, and 0 without it. A call refused for going too fast is tried again after the wait the API names, and a call that failed on the way or on the server only when a second try cannot do it twice: a read, or a write with an idempotency key.',
]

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

export const DOCS_RUBY_RENAMED_CALLS: string = Object.values(DOCS_METHODS)
  .flat()
  .flatMap((method) => {
    const call = (method.example.ruby ?? '').slice(DOCS_CLIENT.length + 1).split('(')[0] ?? ''
    return call.split('.').some((word) => word.endsWith('_')) ? [`\`${call}\``] : []
  })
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

const pythonInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PYTHON)
    ? [
        docsCode(DOCS_BASH, `pip install ${DOCS_PYTHON.package}`),
        docsText(
          `\`uv add ${DOCS_PYTHON.package}\` and \`poetry add ${DOCS_PYTHON.package}\` work the same way.`,
        ),
      ]
    : [
        docsNote(
          `The Python package is not on PyPI yet. It will install as \`${DOCS_PYTHON.package}\`, and <changelogPython>its changelog</changelogPython> says when it is out.`,
        ),
      ]

const rubyInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.RUBY)
    ? [
        docsCode(DOCS_BASH, `gem install ${DOCS_RUBY.package}`),
        docsText(
          `Or add \`gem "${DOCS_RUBY.package}"\` to your Gemfile and run \`bundle install\`.`,
        ),
      ]
    : [
        docsNote(
          `The Ruby gem is not on RubyGems yet. It will install as \`${DOCS_RUBY.package}\`, and <changelogRuby>its changelog</changelogRuby> says when it is out.`,
        ),
      ]

const goInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.GO)
    ? [
        docsCode(DOCS_BASH, `go get ${DOCS_GO.package}`),
        docsText(`The package is \`${DOCS_GO.module}\`, and its import path \`${DOCS_GO.package}\`.`),
      ]
    : [
        docsNote(
          `The Go module is not published yet. It will install with \`go get ${DOCS_GO.package}\`, and <changelogGo>its changelog</changelogGo> says when it is out.`,
        ),
      ]

const phpInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.PHP)
    ? [
        docsCode(DOCS_BASH, `composer require ${DOCS_PHP.package}`),
        docsText(
          "Laravel, Symfony and any project that loads Composer's autoloader find it by themselves.",
        ),
      ]
    : [
        docsNote(
          `The PHP package is not on Packagist yet. It will install as \`${DOCS_PHP.package}\`, and <changelogPhp>its changelog</changelogPhp> says when it is out.`,
        ),
      ]

const javaInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.JAVA)
    ? [
        docsCode(
          DOCS_XML,
          [
            '<dependency>',
            `    <groupId>${PRODUCT_MAVEN_GROUP}</groupId>`,
            `    <artifactId>${PRODUCT_MAVEN_ARTIFACT}</artifactId>`,
            `    <version>${DOCS_JAVA.version}</version>`,
            '</dependency>',
          ].join('\n'),
          SDK_JAVA_MANIFEST,
        ),
        docsText(
          `With Gradle it is \`implementation("${DOCS_JAVA.package}:${DOCS_JAVA.version}")\`.`,
        ),
      ]
    : [
        docsNote(
          `The Java SDK is not on Maven Central yet. It will install as \`${DOCS_JAVA.package}\`, and <changelogJava>its changelog</changelogJava> says when it is out.`,
        ),
      ]

const dotnetInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.DOTNET)
    ? [docsCode(DOCS_BASH, `dotnet add package ${DOCS_DOTNET.package}`)]
    : [
        docsNote(
          `The .NET SDK is not on NuGet yet. It will install as \`${DOCS_DOTNET.package}\`, and <changelogDotnet>its changelog</changelogDotnet> says when it is out.`,
        ),
      ]

const rustInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.RUST)
    ? [docsCode(DOCS_BASH, `cargo add ${DOCS_RUST.package}`)]
    : [
        docsNote(
          `The Rust SDK is not on crates.io yet. It will install as \`${DOCS_RUST.package}\`, and <changelogRust>its changelog</changelogRust> says when it is out.`,
        ),
      ]

const laravelInstall = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.LARAVEL)
    ? [docsCode(DOCS_BASH, `composer require ${DOCS_LARAVEL.package}`)]
    : [
        docsNote(
          `The Laravel package is not on Packagist yet. It will install as \`${DOCS_LARAVEL.package}\`, and <changelogLaravel>its changelog</changelogLaravel> says when it is out.`,
        ),
      ]

export const DOCS_PAGE_SDK: DocsPage = {
  ...DOCS_HEADS.SDK,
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
    {
      id: 'python',
      title: 'Python',
      blocks: [
        ...pythonInstall(),
        docsText(
          `The Python SDK runs on Python ${DOCS_PYTHON.floor} or newer and has no dependencies outside the standard library. This is version ${DOCS_PYTHON.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_PYTHON.keyEnv}\` and the address from \`${DOCS_PYTHON.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server, and refuses to start in a web page, as under Pyodide.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonOptions),
        docsTable(
          'The arguments of the Python client',
          ['Argument', 'Meaning'],
          [
            ['`api_key`', `The API key, first. Without it the client reads \`${DOCS_PYTHON.keyEnv}\`.`],
            [
              '`base_url`',
              `The address of the API. Without it the client reads \`${DOCS_PYTHON.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeout`',
              `How long to wait for an answer, in seconds. Without it the client waits ${DOCS_PYTHON.timeoutSeconds} seconds.`,
            ],
            retriesRow('`max_retries`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonFirstEmail),
      ],
    },
    {
      id: 'python-calls',
      title: 'Calls in Python',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>.<method>(input)\`, with a resource of two words written the way Python writes names: \`${DOCS_CLIENT}.api_keys.list()\`. The input is one dictionary with the field names of the API, such as \`"from"\` and \`"scheduledAt"\`, and a call returns what the API answered, as dictionaries and lists. A method that acts on one thing takes the id first.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonCalls),
        docsText(
          'The Python client follows no redirect, as the TypeScript one does, and sends a call again only when `max_retries` asks for it.',
        ),
        docsText(
          `\`each(${DOCS_CLIENT}.contacts.list, input)\` walks every page of a list and hands you one item at a time, in a \`for\` loop that you may leave whenever you like. A list whose address holds an id takes it in the input.`,
        ),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotency_key=\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. \`${DOCS_PYTHON.module}.types\` holds the input and the answer of every call as a \`TypedDict\` named after it, such as \`EmailsSendInput\` and \`EmailsSendOutput\`. They describe and never restrict, and the package ships \`py.typed\`, so mypy and Pyright read them.`,
        ),
        docsText(
          `A call that fails raises \`${DOCS_ERROR_CLASS}\`, with \`code\`, \`type\`, \`status\`, \`message\`, \`request_id\` and \`retry_after\`, the wait in seconds the API named. When the API could not be reached, \`__cause__\` holds what failed.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonErrors),
        docsTable(
          'The codes the Python client adds',
          ['Code', 'Meaning'],
          DOCS_PYTHON.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`verify_webhook(body, signature, secret)\` checks a delivery and returns its event, or raises \`invalid_signature\`. Give it the raw body, as bytes or text, and the \`${DOCS_PYTHON.signatureHeader}\` header, whose name the package exports as \`SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: `request.get_data()` and `request.headers` in Flask, `request.body` and `request.headers` in Django.',
        ),
      ],
    },
    {
      id: 'ruby',
      title: 'Ruby',
      blocks: [
        ...rubyInstall(),
        docsText(
          `The Ruby SDK runs on Ruby ${DOCS_RUBY.floor} or newer and has no dependencies outside the standard library. This is version ${DOCS_RUBY.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_RUBY.keyEnv}\` and the address from \`${DOCS_RUBY.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server, and refuses to start in a web page, as under ruby.wasm.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubySetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyOptions),
        docsTable(
          'The arguments of the Ruby client',
          ['Argument', 'Meaning'],
          [
            ['`api_key`', `The API key, first. Without it the client reads \`${DOCS_RUBY.keyEnv}\`.`],
            [
              '`base_url:`',
              `The address of the API. Without it the client reads \`${DOCS_RUBY.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeout:`',
              `How long to wait for an answer, in seconds. Without it the client waits ${DOCS_RUBY.timeoutSeconds} seconds.`,
            ],
            retriesRow('`max_retries:`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyFirstEmail),
      ],
    },
    {
      id: 'ruby-calls',
      title: 'Calls in Ruby',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>.<method>(...)\`, with a resource of two words written the way Ruby writes names: \`${DOCS_CLIENT}.api_keys.list\`. It takes keyword arguments with the field names of the API, such as \`from:\` and \`scheduledAt:\`, or one hash of them, and a call returns what the API answered, as hashes with symbol keys and arrays. A method that acts on one thing takes the id first.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyCalls),
        docsText(
          'The Ruby client follows no redirect, as the TypeScript one does, and sends a call again only when `max_retries:` asks for it.',
        ),
        docsText(
          `\`${DOCS_RUBY.module}.each(${DOCS_CLIENT}.contacts.method(:list), limit: 100)\` walks every page of a list and hands you one item at a time, to a block or, without one, as an \`Enumerator\` that asks for no page it does not need. A list whose address holds an id takes it with the input.`,
        ),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotency_key:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, and a \`Time\` is sent as an ISO 8601 date. A call or a resource named like a method every Ruby object has ends in an underscore, so printing a resource never calls the API: ${DOCS_RUBY_RENAMED_CALLS}. \`send\` keeps its name.`,
        ),
        docsText(
          `A call that fails raises \`${DOCS_RUBY.module}::Error\`, with \`code\`, \`type\`, \`status\`, \`message\`, \`request_id\` and \`retry_after\`, the wait in seconds the API named. When the API could not be reached, \`cause\` holds what failed.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyErrors),
        docsTable(
          'The codes the Ruby client adds',
          ['Code', 'Meaning'],
          DOCS_RUBY.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${DOCS_RUBY.module}.verify_webhook(payload:, signature:, secret:)\` checks a delivery and returns its event, or raises \`invalid_signature\`. Give it the raw body and the \`${DOCS_RUBY.signatureHeader}\` header, whose name the gem holds as \`${DOCS_RUBY.module}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: `request.raw_post` and `request.headers` in Rails, `request.body.read` and `request.get_header` in Rack.',
        ),
      ],
    },
    {
      id: 'go',
      title: 'Go',
      blocks: [
        ...goInstall(),
        docsText(
          `The Go SDK runs on Go ${DOCS_GO.floor} or newer and has no dependencies outside the standard library. This is version ${DOCS_GO.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API, compares the answers, and compiles and runs every Go example these pages print.`,
        ),
        docsText(
          `With no option, the client reads the key from \`${DOCS_GO.keyEnv}\` and the address from \`${DOCS_GO.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server, and refuses to start in a web page, as a WebAssembly build under \`js\`.`,
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goOptions),
        docsTable(
          'The options of the Go client',
          ['Option', 'Meaning'],
          [
            ['`WithAPIKey(key)`', `The API key. Without it the client reads \`${DOCS_GO.keyEnv}\`.`],
            [
              '`WithBaseURL(address)`',
              `The address of the API. Without it the client reads \`${DOCS_GO.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`WithTimeout(duration)`',
              `How long to wait for an answer. Without it the client waits ${DOCS_GO.timeoutSeconds} seconds.`,
            ],
            retriesRow('`WithMaxRetries(count)`'),
            [
              '`WithHTTPClient(client)`',
              'An `*http.Client` of your own, for a proxy or a test. The client turns its redirects off, and its transport decides how connections are kept.',
            ],
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goFirstEmail),
      ],
    },
    {
      id: 'go-calls',
      title: 'Calls in Go',
      blocks: [
        docsText(
          'A method is `client.<Resource>.<Method>(ctx, ...)`, with the words of the method list in the case Go exports them and with Go\'s initialisms: `client.APIKeys.List(ctx, nil)`. It takes a `context.Context` first, then the id for a method that acts on one thing, then a pointer to its input, and answers with a pointer to its answer, or an error.',
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goCalls),
        docsText(
          `The input and the answer are structs named after the call, such as \`${DOCS_GO.module}.EmailsSendInput\` and \`${DOCS_GO.module}.EmailsSendOutput\`, with the field names of the API in their JSON tags. A field you may leave out is a pointer, a slice or a map, and stays out of the request while it is \`nil\`: \`${DOCS_GO.module}.String\`, \`Int\`, \`Float\` and \`Bool\` make the pointer. A field that may also be \`null\` is a \`${DOCS_GO.module}.Nullable[T]\`: left empty it is not sent, \`${DOCS_GO.module}.Null[T]()\` sends \`null\`, \`${DOCS_GO.module}.NewNullable(value)\` sends the value, and \`Get\` reads it. A field that takes several kinds of value, such as a recipient that is one address or a list, is \`any\`. Encoding an answer with \`encoding/json\` gives back the JSON the API sent.`,
        ),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` take an \`IdempotencyKey\` in their input, which the API treats as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. The client opens a connection for each call and follows no redirect, sends a call again only when \`WithMaxRetries\` asks for it, and is safe to share between goroutines.`,
        ),
        docsText(
          `\`${DOCS_GO.module}.Each[${DOCS_GO.module}.ContactsListOutputData](ctx, client.Contacts.List, input)\` walks every page of a list in a \`range\` loop and hands you one item at a time, with an error when a page fails. Go checks that the call is a list and that the type is its item. For a list whose call takes an id first, pass a function that adds it.`,
        ),
        docsText(
          `A call that fails returns a \`*${DOCS_GO.module}.Error\`, with \`Code\`, \`Type\`, \`Status\`, \`Message\`, \`RequestID\` and \`RetryAfter\`, the wait in seconds the API named. \`Cause\` holds what failed underneath, which \`errors.Is\` and \`errors.As\` reach. A call whose context is canceled, or reaches its deadline, before the API answers or while the client waits to try again ends with \`aborted\`.`,
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goErrors),
        docsTable(
          'The codes the Go client adds',
          ['Code', 'Meaning'],
          DOCS_GO.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${DOCS_GO.module}.VerifyWebhook(body, signature, secret)\` checks a delivery and returns its event, or an error with \`invalid_signature\`. Give it the raw body and the \`${DOCS_GO.signatureHeader}\` header, whose name the package holds as \`${DOCS_GO.module}.SignatureHeader\`. \`WithTolerance\` widens the five minutes a delivery may be old.`,
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goWebhook),
        docsText(
          'Mount it on your server with `http.HandleFunc`, or call it from the handler of your router with its request and response writer.',
        ),
        docsNote(
          'pkg.go.dev lists every type and call of the package with its signature, and no descriptions: the code carries none, so these pages and the README describe it.',
        ),
      ],
    },
    {
      id: 'php',
      title: 'PHP',
      blocks: [
        ...phpInstall(),
        docsText(
          `The PHP SDK runs on PHP ${DOCS_PHP.floor} or newer and needs no other package, only PHP's own curl and json extensions. This is version ${DOCS_PHP.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_PHP.keyEnv}\` and the address from \`${DOCS_PHP.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpOptions),
        docsTable(
          'The arguments of the PHP client',
          ['Argument', 'Meaning'],
          [
            ['`apiKey`', `The API key, first. Without it the client reads \`${DOCS_PHP.keyEnv}\`.`],
            [
              '`baseUrl:`',
              `The address of the API. Without it the client reads \`${DOCS_PHP.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeout:`',
              `How long one try of a call may take, in seconds. Without it the client waits ${DOCS_PHP.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            retriesRow('`maxRetries:`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpFirstEmail),
      ],
    },
    {
      id: 'php-calls',
      title: 'Calls in PHP',
      blocks: [
        docsText(
          `A method is \`$${DOCS_CLIENT}-><resource>-><method>(...)\`, with the names of the method list unchanged: \`$${DOCS_CLIENT}->apiKeys->list()\`. It takes one array with the field names of the API, such as \`from\` and \`scheduledAt\`, and a call returns what the API answered, as arrays with the field names of the API as keys. A method whose address holds an id takes the id first, and an empty JSON object is written \`(object) []\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotencyKey:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, and a \`DateTimeInterface\` is sent as an ISO 8601 date. The client follows no redirect and sends a call again only when \`maxRetries:\` asks for it.`,
        ),
        docsText(
          `\`${DOCS_PHP.module}\\Client::each($${DOCS_CLIENT}->contacts->list(...), $input)\` walks every page of a list and hands you one item at a time, in a \`foreach\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
        docsText(
          `A call that fails throws \`${DOCS_PHP.module}\\${SDK_PHP_ERROR}\`, with \`getCode()\`, \`type\`, \`status\`, \`getMessage()\`, \`requestId\` and \`retryAfter\`, the wait in seconds the API named. \`getPrevious()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpErrors),
        docsTable(
          'The codes the PHP client adds',
          ['Code', 'Meaning'],
          DOCS_PHP.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${DOCS_PHP.module}\\${SDK_PHP_WEBHOOK}::verify(payload:, signature:, secret:)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_PHP.signatureHeader}\` header, whose name the package holds as \`${DOCS_PHP.module}\\${SDK_PHP_WEBHOOK}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: `$request->getContent()` and `$request->header()` in Laravel, `$request->getContent()` and `$request->headers->get()` in Symfony.',
        ),
      ],
    },
    {
      id: 'laravel',
      title: 'Laravel',
      blocks: [
        ...laravelInstall(),
        docsText(
          `The Laravel package sits on the PHP SDK and runs on Laravel ${DOCS_LARAVEL.frameworks.join(' and ')} with PHP ${DOCS_LARAVEL.floor} or newer. This is version ${DOCS_LARAVEL.version}. It sends your application's mail through the API, puts every call behind a facade and turns webhooks into events. A test sends mail through it to the API on each of those versions of Laravel.`,
        ),
        docsText(
          `Laravel finds the package by itself. Put your key in \`.env\` as \`${DOCS_LARAVEL.keyEnv}\`, then add the mailer to \`config/mail.php\` and make it the default, or set \`MAIL_MAILER=${DOCS_LARAVEL.mailer}\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelMailer),
        docsText(
          'Every mailable, notification and `Mail::` call then goes out through the API, from the address in `MAIL_FROM_ADDRESS`, which must be on a verified domain. The sent message carries the id of the email.',
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelSend),
        docsTable(
          'What a Laravel message becomes',
          ['In Laravel', 'In the API'],
          [
            ['From, with its name', '`from`'],
            ['To, Cc and Bcc', '`to`, `cc` and `bcc`: the addresses, without their names'],
            ['The first Reply-To', '`replyTo`'],
            ['The subject, the HTML and the plain text', '`subject`, `html` and `text`'],
            ['Attachments', '`attachments`, with their names and types'],
            ['`metadata` of the envelope', '`tags`'],
            ['Every other header', '`headers`'],
            [
              `A header named \`${DASHBOARD_IDEMPOTENCY_HEADER}\``,
              'The idempotency key of the send, so a repeat sends nothing twice',
            ],
          ],
        ),
        docsText(
          `The service writes the message id, the date and the MIME headers itself, so one you set is left out, and a picture embedded in a message arrives as an attachment. When the API refuses an email, the mailer throws Symfony's \`TransportException\` with the sentence of the API, and \`getPrevious()\` is the \`${DOCS_PHP.module}\\${SDK_PHP_ERROR}\` with its code. A second mailer can carry a \`key\` of its own.`,
        ),
        docsText(
          `For everything else there is the facade, which gives each resource as a method, and \`${DOCS_PHP.module}\\Client\` can be injected wherever Laravel resolves a class. The calls are those of the PHP SDK.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelFacade),
        docsText(
          `For <webhooks>webhooks</webhooks>, add an endpoint with the address of your application and \`/${DOCS_LARAVEL.webhookPath}\`, and put its signing secret in \`.env\` as \`${DOCS_LARAVEL.secretEnv}\`. The package checks the signature of every delivery, answers a wrong one or one more than ${DOCS_LARAVEL.toleranceSeconds} seconds old with a 400, and hands the others to your listeners as one event, with its \`type\`, its \`id\` and its \`data\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelWebhook),
        docsText(
          `\`php artisan vendor:publish --tag=${DOCS_LARAVEL.configTag}\` copies the settings into your application: the key, the address of the API, the timeout, the number of retries, and the secret, the path and the tolerance of the webhook route. The package keeps a version of its own, and <changelogLaravel>its changelog</changelogLaravel> lists every version.`,
        ),
      ],
    },
    {
      id: 'java',
      title: 'Java',
      blocks: [
        ...javaInstall(),
        docsText(
          `The Java SDK runs on Java ${DOCS_JAVA.floor} or newer and has no dependency: it uses the HTTP client of the JDK. This is version ${DOCS_JAVA.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_JAVA.keyEnv}\` and the address from \`${DOCS_JAVA.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server. A client keeps nothing between calls, so build one and share it.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaOptions),
        docsTable(
          'The settings of the Java client',
          ['Setting', 'Meaning'],
          [
            [
              '`apiKey(key)`',
              `The API key. Without it the client reads \`${DOCS_JAVA.keyEnv}\`. \`new ${SDK_JAVA_CLIENT}(key)\` is the short form.`,
            ],
            [
              '`baseUrl(address)`',
              `The address of the API. Without it the client reads \`${DOCS_JAVA.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeout(duration)`',
              `How long one try of a call may take, as a \`Duration\`. Without it the client waits ${DOCS_JAVA.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            retriesRow('`maxRetries(count)`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaFirstEmail),
      ],
    },
    {
      id: 'java-calls',
      title: 'Calls in Java',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>().<method>(...)\`, with the names of the method list unchanged: \`${DOCS_CLIENT}.apiKeys().list()\`. It takes one \`Map<String, Object>\` with the field names of the API, such as \`from\` and \`scheduledAt\`, and returns what the API answered as a \`Map<String, Object>\` with the same names: an object is a \`Map\`, a list a \`List\`, a whole number a \`Long\` and any other number a \`Double\`. \`${SDK_JAVA_BODY}.of(name, value, ...)\` builds a map in the order you write it and takes \`null\` values. A method whose address holds an id takes the id first.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take an idempotency key as their second argument, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. An \`Instant\`, an \`OffsetDateTime\`, a \`ZonedDateTime\` and a \`Date\` are sent as an ISO 8601 date, and a \`byte[]\` as Base64. The client follows no redirect and sends a call again only when \`maxRetries\` asks for it.`,
        ),
        docsText(
          `\`${SDK_JAVA_CLIENT}.each(${DOCS_CLIENT}.contacts()::list, input)\` walks every page of a list and hands you one item at a time, as an \`Iterable\` for a \`for\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
        docsText(
          `A call that fails throws \`${DOCS_JAVA.module}.${SDK_JAVA_ERROR}\`, an unchecked exception with \`code()\`, \`type()\`, \`status()\`, \`getMessage()\`, \`requestId()\` and \`retryAfter()\`, the wait in seconds the API named. \`getCause()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaErrors),
        docsTable(
          'The codes the Java client adds',
          ['Code', 'Meaning'],
          DOCS_JAVA.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${SDK_JAVA_WEBHOOK}.verify(payload, signature, secret)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_JAVA.signatureHeader}\` header, whose name the package holds as \`${SDK_JAVA_WEBHOOK}.SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: a `@RequestBody String` and a `@RequestHeader` in Spring, `request.getReader()` and `request.getHeader()` in a servlet.',
        ),
        docsNote(
          'The code carries no Javadoc, so these pages and the README describe it.',
        ),
      ],
    },
    {
      id: 'dotnet',
      title: '.NET',
      blocks: [
        ...dotnetInstall(),
        docsText(
          `The .NET SDK runs on .NET ${DOCS_DOTNET.floor} or newer and has no dependency. This is version ${DOCS_DOTNET.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_DOTNET.keyEnv}\` and the address from \`${DOCS_DOTNET.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server. A client keeps nothing between calls, so build one and share it.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetOptions),
        docsTable(
          'The options of the .NET client',
          ['Option', 'Meaning'],
          [
            [
              '`ApiKey`',
              `The API key. Without it the client reads \`${DOCS_DOTNET.keyEnv}\`. \`new ${SDK_DOTNET_CLIENT}(key)\` is the short form.`,
            ],
            [
              '`BaseUrl`',
              `The address of the API. Without it the client reads \`${DOCS_DOTNET.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`Timeout`',
              `How long one try of a call may take, as a \`TimeSpan\`. Without it the client waits ${DOCS_DOTNET.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            retriesRow('`MaxRetries`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetFirstEmail),
      ],
    },
    {
      id: 'dotnet-calls',
      title: 'Calls in .NET',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<Resource>.<Method>Async(...)\`, with the words of the method list in the case C# writes them: \`${DOCS_CLIENT}.ApiKeys.ListAsync()\`. It takes one \`${SDK_DOTNET_BODY}\`, or any \`IReadOnlyDictionary<string, object?>\`, with the field names of the API, such as \`from\` and \`scheduledAt\`, and returns what the API answered as a \`JsonObject\` of \`System.Text.Json.Nodes\` with the same names. A method whose address holds an id takes the id first, and every method takes a \`CancellationToken\` last.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotencyKey:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. A \`DateTimeOffset\` and a \`DateTime\` are sent as an ISO 8601 date, and a \`byte[]\` as Base64. The client opens a connection for each call, follows no redirect and sends a call again only when \`MaxRetries\` asks for it.`,
        ),
        docsText(
          `\`${SDK_DOTNET_CLIENT}.EachAsync(${DOCS_CLIENT}.Contacts.ListAsync, input)\` walks every page of a list and hands you one item at a time, in an \`await foreach\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
        docsText(
          `A call that fails throws \`${SDK_DOTNET_ERROR}\`, with \`Code\`, \`Type\`, \`Status\`, \`Message\`, \`RequestId\` and \`RetryAfter\`, the wait in seconds the API named. \`InnerException\` holds what failed underneath.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetErrors),
        docsTable(
          'The codes the .NET client adds',
          ['Code', 'Meaning'],
          DOCS_DOTNET.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${SDK_DOTNET_WEBHOOK}.Verify(payload, signature, secret)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_DOTNET.signatureHeader}\` header, whose name the package holds as \`${SDK_DOTNET_WEBHOOK}.SignatureHeader\`.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: in ASP.NET Core, read `Request.Body` to its end and take the header from `Request.Headers`.',
        ),
        docsNote(
          'The code carries no XML documentation, so these pages and the README describe it.',
        ),
      ],
    },
    {
      id: 'rust',
      title: 'Rust',
      blocks: [
        ...rustInstall(),
        docsText(
          `The Rust SDK runs on Rust ${DOCS_RUST.floor} or newer. Its calls block until the API answers, so it needs no async runtime, and it depends on four crates: ${SDK_RUST_DEPENDENCIES.map((name) => `\`${name}\``).join(', ')}. Cargo installs what they need with them, rustls for TLS among them. This is version ${DOCS_RUST.version}. It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.`,
        ),
        docsText(
          `With nothing given, the client reads the key from \`${DOCS_RUST.keyEnv}\` and the address from \`${DOCS_RUST.urlEnv}\`, and calls our cloud when that is empty. Like the TypeScript SDK it runs on a server. A client keeps nothing between calls and is \`Send\`, \`Sync\` and \`Clone\`, so build one and share it.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustOptions),
        docsTable(
          'The settings of the Rust client',
          ['Setting', 'Meaning'],
          [
            [
              '`api_key(key)`',
              `The API key. Without it the client reads \`${DOCS_RUST.keyEnv}\`. \`${SDK_RUST_CLIENT}::with_key(key)\` is the short form.`,
            ],
            [
              '`base_url(url)`',
              `The address of the API. Without it the client reads \`${DOCS_RUST.urlEnv}\`, and without that it calls our cloud.`,
            ],
            [
              '`timeout(duration)`',
              `How long one try of a call may take, as a \`Duration\`. Without it the client waits ${DOCS_RUST.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            retriesRow('`max_retries(count)`'),
          ],
        ),
        docsText('Then send an email:'),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustFirstEmail),
        docsText(
          'The Rust on this page is the inside of a function that returns a `Result`, which is what `?` needs.',
        ),
      ],
    },
    {
      id: 'rust-calls',
      title: 'Calls in Rust',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>().<method>(...)\`, with the words of the method list in the case Rust writes them: \`${DOCS_CLIENT}.api_keys().list(None)\`. It takes one \`serde_json::Value\` that holds an object, with the field names of the API, such as \`from\` and \`scheduledAt\`, and returns what the API answered as a \`Value\` with the same names. Build it with \`json!\`, which the crate hands on as \`${DOCS_RUST.module}::json\`. A method whose address holds an id takes the id first, and one whose input may be left out takes \`None\` in its place.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` have a second form whose name ends in \`${SDK_RUST_IDEMPOTENT}\`. It takes an idempotency key after the input and sends it as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. A value prints as JSON, so a string prints with its quotes, and \`email["id"].as_str()\` gives its text. The client opens a connection for each call, follows no redirect and sends a call again only when \`max_retries\` asks for it.`,
        ),
        docsText(
          `\`${DOCS_RUST.module}::each(|input| ${DOCS_CLIENT}.contacts().list(input), input)\` walks every page of a list and hands you one item at a time, as an \`Iterator\` of \`Result\`s that you may leave whenever you like. For a list whose address holds an id, the function adds it.`,
        ),
        docsText(
          `A call that fails returns an \`${DOCS_RUST.module}::${SDK_RUST_ERROR}\`, with \`code()\`, \`error_type()\`, \`status()\`, \`message()\`, \`request_id()\` and \`retry_after()\`, the wait in seconds the API named. It prints its message, and \`source()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustErrors),
        docsTable(
          'The codes the Rust client adds',
          ['Code', 'Meaning'],
          DOCS_RUST.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
        docsText(
          `\`${SDK_RUST_WEBHOOK}::verify(payload, signature, secret)\` checks a delivery and returns its event, or an \`invalid_signature\` error. Give it the raw body, as bytes or as text, and the \`${DOCS_RUST.signatureHeader}\` header, whose name the crate holds as \`${SDK_RUST_WEBHOOK}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers, before anything parses the body: in axum, take the body as `Bytes` and the header from the `HeaderMap`.',
        ),
        docsNote(
          'The code carries no doc comments, so these pages and the README, which docs.rs shows, describe it.',
        ),
      ],
    },
    {
      id: 'languages',
      title: 'Other languages',
      blocks: [
        docsText(
          `TypeScript, Python, Ruby, Go, PHP, Java, .NET and Rust have an SDK. From any other language, call the API over HTTP: <api>the reference</api> shows every request as cURL, and \`GET ${API_PATHS.DASHBOARD_OPENAPI}\` is an OpenAPI document that a generator can turn into a client.`,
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
      id: 'sign-in',
      title: 'Sign in from the browser',
      blocks: [
        docsText(
          'A client can also connect with the address alone. The server answers that a sign-in is needed, and the client opens the dashboard in your browser. You choose the workspace and whether it may do everything or only send, then allow it. A key is made for that client, named after it, and handed to it. The key is on the API keys page like any other, and revoking it signs the client out. It is signed out too when you leave the workspace, when your role there can no longer make keys, or when you delete your account.',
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
          'Each tool carries hints: `readOnlyHint` when it only reads, `destructiveHint` when it creates, changes, sends or removes something, `idempotentHint` when repeating it changes nothing more, and `openWorldHint` when it reaches beyond the workspace, such as by sending email or calling another service.',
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
          `The client gets no answer from the address: check that it is \`${DOCS_MCP_URL}\`, with nothing after it. A client that runs in the cloud, such as Claude on the web, reaches a server of your own only at a public address on https, never at localhost.`,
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
            ['HTML body, and text body', `${numbered(DASHBOARD_BODY_MAX)} characters each`],
            ['Headers of your own', `${DASHBOARD_EMAIL_HEADERS_MAX}`],
            ['Tags', `${DASHBOARD_EMAIL_TAGS_MAX}`],
            ['Attachments', `${DASHBOARD_ATTACHMENTS_MAX} files, 10 MB together`],
            ['Emails in one batch', `${DASHBOARD_BATCH_MAX}`],
            ['Scheduling ahead', '30 days'],
            ['Names', `${DASHBOARD_NAME_MAX} characters`],
            ['Items on one page of a list', `${DASHBOARD_PAGE_SIZE_MAX}`],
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
          'One person has one free workspace. Another one is paid for before it exists: `workspace.create` takes the plan to buy and answers with the address of a checkout page, and the workspace is made when the payment arrives. Asking for another workspace without a plan answers `workspace_limit`. When a paid plan is over for good, cancelled or left unpaid, the teammates of the workspace and its open invitations are removed. A renewal that failed and is still being retried removes nobody. Without its plan the workspace goes back to the free plan when its owner has no other free workspace, and otherwise it is locked until its owner chooses a plan or closes it: nothing is sent or added, and a person who opens it gets `403` with the code `limit_reached` for anything but its settings and billing. A server of your own sells no plans, so every workspace made on it works at once, on the `self_hosted` plan with the limits its owner sets under Settings, Server.',
        ),
        docsList(
          'Emails and API requests are counted by calendar month, in UTC, and the counts start again on the first.',
          'On a plan that stops at its limits, an email, a batch or a broadcast that would pass the number of the month is refused with `email_limit`. An automation that would send pauses itself and says so.',
          'On a plan that charges, sending goes on. Each email past a limit is counted, and the workspace shows the count and what it costs so far as `extra`.',
          'Mail that arrives is never turned away. Past the limit it is still stored, and on a plan that charges it counts as extra.',
          'The images you upload and the copies of images, the picture of the workspace, and the text, the HTML and the files of received mail, count toward the storage of the plan. Once it is full no new copy is made: an image is left out of the email until there is room, a received file is listed as not kept, a received email is kept without its text and HTML and says why in `bodyReason`, and an upload is refused with `storage_full`. Nothing already stored is deleted, and deleting an image, a received file or a received email frees its room.',
          'The owner and the admins of a workspace get an email when four fifths of a month of one kind of email is used, and again at the limit. They hear about contacts the same way, and about the last domain or seat the plan includes when it is taken.',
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
          'The plans are data too. `billing.plans` lists them with their prices and marks the one the workspace is on, `billing.checkout` answers with the address of a checkout page for another plan, `billing.portal` with the page where the card and the plan are managed, and `billing.invoices` with what the workspace was charged.',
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

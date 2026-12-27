import {
  DOCS_BASH,
  DOCS_CLIENT,
  DOCS_DOTNET,
  DOCS_DOTNET_CODE,
  DOCS_ELIXIR_CODE,
  DOCS_ERROR_CLASS,
  DOCS_GO,
  DOCS_GO_CODE,
  DOCS_JAVA,
  DOCS_JAVA_CODE,
  DOCS_KEY_ENV,
  DOCS_PHP,
  DOCS_PHP_CODE,
  DOCS_PY,
  DOCS_PYTHON,
  DOCS_RB,
  DOCS_RUBY,
  DOCS_RUST,
  DOCS_RUST_CODE,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import { DOCS_GUIDE_PATHS } from '@/constants/docs-guide-paths'
import {
  DOCS_GUIDE_APP,
  DOCS_GUIDE_RAW_BODY,
  DOCS_GUIDE_REPEAT,
  DOCS_SECRET_ENV,
  docsGuideCode,
  docsGuideEndpoint,
  docsGuideRun,
  docsGuideStart,
} from '@/constants/docs-guides'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import {
  docsDotnetInstall,
  docsGoInstall,
  docsJavaInstall,
  docsPhpInstall,
  docsPythonInstall,
  docsReleased,
  docsRubyInstall,
  docsRustInstall,
} from '@/constants/docs-installs'
import { docsRetriesRow } from '@/constants/docs-snippets'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsPage, DocsSection } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_CAMEL_HUMP } from '@repo/api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '@repo/api/constants/dashboard-emails'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '@repo/api/constants/dashboard-webhooks'
import {
  SDK_DOTNET_BODY,
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_ERROR,
  SDK_DOTNET_WEBHOOK,
} from '@repo/api/constants/sdk-dotnet'
import {
  SDK_JAVA_BODY,
  SDK_JAVA_CLIENT,
  SDK_JAVA_ERROR,
  SDK_JAVA_WEBHOOK,
} from '@repo/api/constants/sdk-java'
import { SDK_PHP_ERROR, SDK_PHP_WEBHOOK } from '@repo/api/constants/sdk-php'
import { SDK_RUBY_RESERVED } from '@repo/api/constants/sdk-ruby'
import {
  SDK_RUST_CLIENT,
  SDK_RUST_DEPENDENCIES,
  SDK_RUST_ERROR,
  SDK_RUST_IDEMPOTENT,
  SDK_RUST_WEBHOOK,
} from '@repo/api/constants/sdk-rust'
import type {
  DashboardDocsSdkCode,
  DashboardDocsLanguageFacts,
} from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_GUIDE_SAME_LIST: string =
  'It is written from the same list of methods as the TypeScript SDK, and a test calls every method of both against the API and compares the answers.'

const environment = (facts: DashboardDocsLanguageFacts): string =>
  `With nothing given, the client reads the key from \`${facts.keyEnv}\` and the address from \`${facts.urlEnv}\`, and calls our cloud when that is empty.`

const addressRow = (option: string, facts: DashboardDocsLanguageFacts): [string, string] => [
  option,
  `The address of the API. Without it the client reads \`${facts.urlEnv}\`, and without that it calls our cloud.`,
]

const addedCodes = (language: string, codes: DashboardDocsSdkCode[]): DocsBlock[] => [
  docsText('The API has its own <errors>error codes</errors>. The client adds these for what goes wrong around the answer.'),
  docsTable(
    `The codes the ${language} client adds`,
    ['Code', 'Meaning'],
    codes.map((entry) => [`\`${entry.code}\``, entry.message]),
  ),
]

const afterSending = (): DocsBlock =>
  docsText(
    'It prints the id of the email and `queued`. The email leaves a moment later, and <refEmails>the API</refEmails> says what became of it.',
  )

const nextSection = (changelog: string): DocsSection => ({
  id: 'next',
  title: 'Go on from here',
  blocks: [
    docsList(
      '<sending>Sending email</sending>: attachments, a template, a time to send at and a hundred emails in one request.',
      DOCS_GUIDE_REPEAT,
      '<webhooks>Webhooks</webhooks>: every event and what it carries.',
      '<api>API reference</api>: every method, with an example that ran.',
      changelog,
    ),
  ],
})

const endpoint = (): DocsBlock[] =>
  docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\``, `${DOCS_GUIDE_APP}${DOCS_GUIDE_PATHS.PLAIN_WEBHOOK}`)

export const DOCS_GUIDE_PYTHON: DocsPage = {
  ...DOCS_GUIDE_HEADS.PYTHON,
  sections: [
    docsGuideStart(
      `The SDK runs on Python ${DOCS_PYTHON.floor} or newer and needs nothing outside the standard library. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.PYTHON, DOCS_PYTHON.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsPythonInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(environment(DOCS_PYTHON)),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonOptions),
        docsTable(
          'The arguments of the Python client',
          ['Argument', 'Meaning'],
          [
            ['`api_key`', `The API key, first. Without it the client reads \`${DOCS_PYTHON.keyEnv}\`.`],
            addressRow('`base_url`', DOCS_PYTHON),
            [
              '`timeout`',
              `How long to wait for an answer, in seconds. Without it the client waits ${DOCS_PYTHON.timeoutSeconds} seconds.`,
            ],
            docsRetriesRow('`max_retries`'),
          ],
        ),
        docsNote(
          'It runs on a server, and refuses to start in a web page, as under Pyodide: anyone who opens the page could read the key.',
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>.<method>(input)\`, with a resource of two words written the way Python writes names: \`${DOCS_CLIENT}.api_keys.list()\`. The input is one dictionary with the field names of the API, such as \`"from"\` and \`"scheduledAt"\`, and a call returns what the API answered, as dictionaries and lists. A method that acts on one thing takes the id first.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotency_key=\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. The client follows no redirect, and sends a call again only when \`max_retries\` asks for it.`,
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`each(${DOCS_CLIENT}.contacts.list, input)\` walks every page of a list and hands you one item at a time, in a \`for\` loop that you may leave whenever you like. A list whose address holds an id takes it in the input.`,
        ),
      ],
    },
    {
      id: 'types',
      title: 'Types',
      blocks: [
        docsText(
          `\`${DOCS_PYTHON.module}.types\` holds the input and the answer of every call as a \`TypedDict\` named after it, such as \`EmailsSendInput\` and \`EmailsSendOutput\`. They describe and never restrict, and the package ships \`py.typed\`, so mypy and Pyright read them.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails raises \`${DOCS_ERROR_CLASS}\`, with \`code\`, \`type\`, \`status\`, \`message\`, \`request_id\` and \`retry_after\`, the wait in seconds the API named. When the API could not be reached, \`__cause__\` holds what failed.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonErrors),
        ...addedCodes('Python', DOCS_PYTHON.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`verify_webhook(body, signature, secret)\` checks a delivery and returns its event, or raises \`invalid_signature\`. Give it the raw body, as bytes or text, and the \`${DOCS_PYTHON.signatureHeader}\` header, whose name the package exports as \`SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_PY, DOCS_INDEX.snippets.pythonWebhook),
        docsText('Call it from your framework with the raw body and the headers.'),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsList(
          '<django>Django</django>: a view, and an email backend for `send_mail`.',
          '<flask>Flask</flask>: both routes in one file.',
          '<fastapi>FastAPI</fastapi>: sending without holding up the event loop.',
        ),
      ],
    },
    nextSection('<changelogPython>The changelog</changelogPython> lists every version of the package.'),
  ],
}

const rubyWord = (word: string): string => {
  const snake = word.replace(DASHBOARD_CAMEL_HUMP, '_$1').toLowerCase()
  return SDK_RUBY_RESERVED.includes(snake) ? `${snake}_` : snake
}

export const DOCS_RUBY_RENAMED_CALLS: string = DOCS_RESOURCES
  .flatMap((resource) => resource.methods)
  .filter((method) => method.sdk)
  .map((method) => method.name.split('.').map(rubyWord))
  .filter((words) => words.some((word) => word.endsWith('_')))
  .map((words) => `\`${words.join('.')}\``)
  .join(', ')

export const DOCS_GUIDE_RUBY: DocsPage = {
  ...DOCS_GUIDE_HEADS.RUBY,
  sections: [
    docsGuideStart(
      `The SDK runs on Ruby ${DOCS_RUBY.floor} or newer and needs nothing outside the standard library. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.RUBY, DOCS_RUBY.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsRubyInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(environment(DOCS_RUBY)),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubySetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyOptions),
        docsTable(
          'The arguments of the Ruby client',
          ['Argument', 'Meaning'],
          [
            ['`api_key`', `The API key, first. Without it the client reads \`${DOCS_RUBY.keyEnv}\`.`],
            addressRow('`base_url:`', DOCS_RUBY),
            [
              '`timeout:`',
              `How long to wait for an answer, in seconds. Without it the client waits ${DOCS_RUBY.timeoutSeconds} seconds.`,
            ],
            docsRetriesRow('`max_retries:`'),
          ],
        ),
        docsNote(
          'It runs on a server, and refuses to start in a web page, as under ruby.wasm: anyone who opens the page could read the key.',
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>.<method>(...)\`, with a resource of two words written the way Ruby writes names: \`${DOCS_CLIENT}.api_keys.list\`. It takes keyword arguments with the field names of the API, such as \`from:\` and \`scheduledAt:\`, or one hash of them, and a call returns what the API answered, as hashes with symbol keys and arrays. A method that acts on one thing takes the id first.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotency_key:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, and a \`Time\` is sent as an ISO 8601 date. The client follows no redirect, and sends a call again only when \`max_retries:\` asks for it.`,
        ),
        docsText(
          `A call or a resource named like a method every Ruby object has ends in an underscore, so printing a resource never calls the API: ${DOCS_RUBY_RENAMED_CALLS}. \`send\` keeps its name.`,
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${DOCS_RUBY.module}.each(${DOCS_CLIENT}.contacts.method(:list), limit: 100)\` walks every page of a list and hands you one item at a time, to a block or, without one, as an \`Enumerator\` that asks for no page it does not need. A list whose address holds an id takes it with the input.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails raises \`${DOCS_RUBY.module}::Error\`, with \`code\`, \`type\`, \`status\`, \`message\`, \`request_id\` and \`retry_after\`, the wait in seconds the API named. When the API could not be reached, \`cause\` holds what failed.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyErrors),
        ...addedCodes('Ruby', DOCS_RUBY.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${DOCS_RUBY.module}.verify_webhook(payload:, signature:, secret:)\` checks a delivery and returns its event, or raises \`invalid_signature\`. Give it the raw body and the \`${DOCS_RUBY.signatureHeader}\` header, whose name the gem holds as \`${DOCS_RUBY.module}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_RB, DOCS_INDEX.snippets.rubyWebhook),
        docsText(
          'Call it from your framework with the raw body and the headers: `request.raw_post` and `request.headers` in Rails, `request.body.read` and `request.get_header` in Rack.',
        ),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsText(
          '<rails>Ruby on Rails</rails> has a page of its own, with a controller and a delivery method for Action Mailer.',
        ),
      ],
    },
    nextSection('<changelogRuby>The changelog</changelogRuby> lists every version of the gem.'),
  ],
}

export const DOCS_GUIDE_GO: DocsPage = {
  ...DOCS_GUIDE_HEADS.GO,
  sections: [
    docsGuideStart(
      `The SDK runs on Go ${DOCS_GO.floor} or newer and needs nothing outside the standard library. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.GO, DOCS_GO.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsGoInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(environment(DOCS_GO)),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goOptions),
        docsTable(
          'The options of the Go client',
          ['Option', 'Meaning'],
          [
            ['`WithAPIKey(key)`', `The API key. Without it the client reads \`${DOCS_GO.keyEnv}\`.`],
            addressRow('`WithBaseURL(address)`', DOCS_GO),
            [
              '`WithTimeout(duration)`',
              `How long to wait for an answer. Without it the client waits ${DOCS_GO.timeoutSeconds} seconds.`,
            ],
            docsRetriesRow('`WithMaxRetries(count)`'),
            [
              '`WithHTTPClient(client)`',
              'An `*http.Client` of your own, for a proxy or a test. The client turns its redirects off, and its transport decides how connections are kept.',
            ],
          ],
        ),
        docsNote(
          'It runs on a server, and refuses to start in a web page, as a WebAssembly build under `js`: anyone who opens the page could read the key.',
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          "A method is `client.<Resource>.<Method>(ctx, ...)`, with the words of the method list in the case Go exports them and with Go's initialisms: `client.APIKeys.List(ctx, nil)`. It takes a `context.Context` first, then the id for a method that acts on one thing, then a pointer to its input, and answers with a pointer to its answer, or an error.",
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goCalls),
        docsText(
          '`emails.send`, `emails.batch` and `events.send` take an `IdempotencyKey` in their input, which the API treats as the header of that name. The client keeps its connections open between calls and follows no redirect, sends a call again only when `WithMaxRetries` asks for it, and is safe to share between goroutines.',
        ),
      ],
    },
    {
      id: 'types',
      title: 'Inputs and answers',
      blocks: [
        docsText(
          `The input and the answer are structs named after the call, such as \`${DOCS_GO.module}.EmailsSendInput\` and \`${DOCS_GO.module}.EmailsSendOutput\`, with the field names of the API in their JSON tags. Encoding an answer with \`encoding/json\` gives back the JSON the API sent.`,
        ),
        docsList(
          `A field you may leave out is a pointer, a slice or a map, and stays out of the request while it is \`nil\`. \`${DOCS_GO.module}.String\`, \`Int\`, \`Float\` and \`Bool\` make the pointer.`,
          `A field that may also be \`null\` is a \`${DOCS_GO.module}.Nullable[T]\`. Left empty it is not sent, \`${DOCS_GO.module}.Null[T]()\` sends \`null\`, \`${DOCS_GO.module}.NewNullable(value)\` sends the value, and \`Get\` reads it.`,
          'A field that takes several kinds of value, such as a recipient that is one address or a list, is `any`.',
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${DOCS_GO.module}.Each[${DOCS_GO.module}.ContactsListOutputData](ctx, client.Contacts.List, input)\` walks every page of a list in a \`range\` loop and hands you one item at a time, with an error when a page fails. Go checks that the call is a list and that the type is its item. For a list whose call takes an id first, pass a function that adds it.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails returns a \`*${DOCS_GO.module}.Error\`, with \`Code\`, \`Type\`, \`Status\`, \`Message\`, \`RequestID\` and \`RetryAfter\`, the wait in seconds the API named. \`Cause\` holds what failed underneath, which \`errors.Is\` and \`errors.As\` reach. A call whose context is canceled, or reaches its deadline, before the API answers or while the client waits to try again ends with \`aborted\`.`,
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goErrors),
        ...addedCodes('Go', DOCS_GO.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${DOCS_GO.module}.VerifyWebhook(body, signature, secret)\` checks a delivery and returns its event, or an error with \`invalid_signature\`. Give it the raw body and the \`${DOCS_GO.signatureHeader}\` header, whose name the package holds as \`${DOCS_GO.module}.SignatureHeader\`. \`WithTolerance\` widens the five minutes a delivery may be old.`,
        ),
        docsCode(DOCS_GO_CODE, DOCS_INDEX.snippets.goWebhook),
        docsText(
          'Mount it on your server with `http.HandleFunc`, or call it from the handler of your router with its request and response writer.',
        ),
        ...endpoint(),
      ],
    },
    nextSection('<changelogGo>The changelog</changelogGo> lists every version of the module.'),
  ],
}

export const DOCS_GUIDE_PHP: DocsPage = {
  ...DOCS_GUIDE_HEADS.PHP,
  sections: [
    docsGuideStart(
      `The SDK runs on PHP ${DOCS_PHP.floor} or newer and needs no other package, only PHP's own curl and json extensions. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.PHP, DOCS_PHP.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsPhpInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(environment(DOCS_PHP)),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpSetup),
        docsText('Or give them yourself.'),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpOptions),
        docsTable(
          'The arguments of the PHP client',
          ['Argument', 'Meaning'],
          [
            ['`apiKey`', `The API key, first. Without it the client reads \`${DOCS_PHP.keyEnv}\`.`],
            addressRow('`baseUrl:`', DOCS_PHP),
            [
              '`timeout:`',
              `How long one try of a call may take, in seconds. Without it the client waits ${DOCS_PHP.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            docsRetriesRow('`maxRetries:`'),
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`$${DOCS_CLIENT}-><resource>-><method>(...)\`, with the names of the method list unchanged: \`$${DOCS_CLIENT}->apiKeys->list()\`. It takes one array with the field names of the API, such as \`from\` and \`scheduledAt\`, and a call returns what the API answered, as arrays with the field names of the API as keys. A method whose address holds an id takes the id first, and an empty JSON object is written \`(object) []\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotencyKey:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header, and a \`DateTimeInterface\` is sent as an ISO 8601 date. The client follows no redirect and sends a call again only when \`maxRetries:\` asks for it.`,
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${DOCS_PHP.module}\\Client::each($${DOCS_CLIENT}->contacts->list(...), $input)\` walks every page of a list and hands you one item at a time, in a \`foreach\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails throws \`${DOCS_PHP.module}\\${SDK_PHP_ERROR}\`, with \`getCode()\`, \`type\`, \`status\`, \`getMessage()\`, \`requestId\` and \`retryAfter\`, the wait in seconds the API named. \`getPrevious()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpErrors),
        ...addedCodes('PHP', DOCS_PHP.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${DOCS_PHP.module}\\${SDK_PHP_WEBHOOK}::verify(payload:, signature:, secret:)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_PHP.signatureHeader}\` header, whose name the package holds as \`${DOCS_PHP.module}\\${SDK_PHP_WEBHOOK}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.phpWebhook),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsList(
          '<laravel>Laravel</laravel>: a package that sends your mailables, with a facade and webhooks as events.',
          '<symfony>Symfony</symfony>: the client as a service your controllers get by type.',
        ),
      ],
    },
    nextSection('<changelogPhp>The changelog</changelogPhp> lists every version of the package.'),
  ],
}

export const DOCS_GUIDE_JAVA: DocsPage = {
  ...DOCS_GUIDE_HEADS.JAVA,
  sections: [
    docsGuideStart(
      `The SDK runs on Java ${DOCS_JAVA.floor} or newer and has no dependency: it uses the HTTP client of the JDK. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.JAVA, DOCS_JAVA.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsJavaInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(
          `${environment(DOCS_JAVA)} A client keeps nothing between calls, so build one and share it.`,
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
            addressRow('`baseUrl(address)`', DOCS_JAVA),
            [
              '`timeout(duration)`',
              `How long one try of a call may take, as a \`Duration\`. Without it the client waits ${DOCS_JAVA.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            docsRetriesRow('`maxRetries(count)`'),
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>().<method>(...)\`, with the names of the method list unchanged: \`${DOCS_CLIENT}.apiKeys().list()\`. It takes one \`Map<String, Object>\` with the field names of the API, such as \`from\` and \`scheduledAt\`. \`${SDK_JAVA_BODY}.of(name, value, ...)\` builds a map in the order you write it and takes \`null\` values. A method whose address holds an id takes the id first.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaCalls),
        docsText(
          'It returns what the API answered as a `Map<String, Object>` with the same names: an object is a `Map`, a list a `List`, a whole number a `Long` and any other number a `Double`.',
        ),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take an idempotency key as their second argument, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. An \`Instant\`, an \`OffsetDateTime\`, a \`ZonedDateTime\` and a \`Date\` are sent as an ISO 8601 date, and a \`byte[]\` as Base64. The client follows no redirect and sends a call again only when \`maxRetries\` asks for it.`,
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${SDK_JAVA_CLIENT}.each(${DOCS_CLIENT}.contacts()::list, input)\` walks every page of a list and hands you one item at a time, as an \`Iterable\` for a \`for\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails throws \`${DOCS_JAVA.module}.${SDK_JAVA_ERROR}\`, an unchecked exception with \`code()\`, \`type()\`, \`status()\`, \`getMessage()\`, \`requestId()\` and \`retryAfter()\`, the wait in seconds the API named. \`getCause()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaErrors),
        ...addedCodes('Java', DOCS_JAVA.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${SDK_JAVA_WEBHOOK}.verify(payload, signature, secret)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_JAVA.signatureHeader}\` header, whose name the package holds as \`${SDK_JAVA_WEBHOOK}.SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_JAVA_CODE, DOCS_INDEX.snippets.javaWebhook),
        docsText('In a servlet, read the body with `request.getReader()` and the header with `request.getHeader()`.'),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsText(
          '<springBoot>Spring Boot</springBoot> has a page of its own, with the client as a bean and a controller that sends and checks webhooks.',
        ),
      ],
    },
    nextSection('<changelogJava>The changelog</changelogJava> lists every version of the SDK.'),
  ],
}

export const DOCS_GUIDE_DOTNET: DocsPage = {
  ...DOCS_GUIDE_HEADS.DOTNET,
  sections: [
    docsGuideStart(
      `The SDK runs on .NET ${DOCS_DOTNET.floor} or newer and has no dependency. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.DOTNET, DOCS_DOTNET.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsDotnetInstall() },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(
          `${environment(DOCS_DOTNET)} A client keeps nothing between calls, so build one and share it.`,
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
            addressRow('`BaseUrl`', DOCS_DOTNET),
            [
              '`Timeout`',
              `How long one try of a call may take, as a \`TimeSpan\`. Without it the client waits ${DOCS_DOTNET.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            docsRetriesRow('`MaxRetries`'),
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetFirstEmail), afterSending()],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<Resource>.<Method>Async(...)\`, with the words of the method list in the case C# writes them: \`${DOCS_CLIENT}.ApiKeys.ListAsync()\`. It takes one \`${SDK_DOTNET_BODY}\`, or any \`IReadOnlyDictionary<string, object?>\`, with the field names of the API, such as \`from\` and \`scheduledAt\`, and returns what the API answered as a \`JsonObject\` of \`System.Text.Json.Nodes\` with the same names. A method whose address holds an id takes the id first, and every method takes a \`CancellationToken\` last.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` also take \`idempotencyKey:\`, sent as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. A \`DateTimeOffset\` and a \`DateTime\` are sent as an ISO 8601 date, and a \`byte[]\` as Base64. The client keeps its connections open between calls, follows no redirect and sends a call that changes something again only when \`MaxRetries\` asks for it.`,
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${SDK_DOTNET_CLIENT}.EachAsync(${DOCS_CLIENT}.Contacts.ListAsync, input)\` walks every page of a list and hands you one item at a time, in an \`await foreach\` loop that you may leave whenever you like. For a list whose address holds an id, pass a function that adds it.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails throws \`${SDK_DOTNET_ERROR}\`, with \`Code\`, \`Type\`, \`Status\`, \`Message\`, \`RequestId\` and \`RetryAfter\`, the wait in seconds the API named. \`InnerException\` holds what failed underneath.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetErrors),
        ...addedCodes('.NET', DOCS_DOTNET.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${SDK_DOTNET_WEBHOOK}.Verify(payload, signature, secret)\` checks a delivery and returns its event, or throws \`invalid_signature\`. Give it the raw body and the \`${DOCS_DOTNET.signatureHeader}\` header, whose name the package holds as \`${SDK_DOTNET_WEBHOOK}.SignatureHeader\`.`,
        ),
        docsCode(DOCS_DOTNET_CODE, DOCS_INDEX.snippets.dotnetWebhook),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsText(
          '<aspnetCore>ASP.NET Core</aspnetCore> has a page of its own, with the client in the container and two minimal API endpoints.',
        ),
      ],
    },
    nextSection('<changelogDotnet>The changelog</changelogDotnet> lists every version of the package.'),
  ],
}

export const DOCS_GUIDE_RUST: DocsPage = {
  ...DOCS_GUIDE_HEADS.RUST,
  sections: [
    docsGuideStart(
      `The SDK runs on Rust ${DOCS_RUST.floor} or newer. Its calls block until the API answers, so it needs no async runtime. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.RUST, DOCS_RUST.version)}. ${DOCS_GUIDE_SAME_LIST}`,
    ),
    {
      id: 'install',
      title: 'Install the SDK',
      blocks: [
        ...docsRustInstall(),
        docsText(
          `It depends on four crates: ${SDK_RUST_DEPENDENCIES.map((name) => `\`${name}\``).join(', ')}. Cargo installs what they need with them, rustls for TLS among them.`,
        ),
      ],
    },
    {
      id: 'client',
      title: 'Make a client',
      blocks: [
        docsText(
          `${environment(DOCS_RUST)} A client keeps nothing between calls and is \`Send\`, \`Sync\` and \`Clone\`, so build one and share it.`,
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
            addressRow('`base_url(url)`', DOCS_RUST),
            [
              '`timeout(duration)`',
              `How long one try of a call may take, as a \`Duration\`. Without it the client waits ${DOCS_RUST.timeoutSeconds} seconds, and a try made again gets as long.`,
            ],
            docsRetriesRow('`max_retries(count)`'),
          ],
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustFirstEmail),
        docsText(
          'The Rust on this page is the inside of a function that returns a `Result`, which is what `?` needs.',
        ),
      ],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `A method is \`${DOCS_CLIENT}.<resource>().<method>(...)\`, with the words of the method list in the case Rust writes them: \`${DOCS_CLIENT}.api_keys().list(None)\`. It takes one \`serde_json::Value\` that holds an object, with the field names of the API, such as \`from\` and \`scheduledAt\`, and returns what the API answered as a \`Value\` with the same names. Build it with \`json!\`, which the crate hands on as \`${DOCS_RUST.module}::json\`. A method whose address holds an id takes the id first, and one whose input may be left out takes \`None\` in its place.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustCalls),
        docsText(
          `\`emails.send\`, \`emails.batch\` and \`events.send\` have a second form whose name ends in \`${SDK_RUST_IDEMPOTENT}\`. It takes an idempotency key after the input and sends it as the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header. The client keeps its connections open between calls, follows no redirect and sends a call again only when \`max_retries\` asks for it. Make one client and clone it: its clones share the connections.`,
        ),
        docsText(
          'A value prints as JSON, so a string prints with its quotes, and `email["id"].as_str()` gives its text.',
        ),
      ],
    },
    {
      id: 'lists',
      title: 'Walk through a list',
      blocks: [
        docsText(
          `\`${DOCS_RUST.module}::each(|input| ${DOCS_CLIENT}.contacts().list(input), input)\` walks every page of a list and hands you one item at a time, as an \`Iterator\` of \`Result\`s that you may leave whenever you like. For a list whose address holds an id, the function adds it.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          `A call that fails returns an \`${DOCS_RUST.module}::${SDK_RUST_ERROR}\`, with \`code()\`, \`error_type()\`, \`status()\`, \`message()\`, \`request_id()\` and \`retry_after()\`, the wait in seconds the API named. It prints its message, and \`source()\` holds what failed underneath.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustErrors),
        ...addedCodes('Rust', DOCS_RUST.codes),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`${SDK_RUST_WEBHOOK}::verify(payload, signature, secret)\` checks a delivery and returns its event, or an \`invalid_signature\` error. Give it the raw body, as bytes or as text, and the \`${DOCS_RUST.signatureHeader}\` header, whose name the crate holds as \`${SDK_RUST_WEBHOOK}::SIGNATURE_HEADER\`.`,
        ),
        docsCode(DOCS_RUST_CODE, DOCS_INDEX.snippets.rustWebhook),
        docsText('Call it before anything parses the body.'),
        ...endpoint(),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsText(
          '<axum>Axum</axum> has a page of its own, with the client in the state of the router and a send that does not block the runtime.',
        ),
      ],
    },
    nextSection('<changelogRust>The changelog</changelogRust> lists every version of the crate.'),
  ],
}

export const DOCS_GUIDE_ELIXIR: DocsPage = {
  ...DOCS_GUIDE_HEADS.ELIXIR,
  sections: [
    docsGuideStart(
      `Elixir has no package of ours, and needs none to send: the API is one HTTP request away. ${docsGuideRun('elixir')}`,
    ),
    {
      id: 'key',
      title: 'Add your key',
      blocks: [
        docsText('Keep the key in the environment, never in the code.'),
        docsCode(DOCS_BASH, `read -rs ${DOCS_KEY_ENV} && export ${DOCS_KEY_ENV}`),
        docsText('Paste the key and press Enter. It is not shown, and it stays out of the history.'),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [
        docsText(
          'One script with no project around it. `Mix.install` fetches Req, the HTTP client, the first time it runs.',
        ),
        docsGuideCode('elixir', 'send.exs'),
        docsCode(DOCS_BASH, 'elixir send.exs'),
        afterSending(),
      ],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          'Every method is a request like this one. <api>The API reference</api> shows each with its address, its fields and an answer. A `GET` and a `DELETE` take their input as `params:`, a `POST` and a `PATCH` as `json:`.',
        ),
        docsText(
          `\`GET ${API_PATHS.DASHBOARD_OPENAPI}\` describes the whole API for a tool that writes a client.`,
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(
          'A refused request answers with a `4xx` or `5xx` status and an `"error"` map: `code` is the one to match on, and `message` says what is wrong. <errors>Errors</errors> lists every code. `Req.post!` raises only when no answer came at all, so look at `response.status`.',
        ),
        docsText(
          `Req tries a failed read again by itself, and never a \`POST\`. To make a repeated send safe, add the \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header.`,
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          'This module does it with what comes with Elixir 1.18 and OTP 25 or newer, and nothing else.',
        ),
        docsGuideCode('elixir', 'webhook.ex'),
        docsText(
          `Give it the body as it arrived, the \`${DASHBOARD_WEBHOOK_SIGNATURE_HEADER}\` header and the secret of the endpoint. It answers \`{:ok, event}\`, or an error when the signature does not match or is older than \`@tolerance\` seconds.`,
        ),
        docsCode(
          DOCS_ELIXIR_CODE,
          `Webhook.verify(body, signature, System.fetch_env!("${DOCS_SECRET_ENV}"))`,
        ),
        docsNote(DOCS_GUIDE_RAW_BODY),
        docsText(
          '<phoenix>Phoenix</phoenix> shows how to keep that text beside the parsed body, and <webhooks>Webhooks</webhooks> how the signature is made.',
        ),
      ],
    },
    {
      id: 'next',
      title: 'Go on from here',
      blocks: [
        docsList(
          '<phoenix>Phoenix</phoenix>: the same request as a module of your app, and behind Swoosh.',
          '<sending>Sending email</sending>: attachments, a template, a time to send at and a hundred emails in one request.',
          '<api>API reference</api>: every method, with an example that ran.',
        ),
      ],
    },
  ],
}

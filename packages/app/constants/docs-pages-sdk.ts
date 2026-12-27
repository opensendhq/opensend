import {
  DOCS_API_URL,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_DOTNET,
  DOCS_GO,
  DOCS_JAVA,
  DOCS_KEY_ENV,
  DOCS_LARAVEL,
  DOCS_PHP,
  DOCS_PYTHON,
  DOCS_RUBY,
  DOCS_RUST,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsTable,
  docsText,
  docsView,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '@repo/api/constants/dashboard-emails'
import { PRODUCT_ENV_PREFIX } from '@repo/api/constants/product-config'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { API_PATHS } from '@repo/api/constants/api-paths'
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
import type { DocsBlock } from '@/types/types/docs'

export const DOCS_PERSON_ONLY_CALLS: string = DOCS_RESOURCES
  .flatMap((resource) => resource.methods)
  .filter((method) => method.signedIn)
  .map((method) => `\`${method.name}\``)
  .join(', ')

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
          `It runs wherever \`fetch\` does: Node.js ${DOCS_FACTS.sdk.node} or newer, Bun, Deno and edge runtimes, as ES modules or CommonJS. It has no dependencies. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.SDK, DOCS_FACTS.sdk.version)}.`,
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
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkSetup),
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
              `How long to wait for an answer. Without it the client waits ${DOCS_FACTS.sdk.timeoutSeconds} seconds.`,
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
          DOCS_FACTS.sdk.codes.map((entry) => [`\`${entry.code}\``, entry.message]),
        ),
      ],
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      blocks: [
        docsText(
          `\`verifyWebhook\` checks the signature of a request to your endpoint and returns the event. <webhooks>Webhooks</webhooks> shows a whole handler. The name of the header, \`${DOCS_FACTS.sdk.signatureHeader}\`, is exported too, as \`${PRODUCT_ENV_PREFIX}_SIGNATURE_HEADER\`.`,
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

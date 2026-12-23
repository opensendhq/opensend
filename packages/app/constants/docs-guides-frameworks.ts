import {
  DOCS_BASH,
  DOCS_ELIXIR_CODE,
  DOCS_ERROR_CLASS,
  DOCS_JAVA,
  DOCS_LARAVEL,
  DOCS_PHP,
  DOCS_PHP_CODE,
  DOCS_RB,
  DOCS_RUBY,
  DOCS_TEXT,
  docsCode,
  docsList,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import { DOCS_GUIDE_PATHS } from '@/constants/docs-guide-paths'
import {
  DOCS_GUIDE_APP,
  DOCS_GUIDE_OPEN_ROUTE,
  DOCS_GUIDE_RAW_BODY,
  DOCS_GUIDE_REPEAT,
  DOCS_SECRET_ENV,
  docsGuide,
  docsGuideCode,
  docsGuideEndpoint,
  docsGuideEnv,
  docsGuideRefused,
  docsGuideShellEnv,
  docsGuideStart,
  docsGuideTry,
} from '@/constants/docs-guides'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import {
  docsDotnetInstall,
  docsJavaInstall,
  docsLaravelInstall,
  docsPhpInstall,
  docsPythonInstall,
  docsReleased,
  docsRubyInstall,
  docsRustInstall,
} from '@/constants/docs-installs'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsPage } from '@/types/interfaces/docs'
import { DASHBOARD_IDEMPOTENCY_HEADER } from '@repo/api/constants/dashboard-emails'
import { SDK_DOTNET_CLIENT } from '@repo/api/constants/sdk-dotnet'
import { SDK_JAVA_ERROR } from '@repo/api/constants/sdk-java'
import { SDK_PHP_ERROR } from '@repo/api/constants/sdk-php'

const nextPages = (language: string): string[] => [
  language,
  '<sending>Sending email</sending>: attachments, a template, a time to send at and a hundred emails in one request.',
  '<webhooks>Webhooks</webhooks>: every event and what it carries.',
]

const python: string[] = nextPages(
  '<python>Python</python>: the client, its options, walking through lists and the types.',
)

const ruby: string[] = nextPages(
  '<ruby>Ruby</ruby>: the client, its options, walking through lists and every error.',
)

const php: string[] = nextPages(
  '<php>PHP</php>: the client, its options, walking through lists and every error.',
)

const endpoint: string = `\`${DOCS_SECRET_ENV}\` in the environment of the app`

export const DOCS_GUIDE_DJANGO: DocsPage = docsGuide(DOCS_GUIDE_HEADS.DJANGO, 'django', {
  install: docsPythonInstall(),
  key: docsGuideShellEnv('starts Django'),
  send: {
    title: 'Send from a view',
    blocks: [
      docsText('The client is made once, when the module loads, and every request shares it.'),
      docsGuideCode('django', 'shop/views.py'),
      docsGuideCode('django', 'shop/urls.py'),
      docsText(
        'The view answers a `POST` from your own pages. Django refuses one without its CSRF token, so another site cannot make your visitors send. A form carries the token by itself:',
      ),
      docsCode(
        DOCS_TEXT,
        `<form method="post" action="${DOCS_GUIDE_PATHS.SEND}">\n  {% csrf_token %}\n  <button>Send</button>\n</form>`,
        'A template of yours',
      ),
    ],
  },
  more: [
    {
      id: 'mail',
      title: 'Send what Django already sends',
      blocks: [
        docsText(
          'Django sends password resets and error reports through its own mail functions. A small backend hands all of it to the API, with its attachments and headers, and your views stay as they are.',
        ),
        docsGuideCode('django', 'shop/mail.py'),
        docsText('Name it in the settings, with a sender on your verified domain.'),
        docsGuideCode('django', 'shop/settings.py'),
        docsText('Then send one from the shell.'),
        docsCode(
          DOCS_BASH,
          `python manage.py shell -c "from django.core.mail import send_mail; print(send_mail('Hello', 'It works.', None, ['ada@example.com']))"`,
        ),
        docsText(
          '`MAILERS` came with Django 6.1. On an older version, write `EMAIL_BACKEND = "shop.mail.EmailBackend"` in its place: the backend is the same.',
        ),
      ],
    },
  ],
  webhooks: {
    title: 'Check a webhook in a view',
    blocks: [
      docsText(
        `\`email_webhook\` above does it. It reads \`request.body\`, which holds the bytes as they came, and \`csrf_exempt\` lets in a request that has no token of yours. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    'The API takes bare addresses in `to`, so the backend drops the names in front of them. The name of the sender stays.',
    docsGuideRefused('raises', DOCS_ERROR_CLASS, 'code'),
    'To send without holding up the page, call the client from a background task, such as one of Django Tasks or Celery.',
    DOCS_GUIDE_REPEAT,
  ],
  next: python,
})

export const DOCS_GUIDE_FLASK: DocsPage = docsGuide(DOCS_GUIDE_HEADS.FLASK, 'flask', {
  install: docsPythonInstall(),
  key: [
    docsText('Put both values in `.env`.'),
    docsGuideEnv('.env'),
    docsText(
      'The `flask` command reads the file once `python-dotenv` is installed. In production, set the two in the environment of the server that runs the app.',
    ),
    docsCode(DOCS_BASH, 'pip install python-dotenv'),
  ],
  send: {
    title: 'Send from a route',
    blocks: [
      docsText('One file with both routes. The client is made once and shared.'),
      docsGuideCode('flask', 'app.py'),
      ...docsGuideTry(
        'http://localhost:5000',
        'Start it with `flask --app app run`, then call the route.',
      ),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `The second route reads \`request.get_data()\`, the bytes as they came, and never \`request.json\`. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    DOCS_GUIDE_OPEN_ROUTE,
    docsGuideRefused('raises', DOCS_ERROR_CLASS, 'code'),
    DOCS_GUIDE_REPEAT,
  ],
  next: python,
})

export const DOCS_GUIDE_FASTAPI: DocsPage = docsGuide(DOCS_GUIDE_HEADS.FASTAPI, 'fastapi', {
  install: docsPythonInstall(),
  key: [
    docsText('Put both values in `.env`.'),
    docsGuideEnv('.env'),
    docsText(
      'Uvicorn reads the file when you name it, once `python-dotenv` is installed. In production, set the two in the environment of the server.',
    ),
    docsCode(DOCS_BASH, 'pip install python-dotenv'),
  ],
  send: {
    title: 'Send from a route',
    blocks: [
      docsText(
        'The client waits for the API, so the route that sends is a plain `def`. FastAPI runs such a route in a thread of its own, and the others go on meanwhile.',
      ),
      docsGuideCode('fastapi', 'main.py'),
      ...docsGuideTry(
        'http://localhost:8000',
        'Start it with `uvicorn main:app --env-file .env`, then call the route.',
      ),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `Reading the body needs \`await\`, so this route is an \`async def\`. Checking it calls no server and holds nothing up. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    'Inside an `async def`, call the client through `run_in_threadpool` of `fastapi.concurrency`. Called directly, it stops every other request until the API answers.',
    'A `BackgroundTasks` task sends after the answer has left, which suits a receipt nobody waits for.',
    DOCS_GUIDE_OPEN_ROUTE,
    docsGuideRefused('raises', DOCS_ERROR_CLASS, 'code'),
    DOCS_GUIDE_REPEAT,
  ],
  next: python,
})

export const DOCS_GUIDE_RAILS: DocsPage = docsGuide(DOCS_GUIDE_HEADS.RAILS, 'rails', {
  install: docsRubyInstall(),
  key: [
    ...docsGuideShellEnv('starts Rails'),
    docsText(
      `If you keep keys in the credentials of Rails, pass the key to the client yourself: \`${DOCS_RUBY.module}::Client.new(Rails.application.credentials.email_key)\`.`,
    ),
  ],
  send: {
    title: 'Send from a controller',
    blocks: [
      docsGuideCode('rails', 'config/routes.rb'),
      docsGuideCode('rails', 'app/controllers/emails_controller.rb'),
      docsText(
        'The action answers a `POST` from your own pages. Rails refuses one without its authenticity token, which `form_with` and `button_to` add by themselves. An app made with `--api` has no such check, so put the action behind your sign-in.',
      ),
    ],
  },
  more: [
    {
      id: 'mail',
      title: 'Send your mailers through the API',
      blocks: [
        docsText(
          'Action Mailer hands a finished message to a delivery method. This one gives it to the API, with its HTML, its text, its attachments and its own headers.',
        ),
        docsGuideCode('rails', 'lib/opensend_delivery.rb'),
        docsGuideCode('rails', 'config/initializers/opensend.rb'),
        docsText('Turn it on for production, and every mailer you have goes through it.'),
        docsCode(
          DOCS_RB,
          'config.action_mailer.delivery_method = :opensend',
          'config/environments/production.rb',
        ),
        docsText(
          'The sender is the `from` of your mailers, which must be on a verified domain. `deliver_later` works as before: the job calls the API.',
        ),
      ],
    },
  ],
  webhooks: {
    title: 'Check a webhook in a controller',
    blocks: [
      docsText(
        `The controller comes from \`ActionController::API\`, so no token of a page is asked for. \`request.raw_post\` holds the body as it came. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      docsGuideCode('rails', 'app/controllers/email_webhooks_controller.rb'),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    'The API takes bare addresses in `to`, so the delivery method drops the names in front of them. The name of the sender stays.',
    docsGuideRefused('raises', `${DOCS_RUBY.module}::Error`, 'code'),
    DOCS_GUIDE_REPEAT,
  ],
  next: ruby,
})

export const DOCS_GUIDE_LARAVEL: DocsPage = {
  ...DOCS_GUIDE_HEADS.LARAVEL,
  sections: [
    docsGuideStart(
      `The package sits on the PHP SDK and runs on Laravel ${DOCS_LARAVEL.frameworks.join(' and ')} with PHP ${DOCS_LARAVEL.floor} or newer. This is version ${docsReleased(SITE_CHANGELOG_TRACKS.LARAVEL, DOCS_LARAVEL.version)}. A test sends mail through it to the API on each of those versions of Laravel.`,
    ),
    { id: 'install', title: 'Install the package', blocks: docsLaravelInstall() },
    {
      id: 'key',
      title: 'Add your key',
      blocks: [
        docsText('Laravel finds the package by itself. Put the key in `.env`.'),
        docsGuideEnv('.env', DOCS_LARAVEL.keyEnv, DOCS_LARAVEL.secretEnv),
      ],
    },
    {
      id: 'send',
      title: 'Send your mail through it',
      blocks: [
        docsText(
          `Add the mailer to \`config/mail.php\` and make it the default, or set \`MAIL_MAILER=${DOCS_LARAVEL.mailer}\` in \`.env\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelMailer, 'config/mail.php'),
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
      ],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          `The facade gives each resource as a method, and \`${DOCS_PHP.module}\\Client\` can be injected wherever Laravel resolves a class. The calls are those of <php>the PHP SDK</php>.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelFacade),
      ],
    },
    {
      id: 'webhooks',
      title: 'Listen for webhooks',
      blocks: [
        docsText(
          `The package answers at \`/${DOCS_LARAVEL.webhookPath}\`. It checks the signature of every delivery, answers a wrong one or one more than ${DOCS_LARAVEL.toleranceSeconds} seconds old with a 400, and hands the others to your listeners as one event, with its \`type\`, its \`id\` and its \`data\`.`,
        ),
        docsCode(DOCS_PHP_CODE, DOCS_INDEX.snippets.laravelWebhook),
        ...docsGuideEndpoint(
          `\`${DOCS_LARAVEL.secretEnv}\` in \`.env\``,
          `${DOCS_GUIDE_APP}/${DOCS_LARAVEL.webhookPath}`,
        ),
      ],
    },
    {
      id: 'settings',
      title: 'Change the settings',
      blocks: [
        docsCode(DOCS_BASH, `php artisan vendor:publish --tag=${DOCS_LARAVEL.configTag}`),
        docsText(
          'It copies the settings into your application: the key, the address of the API, the timeout, the number of retries, and the secret, the path and the tolerance of the webhook route.',
        ),
      ],
    },
    {
      id: 'next',
      title: 'Go on from here',
      blocks: [
        docsList(
          ...php,
          '<changelogLaravel>The changelog</changelogLaravel> lists every version of the package.',
        ),
      ],
    },
  ],
}

export const DOCS_GUIDE_SYMFONY: DocsPage = docsGuide(DOCS_GUIDE_HEADS.SYMFONY, 'symfony', {
  install: docsPhpInstall(),
  key: [
    docsText('Put both values in `.env.local`, which Symfony reads and git ignores.'),
    docsGuideEnv('.env.local'),
    docsText('Then make the client a service. The last lines are the ones to add.'),
    docsGuideCode('symfony', 'config/services.yaml'),
  ],
  send: {
    title: 'Send from a controller',
    blocks: [
      docsText('Ask for the client by its type, in an action or a constructor.'),
      docsGuideCode('symfony', 'src/Controller/EmailController.php'),
      ...docsGuideTry('http://localhost:8000', 'Start it with `symfony serve`, then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in a controller',
    blocks: [
      docsText(
        `The second action does it. \`getContent()\` returns the body as it came. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\``),
    ],
  },
  notes: [
    'In production, set both on the server, or let `composer dump-env prod` write the values of your `.env` files into one PHP file.',
    DOCS_GUIDE_OPEN_ROUTE,
    docsGuideRefused('throws', `${DOCS_PHP.module}\\${SDK_PHP_ERROR}`, 'getCode()'),
    DOCS_GUIDE_REPEAT,
  ],
  next: php,
})

export const DOCS_GUIDE_SPRING_BOOT: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.SPRING_BOOT,
  'spring-boot',
  {
    install: docsJavaInstall(),
    key: [
      ...docsGuideShellEnv('starts the app'),
      docsText('Give both a name in the properties of the app.'),
      docsGuideCode('spring-boot', 'src/main/resources/application.properties'),
      docsText('And make the client a bean, so that anything can ask for it.'),
      docsGuideCode('spring-boot', 'src/main/java/com/example/shop/EmailConfig.java'),
    ],
    send: {
      title: 'Send from a controller',
      blocks: [
        docsGuideCode('spring-boot', 'src/main/java/com/example/shop/EmailController.java'),
        ...docsGuideTry(
          'http://localhost:8080',
          'Start it with `./mvnw spring-boot:run`, then call the route.',
        ),
      ],
    },
    webhooks: {
      title: 'Check a webhook',
      blocks: [
        docsText(
          `The \`webhook\` method above does it. It takes the body as \`byte[]\`, so Spring hands it over as it came. ${DOCS_GUIDE_RAW_BODY}`,
        ),
        ...docsGuideEndpoint(endpoint),
      ],
    },
    notes: [
      `With Spring Security in the app, permit the path of the webhook and leave it out of the CSRF check: \`csrf.ignoringRequestMatchers("${DOCS_GUIDE_PATHS.WEBHOOK}")\`. The signature takes the place of both.`,
      DOCS_GUIDE_OPEN_ROUTE,
      docsGuideRefused('throws', `${DOCS_JAVA.module}.${SDK_JAVA_ERROR}`, 'code()'),
      DOCS_GUIDE_REPEAT,
    ],
    next: nextPages(
      '<java>Java</java>: the client, its settings, walking through lists and every error.',
    ),
  },
)

export const DOCS_GUIDE_ASPNET_CORE: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.ASPNET_CORE,
  'aspnet-core',
  {
    install: docsDotnetInstall(),
    key: docsGuideShellEnv('starts the app'),
    send: {
      title: 'Register the client and send',
      blocks: [
        docsText('One client for the whole app, and two minimal API endpoints that use it.'),
        docsGuideCode('aspnet-core', 'Program.cs'),
        ...docsGuideTry(
          'http://localhost:5000',
          'Start it with `dotnet run --urls http://localhost:5000`, then call the route.',
        ),
      ],
    },
    webhooks: {
      title: 'Check a webhook',
      blocks: [
        docsText(
          `The second endpoint reads the body as text, before any model is bound to it. ${DOCS_GUIDE_RAW_BODY}`,
        ),
        ...docsGuideEndpoint(endpoint),
      ],
    },
    notes: [
      `In a controller, ask for \`${SDK_DOTNET_CLIENT}\` in the constructor. The calls are the same.`,
      'The endpoint passes the `CancellationToken` of the request on, so a visitor who leaves stops the call.',
      DOCS_GUIDE_OPEN_ROUTE,
      DOCS_GUIDE_REPEAT,
    ],
    next: nextPages(
      '<dotnet>.NET</dotnet>: the client, its options, walking through lists and every error.',
    ),
  },
)

export const DOCS_GUIDE_AXUM: DocsPage = docsGuide(DOCS_GUIDE_HEADS.AXUM, 'axum', {
  install: [
    ...docsRustInstall(),
    docsText('The page also uses Tokio with all of its features.'),
    docsCode(DOCS_BASH, 'cargo add axum\ncargo add tokio --features full'),
  ],
  key: docsGuideShellEnv('starts the app'),
  send: {
    title: 'Send without blocking the runtime',
    blocks: [
      docsText(
        'The calls of the SDK block, and a blocked thread of Tokio serves nobody else. `spawn_blocking` moves the call to a thread made for that, and the handler waits for it without holding anything up.',
      ),
      docsGuideCode('axum', 'src/main.rs'),
      ...docsGuideTry('http://localhost:3000', 'Start it with `cargo run`, then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `\`email_webhook\` takes the body as \`Bytes\`, never as \`Json\`. ${DOCS_GUIDE_RAW_BODY} Checking a signature calls no server, so it needs no thread of its own.`,
      ),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    'The client is `Clone`, and a clone shares its settings, so it sits in the state of the router as it is.',
    DOCS_GUIDE_OPEN_ROUTE,
    'A refused call returns an error, with a `code()` to match on and a message that says what is wrong. <errors>Errors</errors> lists every code.',
    DOCS_GUIDE_REPEAT,
  ],
  next: nextPages(
    '<rust>Rust</rust>: the client, its settings, walking through lists and every error.',
  ),
})

export const DOCS_GUIDE_PHOENIX: DocsPage = docsGuide(DOCS_GUIDE_HEADS.PHOENIX, 'phoenix', {
  start:
    'This page starts from a Phoenix app called `shop`. There is no package of ours to install: a new Phoenix app has Req and Swoosh already, and this page uses both.',
  key: [
    ...docsGuideShellEnv('starts Phoenix'),
    docsText('Then read them where Phoenix reads its settings when it starts.'),
    docsGuideCode('phoenix', 'config/runtime.exs'),
  ],
  send: {
    title: 'Send from a controller',
    blocks: [
      docsText(
        'One module holds everything that talks to the API: `send` posts an email, and `verify` checks a webhook.',
      ),
      docsGuideCode('phoenix', 'lib/shop/email.ex'),
      docsGuideCode('phoenix', 'lib/shop_web/controllers/email_controller.ex'),
      docsGuideCode('phoenix', 'lib/shop_web/router.ex', 'In lib/shop_web/router.ex'),
      ...docsGuideTry('http://localhost:4000', 'Start it with `mix phx.server`, then call the route.'),
    ],
  },
  more: [
    {
      id: 'mail',
      title: 'Send your Swoosh emails through the API',
      blocks: [
        docsText(
          'Phoenix writes its sign-in emails with Swoosh. An adapter of a few lines hands them to the same module.',
        ),
        docsGuideCode('phoenix', 'lib/shop/mail_adapter.ex'),
        docsText('Name it in the settings for production, and keep the local mailbox while you develop.'),
        docsCode(
          DOCS_ELIXIR_CODE,
          'config :shop, Shop.Mailer, adapter: Shop.MailAdapter',
          'config/prod.exs',
        ),
      ],
    },
  ],
  webhooks: {
    title: 'Keep the raw body for the webhook',
    blocks: [
      docsText(
        `${DOCS_GUIDE_RAW_BODY} Phoenix parses it in the endpoint, long before a controller runs. A body reader keeps a copy on the way.`,
      ),
      docsGuideCode('phoenix', 'lib/shop_web/raw_body.ex'),
      docsText('Give it to the parsers you already have.'),
      docsGuideCode('phoenix', 'lib/shop_web/endpoint.ex', 'In lib/shop_web/endpoint.ex'),
      docsText(
        'The `webhook` action of the controller then checks the copy. `Plug.Crypto.secure_compare` takes the same time for every wrong signature, so nobody can guess one letter at a time.',
      ),
      ...docsGuideEndpoint(endpoint),
    ],
  },
  notes: [
    'The API takes bare addresses in `to`, so the adapter drops the names in front of them. The name of the sender stays.',
    DOCS_GUIDE_OPEN_ROUTE,
    `To try a send again without sending it twice, add an \`${DASHBOARD_IDEMPOTENCY_HEADER}\` header to the request. <sending>Sending email</sending> has the rules.`,
  ],
  next: nextPages('<elixir>Elixir</elixir>: the same request from a script, with no app around it.'),
})

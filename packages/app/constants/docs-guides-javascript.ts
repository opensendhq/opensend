import {
  DOCS_BASH,
  DOCS_CLASS,
  DOCS_CLIENT,
  DOCS_ERROR_CLASS,
  DOCS_KEY_ENV,
  DOCS_TS,
  DOCS_URL_ENV,
  docsCode,
  docsList,
  docsNote,
  docsText,
} from '@/constants/docs'
import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import {
  DOCS_GUIDE_OPEN_ROUTE,
  DOCS_GUIDE_RAW_BODY,
  DOCS_GUIDE_REFUSED,
  DOCS_GUIDE_REPEAT,
  DOCS_SECRET_ENV,
  docsGuide,
  docsGuideCode,
  docsGuideEndpoint,
  docsGuideEnv,
  docsGuideRun,
  docsGuideStart,
  docsGuideTry,
} from '@/constants/docs-guides'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsSdkInstall } from '@/constants/docs-installs'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_API_HOST } from '@repo/api/constants/product-config'

export const DOCS_GUIDE_SERVER_ONLY: string =
  'The SDK runs on the server alone. In a web page it refuses to start with `browser_refused`, because anyone who opens the page could read the key.'

export const DOCS_GUIDE_JS_NEXT: string[] = [
  '<sending>Sending email</sending>: attachments, a time to send at, tags and a hundred emails in one request.',
  '<templates>Templates</templates>: write the email in the dashboard and send it by name.',
  '<webhooks>Webhooks</webhooks>: every event and what it carries.',
  '<sdk>SDK</sdk>: the client, its options and every method.',
]

export const DOCS_GUIDE_NODEJS: DocsPage = {
  ...DOCS_GUIDE_HEADS.NODEJS,
  sections: [
    docsGuideStart(
      `The SDK runs on Node.js ${DOCS_FACTS.sdk.node} or newer, as ES modules or CommonJS, in JavaScript or TypeScript. ${docsGuideRun('nodejs')}`,
    ),
    { id: 'install', title: 'Install the SDK', blocks: docsSdkInstall() },
    {
      id: 'key',
      title: 'Add your key',
      blocks: [
        docsText('Keep the key in a file beside your code, and keep that file out of git.'),
        docsGuideEnv('.env'),
        docsText(
          `The client reads \`${DOCS_KEY_ENV}\` by itself. Node.js loads the file when you start it with \`--env-file\`, so no other package is needed.`,
        ),
      ],
    },
    {
      id: 'send',
      title: 'Send your first email',
      blocks: [
        docsGuideCode('nodejs', 'send.mjs'),
        docsCode(DOCS_BASH, 'node --env-file=.env send.mjs'),
        docsText(
          'It prints the id of the email and `queued`. The email leaves a moment later, and <refEmails>the API</refEmails> says what became of it.',
        ),
      ],
    },
    {
      id: 'calls',
      title: 'Call any method',
      blocks: [
        docsText(
          'Every method a key may call is on the client, grouped by what it works on. The input and the answer are typed, and most editors show the types in a JavaScript file too.',
        ),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkCalls),
        docsText(
          '`each(client.contacts.list, input)` walks every page of a list and hands you one item at a time in a `for await` loop.',
        ),
      ],
    },
    {
      id: 'errors',
      title: 'Handle errors',
      blocks: [
        docsText(DOCS_GUIDE_REFUSED),
        docsCode(DOCS_TS, DOCS_INDEX.snippets.sdkErrors),
      ],
    },
    {
      id: 'webhooks',
      title: 'Check a webhook',
      blocks: [
        docsText(
          'This server has no framework. It reads the body as text, checks the signature and answers.',
        ),
        docsGuideCode('nodejs', 'server.mjs'),
        docsCode(DOCS_BASH, 'node --env-file=.env server.mjs'),
        docsText(DOCS_GUIDE_RAW_BODY),
        ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``, 'https://shop.example.com'),
      ],
    },
    {
      id: 'frameworks',
      title: 'With a framework',
      blocks: [
        docsText(
          'The same calls in the shape your framework gives them: <nextjs>Next.js</nextjs>, <reactRouter>React Router</reactRouter>, <nuxt>Nuxt</nuxt>, <sveltekit>SvelteKit</sveltekit>, <astro>Astro</astro>, <tanstackStart>TanStack Start</tanstackStart>, <express>Express</express>, <hono>Hono</hono>, <fastify>Fastify</fastify> and <nestjs>NestJS</nestjs>. The SDK also runs in <bun>Bun</bun>, <deno>Deno</deno> and <cloudflareWorkers>Cloudflare Workers</cloudflareWorkers>.',
        ),
      ],
    },
    {
      id: 'next',
      title: 'Go on from here',
      blocks: [docsList(DOCS_GUIDE_REPEAT, ...DOCS_GUIDE_JS_NEXT)],
    },
  ],
}

export const DOCS_GUIDE_BUN: DocsPage = docsGuide(DOCS_GUIDE_HEADS.BUN, 'bun', {
  install: [docsCode(DOCS_BASH, `bun add ${DOCS_FACTS.sdk.package}`)],
  key: [
    docsText('Put the key in `.env`. Bun reads the file by itself, with no flag and no package.'),
    docsGuideEnv('.env'),
  ],
  send: {
    title: 'Send an email from a route',
    blocks: [
      docsText(
        `One file is the whole server. Bun routes each path to its own handler, and \`${DOCS_CLIENT}\` is made once and shared.`,
      ),
      docsGuideCode('bun', 'server.ts'),
      ...docsGuideTry('http://localhost:3000', 'Start it with `bun server.ts`, then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `The second route of that file does it. \`verifyWebhook\` takes the body as text and the header, and returns the event with its type. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``),
    ],
  },
  notes: [
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
    'For a script with no server, the <nodejs>Node.js</nodejs> page has one that also runs with `bun send.mjs`.',
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_DENO: DocsPage = docsGuide(DOCS_GUIDE_HEADS.DENO, 'deno', {
  install: [
    docsCode(DOCS_BASH, `deno add npm:${DOCS_FACTS.sdk.package}`),
    docsText(
      'It adds the package to the imports of `deno.json`, so the code imports it by its plain name.',
    ),
  ],
  key: [
    docsText('Put the key in `.env`, and pass the file with `--env-file` when you start.'),
    docsGuideEnv('.env'),
  ],
  send: {
    title: 'Send an email from a route',
    blocks: [
      docsText('`Deno.serve` hands every request to one function, which picks the route.'),
      docsGuideCode('deno', 'main.ts'),
      docsText(
        'Give it only what it needs: to read its variables, to listen, and to call the API.',
      ),
      docsCode(
        DOCS_BASH,
        `deno run --env-file \\\n  --allow-env=${DOCS_KEY_ENV},${DOCS_URL_ENV},${DOCS_SECRET_ENV} \\\n  --allow-net=0.0.0.0:8000,${PRODUCT_API_HOST} \\\n  main.ts`,
      ),
      ...docsGuideTry('http://localhost:8000', 'Then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `The same file answers the webhook. It reads the secret with \`Deno.env.get\` and checks the text of the body. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``),
    ],
  },
  notes: [
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
    `On a server of your own the API has another address. Put it in \`${DOCS_URL_ENV}\` and in \`--allow-net\`.`,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_NEXTJS: DocsPage = docsGuide(DOCS_GUIDE_HEADS.NEXTJS, 'nextjs', {
  install: docsSdkInstall(),
  key: [
    docsText('Put the key in `.env.local`, which Next.js reads on the server.'),
    docsGuideEnv('.env.local'),
    docsNote(
      'Never start its name with `NEXT_PUBLIC_`. Next.js copies such a value into the page, where anyone can read it.',
    ),
  ],
  send: {
    title: 'Send from a route handler',
    blocks: [
      docsText(
        'A route handler runs on the server, so the key stays there. Make the client inside it: `next build` loads the file too, on a machine that may not have the key.',
      ),
      docsGuideCode('nextjs', 'app/api/send/route.ts'),
      ...docsGuideTry('http://localhost:3000'),
    ],
  },
  more: [
    {
      id: 'actions',
      title: 'Send from a form',
      blocks: [
        docsText(
          'A server action sends what a visitor typed, with no route of its own. `replyTo` holds the address of the visitor, so your answer goes to them.',
        ),
        docsGuideCode('nextjs', 'app/actions.ts'),
        docsGuideCode('nextjs', 'app/question-form.tsx'),
        docsText(
          'The form works without the JavaScript of the page too: it posts, and the page comes back with the answer of the action. Limit how often one visitor may send before you put a form like this online.',
        ),
      ],
    },
  ],
  webhooks: {
    title: 'Check a webhook in a route handler',
    blocks: [
      docsText(`Read the body with \`request.text()\`. ${DOCS_GUIDE_RAW_BODY}`),
      docsGuideCode('nextjs', 'app/api/webhooks/email/route.ts'),
      ...docsGuideEndpoint(
        `\`${DOCS_SECRET_ENV}\` in \`.env.local\`, and in the variables of the place you deploy to`,
      ),
    ],
  },
  notes: [
    DOCS_GUIDE_OPEN_ROUTE,
    'In the `pages` folder, Next.js parses the body before your handler runs. Export `config = { api: { bodyParser: false } }` from the webhook route and read the request as a stream.',
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: [
    '<sending>Sending email</sending>: write the email in React and pass its HTML, add attachments, or pick a time.',
    '<templates>Templates</templates>: write the email in the dashboard and send it by name.',
    '<betterAuth>Better Auth</betterAuth>: the emails that confirm an address and reset a password.',
    '<vercel>Vercel</vercel>: the same routes with no framework.',
  ],
})

export const DOCS_GUIDE_REACT_ROUTER: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.REACT_ROUTER,
  'react-router',
  {
    install: docsSdkInstall(),
    key: [
      docsText(
        'Put the key in `.env`. The development server reads it into `process.env`. The built server does not, so set both values where you run it.',
      ),
      docsGuideEnv('.env'),
    ],
    send: {
      title: 'Send from an action',
      blocks: [
        docsText('Name the two routes, beside the ones you have.'),
        docsGuideCode('react-router', 'app/routes.ts'),
        docsText(
          'A route with an `action` and no component is a resource route: it answers a request and draws nothing.',
        ),
        docsGuideCode('react-router', 'app/routes/send.ts'),
        ...docsGuideTry('http://localhost:5173'),
        docsText(
          'In a page, call the client from the `action` your form already has. An action never reaches the browser, and neither does the SDK it imports.',
        ),
      ],
    },
    webhooks: {
      title: 'Check a webhook in a resource route',
      blocks: [
        docsText(DOCS_GUIDE_RAW_BODY),
        docsGuideCode('react-router', 'app/routes/email-webhook.ts'),
        ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\`, in \`.env\` and where you run the built app`),
      ],
    },
    notes: [
      'Remix 2 has ended, and React Router is what follows it. The `action` of a route works the same way, and its types come from `react-router`.',
      DOCS_GUIDE_OPEN_ROUTE,
      DOCS_GUIDE_REFUSED,
      DOCS_GUIDE_REPEAT,
    ],
    next: DOCS_GUIDE_JS_NEXT,
  },
)

export const DOCS_GUIDE_NUXT: DocsPage = docsGuide(DOCS_GUIDE_HEADS.NUXT, 'nuxt', {
  install: docsSdkInstall(),
  key: [
    docsText(
      'Name both values in the private part of the runtime config. Nuxt fills them from the environment and never sends them to the page.',
    ),
    docsGuideCode('nuxt', 'nuxt.config.ts'),
    docsText('A value in the environment starts with `NUXT_`, followed by its name in capitals.'),
    docsGuideEnv('.env', `NUXT_${DOCS_KEY_ENV}`, `NUXT_${DOCS_SECRET_ENV}`),
    docsText(
      '`nuxt dev` reads `.env`. A built server does not, so set the two names where you run it.',
    ),
  ],
  send: {
    title: 'Send from a server route',
    blocks: [
      docsText('The name of the file gives the route its path and its method: `send.post.ts`.'),
      docsGuideCode('nuxt', 'server/api/send.post.ts'),
      ...docsGuideTry('http://localhost:3000'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in a server route',
    blocks: [
      docsText(`Read the body with \`req.text()\`. ${DOCS_GUIDE_RAW_BODY}`),
      docsGuideCode('nuxt', 'server/api/webhooks/email.post.ts'),
      ...docsGuideEndpoint(`\`NUXT_${DOCS_SECRET_ENV}\``),
    ],
  },
  notes: [
    'Leave the values out of `runtimeConfig.public`. What is there is sent to every page.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_SVELTEKIT: DocsPage = docsGuide(DOCS_GUIDE_HEADS.SVELTEKIT, 'sveltekit', {
  install: docsSdkInstall(),
  key: [
    docsText('Name both variables. SvelteKit 3 checks that they are there and gives them a type.'),
    docsGuideCode('sveltekit', 'src/env.ts'),
    docsText('Then put their values in `.env`.'),
    docsGuideEnv('.env'),
    docsText(
      'Set both where you build the app as well as where you run it. A build without them stops, which is better than a server without them.',
    ),
  ],
  send: {
    title: 'Send from a server route',
    blocks: [
      docsText(
        'A name imported from `$app/env/private` can only be used on the server: SvelteKit refuses to build a page that reaches it.',
      ),
      docsGuideCode('sveltekit', 'src/routes/api/send/+server.ts'),
      ...docsGuideTry('http://localhost:5173'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in a server route',
    blocks: [
      docsText(DOCS_GUIDE_RAW_BODY),
      docsGuideCode('sveltekit', 'src/routes/api/webhooks/email/+server.ts'),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\``),
    ],
  },
  notes: [
    'On SvelteKit 2, import the two names from `$env/static/private` and leave `src/env.ts` out.',
    'SvelteKit refuses a `POST` from another address that looks like a form. A webhook delivery is JSON and says so, which is why it gets through.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_ASTRO: DocsPage = docsGuide(DOCS_GUIDE_HEADS.ASTRO, 'astro', {
  install: [
    ...docsSdkInstall(),
    docsText(
      'An endpoint that sends needs a server, so the site also needs an adapter for the place it runs on, such as `@astrojs/node`. `npx astro add node` adds one.',
    ),
  ],
  key: [docsText('Put both values in `.env`.'), docsGuideEnv('.env')],
  send: {
    title: 'Send from an endpoint',
    blocks: [
      docsText(
        '`prerender = false` makes Astro run the file for every request, not once while it builds. `getSecret` reads the key when the endpoint is called, so it is never written into the build.',
      ),
      docsGuideCode('astro', 'src/pages/api/send.ts'),
      ...docsGuideTry('http://localhost:4321'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in an endpoint',
    blocks: [
      docsText(DOCS_GUIDE_RAW_BODY),
      docsGuideCode('astro', 'src/pages/api/webhooks/email.ts'),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\``),
    ],
  },
  notes: [
    'The rest of the site can stay static. Only the two endpoints run on the server.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_TANSTACK_START: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.TANSTACK_START,
  'tanstack-start',
  {
    install: docsSdkInstall(),
    key: [
      docsText('Put both values in `.env`.'),
      docsGuideEnv('.env'),
      docsText(
        'Read them inside a handler, as the files below do. A name that starts with `VITE_` is copied into the page, so give neither one that start.',
      ),
    ],
    send: {
      title: 'Send from a server route',
      blocks: [
        docsText(
          'A route file with `server.handlers` answers requests itself. Its handlers are cut out of what the browser gets.',
        ),
        docsGuideCode('tanstack-start', 'src/routes/api/send.ts'),
        ...docsGuideTry('http://localhost:3000'),
        docsText(
          'To send from a page of the app, call the client in a server function instead: the import and the call stay the same.',
        ),
      ],
    },
    webhooks: {
      title: 'Check a webhook in a server route',
      blocks: [
        docsText(DOCS_GUIDE_RAW_BODY),
        docsGuideCode('tanstack-start', 'src/routes/api/webhooks/email.ts'),
        ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\``),
      ],
    },
    notes: [DOCS_GUIDE_OPEN_ROUTE, DOCS_GUIDE_SERVER_ONLY, DOCS_GUIDE_REFUSED, DOCS_GUIDE_REPEAT],
    next: DOCS_GUIDE_JS_NEXT,
  },
)

export const DOCS_GUIDE_EXPRESS: DocsPage = docsGuide(DOCS_GUIDE_HEADS.EXPRESS, 'express', {
  install: docsSdkInstall(),
  key: [
    docsText('Put both values in `.env`, and let Node.js read the file with `--env-file`.'),
    docsGuideEnv('.env'),
  ],
  send: {
    title: 'Send from a route',
    blocks: [
      docsText('Both routes in one file. The order in it matters, and the next part says why.'),
      docsGuideCode('express', 'server.mjs'),
      ...docsGuideTry(
        'http://localhost:3000',
        'Start it with `node --env-file=.env server.mjs`, then call the route.',
      ),
    ],
  },
  webhooks: {
    title: 'Give the webhook the raw body',
    blocks: [
      docsText(
        `${DOCS_GUIDE_RAW_BODY} So the webhook route comes before \`express.json()\` and takes \`express.raw()\` of its own, and every route after it still gets parsed JSON.`,
      ),
      docsText(
        `Express 5 hands what an async route throws to its error handler. That is why the route throws again whatever is not \`${DOCS_ERROR_CLASS}\`: it answers 500, and the delivery is tried again later.`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``),
    ],
  },
  notes: [
    'On Express 4, catch the error yourself and pass it to `next`. A promise that fails there is caught by nobody.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_HONO: DocsPage = docsGuide(DOCS_GUIDE_HEADS.HONO, 'hono', {
  install: docsSdkInstall(),
  key: [
    docsText(
      'Hono runs on several runtimes, and each keeps its values somewhere else. `env(c)` reads them on all of them, so the app stays the same.',
    ),
    docsGuideEnv('.env'),
    docsList(
      'Bun reads `.env` by itself.',
      'Node.js reads it with `--env-file=.env`, and serves the app with `@hono/node-server`.',
      'Deno reads it with `--env-file`.',
      'A Cloudflare Worker reads `.dev.vars` in development and its own secrets once it is deployed.',
    ),
  ],
  send: {
    title: 'Send from a route',
    blocks: [
      docsGuideCode('hono', 'src/index.ts'),
      ...docsGuideTry('http://localhost:3000', 'Start it, here with `bun src/index.ts`, and call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(`The second route reads the body with \`c.req.text()\`. ${DOCS_GUIDE_RAW_BODY}`),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\`, wherever your runtime keeps it`),
    ],
  },
  notes: [
    'Make the client inside the handler on Cloudflare Workers, as the file does: a Worker gets its values with each request.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: [
    '<cloudflareWorkers>Cloudflare Workers</cloudflareWorkers>: secrets, and a Worker with no framework.',
    ...DOCS_GUIDE_JS_NEXT,
  ],
})

export const DOCS_GUIDE_FASTIFY: DocsPage = docsGuide(DOCS_GUIDE_HEADS.FASTIFY, 'fastify', {
  install: docsSdkInstall(),
  key: [
    docsText('Put both values in `.env`, and let Node.js read the file with `--env-file`.'),
    docsGuideEnv('.env'),
  ],
  send: {
    title: 'Send from a route',
    blocks: [
      docsGuideCode('fastify', 'server.mjs'),
      ...docsGuideTry(
        'http://localhost:3000',
        'Start it with `node --env-file=.env server.mjs`, then call the route.',
      ),
    ],
  },
  webhooks: {
    title: 'Keep the webhook body as text',
    blocks: [
      docsText(
        `${DOCS_GUIDE_RAW_BODY} Fastify parses JSON before a route runs, so the webhook sits in a plugin that takes the parser out and puts in one that returns the text. A plugin has its own parsers: the rest of the app keeps parsed JSON.`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``),
    ],
  },
  notes: [
    'An error the route throws again is logged by Fastify and answered with 500, so the delivery is tried again later.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_NESTJS: DocsPage = docsGuide(DOCS_GUIDE_HEADS.NESTJS, 'nestjs', {
  install: docsSdkInstall(),
  key: [
    docsText(
      'Put both values in `.env`. Start Node.js with `--env-file=.env`, or load the file with the config module of NestJS.',
    ),
    docsGuideEnv('.env'),
  ],
  send: {
    title: 'Inject the client and send',
    blocks: [
      docsText(
        `Give the module one client. The class \`${DOCS_CLASS}\` is its own token, so any controller or service can ask for it.`,
      ),
      docsGuideCode('nestjs', 'src/app.module.ts'),
      docsText('Turn on `rawBody` where the app starts. The webhook below needs it.'),
      docsGuideCode('nestjs', 'src/main.ts'),
      docsGuideCode('nestjs', 'src/email.controller.ts'),
      ...docsGuideTry('http://localhost:3000'),
    ],
  },
  webhooks: {
    title: 'Check a webhook',
    blocks: [
      docsText(
        `The \`webhook\` method of the controller does it. ${DOCS_GUIDE_RAW_BODY} NestJS keeps the untouched body as \`request.rawBody\`, and only when the app was made with \`rawBody: true\`.`,
      ),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` in \`.env\``),
    ],
  },
  notes: [
    'A `POST` answers 201 in NestJS. Any `2xx` counts as received, and `@HttpCode(200)` only makes the answer plain.',
    'In a test, provide a stand-in under the same token and nothing is sent.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

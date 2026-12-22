import { DOCS_BASH, DOCS_KEY_ENV, DOCS_TS, docsCode, docsList, docsText } from '@/constants/docs'
import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import { DOCS_GUIDE_PATHS } from '@/constants/docs-guide-paths'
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
  docsGuideTry,
} from '@/constants/docs-guides'
import { DOCS_GUIDE_JS_NEXT } from '@/constants/docs-guides-javascript'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsSdkInstall } from '@/constants/docs-installs'
import type { DocsPage } from '@/types/interfaces/docs'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'

export const DOCS_GUIDE_CLOUDFLARE_WORKERS: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.CLOUDFLARE_WORKERS,
  'cloudflare-workers',
  {
    start: 'This page starts from a Worker you already have.',
    install: docsSdkInstall(),
    key: [
      docsText('While you develop, Wrangler reads both values from `.dev.vars`.'),
      docsGuideEnv('.dev.vars'),
      docsText('For the deployed Worker, store them as secrets. Each command asks for the value.'),
      docsCode(
        DOCS_BASH,
        `npx wrangler secret put ${DOCS_KEY_ENV}\nnpx wrangler secret put ${DOCS_SECRET_ENV}`,
      ),
    ],
    send: {
      title: 'Send from a Worker',
      blocks: [
        docsText(
          'A Worker gets its secrets in `env`, with each request, so the client is made there.',
        ),
        docsGuideCode('cloudflare-workers', 'src/index.ts'),
        ...docsGuideTry(
          'http://localhost:8787',
          'Start it with `npx wrangler dev`, then call the route.',
        ),
      ],
    },
    webhooks: {
      title: 'Check a webhook',
      blocks: [
        docsText(
          `\`webhook\` in the same file does it. The check runs on Web Crypto, which every Worker has. ${DOCS_GUIDE_RAW_BODY}`,
        ),
        ...docsGuideEndpoint('the secrets of the Worker'),
      ],
    },
    notes: [
      'A `scheduled` or a `queue` handler gets the same `env`, so the client works there as well: a report every morning, or a receipt from a queue.',
      DOCS_GUIDE_OPEN_ROUTE,
      DOCS_GUIDE_REFUSED,
      DOCS_GUIDE_REPEAT,
    ],
    next: [
      '<hono>Hono</hono>: the same two routes with a router.',
      ...DOCS_GUIDE_JS_NEXT,
    ],
  },
)

export const DOCS_GUIDE_VERCEL: DocsPage = docsGuide(DOCS_GUIDE_HEADS.VERCEL, 'vercel', {
  start:
    'This page is for functions in the `api` folder of a project with no framework. With one, take its own page: <nextjs>Next.js</nextjs>, <nuxt>Nuxt</nuxt>, <sveltekit>SvelteKit</sveltekit> and <astro>Astro</astro> have one.',
  install: docsSdkInstall(),
  key: [
    docsText('Store both values in the project. Each command asks for the value and where it holds.'),
    docsCode(DOCS_BASH, `vercel env add ${DOCS_KEY_ENV}\nvercel env add ${DOCS_SECRET_ENV}`),
    docsText(
      'A deployment keeps the values it was made with, so deploy again after you add or change one.',
    ),
  ],
  send: {
    title: 'Send from a function',
    blocks: [
      docsText('A file in `api` that exports `POST` answers at its own path.'),
      docsGuideCode('vercel', 'api/send.ts'),
      ...docsGuideTry('http://localhost:3000', 'Start it with `vercel dev`, then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in a function',
    blocks: [
      docsText(DOCS_GUIDE_RAW_BODY),
      docsGuideCode('vercel', 'api/webhooks/email.ts'),
      ...docsGuideEndpoint(`\`${DOCS_SECRET_ENV}\` with \`vercel env add\``),
    ],
  },
  notes: [
    'Give the endpoint your production domain. The address of a preview may ask for a Vercel sign-in, which a webhook cannot pass.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_NETLIFY: DocsPage = docsGuide(DOCS_GUIDE_HEADS.NETLIFY, 'netlify', {
  start: 'This page starts from a site on Netlify, whatever builds it.',
  install: docsSdkInstall(),
  key: [
    docsText('Keep both values in a `.env` file that git ignores.'),
    docsGuideEnv('.env'),
    docsText('Then copy them into the site.'),
    docsCode(DOCS_BASH, 'netlify env:import .env'),
  ],
  send: {
    title: 'Send from a function',
    blocks: [
      docsText('`config` gives the function its path and the one method it answers.'),
      docsGuideCode('netlify', 'netlify/functions/send.mts'),
      ...docsGuideTry('http://localhost:8888', 'Start it with `netlify dev`, then call the route.'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in a function',
    blocks: [
      docsText(DOCS_GUIDE_RAW_BODY),
      docsGuideCode('netlify', 'netlify/functions/email-webhook.mts'),
      ...docsGuideEndpoint(`\`.env\` and import it again`),
    ],
  },
  notes: [
    'A new value reaches the functions with the next deploy.',
    DOCS_GUIDE_OPEN_ROUTE,
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_AWS_LAMBDA: DocsPage = docsGuide(DOCS_GUIDE_HEADS.AWS_LAMBDA, 'aws-lambda', {
  start: `This page is for a function on a Node.js runtime, ${DOCS_INDEX.sdk.node.split('.')[0]} or newer.`,
  install: [
    ...docsSdkInstall(),
    docsText('Lambda does not have the package, so it goes into the archive you upload.'),
    docsCode(DOCS_BASH, 'zip -r function.zip send.mjs webhook.mjs package.json node_modules'),
  ],
  key: [
    docsText(
      `Set \`${DOCS_KEY_ENV}\` and \`${DOCS_SECRET_ENV}\` among the environment variables of the function, in its configuration. The client reads the first by itself.`,
    ),
    docsText(
      'If you keep keys in Secrets Manager, read the key there and pass it to the client: the first argument is the key.',
    ),
  ],
  send: {
    title: 'Send from a function',
    blocks: [
      docsText(
        'The client is made outside the handler, so a warm function uses the same one again. Set the handler to `send.handler`.',
      ),
      docsGuideCode('aws-lambda', 'send.mjs'),
      docsText('Run it once from the command line.'),
      docsCode(DOCS_BASH, 'aws lambda invoke --function-name send-receipt answer.json && cat answer.json'),
    ],
  },
  webhooks: {
    title: 'Check a webhook behind a function URL',
    blocks: [
      docsText(
        `Set the handler to \`webhook.handler\` and give the function a URL with the auth type \`NONE\`: the signature is what keeps strangers out. Lambda may hand the body over in Base64, so the handler turns it back first. ${DOCS_GUIDE_RAW_BODY}`,
      ),
      docsGuideCode('aws-lambda', 'webhook.mjs'),
      ...docsGuideEndpoint(
        `\`${DOCS_SECRET_ENV}\` of the function`,
        'https://<id>.lambda-url.eu-central-1.on.aws/',
      ),
    ],
  },
  notes: [
    `A new function is stopped after 3 seconds, and the client waits up to ${DOCS_INDEX.sdk.timeoutSeconds} for the API. Raise the timeout of the function above that.`,
    'A function URL and an HTTP API hand over header names in lowercase, which is how the package spells the one it needs.',
    'A queue or a schedule may run a function twice. An idempotency key, such as the id of the order, keeps the email to one: <sending>Sending email</sending> has the rules.',
    DOCS_GUIDE_REFUSED,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_SUPABASE: DocsPage = docsGuide(DOCS_GUIDE_HEADS.SUPABASE, 'supabase', {
  start: 'This page starts from a Supabase project with its command line set up.',
  install: [
    docsText(
      `There is nothing to install. An Edge Function runs on Deno and imports the package by its npm name, \`npm:${DOCS_INDEX.sdk.package}\`.`,
    ),
  ],
  key: [
    docsText('While you develop, the functions read `supabase/functions/.env`.'),
    docsGuideEnv('supabase/functions/.env'),
    docsText('For the deployed project, copy the values into its secrets.'),
    docsCode(DOCS_BASH, 'supabase secrets set --env-file supabase/functions/.env'),
  ],
  send: {
    title: 'Send from an Edge Function',
    blocks: [
      docsGuideCode('supabase', 'supabase/functions/send/index.ts'),
      docsText(
        'Supabase lets a request in only with a valid token. From your app, `invoke` adds the one of the person who is signed in.',
      ),
      docsCode(DOCS_TS, "const { data, error } = await supabase.functions.invoke('send')"),
      docsText('Put it online with one command.'),
      docsCode(DOCS_BASH, 'supabase functions deploy send'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in an Edge Function',
    blocks: [
      docsText(
        'A delivery has no token of Supabase, so turn that check off for this one function. Its signature takes the place of the token.',
      ),
      docsGuideCode('supabase', 'supabase/config.toml'),
      docsGuideCode('supabase', 'supabase/functions/email-webhook/index.ts'),
      docsText(DOCS_GUIDE_RAW_BODY),
      ...docsGuideEndpoint(
        'the secrets of the project',
        `https://<project>.supabase.co${DOCS_GUIDE_PATHS.FUNCTION_WEBHOOK}`,
      ),
    ],
  },
  notes: [
    'A valid token says that somebody has one, not that they may send. Check who is calling before you send to an address they gave you.',
    'To send the sign-in emails of Supabase Auth through us, no function is needed. <connections>Connections</connections> shows the settings.',
    DOCS_GUIDE_REFUSED,
    DOCS_GUIDE_REPEAT,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_CONVEX: DocsPage = docsGuide(DOCS_GUIDE_HEADS.CONVEX, 'convex', {
  start: 'This page starts from a Convex project you already have.',
  install: docsSdkInstall(),
  key: [
    docsText('Name both values, and Convex checks that they are set before it deploys.'),
    docsGuideCode('convex', 'convex/convex.config.ts'),
    docsText('Then set them. Each command asks for the value.'),
    docsCode(
      DOCS_BASH,
      `npx convex env set ${DOCS_KEY_ENV}\nnpx convex env set ${DOCS_SECRET_ENV}`,
    ),
    docsText('Production has values of its own: run the two again with `--prod`.'),
  ],
  send: {
    title: 'Send from an action',
    blocks: [
      docsText(
        'Only an action may call another service. This one is internal, so your own functions can call it and a browser cannot.',
      ),
      docsGuideCode('convex', 'convex/emails.ts'),
      docsText('Run it once from the command line.'),
      docsCode(DOCS_BASH, 'npx convex run emails:sendReceipt'),
      docsText('From a mutation, schedule it. It then runs only if the mutation went through.'),
      docsCode(DOCS_TS, 'await ctx.scheduler.runAfter(0, internal.emails.sendReceipt, {})'),
    ],
  },
  webhooks: {
    title: 'Check a webhook in an HTTP action',
    blocks: [
      docsText(DOCS_GUIDE_RAW_BODY),
      docsGuideCode('convex', 'convex/http.ts'),
      ...docsGuideEndpoint(
        'the environment of the deployment',
        `https://<deployment>.convex.site${DOCS_GUIDE_PATHS.PLAIN_WEBHOOK}`,
      ),
    ],
  },
  notes: [
    'HTTP actions answer on `.convex.site`, and never on `.convex.cloud`.',
    'Convex runs a scheduled action at most once. If you run a failed one again yourself, give the send an idempotency key.',
    DOCS_GUIDE_REFUSED,
  ],
  next: DOCS_GUIDE_JS_NEXT,
})

export const DOCS_GUIDE_BETTER_AUTH: DocsPage = docsGuide(
  DOCS_GUIDE_HEADS.BETTER_AUTH,
  'better-auth',
  {
    start: 'This page starts from an app that has Better Auth in it, with email and password on.',
    install: docsSdkInstall(),
    key: [
      docsText('Put the key beside the secret of Better Auth.'),
      docsCode(DOCS_BASH, `${DOCS_KEY_ENV}=${PRODUCT_KEY_PREFIX}...`, '.env'),
    ],
    send: {
      title: 'Send the emails of a sign-up',
      blocks: [
        docsText(
          'Better Auth makes the link and hands it over with the person it is for. One small function sends it.',
        ),
        docsGuideCode('better-auth', 'src/auth.ts'),
        docsText(
          'The function does not wait for the API, on purpose. An answer that takes longer when an address has an account tells a stranger that it has one.',
        ),
      ],
    },
    more: [
      {
        id: 'more',
        title: 'Codes, links and invitations',
        blocks: [
          docsText('The plugins that send mail take a function of the same shape:'),
          docsList(
            '`magicLink` calls `sendMagicLink` with `email` and `url`.',
            '`emailOTP` calls `sendVerificationOTP` with `email`, `otp` and `type`.',
            '`organization` calls `sendInvitationEmail` with the `id` of the invitation, the `email`, the `organization` and the `inviter`. Build the link of the invitation from its `id`.',
          ),
        ],
      },
    ],
    notes: [
      'On a serverless host, work that nobody waits for is cut off when the answer leaves. Hand the promise to the `waitUntil` of the host.',
      'A confirmation that bounces leaves an account nobody can open. A <webhooks>webhook</webhooks> for `email.bounced` tells you which.',
      'To change how the emails look, write them as <templates>templates</templates> and pass the link as a variable.',
      DOCS_GUIDE_REFUSED,
    ],
    next: [
      '<nextjs>Next.js</nextjs>, <nuxt>Nuxt</nuxt> and <hono>Hono</hono>: a route that checks webhooks.',
      ...DOCS_GUIDE_JS_NEXT,
    ],
  },
)

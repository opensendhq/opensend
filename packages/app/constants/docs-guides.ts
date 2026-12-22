import {
  DOCS_BASH,
  DOCS_ERROR_CLASS,
  DOCS_JSON,
  DOCS_KEY_ENV,
  DOCS_TEXT,
  docsCode,
  docsList,
  docsSteps,
  docsText,
} from '@/constants/docs'
import { DOCS_HOOK_TIMEOUT_SECONDS } from '@/constants/docs-deliveries'
import { DOCS_GUIDE_PATHS } from '@/constants/docs-guide-paths'
import { DOCS_STACKS } from '@/constants/docs-stacks.generated'
import type {
  DocsCodeBlock,
  DocsGuideHead,
  DocsGuideParts,
  DocsPage,
  DocsSection,
} from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import { DASHBOARD_WEBHOOK_SECRET_PREFIX } from '@repo/api/constants/dashboard'
import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import type { Language } from '@repo/ui/types/types/docs'

export const DOCS_SECRET_ENV: string = 'WEBHOOK_SECRET'

export const DOCS_GUIDE_APP: string = 'https://shop.example.com'

export const DOCS_GUIDE_ANSWER: string = '{"id":"em_4c1d7be29f03","status":"queued"}'

export const DOCS_FILE_LANGUAGES: Record<string, Language> = {
  ts: CODE_LANGUAGES.TS,
  tsx: CODE_LANGUAGES.TS,
  mts: CODE_LANGUAGES.TS,
  mjs: CODE_LANGUAGES.TS,
  py: CODE_LANGUAGES.PYTHON,
  rb: CODE_LANGUAGES.RUBY,
  php: CODE_LANGUAGES.PHP,
  java: CODE_LANGUAGES.JAVA,
  cs: CODE_LANGUAGES.CSHARP,
  rs: CODE_LANGUAGES.RUST,
  ex: CODE_LANGUAGES.ELIXIR,
  exs: CODE_LANGUAGES.ELIXIR,
  yaml: CODE_LANGUAGES.YAML,
}

export const docsGuideCode = (stack: string, path: string, caption: string = path): DocsCodeBlock =>
  docsCode(
    DOCS_FILE_LANGUAGES[path.slice(path.lastIndexOf('.') + 1)] ?? DOCS_TEXT,
    DOCS_STACKS[stack]?.files[path] ?? '',
    caption,
  )

export const docsGuideEnv = (
  file: string,
  key: string = DOCS_KEY_ENV,
  secret: string = DOCS_SECRET_ENV,
): DocsCodeBlock =>
  docsCode(
    DOCS_BASH,
    `${key}=${PRODUCT_KEY_PREFIX}...\n${secret}=${DASHBOARD_WEBHOOK_SECRET_PREFIX}...`,
    file,
  )

export const docsGuideCurl = (address: string, header: string = ''): string =>
  `curl ${address} ${header}-H 'Content-Type: application/json' -d '{}'`

export const docsGuideTry = (
  address: string,
  lead: string = 'Start the app and call the route.',
): DocsBlock[] => [
  docsText(lead),
  docsCode(DOCS_BASH, docsGuideCurl(`${address}${DOCS_GUIDE_PATHS.SEND}`)),
  docsText(
    'It answers with the id of the email, which <refEmails>the API</refEmails> follows from there.',
  ),
  docsCode(DOCS_JSON, DOCS_GUIDE_ANSWER),
]

export const docsGuideEndpoint = (
  where: string,
  address: string = `${DOCS_GUIDE_APP}${DOCS_GUIDE_PATHS.WEBHOOK}`,
): DocsBlock[] => [
  docsText('To get events at it:'),
  docsSteps(
    'Put the route where the internet can reach it: on a deployed copy, or behind a tunnel that gives your computer an `https://` address. `localhost` is refused.',
    `Add an endpoint in <dashboardWebhooks>Webhooks</dashboardWebhooks> with its address, such as \`${address}\`, and choose the events you want.`,
    `Copy the signing secret it shows, which starts with \`${DASHBOARD_WEBHOOK_SECRET_PREFIX}\`, into ${where}.`,
    `Send a test event from the page of the endpoint. A \`2xx\` within ${DOCS_HOOK_TIMEOUT_SECONDS} seconds counts as received, and anything else is tried again.`,
  ),
]

export const docsGuideStart = (subject: string): DocsSection => ({
  id: 'start',
  title: 'Before you start',
  blocks: [
    docsText(subject),
    docsSteps(
      `Make an API key in the dashboard, under <dashboardKeys>API keys</dashboardKeys>. It starts with \`${PRODUCT_KEY_PREFIX}\` and is shown once.`,
      'Add the domain you send from, under <dashboardDomains>Domains</dashboardDomains>, and publish its DNS records. <domains>This page</domains> explains each one.',
    ),
    docsText(
      'No domain yet? Make a test key instead. It takes any sender, and every email it sends is simulated and reaches nobody: <sandbox>Sandbox</sandbox> has more.',
    ),
  ],
})

export const docsGuideRun = (stack: string): string => {
  const run = DOCS_STACKS[stack]
  return run
    ? `The files on this page were run on ${run.name} ${run.version} before they were printed.`
    : ''
}

export const docsGuideShellEnv = (starting: string): DocsBlock[] => [
  docsText('Keep both values in a `.env` file that git ignores.'),
  docsGuideEnv('.env'),
  docsText(`Then load it in the shell that ${starting}.`),
  docsCode(DOCS_BASH, 'set -a; . ./.env; set +a'),
]

export const DOCS_GUIDE_OPEN_ROUTE: string =
  'The route sends whenever somebody calls it. Put it behind your sign-in before you deploy it, or call the client from the code that needs it and leave the route out.'

export const DOCS_GUIDE_RAW_BODY: string =
  'The signature covers the exact text that was sent, so check it before anything parses the body. A body that was parsed and written again no longer matches.'

export const DOCS_GUIDE_REPEAT: string =
  'To try a send again without sending it twice, give it an idempotency key. <sending>Sending email</sending> has the rules.'

export const docsGuideRefused = (verb: string, name: string, code: string): string =>
  `A refused call ${verb} \`${name}\`, with a \`${code}\` to branch on and a message that says what is wrong. <errors>Errors</errors> lists every code.`

export const DOCS_GUIDE_REFUSED: string = docsGuideRefused('throws', DOCS_ERROR_CLASS, 'code')

export const docsGuide = (
  head: DocsGuideHead,
  stack: string,
  parts: DocsGuideParts,
): DocsPage => ({
  ...head,
  sections: [
    docsGuideStart(
      `${parts.start ?? 'This page starts from an app you already have.'} ${docsGuideRun(stack)}`,
    ),
    ...(parts.install
      ? [{ id: 'install', title: 'Install the SDK', blocks: parts.install }]
      : []),
    { id: 'key', title: 'Add your key', blocks: parts.key },
    { id: 'send', ...parts.send },
    ...(parts.more ?? []),
    ...(parts.webhooks ? [{ id: 'webhooks', ...parts.webhooks }] : []),
    { id: 'notes', title: 'Good to know', blocks: [docsList(...parts.notes)] },
    { id: 'next', title: 'Go on from here', blocks: [docsList(...parts.next)] },
  ],
})

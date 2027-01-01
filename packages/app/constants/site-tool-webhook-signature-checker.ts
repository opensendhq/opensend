import { DOCS_GUIDE_HEADS } from '@/constants/docs-guide-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_TOOL_IDS } from '@/constants/site-tools'
import { WEBHOOK_RAW_BODIES } from '@/constants/webhook-raw-bodies'
import {
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_FORMAT_NAMES,
  WEBHOOK_FORMATS,
  WEBHOOK_GITHUB,
  WEBHOOK_KEY_USES,
  WEBHOOK_MAILGUN,
  WEBHOOK_MINUTE_S,
  WEBHOOK_PRODUCT,
  WEBHOOK_SHAPES,
  WEBHOOK_SHOPIFY,
  WEBHOOK_SLACK,
  WEBHOOK_SPELLINGS,
  WEBHOOK_STANDARD,
  WEBHOOK_STRIPE,
  WEBHOOK_SVIX,
} from '@/constants/webhook-signature'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { docsTagOf } from '@/lib/docs-tag'
import { siteToolDocsCell } from '@/lib/site-tool-cells'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type {
  SiteToolWebhookExample,
  SiteToolWebhookExampleIds,
  WebhookFormatAutos,
  WebhookRawBody,
} from '@/types/interfaces/site-tool-webhook-signature-checker'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type { WebhookAnswer, WebhookFormat } from '@/types/interfaces/webhook-signature'
import type { WebhookFormatChoice } from '@/types/types/site-tool-webhook-signature-checker'
import type { WebhookFormatId } from '@/types/types/webhook-signature'
import {
  BracketsCurly,
  Key,
  ListBullets,
  MagnifyingGlass,
  TerminalWindow,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'

export const WEBHOOK_FORMAT_PARAM: string = 'format'

export const WEBHOOK_FORMAT_AUTOS: WebhookFormatAutos = { AUTO: 'auto' }

export const WEBHOOK_FORMAT_CHOICES: WebhookFormatChoice[] = [
  WEBHOOK_FORMAT_AUTOS.AUTO,
  ...WEBHOOK_FORMATS.map(({ id }) => id),
]

export const WEBHOOK_WAIT_MS: number = 150

export const WEBHOOK_READ_ON: string = '2027-01-01'

export const WEBHOOK_ADDRESS_LIMIT: number = 2_000

export const WEBHOOK_UNANSWERED: WebhookAnswer = {
  gap: null,
  missing: [],
  format: null,
  verdict: null,
}

export const WEBHOOK_SECRET_EXAMPLE: string = 'whsec_...'

export const WEBHOOK_SECRET_TEXT: string = 'example-secret-for-this-page'

export const WEBHOOK_HEADER_ROWS: number = 5

export const WEBHOOK_BODY_ROWS: number = 9

export const WEBHOOK_BODY_EXAMPLE: string =
  '{"id":"evt_13","type":"email.delivered","data":{"emailId":"em_12"}}'

export const webhookFormatOptions = (): SearchSelectOption[] => [
  {
    value: WEBHOOK_FORMAT_AUTOS.AUTO,
    label: m['site.tools.webhookSignatureChecker.auto'](),
  },
  ...Object.entries(WEBHOOK_FORMAT_NAMES).map(([value, label]) => ({ value, label })),
  {
    value: WEBHOOK_FORMAT_IDS.OTHER,
    label: m['site.tools.webhookSignatureChecker.other'](),
  },
]

export const SITE_TOOL_WEBHOOK_EXAMPLE_IDS: SiteToolWebhookExampleIds = {
  RIGHT: 'right',
  PARSED: 'parsed',
  KEY: 'key',
}

export const SITE_TOOL_WEBHOOK_EXAMPLES: SiteToolWebhookExample[] = [
  {
    id: SITE_TOOL_WEBHOOK_EXAMPLE_IDS.RIGHT,
    label: () => m['site.tools.webhookSignatureChecker.exampleRight'](),
    format: WEBHOOK_PRODUCT,
    event: {
      id: 'evt_13',
      type: 'email.delivered',
      createdAt: '2027-01-01T09:30:00.000Z',
      data: { emailId: 'em_12', to: ['ada@example.com'], subject: 'Your receipt' },
    },
    indent: 0,
    wrongKey: false,
  },
  {
    id: SITE_TOOL_WEBHOOK_EXAMPLE_IDS.PARSED,
    label: () => m['site.tools.webhookSignatureChecker.exampleParsed'](),
    format: WEBHOOK_STRIPE,
    event: {
      id: 'evt_1',
      object: 'event',
      type: 'invoice.paid',
      data: { object: { id: 'in_1', amount_paid: 2400, customer_email: 'ada@example.com' } },
    },
    indent: 2,
    wrongKey: false,
  },
  {
    id: SITE_TOOL_WEBHOOK_EXAMPLE_IDS.KEY,
    label: () => m['site.tools.webhookSignatureChecker.exampleKey'](),
    format: WEBHOOK_SVIX,
    event: { type: 'user.created', data: { id: 'user_1', email: 'ada@example.com' } },
    indent: 0,
    wrongKey: true,
  },
]

export const WEBHOOK_SOURCE_LINKS: Partial<Record<WebhookFormatId, string>> = {
  [WEBHOOK_FORMAT_IDS.STANDARD_WEBHOOKS]:
    'https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md',
  [WEBHOOK_FORMAT_IDS.SVIX]: 'https://docs.svix.com/receiving/verifying-payloads/how-manual',
  [WEBHOOK_FORMAT_IDS.STRIPE]: 'https://docs.stripe.com/webhooks#verify-manually',
  [WEBHOOK_FORMAT_IDS.GITHUB]:
    'https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries',
  [WEBHOOK_FORMAT_IDS.SHOPIFY]:
    'https://shopify.dev/docs/apps/build/webhooks/verify-deliveries',
  [WEBHOOK_FORMAT_IDS.SLACK]:
    'https://docs.slack.dev/authentication/verifying-requests-from-slack/',
  [WEBHOOK_FORMAT_IDS.MAILGUN]:
    'https://documentation.mailgun.com/docs/mailgun/user-manual/webhooks/securing-webhooks',
  [WEBHOOK_FORMAT_IDS.PRODUCT]: docsPagePath(DOCS_HEADS.WEBHOOKS.slug),
}

export const WEBHOOK_LISTED_FORMATS: WebhookFormat[] = [
  WEBHOOK_STRIPE,
  WEBHOOK_GITHUB,
  WEBHOOK_SHOPIFY,
  WEBHOOK_SLACK,
  WEBHOOK_SVIX,
  WEBHOOK_STANDARD,
  WEBHOOK_MAILGUN,
  WEBHOOK_PRODUCT,
]

export const webhookFormatsRest = (): string =>
  m['site.tools.webhookSignatureChecker.formatsRest']({ date: dashboardLongDay(WEBHOOK_READ_ON) })

export const webhookFormatsHead = (): string[] => [
  m['site.tools.webhookSignatureChecker.formatsService'](),
  m['site.tools.webhookSignatureChecker.formatsHeader'](),
  m['site.tools.webhookSignatureChecker.formatsText'](),
  m['site.tools.webhookSignatureChecker.formatsKey'](),
  m['site.tools.webhookSignatureChecker.formatsWritten'](),
  m['site.tools.webhookSignatureChecker.formatsTime'](),
]

const writtenAs = ({ shape, scheme, spelling }: WebhookFormat): string => {
  const form =
    spelling === WEBHOOK_SPELLINGS.HEX
      ? m['site.tools.webhookSignatureChecker.find.hex']()
      : m['site.tools.webhookSignatureChecker.find.base64']()
  if (shape === WEBHOOK_SHAPES.PAIRS) return `\`t=...,${scheme}=\` ${form}`
  if (shape === WEBHOOK_SHAPES.LIST) return `\`${scheme},\` ${form}`
  return shape === WEBHOOK_SHAPES.LEAD ? `\`${scheme}=\` ${form}` : form
}

const limitOf = ({ tolerance, text }: WebhookFormat): string => {
  if (tolerance > 0) {
    return m['site.tools.webhookSignatureChecker.minutes']({ count: tolerance / WEBHOOK_MINUTE_S })
  }
  return text === WEBHOOK_MAILGUN.text
    ? m['site.tools.webhookSignatureChecker.noLimit']()
    : m['site.tools.webhookSignatureChecker.noTime']()
}

export const webhookFormatsRows = (): string[][] =>
  WEBHOOK_LISTED_FORMATS.map((format) => {
    const { id, signature, key, text } = format
    const name = id === WEBHOOK_FORMAT_IDS.OTHER ? '' : WEBHOOK_FORMAT_NAMES[id]
    return [
      `<${docsTagOf(id)}>${name}</${docsTagOf(id)}>`,
      signature[0]
        ? `\`${signature[0]}\``
        : m['site.tools.webhookSignatureChecker.inBody'](),
      `\`${text}\``,
      key === WEBHOOK_KEY_USES.DECODED
        ? m['site.tools.webhookSignatureChecker.keyDecoded']()
        : m['site.tools.webhookSignatureChecker.keyText'](),
      writtenAs(format),
      limitOf(format),
    ]
  })

export const WEBHOOK_FORMAT_LINKS: Record<string, string> = Object.fromEntries(
  Object.entries(WEBHOOK_SOURCE_LINKS).map(([id, link]) => [docsTagOf(id), link]),
)

export const webhookRawHead = (): string[] => [
  m['site.tools.webhookSignatureChecker.rawFramework'](),
  m['site.tools.webhookSignatureChecker.rawLine'](),
]

const guideLink = (slug: string): string => {
  const head = Object.values(DOCS_GUIDE_HEADS).find((entry) => entry.slug === slug)
  return head ? `<${docsTagOf(slug)}>${head.label}</${docsTagOf(slug)}>` : ''
}

export const webhookRawRows = (): string[][] =>
  WEBHOOK_RAW_BODIES.map(({ guides, code }: WebhookRawBody) => [
    guides.map(guideLink).join(', '),
    `\`${code}\``,
  ])

export const SITE_TOOL_WEBHOOK_STEPS: HomepageFact[] = [
  {
    id: 'headers',
    icon: ListBullets,
    title: () => m['site.tools.webhookSignatureChecker.stepHeadersTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.stepHeadersLine'](),
  },
  {
    id: 'body',
    icon: BracketsCurly,
    title: () => m['site.tools.webhookSignatureChecker.stepBodyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.stepBodyLine'](),
  },
  {
    id: 'secret',
    icon: Key,
    title: () => m['site.tools.webhookSignatureChecker.stepSecretTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.stepSecretLine'](),
  },
  {
    id: 'read',
    icon: MagnifyingGlass,
    title: () => m['site.tools.webhookSignatureChecker.stepReadTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.stepReadLine'](),
  },
]

export const SITE_TOOL_WEBHOOK_SIGNATURE_CHECKER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.WEBHOOK_SIGNATURE_CHECKER,
  lead: () => m['site.tools.webhookSignatureChecker.lead'](),
  rest: () => m['site.tools.webhookSignatureChecker.rest'](),
  stepsLead: () => m['site.tools.webhookSignatureChecker.stepsLead'](),
  stepsRest: () => m['site.tools.webhookSignatureChecker.stepsRest'](),
  steps: SITE_TOOL_WEBHOOK_STEPS,
  questions: () => [
    {
      q: m['site.tools.webhookSignatureChecker.whyQ'](),
      a: m['site.tools.webhookSignatureChecker.whyA'](),
    },
    {
      q: m['site.tools.webhookSignatureChecker.stripeQ'](),
      a: m['site.tools.webhookSignatureChecker.stripeA'](),
    },
    {
      q: m['site.tools.webhookSignatureChecker.safeQ'](),
      a: m['site.tools.webhookSignatureChecker.safeA'](),
    },
    {
      q: m['site.tools.webhookSignatureChecker.timeQ'](),
      a: m['site.tools.webhookSignatureChecker.timeA'](),
    },
    {
      q: m['site.tools.webhookSignatureChecker.compareQ'](),
      a: m['site.tools.webhookSignatureChecker.compareA'](),
    },
  ],
  more: () => [
    {
      id: 'webhooks',
      to: docsPagePath(DOCS_HEADS.WEBHOOKS.slug),
      title: m['site.tools.webhookSignatureChecker.moreWebhooksTitle'](),
      lede: m['site.tools.webhookSignatureChecker.moreWebhooksLine']({ product: PRODUCT_NAME }),
      icon: WebhooksLogo,
    },
    {
      id: 'stacks',
      to: docsPagePath(DOCS_HEADS.QUICKSTARTS.slug),
      title: m['site.tools.webhookSignatureChecker.moreStacksTitle'](),
      lede: m['site.tools.webhookSignatureChecker.moreStacksLine'](),
      icon: TerminalWindow,
    },
    siteToolDocsCell(DOCS_GUIDE_HEADS.NEXTJS, TerminalWindow),
    siteToolDocsCell(DOCS_GUIDE_HEADS.EXPRESS, TerminalWindow),
  ],
}

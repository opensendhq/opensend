import type {
  DesignSystemBrandIcon,
  DesignSystemCodeFile,
  DesignSystemCodeMark,
  DesignSystemCodeTab,
} from '@/types/interfaces/design-system-code'
import { PRODUCT_API_HOST, PRODUCT_API_URL } from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'
import { LANGUAGE_ICONS } from '@repo/ui/constants/language-icons'
import { CODE_SAMPLE_LANGUAGES, CODE_SAMPLE_OPTIONS } from '@repo/ui/constants/code-samples'
import { CODE_LANGUAGES, TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'
import type { TerminalSession } from '@repo/ui/types/interfaces/ui'
import type { Token } from '@repo/ui/types/types/docs'

export const DESIGN_SYSTEM_CODE_SEND_SAMPLES: CodeSample[] = [
  {
    language: CODE_SAMPLE_LANGUAGES.TYPESCRIPT,
    code: `const { data, error } = await client.emails.send({
  from: 'Ada <ada@example.com>',
  to: ['grace@example.com'],
  subject: 'Your receipt for November',
  html: '<p>Thanks for your order.</p>',
})`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.PYTHON,
    code: `email = client.emails.send(
    from_="Ada <ada@example.com>",
    to=["grace@example.com"],
    subject="Your receipt for November",
    html="<p>Thanks for your order.</p>",
)`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.RUBY,
    code: `email = client.emails.send(
  from: "Ada <ada@example.com>",
  to: ["grace@example.com"],
  subject: "Your receipt for November",
  html: "<p>Thanks for your order.</p>"
)`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.GO,
    code: `email, err := client.Emails.Send(ctx, map[string]any{
    "from":    "Ada <ada@example.com>",
    "to":      []string{"grace@example.com"},
    "subject": "Your receipt for November",
    "html":    "<p>Thanks for your order.</p>",
})`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.PHP,
    code: `$email = $client->emails->send([
    'from' => 'Ada <ada@example.com>',
    'to' => ['grace@example.com'],
    'subject' => 'Your receipt for November',
    'html' => '<p>Thanks for your order.</p>',
]);`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.CURL,
    code: `curl -X POST ${PRODUCT_API_URL}/emails \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"to": "grace@example.com", "subject": "Your receipt for November"}'`,
  },
]

export const DESIGN_SYSTEM_CODE_LIST_SAMPLES: CodeSample[] = [
  {
    language: CODE_SAMPLE_LANGUAGES.TYPESCRIPT,
    code: `const { data, error } = await client.domains.list({
  status: 'verified',
  limit: 10,
})`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.PYTHON,
    code: `domains = client.domains.list(
    status="verified",
    limit=10,
)`,
  },
  {
    language: CODE_SAMPLE_LANGUAGES.CURL,
    code: `curl "${PRODUCT_API_URL}/domains?status=verified&limit=10" \\
  -H "Authorization: Bearer $API_KEY"`,
  },
]

export const DESIGN_SYSTEM_CODE_RESPONSE: string = `{
  "id": "em_01",
  "status": "queued",
  "to": ["grace@example.com"],
  "created_at": "2026-11-26T09:12:00Z"
}`

export const DESIGN_SYSTEM_CODE_LONG: string = JSON.stringify(
  { object: 'list', data: Array.from({ length: 8 }, () => JSON.parse(DESIGN_SYSTEM_CODE_RESPONSE)) },
  null,
  2,
)

export const DESIGN_SYSTEM_TERMINAL: TerminalSession[] = [
  {
    typed: 'npm view react version',
    printed: '19.3.1',
  },
  {
    typed: "curl -s https://example.com/health \\\n  -H 'Accept: application/json'",
    printed: '{\n  "status": "ok"\n}',
  },
]

export const DESIGN_SYSTEM_CODE_TABS: DesignSystemCodeTab[] = [
  {
    value: 'request',
    label: 'Request',
    mark: 'http',
    language: CODE_LANGUAGES.HTTP,
    code: `POST /emails HTTP/1.1
Host: ${PRODUCT_API_HOST}
Authorization: Bearer key_live_8f2c41d09b7e45a1
Content-Type: application/json

{"to": "grace@example.com", "subject": "Hello"}`,
  },
  {
    value: 'response',
    label: 'Response',
    mark: 'json',
    language: CODE_LANGUAGES.JSON,
    code: DESIGN_SYSTEM_CODE_RESPONSE,
  },
  {
    value: 'shell',
    label: 'Shell',
    mark: 'shell',
    language: CODE_LANGUAGES.BASH,
    code: `curl -X POST ${PRODUCT_API_URL}/emails \\
  -H "Authorization: Bearer $API_KEY" \\
  -d '{"to": "grace@example.com", "subject": "Hello"}'`,
  },
]

export const DESIGN_SYSTEM_CODE_TAB_DEFAULT: string = 'request'

export const DESIGN_SYSTEM_CODE_FILES: DesignSystemCodeFile[] = [
  {
    name: '.env',
    icon: true,
    code: `MAIL_API_KEY=key_live_8f2c41d09b7e45a1
MAIL_FROM=ada@example.com`,
  },
  {
    name: 'emails/transactional/receipt-for-november.json',
    icon: true,
    language: CODE_LANGUAGES.JSON,
    code: `{
  "template": "tpl_002",
  "to": "grace@example.com"
}`,
  },
  {
    name: 'json',
    icon: false,
    language: CODE_LANGUAGES.JSON,
    code: `{
  "type": "email.delivered",
  "data": { "id": "em_01" }
}`,
  },
]

export const DESIGN_SYSTEM_CODE_EDITOR_JSON: string = `{
  "name": "Welcome series",
  "trigger": { "event": "contact.created" },
  "steps": [
    { "send": "tpl_001", "after": "0m" },
    { "wait": "2d" },
    { "send": "tpl_004", "unless": "email.opened" }
  ]
}`

export const DESIGN_SYSTEM_CODE_EDITOR_HANDLER: string = `export async function POST(request: Request) {
  const event = await request.json()

  if (event.type === 'email.bounced') {
    await pause(event.data.to)
  }

  return new Response(null, { status: 204 })
}`

export const DESIGN_SYSTEM_CODE_MARKS: DesignSystemCodeMark[] = [
  ...Object.values(CODE_SAMPLE_OPTIONS).map(({ mark, label }) => ({ mark, label })),
  { mark: 'json', label: 'JSON' },
  { mark: 'http', label: 'HTTP' },
  { mark: 'text', label: 'Text' },
  { mark: 'yaml', label: 'No mark of its own' },
  { mark: 'sendgrid', label: 'Its own colours' },
  { mark: 'postmark', label: 'Two colours' },
  { mark: 'sendio', label: 'A square and a glyph' },
  { mark: 'lovable', label: 'Its own gradient' },
  { mark: 'codex', label: 'One colour, its own box' },
  { mark: 'bolt', label: 'A glyph alone' },
]

export const DESIGN_SYSTEM_CODE_TOKENS: Token[] = valuesOf(TOKEN_KINDS).map((kind) => ({
  text: kind,
  kind,
}))

export const DESIGN_SYSTEM_BRAND_ICONS: DesignSystemBrandIcon[] = [
  ...Object.entries(BRAND_ICONS),
  ...Object.entries(LANGUAGE_ICONS),
  ...Object.entries(COMPANY_ICONS),
].map(([id, icon]) => ({ id, icon }))

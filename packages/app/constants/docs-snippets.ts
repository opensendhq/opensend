import { PRODUCT_KEY_PREFIX } from '@repo/api/constants/product-config'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_API_URL, DOCS_CLIENT } from '@/constants/docs'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { mcpAddressOf } from '@repo/api/constants/mcp-address'

export const DOCS_CLI_BIN: string = DOCS_INDEX.cli.bin

export const DOCS_MCP_URL: string = mcpAddressOf(DOCS_API_URL)

export const DOCS_MCP_CONFIG: string = JSON.stringify(
  {
    mcpServers: {
      [DOCS_CLIENT]: {
        type: 'http',
        url: DOCS_MCP_URL,
        headers: { Authorization: `Bearer ${PRODUCT_KEY_PREFIX}...` },
      },
    },
  },
  null,
  2,
)

export const DOCS_RESEND_BASE: string = `${DOCS_API_URL}${API_PATHS.DASHBOARD_RESEND}`

export const DOCS_RESEND_NODE: string = `import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY, {
  baseUrl: '${DOCS_RESEND_BASE}',
})

await resend.emails.send({
  from: 'Acme <hello@mail.example.com>',
  to: 'ada@example.com',
  subject: 'Your receipt',
  html: '<p>Thanks for your order.</p>',
})`

export const DOCS_RESEND_ENV: string = `RESEND_BASE_URL=${DOCS_RESEND_BASE}`

export const DOCS_RESEND_VERIFY: string = `const event = resend.webhooks.verify({
  payload: await request.text(),
  headers: {
    id: request.headers.get('svix-id'),
    timestamp: request.headers.get('svix-timestamp'),
    signature: request.headers.get('svix-signature'),
  },
  webhookSecret: process.env.RESEND_WEBHOOK_SECRET,
})`

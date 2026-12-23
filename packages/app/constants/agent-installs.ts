import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { DOCS_PATHS } from '@repo/api/constants/docs-paths'
import { chatgptAddressOf, mcpAddressOf } from '@repo/api/constants/mcp-address'
import { PRODUCT_NAME, PRODUCT_URL_SCHEME } from '@repo/api/constants/product-config'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const AGENT_INSTALL_ADDRESS: string = mcpAddressOf(BACKEND_URL)

export const AGENT_INSTALL_REACHABLE: boolean = AGENT_INSTALL_ADDRESS.startsWith(PRODUCT_URL_SCHEME)

export const AGENT_INSTALL_CLAUDE_FORM: string = 'add-custom-connector'

export const AGENT_INSTALL_CLAUDE_URL: string = `https://claude.ai/customize/connectors?${new URLSearchParams(
  {
    modal: AGENT_INSTALL_CLAUDE_FORM,
    connectorName: PRODUCT_NAME,
    connectorUrl: AGENT_INSTALL_ADDRESS,
  },
)}`

export const AGENT_INSTALL_CHATGPT_URL: string = 'https://chatgpt.com/plugins'

export const AGENT_INSTALL_CHATGPT_ADDRESS: string = chatgptAddressOf(BACKEND_URL)

export const AGENT_INSTALL_CLAUDE_SECTION: string = 'claude'

export const AGENT_INSTALL_CHATGPT_SECTION: string = 'chatgpt'

export const AGENT_INSTALL_CHATGPT_GUIDE: string = `${SITE_SURFACE_ORIGIN}${DOCS_PATHS.MCP}#${AGENT_INSTALL_CHATGPT_SECTION}`

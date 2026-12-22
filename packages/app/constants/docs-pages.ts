import {
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_DOMAINS,
  DOCS_PAGE_RECEIVING,
  DOCS_PAGE_SENDING,
  DOCS_PAGE_SUPPRESSIONS,
  DOCS_PAGE_TEMPLATES,
  DOCS_PAGE_WEBHOOKS,
} from '@/constants/docs-pages-guides'
import {
  DOCS_PAGE_API,
  DOCS_PAGE_ERRORS,
  DOCS_PAGE_LIMITS,
  DOCS_PAGE_MCP,
  DOCS_PAGE_SDK,
} from '@/constants/docs-pages-reference'
import {
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_SCRIPTING,
} from '@/constants/docs-pages-cli'
import { DOCS_PAGE_AUTHENTICATION, DOCS_PAGE_START } from '@/constants/docs-pages-start'
import { DOCS_PAGE_CONNECTIONS } from '@/constants/docs-pages-connections'
import { DOCS_PAGE_AUTOMATIONS } from '@/constants/docs-pages-automations'
import { DOCS_PAGE_SANDBOX } from '@/constants/docs-pages-sandbox'
import { DOCS_PAGE_HOSTING } from '@/constants/docs-pages-hosting'
import { DOCS_PAGE_RESEND } from '@/constants/docs-pages-resend'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGES: DocsPage[] = [
  DOCS_PAGE_START,
  DOCS_PAGE_AUTHENTICATION,
  DOCS_PAGE_SANDBOX,
  DOCS_PAGE_SENDING,
  DOCS_PAGE_RECEIVING,
  DOCS_PAGE_DOMAINS,
  DOCS_PAGE_TEMPLATES,
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_AUTOMATIONS,
  DOCS_PAGE_SUPPRESSIONS,
  DOCS_PAGE_WEBHOOKS,
  DOCS_PAGE_CONNECTIONS,
  DOCS_PAGE_RESEND,
  DOCS_PAGE_HOSTING,
  DOCS_PAGE_SDK,
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_SCRIPTING,
  DOCS_PAGE_MCP,
  DOCS_PAGE_API,
  DOCS_PAGE_ERRORS,
  DOCS_PAGE_LIMITS,
]

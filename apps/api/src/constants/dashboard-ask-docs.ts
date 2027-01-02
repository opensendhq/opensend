import { APP_PATHS } from '#api/constants/app-paths'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'

export const DASHBOARD_ASK_DOCS_LIST_TOOL: string = 'list_docs'

export const DASHBOARD_ASK_DOCS_READ_TOOL: string = 'read_docs'

export const DASHBOARD_ASK_DOCS_TOOLS: string[] = [
  DASHBOARD_ASK_DOCS_LIST_TOOL,
  DASHBOARD_ASK_DOCS_READ_TOOL,
]

export const DASHBOARD_ASK_DOCS_MS: number = 8_000

export const DASHBOARD_ASK_DOCS_EXTENSION: string = '.md'

export const DASHBOARD_ASK_DOCS_TYPES: string[] = ['text/markdown', 'text/plain']

export const DASHBOARD_ASK_DOCS_ADDRESS: string = `${PRODUCT_SITE_URL}${APP_PATHS.DOCS}`

export const DASHBOARD_ASK_DOCS_LINE: RegExp = /^- \[([^\]]+)\]\(([^)\s]+)\.md\): (.*)$/

export const DASHBOARD_ASK_DOCS_PATH: RegExp = /^\/docs(?:\/[a-z0-9-]+){0,3}$/

export const DASHBOARD_ASK_DOCS_FENCE: string = '```'

export const DASHBOARD_ASK_DOCS_HEADING: string = '## '

export const DASHBOARD_ASK_DOCS_LINE_BREAK: string = '\n'

export const DASHBOARD_ASK_DOCS_MAX: number = 10_000

export const DASHBOARD_ASK_DOCS_SECTION_MAX: number = 160

export const DASHBOARD_ASK_DOCS_AWAY: string =
  'The docs could not be read just now. Answer from what the tools return, and say that you could not read the docs.'

export const DASHBOARD_ASK_DOCS_NO_PAGE: string =
  'There is no such page. Call `list_docs` and use a path it lists.'

export const DASHBOARD_ASK_DOCS_NO_SECTION: string =
  'The page has no such section. Use one of the sections listed here.'

export const DASHBOARD_ASK_DOCS_SECTIONS_NOTE: string =
  'The page is long, so this is its start. Call `read_docs` again with `section` for the part you need.'

export const DASHBOARD_ASK_DOCS_CUT_NOTE: string =
  'The section is long and is cut here.'

export const DASHBOARD_ASK_DOCS_LIST_DESCRIPTION: string =
  'Lists the pages of the docs: the guides to every part of the product, to each SDK and framework, to DNS providers, to bounce codes and to moving from another service. Each line is the path of a page and its title. Read the ones whose titles fit the question.'

export const DASHBOARD_ASK_DOCS_READ_DESCRIPTION: string =
  'Reads a page of the docs. A short page comes whole. A long one comes as its start with the names of its sections, and `section` then reads one of them.'

export const DASHBOARD_ASK_DOCS_LIST_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {},
  additionalProperties: false,
}

export const DASHBOARD_ASK_DOCS_READ_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    path: {
      type: 'string',
      description: 'The path of the page as `list_docs` writes it, such as `/docs/webhooks`.',
    },
    section: {
      type: 'string',
      description: 'The name of one section of the page, as the page lists it.',
    },
  },
  required: ['path'],
  additionalProperties: false,
}

export const DASHBOARD_ASK_DOCS_RULE: string =
  '- The docs say how the product works, and the tools say what is in this workspace. For how to set something up, what a limit is, what an error means or how to write code against the API, read the docs before you answer: `list_docs` lists the pages and `read_docs` reads one. Never make up a step, a limit or code the docs did not give you.'

export const dashboardAskDocsLine = (path: string, title: string): string => `${path}: ${title}`

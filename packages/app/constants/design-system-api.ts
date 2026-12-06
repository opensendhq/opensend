import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import type {
  DesignSystemApiLanguageEntry,
  DesignSystemApiLanguages,
  DesignSystemApiResource,
  DesignSystemApiSetup,
} from '@/types/interfaces/design-system-api'
import type { DesignSystemApiLanguage } from '@/types/types/design-system-api'
import { BracketsCurly, FileJs, Robot, TerminalWindow } from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  PRODUCT_CLASS,
  PRODUCT_ENV_PREFIX,
  PRODUCT_KEY_PREFIX,
  PRODUCT_PACKAGE,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { CODE_LANGUAGES, HTTP_METHODS } from '@repo/ui/constants/docs'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'

export const DESIGN_SYSTEM_API_SLUG: string = PRODUCT_SLUG

export const DESIGN_SYSTEM_API_PACKAGE: string = PRODUCT_PACKAGE

export const DESIGN_SYSTEM_API_CLASS: string = PRODUCT_CLASS

export const DESIGN_SYSTEM_API_ENV: string = PRODUCT_ENV_PREFIX

export const DESIGN_SYSTEM_API_KEY: string = `${PRODUCT_KEY_PREFIX}xxxxxxxxx`

export const DESIGN_SYSTEM_API_KEY_ENV: string = `${DESIGN_SYSTEM_API_ENV}_API_KEY`

export const DESIGN_SYSTEM_API_URL_ENV: string = `${DESIGN_SYSTEM_API_ENV}_API_URL`

export const DESIGN_SYSTEM_API_UPPER: RegExp = /[A-Z]/g

export const DESIGN_SYSTEM_API_MCP_URL: string = `${BACKEND_URL}${API_PATHS.DASHBOARD_MCP}`

export const DESIGN_SYSTEM_API_PLAIN_WORD: RegExp = /^[\w@.:,/<>-]+$/

const DESIGN_SYSTEM_API_SHORT_LIST: RegExp = /\[\s+([^[\]{}]+?)\s+\]/g

const DESIGN_SYSTEM_API_LINE_BREAK: RegExp = /\s*\n\s*/g

export const designSystemApiJson = (value: unknown): string =>
  JSON.stringify(value, null, 2).replace(
    DESIGN_SYSTEM_API_SHORT_LIST,
    (_match, items: string) => `[${items.replace(DESIGN_SYSTEM_API_LINE_BREAK, ' ')}]`,
  )

export const DESIGN_SYSTEM_API_LANGUAGE_STORE: string = 'app:design-system-api-language'

export const DESIGN_SYSTEM_API_LANGUAGES: DesignSystemApiLanguages = {
  AGENTS: 'agents',
  CLI: 'cli',
  CURL: 'curl',
  NODE: 'node',
}

export const DESIGN_SYSTEM_API_DEFAULT_LANGUAGE: DesignSystemApiLanguage =
  DESIGN_SYSTEM_API_LANGUAGES.AGENTS

export const DESIGN_SYSTEM_API_TOOL_LANGUAGES: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
  DESIGN_SYSTEM_API_LANGUAGES.CLI,
]

export const DESIGN_SYSTEM_API_SDK_LANGUAGES: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.NODE,
]

export const DESIGN_SYSTEM_API_LANGUAGE_LIST: DesignSystemApiLanguageEntry[] = [
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
    label: 'Agents',
    icon: Robot,
    highlight: CODE_LANGUAGES.JSON,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.CLI,
    label: 'CLI',
    icon: TerminalWindow,
    highlight: CODE_LANGUAGES.BASH,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.CURL,
    label: 'cURL',
    icon: BracketsCurly,
    highlight: CODE_LANGUAGES.BASH,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.NODE,
    label: 'Node.js',
    icon: FileJs,
    highlight: CODE_LANGUAGES.TS,
  },
]

export const DESIGN_SYSTEM_API_SETUPS: Record<DesignSystemApiLanguage, DesignSystemApiSetup> = {
  [DESIGN_SYSTEM_API_LANGUAGES.AGENTS]: {
    title: 'Connect your agent',
    note: 'Add the server to any agent that speaks MCP. It gets one tool per action below.',
    caption: 'mcp.json',
    highlight: CODE_LANGUAGES.JSON,
    code: designSystemApiJson({
      mcpServers: {
        [DESIGN_SYSTEM_API_SLUG]: {
          url: DESIGN_SYSTEM_API_MCP_URL,
          headers: { Authorization: `Bearer ${DESIGN_SYSTEM_API_KEY}` },
        },
      },
    }),
  },
  [DESIGN_SYSTEM_API_LANGUAGES.CLI]: {
    title: 'Sign in',
    note: siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
      ? `Every tool of the API is a command. Install it with npm install --global ${DOCS_INDEX.cli.package}.`
      : 'Every tool of the API is a command. The command line is not on npm yet.',
    caption: 'Terminal',
    highlight: CODE_LANGUAGES.BASH,
    code: `${DESIGN_SYSTEM_API_SLUG} login`,
  },
  [DESIGN_SYSTEM_API_LANGUAGES.CURL]: {
    title: 'Set your key',
    note: 'Every request carries the key as a bearer token.',
    caption: 'Terminal',
    highlight: CODE_LANGUAGES.BASH,
    code: `export ${DESIGN_SYSTEM_API_KEY_ENV}="${DESIGN_SYSTEM_API_KEY}"\nexport ${DESIGN_SYSTEM_API_URL_ENV}="${BACKEND_URL}"`,
  },
  [DESIGN_SYSTEM_API_LANGUAGES.NODE]: {
    title: 'Set up',
    note: `Works in Node.js ${DOCS_INDEX.sdk.node} and newer, Bun, Deno and edge runtimes. ${
      siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
        ? `Install it with npm install ${DOCS_INDEX.sdk.package}.`
        : 'The package is not on npm yet.'
    } It reads the key and the address of the API from the environment.`,
    caption: 'Terminal',
    highlight: CODE_LANGUAGES.BASH,
    code: `export ${DESIGN_SYSTEM_API_KEY_ENV}="${DESIGN_SYSTEM_API_KEY}"\nexport ${DESIGN_SYSTEM_API_URL_ENV}="${BACKEND_URL}"`,
  },
}

export const DESIGN_SYSTEM_API_RESOURCES: DesignSystemApiResource[] = [
  {
    id: DASHBOARD_SCREENS.TEMPLATES,
    title: 'Templates API',
    namespace: 'templates',
    operations: [
      {
        id: 'create',
        title: 'Create template',
        ask: 'Create a template called order-confirmation with a PRICE variable.',
        method: HTTP_METHODS.POST,
        path: 'templates',
        call: 'create',
        params: {
          name: 'order-confirmation',
          subject: 'Your order is on its way',
          html: '<p>Total: {{PRICE}}</p>',
        },
      },
      {
        id: 'get',
        title: 'Get template',
        ask: 'Show me the template tmpl_4f2a9c.',
        method: HTTP_METHODS.GET,
        path: 'templates/tmpl_4f2a9c',
        call: 'get',
        target: 'tmpl_4f2a9c',
      },
      {
        id: 'list',
        title: 'List templates',
        ask: 'Which templates are still drafts?',
        method: HTTP_METHODS.GET,
        path: 'templates',
        call: 'list',
        params: { status: 'draft' },
      },
      {
        id: 'remove',
        title: 'Delete template',
        ask: 'Delete the template tmpl_4f2a9c.',
        method: HTTP_METHODS.DELETE,
        path: 'templates/tmpl_4f2a9c',
        call: 'remove',
        target: 'tmpl_4f2a9c',
      },
    ],
  },
]

export const DESIGN_SYSTEM_API_FALLBACK_TITLE: string = 'API quick start'

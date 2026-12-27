import type {
  DesignSystemApiLanguageEntry,
  DesignSystemApiLanguages,
  DesignSystemApiResource,
  DesignSystemApiSetup,
} from '@/types/interfaces/design-system-api'
import {
  PRODUCT_CLASS,
  PRODUCT_ENV_PREFIX,
  PRODUCT_KEY_PREFIX,
  PRODUCT_PACKAGE,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import type { DashboardDocsLanguageFacts } from '@repo/api/types/interfaces/dashboard-docs'
import type { DesignSystemApiLanguage } from '@/types/types/design-system-api'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { SiteChangelogTrack } from '@/types/types/site-changelog'
import { LANGUAGE_ICONS } from '@repo/ui/constants/language-icons'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'
import { mcpAddressOf } from '@repo/api/constants/mcp-address'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { Robot, TerminalWindow } from '@phosphor-icons/react'
import type { Language } from '@repo/ui/types/types/docs'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { m } from '@repo/messages/paraglide/messages'
import { BACKEND_URL } from '@repo/ui/constants/urls'

export const DESIGN_SYSTEM_API_SLUG: string = PRODUCT_SLUG

export const DESIGN_SYSTEM_API_PACKAGE: string = PRODUCT_PACKAGE

export const DESIGN_SYSTEM_API_CLASS: string = PRODUCT_CLASS

export const DESIGN_SYSTEM_API_ENV: string = PRODUCT_ENV_PREFIX

export const DESIGN_SYSTEM_API_KEY: string = `${PRODUCT_KEY_PREFIX}xxxxxxxxx`

export const DESIGN_SYSTEM_API_KEY_ENV: string = `${DESIGN_SYSTEM_API_ENV}_API_KEY`

export const DESIGN_SYSTEM_API_URL_ENV: string = `${DESIGN_SYSTEM_API_ENV}_API_URL`

export const DESIGN_SYSTEM_API_UPPER: RegExp = /[A-Z]/g

export const DESIGN_SYSTEM_API_MCP_URL: string = mcpAddressOf(BACKEND_URL)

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
  PYTHON: 'python',
  RUBY: 'ruby',
  GO: 'go',
  PHP: 'php',
  JAVA: 'java',
  DOTNET: 'dotnet',
  RUST: 'rust',
}

export const DESIGN_SYSTEM_API_DEFAULT_LANGUAGE: DesignSystemApiLanguage =
  DESIGN_SYSTEM_API_LANGUAGES.AGENTS

export const DESIGN_SYSTEM_API_TOOL_LANGUAGES: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
  DESIGN_SYSTEM_API_LANGUAGES.CLI,
]

export const DESIGN_SYSTEM_API_PRINTED_LANGUAGES: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.PYTHON,
  DESIGN_SYSTEM_API_LANGUAGES.RUBY,
  DESIGN_SYSTEM_API_LANGUAGES.GO,
  DESIGN_SYSTEM_API_LANGUAGES.PHP,
  DESIGN_SYSTEM_API_LANGUAGES.JAVA,
  DESIGN_SYSTEM_API_LANGUAGES.DOTNET,
  DESIGN_SYSTEM_API_LANGUAGES.RUST,
]

export const DESIGN_SYSTEM_API_SDK_LANGUAGES: DesignSystemApiLanguage[] = [
  DESIGN_SYSTEM_API_LANGUAGES.NODE,
  ...DESIGN_SYSTEM_API_PRINTED_LANGUAGES,
]

export const DESIGN_SYSTEM_API_LANGUAGE_LIST = (): DesignSystemApiLanguageEntry[] => [
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
    label: m['dashboard.designSystemApi.languageList.agents.label'](),
    icon: Robot,
    highlight: CODE_LANGUAGES.JSON,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.CLI,
    label: m['dashboard.designSystemApi.languageList.cli.label'](),
    icon: TerminalWindow,
    highlight: CODE_LANGUAGES.BASH,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.CURL,
    label: m['dashboard.designSystemApi.languageList.curl.label'](),
    icon: LANGUAGE_ICONS.CURL,
    highlight: CODE_LANGUAGES.BASH,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.NODE,
    label: m['dashboard.designSystemApi.languageList.node.label'](),
    icon: LANGUAGE_ICONS.NODE,
    highlight: CODE_LANGUAGES.TS,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.PYTHON,
    label: m['dashboard.designSystemApi.languageList.python.label'](),
    icon: LANGUAGE_ICONS.PYTHON,
    highlight: CODE_LANGUAGES.PYTHON,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.RUBY,
    label: m['dashboard.designSystemApi.languageList.ruby.label'](),
    icon: LANGUAGE_ICONS.RUBY,
    highlight: CODE_LANGUAGES.RUBY,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.GO,
    label: m['dashboard.designSystemApi.languageList.go.label'](),
    icon: LANGUAGE_ICONS.GO,
    highlight: CODE_LANGUAGES.GO,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.PHP,
    label: m['dashboard.designSystemApi.languageList.php.label'](),
    icon: LANGUAGE_ICONS.PHP,
    highlight: CODE_LANGUAGES.PHP,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.JAVA,
    label: m['dashboard.designSystemApi.languageList.java.label'](),
    icon: LANGUAGE_ICONS.JAVA,
    highlight: CODE_LANGUAGES.JAVA,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.DOTNET,
    label: m['dashboard.designSystemApi.languageList.dotnet.label'](),
    icon: LANGUAGE_ICONS.DOTNET,
    highlight: CODE_LANGUAGES.CSHARP,
  },
  {
    value: DESIGN_SYSTEM_API_LANGUAGES.RUST,
    label: m['dashboard.designSystemApi.languageList.rust.label'](),
    icon: LANGUAGE_ICONS.RUST,
    highlight: CODE_LANGUAGES.RUST,
  },
]

const printedSetup = (
  language: string,
  track: SiteChangelogTrack,
  facts: DashboardDocsLanguageFacts,
  install: string,
  highlight: Language,
  code: string,
): DesignSystemApiSetup => ({
  title: m['dashboard.designSystemApi.setups.sdk.title'](),
  note: siteNpmRelease(track)
    ? m['dashboard.designSystemApi.setups.sdk.note']({ install, language, floor: facts.floor })
    : m['dashboard.designSystemApi.setups.sdk.note2']({ language, floor: facts.floor }),
  caption: language,
  highlight,
  code,
})

export const DESIGN_SYSTEM_API_SETUPS = (): Record<
  DesignSystemApiLanguage,
  DesignSystemApiSetup
> => ({
  [DESIGN_SYSTEM_API_LANGUAGES.AGENTS]: {
    title: m['dashboard.designSystemApi.setups.agents.title'](),
    note: m['dashboard.designSystemApi.setups.agents.note'](),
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
    title: m['dashboard.designSystemApi.setups.cli.title'](),
    note: siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
      ? m['dashboard.designSystemApi.setups.cli.note']({ package: DOCS_FACTS.cli.package })
      : m['dashboard.designSystemApi.setups.cli.note2'](),
    caption: m['dashboard.designSystemApi.setups.cli.caption'](),
    highlight: CODE_LANGUAGES.BASH,
    code: `${DESIGN_SYSTEM_API_SLUG} login`,
  },
  [DESIGN_SYSTEM_API_LANGUAGES.CURL]: {
    title: m['dashboard.designSystemApi.setups.curl.title'](),
    note: m['dashboard.designSystemApi.setups.curl.note'](),
    caption: m['dashboard.designSystemApi.setups.curl.caption'](),
    highlight: CODE_LANGUAGES.BASH,
    code: `export ${DESIGN_SYSTEM_API_KEY_ENV}="${DESIGN_SYSTEM_API_KEY}"\nexport ${DESIGN_SYSTEM_API_URL_ENV}="${BACKEND_URL}"`,
  },
  [DESIGN_SYSTEM_API_LANGUAGES.NODE]: {
    title: m['dashboard.designSystemApi.setups.node.title'](),
    note: siteNpmRelease(SITE_CHANGELOG_TRACKS.SDK)
      ? m['dashboard.designSystemApi.setups.node.note']({
          node: DOCS_FACTS.sdk.node,
          package: DOCS_FACTS.sdk.package,
        })
      : m['dashboard.designSystemApi.setups.node.note2']({ node: DOCS_FACTS.sdk.node }),
    caption: m['dashboard.designSystemApi.setups.node.caption'](),
    highlight: CODE_LANGUAGES.BASH,
    code: `export ${DESIGN_SYSTEM_API_KEY_ENV}="${DESIGN_SYSTEM_API_KEY}"\nexport ${DESIGN_SYSTEM_API_URL_ENV}="${BACKEND_URL}"`,
  },
  [DESIGN_SYSTEM_API_LANGUAGES.PYTHON]: printedSetup(
    m['dashboard.designSystemApi.languageList.python.label'](),
    SITE_CHANGELOG_TRACKS.PYTHON,
    DOCS_FACTS.languages.python,
    `pip install ${DOCS_FACTS.languages.python.package}`,
    CODE_LANGUAGES.PYTHON,
    DOCS_FACTS.setups.python,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.RUBY]: printedSetup(
    m['dashboard.designSystemApi.languageList.ruby.label'](),
    SITE_CHANGELOG_TRACKS.RUBY,
    DOCS_FACTS.languages.ruby,
    `gem install ${DOCS_FACTS.languages.ruby.package}`,
    CODE_LANGUAGES.RUBY,
    DOCS_FACTS.setups.ruby,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.GO]: printedSetup(
    m['dashboard.designSystemApi.languageList.go.label'](),
    SITE_CHANGELOG_TRACKS.GO,
    DOCS_FACTS.languages.go,
    `go get ${DOCS_FACTS.languages.go.package}`,
    CODE_LANGUAGES.GO,
    DOCS_FACTS.setups.go,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.PHP]: printedSetup(
    m['dashboard.designSystemApi.languageList.php.label'](),
    SITE_CHANGELOG_TRACKS.PHP,
    DOCS_FACTS.languages.php,
    `composer require ${DOCS_FACTS.languages.php.package}`,
    CODE_LANGUAGES.PHP,
    DOCS_FACTS.setups.php,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.JAVA]: printedSetup(
    m['dashboard.designSystemApi.languageList.java.label'](),
    SITE_CHANGELOG_TRACKS.JAVA,
    DOCS_FACTS.languages.java,
    `${DOCS_FACTS.languages.java.package}:${DOCS_FACTS.languages.java.version}`,
    CODE_LANGUAGES.JAVA,
    DOCS_FACTS.setups.java,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.DOTNET]: printedSetup(
    m['dashboard.designSystemApi.languageList.dotnet.label'](),
    SITE_CHANGELOG_TRACKS.DOTNET,
    DOCS_FACTS.languages.dotnet,
    `dotnet add package ${DOCS_FACTS.languages.dotnet.package}`,
    CODE_LANGUAGES.CSHARP,
    DOCS_FACTS.setups.dotnet,
  ),
  [DESIGN_SYSTEM_API_LANGUAGES.RUST]: printedSetup(
    m['dashboard.designSystemApi.languageList.rust.label'](),
    SITE_CHANGELOG_TRACKS.RUST,
    DOCS_FACTS.languages.rust,
    `cargo add ${DOCS_FACTS.languages.rust.package}`,
    CODE_LANGUAGES.RUST,
    DOCS_FACTS.setups.rust,
  ),
})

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

export const DESIGN_SYSTEM_API_FALLBACK_TITLE = (): string =>
  m['dashboard.designSystemApi.fallbackTitle']()

import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type {
  DocsBlockKinds,
  DocsCodeBlock,
  DocsFaces,
  DocsFieldPlaces,
  DocsListBlock,
  DocsNoteBlock,
  DocsSamplesBlock,
  DocsSearchKinds,
  DocsStepsBlock,
  DocsSurfaces,
  DocsTableBlock,
  DocsTallyBlock,
  DocsTabs,
  DocsTesterAuths,
  DocsTesterRun,
  DocsTextBlock,
  DocsViewBlock,
  DocsViews,
  DocsWalkthroughBlock,
  DocsWalkthroughStep,
} from '@/types/interfaces/docs'
import type { DocsFace, DocsFieldPlace, DocsView } from '@/types/types/docs'
import {
  PRODUCT_API_URL,
  PRODUCT_CLASS,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import type {
  DashboardDocsLanguageFacts,
  DashboardDocsLaravelFacts,
  DashboardDocsMethod,
} from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_SAMPLE_LANGUAGES } from '@repo/ui/constants/code-samples'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'
import type { CodeSampleLanguage } from '@repo/ui/types/types/code-samples'
import type { Language } from '@repo/ui/types/types/docs'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export const DOCS_BLOCK_KINDS: DocsBlockKinds = {
  TEXT: 'text',
  LIST: 'list',
  STEPS: 'steps',
  CODE: 'code',
  SAMPLES: 'samples',
  NOTE: 'note',
  TABLE: 'table',
  VIEW: 'view',
  WALKTHROUGH: 'walkthrough',
  TALLY: 'tally',
}

export const DOCS_VIEWS: DocsViews = {
  RESOURCES: 'resources',
  SCOPES: 'scopes',
  KINDS: 'kinds',
  ERRORS: 'errors',
  EVENTS: 'events',
  METHODS: 'methods',
  COMMANDS: 'commands',
  TOOLS: 'tools',
  PLANS: 'plans',
  LANGUAGES: 'languages',
  FRAMEWORKS: 'frameworks',
  PLATFORMS: 'platforms',
}

export const DOCS_SURFACES: DocsSurfaces = {
  SDK: 'sdk',
  CLI: 'cli',
  MCP: 'mcp',
}

export const DOCS_TABS: DocsTabs = {
  DOCUMENTATION: 'documentation',
  REFERENCE: 'reference',
  SDK: 'sdk',
  CLI: 'cli',
  MCP: 'mcp',
}

export const DOCS_FACES: DocsFaces = {
  REST: 'rest',
  SDK: 'sdk',
  CLI: 'cli',
  MCP: 'mcp',
}

export const DOCS_FACE_ORDER: DocsFace[] = [
  DOCS_FACES.REST,
  DOCS_FACES.SDK,
  DOCS_FACES.CLI,
  DOCS_FACES.MCP,
]

export const DOCS_FACE_LANGUAGES: Record<DocsFace, CodeSampleLanguage[]> = {
  [DOCS_FACES.REST]: [
    CODE_SAMPLE_LANGUAGES.CURL,
    CODE_SAMPLE_LANGUAGES.TYPESCRIPT,
    CODE_SAMPLE_LANGUAGES.PYTHON,
    CODE_SAMPLE_LANGUAGES.RUBY,
    CODE_SAMPLE_LANGUAGES.GO,
    CODE_SAMPLE_LANGUAGES.PHP,
    CODE_SAMPLE_LANGUAGES.JAVA,
    CODE_SAMPLE_LANGUAGES.CSHARP,
    CODE_SAMPLE_LANGUAGES.RUST,
    CODE_SAMPLE_LANGUAGES.CLI,
    CODE_SAMPLE_LANGUAGES.MCP,
  ],
  [DOCS_FACES.SDK]: [
    CODE_SAMPLE_LANGUAGES.TYPESCRIPT,
    CODE_SAMPLE_LANGUAGES.PYTHON,
    CODE_SAMPLE_LANGUAGES.RUBY,
    CODE_SAMPLE_LANGUAGES.GO,
    CODE_SAMPLE_LANGUAGES.PHP,
    CODE_SAMPLE_LANGUAGES.JAVA,
    CODE_SAMPLE_LANGUAGES.CSHARP,
    CODE_SAMPLE_LANGUAGES.RUST,
  ],
  [DOCS_FACES.CLI]: [CODE_SAMPLE_LANGUAGES.CLI],
  [DOCS_FACES.MCP]: [CODE_SAMPLE_LANGUAGES.MCP],
}

export const DOCS_FACE_INDICATOR_ID: string = 'docs-face'

export const DOCS_ID_FIELD: string = 'id'

export const DOCS_SDK_INPUT: string = 'input'

export const DOCS_OPTIONAL_MARK: string = '?'

export const DOCS_INPUT_ID: string = 'input'

export const DOCS_ARGUMENTS_ID: string = 'arguments'

export const DOCS_FLAGS_ID: string = 'flags'

export const DOCS_UPPER: RegExp = /[A-Z]/g

export const DOCS_FLAG_MARK: string = '--'

export const DOCS_FLAGS_TAIL: string = ' [flags]'

export const DOCS_FIELD_PLACES: DocsFieldPlaces = {
  PATH: 'path',
  QUERY: 'query',
  BODY: 'body',
}

export const DOCS_FIELD_PLACE_ORDER: DocsFieldPlace[] = [
  DOCS_FIELD_PLACES.PATH,
  DOCS_FIELD_PLACES.QUERY,
  DOCS_FIELD_PLACES.BODY,
]

export const DOCS_SEARCH_KINDS: DocsSearchKinds = {
  PAGE: 'page',
  SECTION: 'section',
  RESOURCE: 'resource',
  METHOD: 'method',
  ERROR: 'error',
  EVENT: 'event',
  SCOPE: 'scope',
}

export const DOCS_TESTER_AUTHS: DocsTesterAuths = {
  SESSION: 'session',
  KEY: 'key',
}

export const DOCS_PACKAGE: string = DOCS_INDEX.sdk.package

export const DOCS_CLIENT: string = PRODUCT_SLUG

export const DOCS_CLASS: string = PRODUCT_CLASS

export const DOCS_ERROR_CLASS: string = `${DOCS_CLASS}Error`

export const DOCS_KEY_ENV: string = DOCS_INDEX.sdk.keyEnv

export const DOCS_URL_ENV: string = DOCS_INDEX.sdk.urlEnv

export const DOCS_API_URL: string = PRODUCT_API_URL

export const DOCS_SETUP_SDK: string = DOCS_INDEX.snippets.sdkSetup

export const DOCS_PYTHON: DashboardDocsLanguageFacts = DOCS_INDEX.languages.python

export const DOCS_RUBY: DashboardDocsLanguageFacts = DOCS_INDEX.languages.ruby

export const DOCS_GO: DashboardDocsLanguageFacts = DOCS_INDEX.languages.go

export const DOCS_PHP: DashboardDocsLanguageFacts = DOCS_INDEX.languages.php

export const DOCS_JAVA: DashboardDocsLanguageFacts = DOCS_INDEX.languages.java

export const DOCS_DOTNET: DashboardDocsLanguageFacts = DOCS_INDEX.languages.dotnet

export const DOCS_RUST: DashboardDocsLanguageFacts = DOCS_INDEX.languages.rust

export const DOCS_LARAVEL: DashboardDocsLaravelFacts = DOCS_INDEX.laravel

export const DOCS_CODE_SPAN: RegExp = /`([^`]+)`/g

export const DOCS_CODE_TAG: string = '<c>$1</c>'

export const DOCS_RAILS_CLASS: string = 'mx-auto w-full max-w-[1440px] min-[1441px]:border-x'

export const DOCS_BAR_HEIGHT_CLASS: string = 'h-14'

export const DOCS_BRAND_CLASS: string =
  'flex h-full min-w-0 items-center gap-2.5 px-4 sm:shrink-0 sm:gap-3 sm:px-5 lg:w-[17rem] lg:border-r'

export const DOCS_SIDEBAR_CLASS: string =
  'sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[17rem] shrink-0 flex-col border-r lg:flex'

export const DOCS_PANE_CLASS: string =
  'top-14 shrink-0 self-start xl:sticky xl:h-[calc(100dvh-3.5rem)] xl:overflow-y-auto xl:overscroll-contain'

export const DOCS_ARTICLE_CLASS: string = 'min-w-0 flex-1 px-6 pt-10 pb-24 sm:px-10 lg:px-14 lg:pt-12'

export const DOCS_COLUMN_CLASS: string = 'mx-auto w-full max-w-[46rem]'

export const DOCS_SCROLL_MARGIN_CLASS: string = 'scroll-mt-24'

export const DOCS_TITLE_CLASS: string =
  'text-foreground text-[2rem] font-medium leading-[1.15] tracking-[-0.03em] text-balance sm:text-[2.25rem]'

export const DOCS_LEDE_CLASS: string = 'text-muted-foreground mt-3 text-base leading-7 text-pretty'

export const DOCS_GROUP_LABEL_CLASS: string = 'text-foreground px-2 pb-1.5 text-xs font-medium'

export const DOCS_NAV_ROW_CLASS: string =
  'text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring aria-[current=page]:text-foreground relative isolate flex min-h-8 w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm leading-5 outline-none transition-hover focus-visible:ring-2 aria-[current=page]:font-medium'

export const DOCS_NAV_SUB_ROW_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-[current=page]:text-foreground relative -ml-px flex min-h-7 min-w-0 items-center gap-2 border-l border-transparent py-1 pr-2 pl-3 text-[13px] leading-5 outline-none transition-hover focus-visible:ring-2 aria-[current=page]:font-medium'

export const DOCS_NAV_CAPTION_CLASS: string =
  'text-foreground pt-3 pb-1 pl-3 text-xs font-medium'

export const DOCS_TOC_LINK_CLASS: string =
  'text-muted-foreground hover:text-foreground aria-[current=location]:text-foreground relative -ml-px block border-l border-transparent py-1 pl-3 text-[13px] leading-5 transition-hover aria-[current=location]:font-medium'

export const DOCS_TABS_INLINE_CLASS: string = 'flex h-full items-stretch'

export const DOCS_TABS_STACKED_CLASS: string = 'grid grid-cols-2 gap-1'

export const DOCS_TAB_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring aria-[current=true]:text-foreground relative flex items-center gap-2 text-sm no-underline outline-none transition-hover focus-visible:ring-2 aria-[current=true]:font-medium'

export const DOCS_TAB_INLINE_CLASS: string = 'rounded-sm px-2 xl:px-3'

export const DOCS_TAB_LINE_CLASS: string = 'inset-x-2 h-px rounded-none xl:inset-x-3'

export const DOCS_NAV_LINE_CLASS: string = 'bg-foreground inset-y-0 -left-px w-px rounded-none'

export const DOCS_NAV_PILL_ID: string = 'docs-nav-pill'

export const DOCS_NAV_LINE_ID: string = 'docs-nav-line'

export const DOCS_TOC_LINE_ID: string = 'docs-toc-line'

export const DOCS_TAB_LINE_ID: string = 'docs-tab-line'

export const DOCS_TAB_STACKED_CLASS: string =
  'aria-[current=true]:bg-accent h-9 justify-center gap-1.5 rounded-md border px-1.5 text-[13px]'

export const DOCS_PARAGRAPH_CLASS: string = 'text-muted-foreground text-[15px] leading-[1.7]'

export const DOCS_LIST_CLASS: string =
  'text-muted-foreground marker:text-muted-foreground/60 space-y-2 pl-5 text-[15px] leading-[1.7]'

export const DOCS_CODE_CLASS: string =
  'bg-muted text-foreground rounded-[5px] px-1.5 py-0.5 font-mono text-[0.86em] break-words'

export const DOCS_META_ROW_CLASS: string =
  'text-muted-foreground flex flex-wrap items-center gap-2 text-[13px]'

export const DOCS_SAME_LINK_CLASS: string =
  'hover:text-foreground focus-visible:ring-ring flex min-w-0 items-center gap-1.5 rounded-sm no-underline outline-none transition-hover focus-visible:ring-2'

export const DOCS_LINK_CLASS: string =
  '[&_a]:text-foreground [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-4 [&_a]:hover:decoration-foreground'

export const DOCS_HEADING_CLASS: string =
  'text-foreground group/heading flex items-center gap-2 text-[1.375rem] font-medium leading-8 tracking-[-0.02em]'

export const DOCS_MINOR_HEADING_CLASS: string =
  'text-foreground group/heading flex items-center gap-2 text-base font-medium tracking-[-0.01em]'

export const DOCS_STACK_CLASS: string = 'grid grid-cols-1 gap-5'

export const DOCS_SECTION_CLASS: string = 'grid grid-cols-1 gap-5'

export const DOCS_CELLS_CLASS: string = 'bg-border grid gap-px overflow-hidden rounded-xl border'

export const DOCS_CELL_CLASS: string =
  'bg-card hover:bg-muted focus-visible:ring-ring flex min-w-0 no-underline outline-none transition-hover focus-visible:ring-2 focus-visible:ring-inset'

export const DOCS_FIELD_LABEL_CLASS: string = 'text-foreground text-[13px] font-medium'

export const DOCS_FIELD_INDENT_REM: number = 1

export const DOCS_HASH: string = '#'

export const DOCS_RETURNS_ID: string = 'returns'

export const DOCS_ENDPOINTS_ID: string = 'endpoints'

export const DOCS_PATH_SLOT: RegExp = /\{([^}]+)\}/g

export const DOCS_PATH_PIECES: RegExp = /(\{[^}]+\})/

export const DOCS_FIELD_ROOT: RegExp = /^[^.[]+/

export const DOCS_FIELD_LEAF: RegExp = /[^.]+$/

export const DOCS_CURL_URL: RegExp = /"\$[A-Z_]+([^"]*)"/

export const DOCS_CURL_BODY: RegExp = /-d '([\s\S]*)'$/

export const DOCS_QUERY_MARK: string = '?'

export const DOCS_PATH_SEPARATOR: string = '/'

export const DOCS_TEXT_TAGS: RegExp = /<\/?[a-zA-Z]+>/g

export const DOCS_TAGGED: RegExp = /<([a-z][a-zA-Z]*)>([\s\S]*?)<\/\1>/g

export const DOCS_SLUG_HYPHEN: RegExp = /-([a-z0-9])/g

export const DOCS_FENCE: string = '```'

export const DOCS_INSIDE: string = '/'

export const DOCS_MARKDOWN_GAP: string = '\n\n'

export const DOCS_TABLE_BAR: string = '|'

export const DOCS_TABLE_BREAK: string = ' '

export const DOCS_TABLE_RULE: string = '---'

export const DOCS_COPIED_MS: number = 1600

export const DOCS_COPY_MENU_CLASS: string = 'w-[19.5rem] max-w-[calc(100vw-1.5rem)]'

export const DOCS_COPY_ICON_CLASS: string = 'mt-0.5 size-4 shrink-0'

export const DOCS_MAIN_ID: string = 'docs-content'

export const DOCS_TEXT_TICKS: RegExp = /`/g

export const DOCS_SPACE_RUNS: RegExp = /\s+/g

export const DOCS_SEARCH_KEYS: string[] = ['mod', 'k']

export const DOCS_SEARCH_HOTKEY: string = 'mod+k'

export const DOCS_SLASH_HOTKEY: string = '/'

export const DOCS_SEARCH_LIMIT: number = 12

export const DOCS_SNIPPET_BEFORE: number = 44

export const DOCS_SNIPPET_LENGTH: number = 150

export const DOCS_SNIPPET_ELLIPSIS: string = '\u2026'

export const DOCS_SPY_OFFSET: number = 120

export const DOCS_SPY_EDGE: number = 2

export const DOCS_SPY_JOINER: string = '\n'

export const DOCS_TESTER_ACCESS_MISSING: string =
  'useDocsTesterAccess was called outside DocsTesterProvider.'

export const DOCS_INDENT: number = 2

export const DOCS_CURL_BREAK: string = ' \\\n  '

export const DOCS_BEARER: string = 'Bearer'

export const DOCS_SHELL_QUOTE: string = "'"

export const DOCS_SHELL_QUOTE_ESCAPED: string = "'\\''"

export const DOCS_METHOD_GET: string = 'GET'

export const DOCS_STATUS_OK_MAX: number = 299

export const DOCS_STATUS_BROKEN_MIN: number = 500

export const DOCS_TESTER_IDLE: DocsTesterRun = { pending: false, answer: null, failed: false }

export const DOCS_TESTER_PENDING: DocsTesterRun = { pending: true, answer: null, failed: false }

export const DOCS_TESTER_FAILED: DocsTesterRun = { pending: false, answer: null, failed: true }

export const DOCS_JSON: Language = CODE_LANGUAGES.JSON

export const DOCS_BASH: Language = CODE_LANGUAGES.BASH

export const DOCS_YAML: Language = CODE_LANGUAGES.YAML

export const DOCS_TS: Language = CODE_LANGUAGES.TS

export const DOCS_PY: Language = CODE_LANGUAGES.PYTHON

export const DOCS_RB: Language = CODE_LANGUAGES.RUBY

export const DOCS_GO_CODE: Language = CODE_LANGUAGES.GO

export const DOCS_PHP_CODE: Language = CODE_LANGUAGES.PHP

export const DOCS_JAVA_CODE: Language = CODE_LANGUAGES.JAVA

export const DOCS_DOTNET_CODE: Language = CODE_LANGUAGES.CSHARP

export const DOCS_RUST_CODE: Language = CODE_LANGUAGES.RUST

export const DOCS_XML: Language = CODE_LANGUAGES.HTML

export const DOCS_HTTP: Language = CODE_LANGUAGES.HTTP

export const DOCS_ELIXIR_CODE: Language = CODE_LANGUAGES.ELIXIR

export const DOCS_TEXT: Language = CODE_LANGUAGES.TEXT

export const DOCS_LANGUAGE_LABELS: Record<string, () => string> = {
  [DOCS_BASH]: () => m['docs.blocks.shell'](),
  [DOCS_YAML]: () => m['docs.blocks.yaml'](),
  [DOCS_TS]: () => m['docs.blocks.typescript'](),
  [DOCS_PY]: () => m['docs.blocks.python'](),
  [DOCS_RB]: () => m['docs.blocks.ruby'](),
  [DOCS_GO_CODE]: () => m['docs.blocks.go'](),
  [DOCS_PHP_CODE]: () => m['docs.blocks.php'](),
  [DOCS_JAVA_CODE]: () => m['docs.blocks.java'](),
  [DOCS_DOTNET_CODE]: () => m['docs.blocks.csharp'](),
  [DOCS_RUST_CODE]: () => m['docs.blocks.rust'](),
  [DOCS_JSON]: () => m['docs.blocks.json'](),
  [DOCS_HTTP]: () => m['docs.blocks.http'](),
  [DOCS_TEXT]: () => m['docs.blocks.text'](),
}

export const docsText = (text: string): DocsTextBlock => ({ kind: DOCS_BLOCK_KINDS.TEXT, text })

export const docsTextOf = (read: () => string): DocsTextBlock => ({
  kind: DOCS_BLOCK_KINDS.TEXT,
  get text() {
    return read()
  },
})

export const docsList = (...items: string[]): DocsListBlock => ({
  kind: DOCS_BLOCK_KINDS.LIST,
  items,
})

export const docsSteps = (...items: string[]): DocsStepsBlock => ({
  kind: DOCS_BLOCK_KINDS.STEPS,
  items,
})

export const docsCode = (language: Language, code: string, caption?: string): DocsCodeBlock => ({
  kind: DOCS_BLOCK_KINDS.CODE,
  language,
  code,
  caption,
})

export const docsSamples = (samples: CodeSample[]): DocsSamplesBlock => ({
  kind: DOCS_BLOCK_KINDS.SAMPLES,
  samples,
})

export const docsNote = (text: string): DocsNoteBlock => ({ kind: DOCS_BLOCK_KINDS.NOTE, text })

export const docsTable = (label: string, head: string[], rows: string[][]): DocsTableBlock => ({
  kind: DOCS_BLOCK_KINDS.TABLE,
  label,
  head,
  rows,
})

export const docsWideTable = (label: string, head: string[], rows: string[][]): DocsTableBlock => ({
  ...docsTable(label, head, rows),
  wide: true,
})

export const docsTally = (tally: Omit<DocsTallyBlock, 'kind'>): DocsTallyBlock => ({
  kind: DOCS_BLOCK_KINDS.TALLY,
  ...tally,
})

export const docsTableOf = (
  label: string,
  head: string[],
  readRows: () => string[][],
): DocsTableBlock => ({
  kind: DOCS_BLOCK_KINDS.TABLE,
  label,
  head,
  get rows() {
    return readRows()
  },
})

export const docsView = (view: DocsView): DocsViewBlock => ({ kind: DOCS_BLOCK_KINDS.VIEW, view })

export const docsWalkthrough = (
  label: string,
  tone: FeatureTone,
  ...steps: DocsWalkthroughStep[]
): DocsWalkthroughBlock => ({ kind: DOCS_BLOCK_KINDS.WALKTHROUGH, label, tone, steps })

export const docsSamplesOf = (method: DashboardDocsMethod | undefined): CodeSample[] =>
  method
    ? [
        { language: CODE_SAMPLE_LANGUAGES.CURL, code: method.example.curl },
        ...(method.example.sdk === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.TYPESCRIPT, code: method.example.sdk }]),
        ...(method.example.python === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.PYTHON, code: method.example.python }]),
        ...(method.example.ruby === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.RUBY, code: method.example.ruby }]),
        ...(method.example.go === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.GO, code: method.example.go }]),
        ...(method.example.php === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.PHP, code: method.example.php }]),
        ...(method.example.java === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.JAVA, code: method.example.java }]),
        ...(method.example.dotnet === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.CSHARP, code: method.example.dotnet }]),
        ...(method.example.rust === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.RUST, code: method.example.rust }]),
        ...(method.example.cli === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.CLI, code: method.example.cli }]),
        ...(method.example.mcp === null
          ? []
          : [{ language: CODE_SAMPLE_LANGUAGES.MCP, code: method.example.mcp }]),
      ]
    : []

export const docsFaceSamples = (face: DocsFace, method: DashboardDocsMethod): CodeSample[] =>
  docsSamplesOf(method).filter((sample) => DOCS_FACE_LANGUAGES[face].includes(sample.language))

import * as ts from 'typescript'

import type { MessagesCatalog, MessagesFindingKinds, MessagesSource } from '@/messages/types'

export const MESSAGES_FINDING_KINDS: MessagesFindingKinds = {
  TEXT: 'text',
  CHILD: 'child',
  PROP: 'prop',
}

export const MESSAGES_GIT_TOPLEVEL: string[] = ['rev-parse', '--show-toplevel']

export const MESSAGES_GIT_FILES: string[] = ['ls-files', '--cached', '--others', '--exclude-standard']

export const MESSAGES_GIT_OUTPUT_LIMIT: number = 67108864

export const MESSAGES_CATALOG_PATH: string = 'packages/messages/messages/en.json'

export const MESSAGES_COPY_ROOTS: string[] = ['packages/app/components/dashboard/']

export const MESSAGES_SOURCE_FILE: RegExp = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/

export const MESSAGES_SKIPPED_FILE: RegExp =
  /(^|\/)(node_modules|paraglide|server-messages|build|dist|\.react-router|\.wrangler|\.turbo|coverage)\/|\.d\.ts$/

export const MESSAGES_JSX_FILE: RegExp = /\.tsx$/

export const MESSAGES_SCHEMA_KEY: string = '$schema'

export const MESSAGES_KEY_SEPARATOR: string = '.'

export const MESSAGES_KEY_LITERAL: RegExp = /(['"`])([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_-]+)+)\1/g

export const MESSAGES_KEY_PREFIX: RegExp =
  /(['"`])([a-z][A-Za-z0-9]*(?:\.[A-Za-z0-9_-]+)*\.)(?:\1\s*\+|\$\{)/g

export const MESSAGES_KEY_GROUP: number = 2

export const MESSAGES_WORD: RegExp = /[A-Za-z]{2,}/

export const MESSAGES_JSX_ENTITY: RegExp = /&[A-Za-z0-9#]+;/g

export const MESSAGES_MIME_TYPE: RegExp = /^[a-z]+\/[a-z0-9.+-]+$/

export const MESSAGES_COPY_PROPS: Set<string> = new Set([
  'label',
  'title',
  'description',
  'placeholder',
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'alt',
  'hint',
  'tooltip',
  'heading',
  'subtitle',
  'caption',
  'summary',
  'message',
  'legend',
  'detail',
  'noun',
  'eyebrow',
  'text',
])

export const MESSAGES_COPY_PROP_SUFFIX: RegExp =
  /(Label|Title|Description|Placeholder|Hint|Text|Message|Heading|Caption|Note|Lead|Noun)$/

export const MESSAGES_FALLBACK_OPERATORS: ts.SyntaxKind[] = [
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.AmpersandAmpersandToken,
]

export const MESSAGES_TEST_CATALOG: MessagesCatalog = {
  $schema: 'https://inlang.com/schema/inlang-message-format',
  demo: {
    used: 'Used in code',
    unused: 'Read nowhere',
    rows: { one: 'One row', many: 'Many rows' },
  },
}

export const MESSAGES_TEST_KEYS: string[] = [
  'demo.used',
  'demo.unused',
  'demo.rows.one',
  'demo.rows.many',
]

export const MESSAGES_TEST_SOURCES: string[] = [
  "export const DEMO_USED = (): string => m['demo.used']()",
  'export const demoRows = (count: string): string => m[`demo.rows.${count}`]()',
]

export const MESSAGES_TEST_UNUSED: string[] = ['demo.unused']

export const MESSAGES_TEST_BARE: MessagesSource = {
  path: 'packages/app/components/dashboard/dashboard-demo.tsx',
  text: `export function DashboardDemo({ busy }: DashboardDemoProps) {
  return (
    <Panel title="Recent emails" className="grid gap-2">
      <p>Nothing here yet</p>
      <span>{busy ? 'Saving' : m['demo.used']()}</span>
    </Panel>
  )
}
`,
}

export const MESSAGES_TEST_BARE_FOUND: string[] = ['3:prop:title', '4:text:', '5:child:']

export const MESSAGES_TEST_WORDS: string[] = ['OK', 'Save', 'No domains yet', 'Step 1 of 3']

export const MESSAGES_TEST_NOT_WORDS: string[] = ['application/json', 'v', '&middot;', ' · ', '42%', '']

export const MESSAGES_TEST_COPY_PROPS: string[] = ['label', 'aria-label', 'emptyLabel', 'frameTitle']

export const MESSAGES_TEST_OTHER_PROPS: string[] = ['className', 'id', 'data-demo', 'variant', 'name']

export const MESSAGES_TEST_CLEAN: MessagesSource = {
  path: 'packages/app/components/dashboard/dashboard-clean.tsx',
  text: `export function DashboardClean({ rows }: DashboardCleanProps) {
  return (
    <Panel title={m['demo.used']()} className="flex items-center gap-2" data-demo="clean">
      <CodeFigure caption="application/json" language="json" />
      <Badge variant="neutral">{\`v\${rows.version}\`}</Badge>
      <Kbd keys="esc" />
      <span>
        {rows.count} &middot; {rows.total}
      </span>
    </Panel>
  )
}
`,
}

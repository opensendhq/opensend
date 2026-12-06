import type {
  CFamilySyntax,
  CommentGitArguments,
  LanguagePattern,
  Languages,
  ScriptDirective,
} from '@/comments/types'

export const LANGUAGES: Languages = {
  SCRIPT: 'script',
  CSS: 'css',
  SQL: 'sql',
  JSON: 'json',
  MARKUP: 'markup',
  SHELL: 'shell',
  YAML: 'yaml',
  TOML: 'toml',
  GO: 'go',
  JAVA: 'java',
  CSHARP: 'csharp',
  LINE: 'line',
}

export const LANGUAGE_PATTERNS: LanguagePattern[] = [
  { pattern: /\.[cm]?[jt]sx?$/, language: LANGUAGES.SCRIPT },
  { pattern: /\.css$/, language: LANGUAGES.CSS },
  { pattern: /\.sql(\.after-deploy)?$/, language: LANGUAGES.SQL },
  { pattern: /(\.jsonc?|\.json5|(^|\/)\.prettierrc)$/, language: LANGUAGES.JSON },
  {
    pattern: /\.(svg|html?|xml|csproj|props|targets|slnx|nuspec)(\.dist)?$/,
    language: LANGUAGES.MARKUP,
  },
  { pattern: /(\.(sh|bash|zsh)|(^|\/)\.husky\/[^/.]+)$/, language: LANGUAGES.SHELL },
  { pattern: /\.(ya?ml|neon(\.dist)?)$/, language: LANGUAGES.YAML },
  { pattern: /\.toml$/, language: LANGUAGES.TOML },
  { pattern: /\.go$/, language: LANGUAGES.GO },
  { pattern: /\.java$/, language: LANGUAGES.JAVA },
  { pattern: /\.cs$/, language: LANGUAGES.CSHARP },
  {
    pattern:
      /(^|\/)(\.env[\w.-]*|\.[\w-]*ignore|\.gitattributes|\.editorconfig|\.nvmrc|_redirects|_headers|project_id)$/,
    language: LANGUAGES.LINE,
  },
]

export const EXCLUDED_PATTERNS: RegExp[] = [
  /(^|\/)node_modules\//,
  /^\.claude\//,
  /(^|\/)paraglide\//,
  /(^|\/)\.react-router\//,
  /(^|\/)worker-configuration\.d\.ts$/,
  /\.generated\.ts$/,
  /(^|\/)envless-env\.d\.ts$/,
  /^patches\//,
  /\.(patch|lock)$/,
  /\.inlang\/\.gitignore$/,
]

export const SCRIPT_DIRECTIVES: ScriptDirective[] = [
  {
    pattern: /^@ts-(expect-error|ignore|nocheck|check)\b/,
    keep: (body: string) => body.split(/[\s:]/)[0],
  },
  {
    pattern: /^(eslint|oxlint|stylelint)-(disable|enable)/,
    keep: (body: string) => body.split(/\s+--(\s|$)/)[0],
  },
  { pattern: /^(eslint|globals?|exported)\s/, keep: (body: string) => body },
  { pattern: /^prettier-ignore\b/, keep: () => 'prettier-ignore' },
  { pattern: /^[#@]__(PURE|NO_SIDE_EFFECTS|INLINE)__$/, keep: (body: string) => body },
  { pattern: /^@vite-ignore$/, keep: (body: string) => body },
  { pattern: /^webpack[A-Z]\w*\s*:/, keep: (body: string) => body },
  { pattern: /^@jsx(ImportSource|Runtime|Frag)?\s/, keep: (body: string) => body },
  { pattern: /^@(vitest|jest)-environment\s/, keep: (body: string) => body },
  { pattern: /^(c8|v8|istanbul)\s+ignore\b/, keep: (body: string) => body },
  { pattern: /^@refresh\s+reset$/, keep: (body: string) => body },
  { pattern: /^[#@]\s*source(Mapping)?URL=/, keep: (body: string) => body },
]

export const TRIPLE_SLASH_DIRECTIVE: RegExp = /^\/\/\/\s*<(reference|amd-module|amd-dependency)\b/

export const JSDOC_TYPE_TAG: RegExp = /^@(type|satisfies|typedef|import|template|param|returns?|callback)\b/

export const LEGAL_NOTICE: RegExp =
  /(@license|@preserve|SPDX-License-Identifier|\bCopyright\s+(\(c\)|©|\d{4}))/i

export const SQL_KEPT_COMMENT: RegExp = /^--> statement-breakpoint/

export const MARKUP_CONDITIONAL: RegExp = /^<!--\[if|<!\[endif\]-->$/

export const HEREDOC_START: RegExp = /(?<!<)<<(-)?\s*(['"]?)([A-Za-z_]\w*)\2/

export const YAML_BLOCK_SCALAR: RegExp = /(^|[\s:-])[|>][-+0-9]*$/

export const OPENS_BLOCK: RegExp = /([{([]|[^=]>)\s*$/

export const CLOSES_BLOCK: RegExp = /^\s*([})\]]|<\/)/

export const WORD_CHARACTER: RegExp = /[\w$]/

export const HOOK_TOOLS: string[] = ['Edit', 'MultiEdit', 'Write']

export const COMMENT_GIT_ARGUMENTS: CommentGitArguments = {
  TOPLEVEL: ['rev-parse', '--show-toplevel'],
  STAGED: ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
  TRACKED: ['ls-files', '-z', '-co', '--exclude-standard'],
}

export const SHELL_WORD_BOUNDARY: RegExp = /[\s;|&(]/

export const HASH_COMMENT_LINE: RegExp = /^\s*#/

export const LEADING_TABS: RegExp = /^\t+/

export const TOML_MULTILINE_OPENER: RegExp = /("""|''')/

export const TYPESCRIPT_EXTENSION: RegExp = /\.[cm]?ts$/

export const JAVASCRIPT_EXTENSION: RegExp = /\.[cm]?jsx?$/

export const GO_KEPT_RUN_OPENER: RegExp = /^\/\/\s?(Unordered output|Output):/

export const GO_SYNTAX: CFamilySyntax = {
  backtickStrings: true,
  textBlocks: false,
  rawStrings: false,
  prefixedStrings: false,
  keptLines: [
    /^\/\/(go:[a-z]|line |export |extern |nolint\b|lint:(ignore|file-ignore)\b)/,
    /^\/\/\s?\+build\b/,
    /^\/\/\s?Code generated .* DO NOT EDIT\.$/,
    GO_KEPT_RUN_OPENER,
  ],
  keptRunOpener: GO_KEPT_RUN_OPENER,
}

export const JAVA_SYNTAX: CFamilySyntax = {
  backtickStrings: false,
  textBlocks: true,
  rawStrings: false,
  prefixedStrings: false,
  keptLines: [],
  keptRunOpener: null,
}

export const CSHARP_SYNTAX: CFamilySyntax = {
  backtickStrings: false,
  textBlocks: false,
  rawStrings: true,
  prefixedStrings: true,
  keptLines: [/^\/\/\s*<\/?auto-generated\b/],
  keptRunOpener: null,
}

export const RAW_STRING_MIN_QUOTES: number = 3

export const TEXT_BLOCK_DELIMITER: string = '"""'

export interface Languages {
  SCRIPT: 'script'
  CSS: 'css'
  SQL: 'sql'
  JSON: 'json'
  MARKUP: 'markup'
  SHELL: 'shell'
  YAML: 'yaml'
  TOML: 'toml'
  RUBY: 'ruby'
  PYTHON: 'python'
  PHP: 'php'
  GO: 'go'
  JAVA: 'java'
  CSHARP: 'csharp'
  LINE: 'line'
}

export type Language = Languages[keyof Languages]

export interface CommentEdit {
  start: number
  end: number
  replacement?: string
}

export interface FileScan {
  path: string
  source: string
  edits: CommentEdit[] | null
}

export interface DelimitedSyntax {
  lineComment: string | null
  quotes: string[]
  backslashEscapes: boolean
}

export interface CFamilySyntax {
  backtickStrings: boolean
  textBlocks: boolean
  rawStrings: boolean
  prefixedStrings: boolean
  keptLines: RegExp[]
  keptRunOpener: RegExp | null
}

export interface CFamilyScan {
  source: string
  syntax: CFamilySyntax
  edits: CommentEdit[]
}

export interface HookEdit {
  old_string?: string
  new_string?: string
}

export interface HookToolInput extends HookEdit {
  file_path?: string
  content?: string
  edits?: HookEdit[]
}

export interface HookInput {
  tool_name?: string
  tool_input?: HookToolInput
}

export interface ScannedLine {
  text: string
  offset: number
}

export interface QuoteState {
  quote: string | null
}

export interface ParsedSourceFile {
  parseDiagnostics: readonly unknown[]
}

export interface CommentGitArguments {
  TOPLEVEL: string[]
  STAGED: string[]
  TRACKED: string[]
}

export interface LanguagePattern {
  pattern: RegExp
  language: Language
}

export interface ScriptDirective {
  pattern: RegExp
  keep: (body: string) => string
}

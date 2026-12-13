export interface Languages {
  SCRIPT: 'script'
  CSS: 'css'
  SQL: 'sql'
  JSON: 'json'
  MARKUP: 'markup'
  SHELL: 'shell'
  YAML: 'yaml'
  TOML: 'toml'
  GO: 'go'
  JAVA: 'java'
  CSHARP: 'csharp'
  RUST: 'rust'
  PYTHON: 'python'
  RUBY: 'ruby'
  PHP: 'php'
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
  hashRawStrings?: boolean
  lifetimes?: boolean
  nestedBlocks?: boolean
  multilineStrings?: boolean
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

export interface PythonScan {
  source: string
  edits: CommentEdit[]
}

export interface PythonField {
  triple: boolean
}

export interface PythonDirective {
  pattern: RegExp
}

export interface RubyHeredoc {
  terminator: string
  indented: boolean
  raw: boolean
}

export interface RubyHeredocStart {
  heredoc: RubyHeredoc
  end: number
}

export interface RubyPercent {
  body: number
  open: string
  interpolating: boolean
  regex: boolean
}

export interface RubyScan {
  source: string
  edits: CommentEdit[]
  heredocs: RubyHeredoc[]
}

export type PhpCommentRange = [number, number]

export interface CommentsCase {
  name: string
  path: string
  source: string
  expected: string
}

import type { CodeSampleLanguage } from '#ui/types/types/code-samples'
import type { Language } from '#ui/types/types/docs'

export interface CodeSampleLanguages {
  TYPESCRIPT: 'typescript'
  PYTHON: 'python'
  RUBY: 'ruby'
  PHP: 'php'
  GO: 'go'
  JAVA: 'java'
  CSHARP: 'csharp'
  RUST: 'rust'
  CURL: 'curl'
  CLI: 'cli'
  MCP: 'mcp'
}

export interface CodeSampleOption {
  label: string
  mark: string
  highlight: Language
}

export interface CodeSample {
  language: CodeSampleLanguage
  code: string
}

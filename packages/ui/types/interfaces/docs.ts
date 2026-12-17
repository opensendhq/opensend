import type { BrandGlowStop } from '#ui/types/types/docs'

export interface LanguageMarkProps {
  language: string
  className?: string
  mono?: boolean
}

export interface BrandGlow {
  id: string
  hex: string
  transform: string
  stops: BrandGlowStop[]
}

export interface BrandLayer {
  id: string
  path: string
  hex?: string
  glow?: BrandGlow
}

export interface CodeLanguages {
  JSON: 'json'
  HTTP: 'http'
  BASH: 'bash'
  TS: 'ts'
  PYTHON: 'python'
  RUBY: 'ruby'
  PHP: 'php'
  GO: 'go'
  JAVA: 'java'
  CSHARP: 'csharp'
  RUST: 'rust'
  HTML: 'html'
  CSS: 'css'
  TEXT: 'text'
  PROMPT: 'prompt'
}

export interface HttpMethods {
  GET: 'GET'
  POST: 'POST'
  PATCH: 'PATCH'
  PUT: 'PUT'
  DELETE: 'DELETE'
}

export interface TokenKinds {
  PLAIN: 'plain'
  KEY: 'key'
  STRING: 'string'
  NUMBER: 'number'
  LITERAL: 'literal'
  KEYWORD: 'keyword'
  COMMENT: 'comment'
  PUNCT: 'punct'
  METHOD: 'method'
  PATH: 'path'
  FLAG: 'flag'
  COMMAND: 'command'
}

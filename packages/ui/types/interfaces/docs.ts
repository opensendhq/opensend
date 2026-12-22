import type { Icon } from '@phosphor-icons/react'
import type { BrandGlowStop, Token } from '#ui/types/types/docs'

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

export interface BrandShape {
  path: string
  viewBox?: string
  evenOdd?: boolean
  stroke?: number
}

export interface BrandIcons {
  PRODUCT: Icon
  CURL: Icon
  DOCKER: Icon
  DOTNET: Icon
  FACEBOOK: Icon
  GITHUB: Icon
  GO: Icon
  HACKER_NEWS: Icon
  JAVA: Icon
  LARAVEL: Icon
  LINKEDIN: Icon
  MCP: Icon
  NODE: Icon
  PHP: Icon
  PYTHON: Icon
  REACT: Icon
  REDDIT: Icon
  REACT_EMAIL: Icon
  RESEND: Icon
  RUBY: Icon
  RUST: Icon
  TYPESCRIPT: Icon
  WHATSAPP: Icon
  X: Icon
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
  ELIXIR: 'elixir'
  YAML: 'yaml'
  HTML: 'html'
  CSS: 'css'
  TEXT: 'text'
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
  HOLE: 'hole'
}

export interface CodeTokensProps {
  tokens: Token[]
  breakable?: boolean
}

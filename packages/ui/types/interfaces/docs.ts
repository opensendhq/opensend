import type { Icon } from '@phosphor-icons/react'
import type { Brand, BrandGlowStop, Token } from '#ui/types/types/docs'

export interface LanguageMarkProps {
  language: string
  brands?: Record<string, Brand>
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
  evenOdd?: boolean
  hex?: string
  glow?: BrandGlow
}

export interface BrandSource {
  path: string
  title: string
  hex: string
}

export interface BrandShape {
  path: string
  viewBox?: string
  evenOdd?: boolean
  stroke?: number
}

export interface BrandMarkProps {
  brand: Brand
  className?: string
  mono?: boolean
}

export interface BrandIcons {
  PRODUCT: Icon
  GITHUB: Icon
  LINKEDIN: Icon
  MCP: Icon
  REACT_EMAIL: Icon
  X: Icon
}

export interface LanguageIcons {
  CURL: Icon
  DOTNET: Icon
  GO: Icon
  JAVA: Icon
  LARAVEL: Icon
  NODE: Icon
  PHP: Icon
  PYTHON: Icon
  RUBY: Icon
  RUST: Icon
  TYPESCRIPT: Icon
}

export interface CompanyIcons {
  DOCKER: Icon
  FACEBOOK: Icon
  HACKER_NEWS: Icon
  REACT: Icon
  REDDIT: Icon
  RESEND: Icon
  WHATSAPP: Icon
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

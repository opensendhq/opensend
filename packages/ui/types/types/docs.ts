import type { HTTP_METHODS, TOKEN_KINDS } from '#ui/constants/docs'
import type { BrandLayer, CodeLanguages } from '#ui/types/interfaces/docs'

export type TokenKind = (typeof TOKEN_KINDS)[keyof typeof TOKEN_KINDS]

export type Token = { text: string; kind: TokenKind }

export type Language = CodeLanguages[keyof CodeLanguages]

export type Rule = { re: RegExp; kind: TokenKind; after?: RegExp }

export type BrandGlowStop = [offset: number, opacity: number]

export type Brand = {
  path: string
  title: string
  hex: string
  dim: boolean
  viewBox?: string
  evenOdd?: boolean
  stroke?: number
  layers?: BrandLayer[]
}

export type HttpMethod = (typeof HTTP_METHODS)[keyof typeof HTTP_METHODS]

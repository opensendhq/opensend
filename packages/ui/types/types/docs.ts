import type { HTTP_METHODS, TOKEN_KINDS } from '#ui/constants/docs'
import type { CodeLanguages } from '#ui/types/interfaces/docs'

export type TokenKind = (typeof TOKEN_KINDS)[keyof typeof TOKEN_KINDS]

export type Token = { text: string; kind: TokenKind }

export type Language = CodeLanguages[keyof CodeLanguages]

export type Rule = { re: RegExp; kind: TokenKind }

export type Brand = { path: string; title: string; hex: string; dim: boolean }

export type HttpMethod = (typeof HTTP_METHODS)[keyof typeof HTTP_METHODS]

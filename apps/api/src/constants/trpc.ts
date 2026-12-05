import type { TrpcOutputAnnotations } from '#api/types/interfaces/trpc'

export const TRPC_OUTPUT_ANNOTATIONS: TrpcOutputAnnotations = {
  UNDEFINED: 'undefined',
  DATE: 'Date',
}

export const TRPC_OUTPUT_UNSAFE_KEYS: Set<string> = new Set(['__proto__', 'constructor', 'prototype'])

export const TRPC_OUTPUT_PATH_SEPARATOR: string = '.'

export const TRPC_OUTPUT_ESCAPED_SEPARATOR: string = '\\.'

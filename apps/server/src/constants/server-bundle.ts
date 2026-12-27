import type { BuildConfig, Target } from 'bun'
import { type BrotliOptions, constants } from 'node:zlib'

export const SERVER_BUNDLE_NAME: string = 'server.js'

export const SERVER_BUNDLE_MINIFY: BuildConfig['minify'] = {
  whitespace: true,
  syntax: true,
  identifiers: false,
}

export const SERVER_BUNDLE_TARGET: Target = 'bun'

export const SERVER_BUNDLE_PLUGIN: string = 'aliases'

export const SERVER_BUNDLE_ALIASES: Record<string, string> = {
  'zod/v4/mini': 'zod/v4-mini',
}

export const SERVER_BUNDLE_ALIASED: RegExp = /^zod\/v4\/mini$/

export const SERVER_PACKED_OPTIONS: BrotliOptions = {
  params: { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY },
}

export const SERVER_BUNDLE_WORKER_ALIAS: RegExp = /"alias":\s*(\{[^}]*\})/

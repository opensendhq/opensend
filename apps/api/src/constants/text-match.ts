import type { TextMatchModes, TypoLengths } from '#api/types/interfaces/text-match'

export const TEXT_MATCH_MODES: TextMatchModes = {
  STRICT: 'strict',
  FUZZY: 'fuzzy',
}

export const TYPO_LENGTHS: TypoLengths = {
  ONE: 4,
  TWO: 8,
}

export const FUZZY_PREFIX_CHARS: number = 12

export const TEXT_SEPARATORS: string =
  '[\\t\\n\\v\\f\\r \\x21-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\x7e\\u00a0-\\u00bf\\u00d7\\u00f7\\u2000-\\u2bff\\u3000-\\u303f\\ufe10-\\ufe6f\\uff01-\\uff0f\\uff1a-\\uff20\\uff3b-\\uff40\\uff5b-\\uff65]'

export const SEPARATOR_RUNS: RegExp = new RegExp(`${TEXT_SEPARATORS}+`, 'g')

export const FUZZY_WORD_START: string = '(?:^|[^a-z0-9])'

export const FUZZY_EDIT: string = '[a-z0-9]?'

export const STRICT_RANK_LIMIT: number = 4

export const FUZZY_RANK: number = 5

export const REGEX_CACHE_LIMIT: number = 256

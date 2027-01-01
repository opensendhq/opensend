export const DAY_MS: number = 24 * 60 * 60 * 1000

export { TRAILING_SLASHES } from '#api/constants/urls'

export const SECOND_MS: number = 1000

export const MINUTE_MS: number = 60 * 1000

export const LINE_BREAKS: RegExp = /\r\n?/g

export const LETTER_MAP: Record<string, string> = {
  ß: 'ss',
  ẞ: 'ss',
  æ: 'ae',
  Æ: 'ae',
  œ: 'oe',
  Œ: 'oe',
  ø: 'o',
  Ø: 'o',
  đ: 'd',
  Đ: 'd',
  ł: 'l',
  Ł: 'l',
  ı: 'i',
  þ: 'th',
  Þ: 'th',
  ð: 'd',
  Ð: 'd',
  ħ: 'h',
  Ħ: 'h',
}

export const MAPPED_LETTERS: RegExp = /[ßẞæÆœŒøØđĐłŁıþÞðÐħĦ]/gu

export const TRAILING_BLANKS: RegExp = /^([\s\S]*[^ \t])?[ \t]+$/

export const DIGIT_CHARACTER: RegExp = /\d/

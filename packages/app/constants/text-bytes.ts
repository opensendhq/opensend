export const TEXT_UTF8: string = 'utf-8'

export const TEXT_WINDOWS: string = 'windows-1252'

export const TEXT_UTF16_MARKS: ReadonlyMap<string, string> = new Map([
  ['255,254', 'utf-16le'],
  ['254,255', 'utf-16be'],
])

export const TEXT_CHARSET_NAMES: ReadonlyMap<string, string> = new Map([
  ['ascii', TEXT_WINDOWS],
  ['cp850', TEXT_WINDOWS],
  ['cp932', 'shift_jis'],
  ['cp936', 'gbk'],
  ['cp949', 'euc-kr'],
  ['cp950', 'big5'],
  ['utf8mb4', TEXT_UTF8],
])

export const TEXT_PLAIN_CHARSETS: string[] = ['', 'us-ascii', 'ascii', 'utf-8', 'utf8']

export const TEXT_HEAD_BYTES: number = 2048

export const TEXT_LETTERS_LOST: RegExp = /\ufffd/g

export const TEXT_LETTERS_WIDE: RegExp = /[\u0080-\uffff]/g

export const TEXT_NOTHING: string = '\u0000'

export const TEXT_BINARY_LOOK: number = 4096

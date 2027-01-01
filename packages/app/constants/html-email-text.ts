export const PLAIN_TEXT_BREAKS: ReadonlyMap<string, number> = new Map([
  ['address', 1],
  ['article', 1],
  ['aside', 1],
  ['blockquote', 2],
  ['caption', 1],
  ['center', 1],
  ['dd', 1],
  ['div', 1],
  ['dl', 2],
  ['dt', 1],
  ['figcaption', 1],
  ['figure', 1],
  ['footer', 1],
  ['form', 1],
  ['h1', 2],
  ['h2', 2],
  ['h3', 2],
  ['h4', 2],
  ['h5', 2],
  ['h6', 2],
  ['header', 1],
  ['main', 1],
  ['nav', 1],
  ['p', 2],
  ['pre', 2],
  ['section', 1],
  ['table', 2],
  ['tbody', 1],
  ['tfoot', 1],
  ['thead', 1],
])

export const PLAIN_TEXT_BREAKS_MOST: number = 2

export const PLAIN_TEXT_LISTS: string[] = ['ul', 'ol']

export const PLAIN_TEXT_LISTS_MOST: number = 8

export const PLAIN_TEXT_CELLS: string[] = ['td', 'th']

export const PLAIN_TEXT_BULLET: string = '- '

export const PLAIN_TEXT_INDENT: string = '  '

export const PLAIN_TEXT_RULE: string = '----------'

export const PLAIN_TEXT_PEOPLE: RegExp = /^(?:mailto|tel|sms):/i

export const PLAIN_TEXT_SCHEME: RegExp = /^https?:\/\/(?:www\.)?/i

export const PLAIN_TEXT_SLASH_END: RegExp = /\/$/

import type { XmlErrors } from '@/types/interfaces/plain-xml'

export const XML_ERRORS: XmlErrors = {
  EMPTY: 'empty',
  NOT_XML: 'not-xml',
  DOCTYPE: 'doctype',
  ENTITY: 'entity',
  BROKEN: 'broken',
  CUT_OFF: 'cut-off',
  TOO_DEEP: 'too-deep',
}

export const XML_MAX_DEPTH: number = 32

export const XML_BYTE_ORDER_MARK: string = '\uFEFF'

export const XML_COMMENT_START: string = '<!--'

export const XML_COMMENT_END: string = '-->'

export const XML_CDATA_START: string = '<![CDATA['

export const XML_CDATA_END: string = ']]>'

export const XML_DECLARATION_START: string = '<!'

export const XML_INSTRUCTION_START: string = '<?'

export const XML_INSTRUCTION_END: string = '?>'

export const XML_NAME_START: RegExp = /^[\p{L}_:]/u

export const XML_NAME_END: string = ' \t\r\n/>=<"\''

export const XML_SPACES: string = ' \t\r\n'

export const XML_NAMESPACE_ATTRIBUTE: string = 'xmlns'

export const XML_PREFIX_SEPARATOR: string = ':'

export const XML_ENTITY_REACH: number = 64

export const XML_ENTITY: RegExp = /^(?:#(\d{1,7})|#x([\da-f]{1,6})|([\p{L}_:][\w.:-]*))$/iu

export const XML_ENTITIES: ReadonlyMap<string, string> = new Map([
  ['lt', '<'],
  ['gt', '>'],
  ['amp', '&'],
  ['quot', '"'],
  ['apos', "'"],
])

export const XML_LAST_CODE_POINT: number = 0x10ffff

export const XML_FIRST_SURROGATE: number = 0xd800

export const XML_LAST_SURROGATE: number = 0xdfff

export const XML_UNREADABLE: string = '\uFFFD'

import {
  XML_BYTE_ORDER_MARK,
  XML_CDATA_END,
  XML_CDATA_START,
  XML_COMMENT_END,
  XML_COMMENT_START,
  XML_DECLARATION_START,
  XML_ENTITIES,
  XML_ENTITY,
  XML_ENTITY_REACH,
  XML_ERRORS,
  XML_FIRST_SURROGATE,
  XML_INSTRUCTION_END,
  XML_INSTRUCTION_START,
  XML_LAST_CODE_POINT,
  XML_LAST_SURROGATE,
  XML_MAX_DEPTH,
  XML_NAMESPACE_ATTRIBUTE,
  XML_NAME_END,
  XML_NAME_START,
  XML_PREFIX_SEPARATOR,
  XML_SPACES,
  XML_UNREADABLE,
} from '@/constants/plain-xml'
import type {
  XmlOpenElement,
  XmlRead,
  XmlScope,
  XmlTag,
  XmlText,
} from '@/types/interfaces/plain-xml'
import type { XmlError } from '@/types/types/plain-xml'

const refused = (error: XmlError, end: number): XmlRead => ({ root: null, error, end })

const afterSpaces = (source: string, from: number): number => {
  let at = from
  while (at < source.length && XML_SPACES.includes(source[at]!)) at += 1
  return at
}

const afterName = (source: string, from: number): number => {
  let at = from
  while (at < source.length && !XML_NAME_END.includes(source[at]!)) at += 1
  return at
}

const characterOf = (code: number): string =>
  code === 0 ||
  code > XML_LAST_CODE_POINT ||
  (code >= XML_FIRST_SURROGATE && code <= XML_LAST_SURROGATE)
    ? XML_UNREADABLE
    : String.fromCodePoint(code)

export const xmlText = (source: string): XmlText => {
  let at = source.indexOf('&')
  if (at === -1) return { text: source, error: null }
  const parts: string[] = []
  let from = 0
  let end = source.indexOf(';', at)
  while (at !== -1 && end !== -1) {
    const found = end - at > XML_ENTITY_REACH ? null : XML_ENTITY.exec(source.slice(at + 1, end))
    if (found) {
      const [, decimal, hex, name] = found
      const text = name
        ? XML_ENTITIES.get(name)
        : characterOf(decimal ? Number.parseInt(decimal, 10) : Number.parseInt(hex ?? '', 16))
      if (text === undefined) return { text: '', error: XML_ERRORS.ENTITY }
      parts.push(source.slice(from, at), text)
      from = end + 1
    }
    at = source.indexOf('&', Math.max(from, at + 1))
    if (end < at) end = source.indexOf(';', at)
  }
  parts.push(source.slice(from))
  return { text: parts.join(''), error: null }
}

const readTag = (source: string, start: number): XmlTag | XmlError => {
  const nameEnd = afterName(source, start)
  const tag = source.slice(start, nameEnd)
  if (!tag) return start >= source.length ? XML_ERRORS.CUT_OFF : XML_ERRORS.BROKEN
  if (!XML_NAME_START.test(tag.slice(0, 2))) return XML_ERRORS.BROKEN
  let names: Map<string, string> | null = null
  let at = nameEnd
  while (at < source.length) {
    at = afterSpaces(source, at)
    const char = source[at]
    if (char === undefined) return XML_ERRORS.CUT_OFF
    if (char === '>') return { tag, names, closed: false, end: at + 1 }
    if (char === '/') {
      if (at + 1 >= source.length) return XML_ERRORS.CUT_OFF
      if (source[at + 1] !== '>') return XML_ERRORS.BROKEN
      return { tag, names, closed: true, end: at + 2 }
    }
    const attributeEnd = afterName(source, at)
    if (attributeEnd === at) return XML_ERRORS.BROKEN
    const attribute = source.slice(at, attributeEnd)
    at = afterSpaces(source, attributeEnd)
    if (at >= source.length) return XML_ERRORS.CUT_OFF
    if (source[at] !== '=') return XML_ERRORS.BROKEN
    at = afterSpaces(source, at + 1)
    const quote = source[at]
    if (quote === undefined) return XML_ERRORS.CUT_OFF
    if (quote !== '"' && quote !== "'") return XML_ERRORS.BROKEN
    const valueEnd = source.indexOf(quote, at + 1)
    if (valueEnd === -1) return XML_ERRORS.CUT_OFF
    const [space, prefix = ''] = attribute.split(XML_PREFIX_SEPARATOR, 2)
    if (space === XML_NAMESPACE_ATTRIBUTE) {
      names ??= new Map()
      names.set(prefix, source.slice(at + 1, valueEnd).trim())
    }
    at = valueEnd + 1
  }
  return XML_ERRORS.CUT_OFF
}

const spaceOf = (scope: XmlScope | null, prefix: string): string => {
  for (let at = scope; at; at = at.parent) {
    const found = at.names.get(prefix)
    if (found !== undefined) return found
  }
  return prefix
}

const opened = (read: XmlTag, parent: XmlOpenElement | undefined): XmlOpenElement => {
  const outer = parent?.scope ?? null
  const scope = read.names ? { parent: outer, names: read.names } : outer
  const colon = read.tag.indexOf(XML_PREFIX_SEPARATOR)
  const prefix = colon === -1 ? '' : read.tag.slice(0, colon)
  return {
    tag: read.tag,
    scope,
    element: {
      name: read.tag.slice(colon + 1),
      space: spaceOf(scope, prefix),
      text: '',
      children: [],
    },
  }
}

export const readXml = (source: string, from = 0): XmlRead => {
  const start = afterSpaces(source, source.startsWith(XML_BYTE_ORDER_MARK, from) ? from + 1 : from)
  if (start >= source.length) return refused(XML_ERRORS.EMPTY, source.length)
  if (source[start] !== '<') return refused(XML_ERRORS.NOT_XML, start)
  const open: XmlOpenElement[] = []
  let at = start
  while (at < source.length) {
    const next = source.indexOf('<', at)
    if (next === -1) break
    const current = open.at(-1)
    if (!current && afterSpaces(source, at) < next) return refused(XML_ERRORS.NOT_XML, at)
    if (current && next > at) {
      const { text, error } = xmlText(source.slice(at, next))
      if (error) return refused(error, at)
      if (text.trim()) current.element.text += text
    }
    if (source.startsWith(XML_COMMENT_START, next)) {
      const end = source.indexOf(XML_COMMENT_END, next + XML_COMMENT_START.length)
      if (end === -1) return refused(XML_ERRORS.CUT_OFF, next)
      at = end + XML_COMMENT_END.length
    } else if (source.startsWith(XML_CDATA_START, next)) {
      const end = source.indexOf(XML_CDATA_END, next)
      if (end === -1) return refused(XML_ERRORS.CUT_OFF, next)
      if (!current) return refused(XML_ERRORS.BROKEN, next)
      current.element.text += source.slice(next + XML_CDATA_START.length, end)
      at = end + XML_CDATA_END.length
    } else if (source.startsWith(XML_DECLARATION_START, next)) {
      return refused(XML_ERRORS.DOCTYPE, next)
    } else if (source.startsWith(XML_INSTRUCTION_START, next)) {
      const end = source.indexOf(XML_INSTRUCTION_END, next)
      if (end === -1) return refused(XML_ERRORS.CUT_OFF, next)
      at = end + XML_INSTRUCTION_END.length
    } else if (source[next + 1] === '/') {
      const end = source.indexOf('>', next)
      if (end === -1) return refused(XML_ERRORS.CUT_OFF, next)
      if (!current || source.slice(next + 2, end).trim() !== current.tag) {
        return refused(XML_ERRORS.BROKEN, next)
      }
      current.element.text = current.element.text.trim()
      open.pop()
      at = end + 1
      if (open.length === 0) return { root: current.element, error: null, end: at }
    } else {
      const tag = readTag(source, next + 1)
      if (typeof tag === 'string') return refused(tag, next)
      const child = opened(tag, current)
      current?.element.children.push(child.element)
      at = tag.end
      if (!tag.closed) {
        if (open.length >= XML_MAX_DEPTH) return refused(XML_ERRORS.TOO_DEEP, next)
        open.push(child)
      } else if (!current) {
        return { root: child.element, error: null, end: at }
      }
    }
  }
  return refused(open.length > 0 ? XML_ERRORS.CUT_OFF : XML_ERRORS.EMPTY, source.length)
}

export const xmlLineAt = (source: string, at: number): number => {
  let line = 1
  let next = source.indexOf('\n')
  while (next !== -1 && next < at) {
    line += 1
    next = source.indexOf('\n', next + 1)
  }
  return line
}

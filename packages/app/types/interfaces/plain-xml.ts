import type { XmlError } from '@/types/types/plain-xml'

export interface XmlErrors {
  EMPTY: 'empty'
  NOT_XML: 'not-xml'
  DOCTYPE: 'doctype'
  ENTITY: 'entity'
  BROKEN: 'broken'
  CUT_OFF: 'cut-off'
  TOO_DEEP: 'too-deep'
}

export interface XmlElement {
  name: string
  space: string
  text: string
  children: XmlElement[]
}

export interface XmlScope {
  parent: XmlScope | null
  names: Map<string, string>
}

export interface XmlOpenElement {
  tag: string
  scope: XmlScope | null
  element: XmlElement
}

export interface XmlTag {
  tag: string
  end: number
  closed: boolean
  names: Map<string, string> | null
}

export interface XmlText {
  text: string
  error: XmlError | null
}

export interface XmlRead {
  root: XmlElement | null
  error: XmlError | null
  end: number
}

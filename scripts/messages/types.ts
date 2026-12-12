export interface MessagesCatalog {
  [key: string]: MessagesCatalog | string
}

export interface MessagesFindingKinds {
  TEXT: 'text'
  CHILD: 'child'
  PROP: 'prop'
}

export type MessagesFindingKind = MessagesFindingKinds[keyof MessagesFindingKinds]

export interface MessagesFinding {
  file: string
  line: number
  kind: MessagesFindingKind
  name: string
  text: string
}

export interface MessagesKeyReads {
  literals: string[]
  prefixes: string[]
}

export interface MessagesSource {
  path: string
  text: string
}

import type { OpenSendFieldKind } from '#opensend/types/types/methods'

export interface OpenSendFieldKinds {
  TEXT: 'text'
  NUMBER: 'number'
  FLAG: 'flag'
  LIST: 'list'
  JSON: 'json'
}

export interface OpenSendEffects {
  READ: 'read'
  WRITE: 'write'
  SEND: 'send'
  DESTROY: 'destroy'
}

export interface OpenSendInputField {
  name: string
  kind: OpenSendFieldKind
  required: boolean
  description: string
}

import type { OpenSendEffects, OpenSendFieldKinds } from '#opensend/types/interfaces/methods'

export const OPENSEND_FIELD_KINDS: OpenSendFieldKinds = {
  TEXT: 'text',
  NUMBER: 'number',
  FLAG: 'flag',
  LIST: 'list',
  JSON: 'json',
}

export const OPENSEND_EFFECTS: OpenSendEffects = {
  READ: 'read',
  WRITE: 'write',
  SEND: 'send',
  DESTROY: 'destroy',
}

import type { OpenSendEffects, OpenSendFieldKinds } from '#opensend/types/interfaces/methods'

export type OpenSendFieldKind = OpenSendFieldKinds[keyof OpenSendFieldKinds]

export type OpenSendEffect = OpenSendEffects[keyof OpenSendEffects]

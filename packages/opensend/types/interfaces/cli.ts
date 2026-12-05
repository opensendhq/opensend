import type { OpenSendFieldKind } from '#opensend/types/types/cli'
import type { OpenSendFetch } from '#opensend/types/types/client'

export interface OpenSendFieldKinds {
  TEXT: 'text'
  NUMBER: 'number'
  FLAG: 'flag'
  LIST: 'list'
  JSON: 'json'
}

export interface OpenSendInputField {
  name: string
  kind: OpenSendFieldKind
  required: boolean
}

export interface OpenSendAccountUser {
  email?: string
}

export interface OpenSendAccount {
  user?: OpenSendAccountUser | null
  kind?: string
}

export interface OpenSendCliIo {
  out: (text: string) => void
  err: (text: string) => void
  env: Record<string, string | undefined>
  home: string
  fetch?: OpenSendFetch
  ask?: (question: string) => Promise<string>
}

export interface OpenSendCliConfig {
  apiKey?: string
  baseUrl?: string
}

export interface OpenSendParsedArgs {
  words: string[]
  flags: Record<string, string[]>
}

export interface OpenSendCommands {
  LOGIN: 'login'
  LOGOUT: 'logout'
  WHOAMI: 'whoami'
  METHODS: 'methods'
  HELP: 'help'
}

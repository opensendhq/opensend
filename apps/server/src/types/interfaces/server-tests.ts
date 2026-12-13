import type { EngineModule } from '#server/types/interfaces/server'

export interface ServerTestAnswer {
  status: number
  body: unknown
  headers: Headers
}

export interface ServerTestBrowser {
  call: (method: string, path: string, body?: unknown) => Promise<ServerTestAnswer>
  signIn: (email: string) => Promise<void>
}

export interface ServerTestEngineCall {
  path: string
  authorization: string | null
}

export interface ServerTestEngine {
  module: EngineModule
  started: Record<string, string | undefined>[]
  calls: ServerTestEngineCall[]
  stops: number[]
  key: string
}

export interface ServerTestTable {
  name: string
}

export interface ServerTestMode {
  journal_mode: string
}

export interface SetupWalkInput {
  file?: string
  args?: string[]
  busy?: boolean
  owned?: boolean
  code?: string
  engine?: boolean
  noEngine?: boolean
}

export interface SetupWalk {
  code: number | null
  said: string
  calls: string[]
  root: string
}

export interface DockerWalkInput {
  args?: string[]
  code?: string
  root?: string
  docker?: boolean
  owned?: boolean
  taken?: string
  resolves?: boolean
  bare?: boolean
  version?: string
  busy?: boolean
  file?: string
  piped?: boolean
}

import type { FakeAmazonSes } from '@repo/api/types/interfaces/fake-amazon-ses'
import type { FakeCloudflareEmail } from '@repo/api/types/interfaces/fake-cloudflare-email'
import type { FakeOpenEmail } from '@repo/api/types/interfaces/fake-open-email'
import type { EngineModule, RunningServer } from '#server/types/interfaces/server'

export interface ServerTestAnswer {
  status: number
  body: unknown
  headers: Headers
}

export interface ServerTestBrowser {
  call: (method: string, path: string, body?: unknown) => Promise<ServerTestAnswer>
  signIn: (email: string) => Promise<void>
}

export interface ServerTestOpenEmail {
  api: FakeOpenEmail
  url: string
}

export interface ServerTestCloudflare {
  api: FakeCloudflareEmail
  url: string
}

export interface ServerTestCloudflareServer extends ServerTestCloudflare {
  server: RunningServer
  owner: ServerTestBrowser
  domain: ServerTestDomain
}

export interface ServerTestAmazonSes {
  api: FakeAmazonSes
  url: string
}

export interface ServerTestDomain {
  id: string
  status: string
  records: { type: string; status: string }[]
}

export interface ServerTestEmail {
  id: string
  status: string
}

export interface ServerTestReceivedFile {
  id: string
  filename: string
  state: string
  size: number
}

export interface ServerTestReceived {
  id: string
  from: string
  subject: string
  files: ServerTestReceivedFile[]
}

export interface ServerTestReceivedPage {
  data: ServerTestReceived[]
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

export interface ServerTestAsk {
  url: string
  host: string | null
  name: string | undefined
}

export interface ServerTestTable {
  name: string
}

export interface ServerTestMode {
  journal_mode: string
}

export interface SetupWalkInput {
  unpointed?: boolean
  offline?: boolean
  file?: string
  args?: string[]
  busy?: boolean
  owned?: boolean
  code?: string
  engine?: boolean
  noEngine?: boolean
  health?: string
  slowRuntime?: boolean
  version?: string
  noProxy?: boolean
  stopped?: boolean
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
  serves?: string
  health?: string
  busy?: boolean
  file?: string
  piped?: boolean
}

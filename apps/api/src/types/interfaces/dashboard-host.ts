import type { AwsKey } from '#api/types/interfaces/aws'
import type {
  DashboardHostMailReads,
  DashboardHostReads,
  DashboardServerSending,
} from '#api/types/types/dashboard-host'
import type { DashboardBytes, DashboardImageFetch } from '#api/types/types/dashboard-images'

export interface DashboardServerSendings {
  PLATFORM: 'platform'
  ENGINE: 'engine'
  OPENEMAIL: 'openemail'
  CLOUDFLARE: 'cloudflare'
  SES: 'ses'
}

export interface DashboardHostObjects {
  SERVER_SENDING: 'server_sending'
}

export interface DashboardHost {
  setupCode: string | null
  engine: boolean
  running: DashboardServerSending | null
  amazonSesRegion?: string | null
  platformUrl: string | null
  openEmailUrl?: string | null
  cloudflareUrl?: string | null
  amazonSesUrl?: string | null
  smtp?: DashboardSmtpHost | null
  reach?: DashboardImageFetch | null
  reads?: DashboardHostReads | null
  readsMail?: DashboardHostMailReads | null
}

export interface DashboardMailField {
  name: string
  value: string
}

export interface DashboardMailFile {
  filename: string
  contentType: string
  contentId: string | null
  inline: boolean
  content: DashboardBytes
}

export interface DashboardMailAuthor {
  email: string
  name: string | null
}

export interface DashboardMailRead {
  fields: DashboardMailField[]
  from: DashboardMailAuthor[]
  subject: string
  text: string | null
  html: string | null
  files: DashboardMailFile[]
}

export interface DashboardSmtpHost {
  host: string
  port: number | null
  plainHost: string | null
  plainPort: number | null
}

export interface DashboardInstanceSending {
  way: DashboardServerSending | null
  key: string | null
  unread: boolean
}

export interface DashboardServerSendingInput {
  sending?: DashboardServerSending
  platformKey?: string
  openEmailKey?: string
  cloudflareToken?: string
  amazonSesKey?: AwsKey
}

export interface DashboardServerKeysKept {
  platformKey?: string
  openEmailKey?: string
  cloudflareToken?: string
  amazonSesKey?: string
  amazonSesRegion?: string
}

export interface DashboardServerSendingKept extends DashboardServerKeysKept {
  sending: DashboardServerSending
}

export interface DashboardServerSendingProblems {
  noEngine: string
  noKey: string
  noOpenEmailKey: string
  noCloudflareToken: string
  noAmazonSesKey: string
  noVault: string
  keyRefused: string
  domains: (count: number) => string
  otherDomains: (count: number) => string
  accountDomains: (count: number) => string
}

export interface DashboardSetupState {
  needed: boolean
}

export interface DashboardResetAsk {
  email: string
}

export interface DashboardResetInput {
  token: string
  password: string
}

export interface DashboardSetupInput {
  code: string
  company: string
  email: string
  password: string
  name?: string
}

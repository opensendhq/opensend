export interface SiteSelfHostStepIds {
  SERVER: 'server'
  DOMAIN: 'domain'
  SECRET: 'secret'
  SERVICES: 'services'
}

export interface SiteSelfHostEnv {
  SERVER_URL: 'SERVER_URL'
  SERVER_DATA_DIR: 'SERVER_DATA_DIR'
  SERVER_HOST: 'SERVER_HOST'
  SERVER_PORT: 'SERVER_PORT'
  AUTH_SECRET: 'AUTH_SECRET'
  MAIL_FROM: 'MAIL_FROM'
  FORWARDING_DOMAIN: 'FORWARDING_DOMAIN'
  GOOGLE_CLIENT_ID: 'GOOGLE_CLIENT_ID'
  GOOGLE_CLIENT_SECRET: 'GOOGLE_CLIENT_SECRET'
  GITHUB_CLIENT_ID: 'GITHUB_CLIENT_ID'
  GITHUB_CLIENT_SECRET: 'GITHUB_CLIENT_SECRET'
  OPEN_ROUTER_API_KEY: 'OPEN_ROUTER_API_KEY'
  AI_CHAT_MODEL: 'AI_CHAT_MODEL'
  PLATFORM_TENANCY: 'PLATFORM_TENANCY'
}

export interface SiteSelfHostSendingKey {
  service: string
  since: string
  names: string[]
  line: () => string
}

export interface SiteSelfHostServicesProps {
  linked?: boolean
}

export interface SiteServerSize {
  cpus: number
  memoryGb: number
  diskGb: number
}

export interface SiteServerSizes {
  SMALLEST: SiteServerSize
  RECOMMENDED: SiteServerSize
}

export interface SiteServerMeasure {
  day: string
  idleMb: number
  peakMb: number
  parallel: number
  emailsPerSecond: number
  emailBytes: number
  contactBytes: number
}

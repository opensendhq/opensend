import type { BlogValidatorId } from '@/types/types/blog-data'

export interface BlogStartupService {
  id: string
  name: string
  startups: number
  record: string
}

export interface BlogStartupYear {
  id: string
  label: string
  startups: number
  resend: number
  sendgrid: number
  ses: number
  postmark: number
  mailgun: number
  loops: number
}

export interface BlogCounted {
  id: string
  label: string
  count: number
}

export interface BlogLookalikes {
  id: string
  provider: string
  registered: number
  takesMail: number
  refusesMail: number
  addressOnly: number
  brandHeld: number
}

export interface BlogValidatorIds {
  DJANGO: 'django'
  GO: 'go'
  JOI: 'joi'
  NPM: 'npm'
  ONE_LINE: 'one-line'
  OURS: 'ours'
  PHP: 'php'
  PYTHON: 'python'
  RUBY: 'ruby'
  VALIBOT: 'valibot'
  VALIDATOR_JS: 'validator-js'
  YUP: 'yup'
  ZOD: 'zod'
}

export interface BlogValidator {
  id: BlogValidatorId
  name: string
  version?: string
  call: string
}

export interface BlogValidatorColumn {
  id: string
  label: string
}

export interface BlogValidatorAddress {
  id: string
  address: string
  acceptedBy: BlogValidatorId[]
  browser: boolean
}

export interface BlogDnsHost {
  id: string
  name: string
  minutes: number
  zones: number
}

export interface BlogTallyShareInput {
  id: string
  label: string
  part: number
  whole: number
  square?: number
}

export interface BlogSesDashboard {
  name: string
  url: string
  stars: number
  licence: string
  needs: string
  sends: string
  broadcasts: boolean
  receives: string
  reads: string
}

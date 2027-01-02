import type { DashboardApiServer, DashboardApiServerSending } from '@/types/types/dashboard-api'
import type {
  DashboardServerSendingBlocked,
  DashboardServerSendingField,
  DashboardServerSendingSent,
} from '@/types/types/dashboard-server'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import type { FormEvent } from 'react'

export interface DashboardServerLimitsProps {
  entries: DashboardApiServer['limits']
  valueOf: (entry: DashboardApiServer['limits'][number]) => string
  disabled: boolean
  idle: boolean
  busy: boolean
  onChange: (id: string, value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export interface DashboardSettingsServerPartProps {
  server: DashboardApiServer | undefined
  onKept: (next: DashboardApiServer) => void
}

export interface DashboardServerSendingChoice {
  value: DashboardServerSending
  label: string
  description: string
}

export interface DashboardServerWay {
  name: string
  broadcasts: boolean
  receives: boolean
  receiver: string | null
  writer: string | null
}

export interface DashboardServerSendingFields {
  PLATFORM_KEY: 'platformKey'
  OPEN_EMAIL_KEY: 'openEmailKey'
  CLOUDFLARE_TOKEN: 'cloudflareToken'
  AMAZON_SES_KEY: 'amazonSesKey'
}

export interface DashboardServerSendingTyped {
  key: string
  accessKeyId: string
  region: string
}

export interface DashboardServerSendingSecret {
  field: DashboardServerSendingField
  name: string
  label: () => string
  placeholder: () => string
  missing: () => string
  refused: () => string
  saved: (data: DashboardApiServerSending) => boolean
  sent: (typed: DashboardServerSendingTyped) => DashboardServerSendingSent | null
}

export interface DashboardServerSendingMarkProps {
  way: DashboardServerSending
  className?: string
}

export interface DashboardServerSendingChoicesProps {
  value: DashboardServerSending
  blocked: DashboardServerSendingBlocked
  disabled: boolean
  onValueChange: (value: string) => void
}

export interface DashboardServerSendingProps {
  wide?: boolean
  onSaved?: () => void
}

export interface DashboardServerSendingState {
  loading: boolean
  failed: boolean
  retry: () => void
  owner: boolean
  data: DashboardApiServerSending | undefined
  way: DashboardServerSending
  secret: DashboardServerSendingSecret | null
  saved: boolean
  isUnread: boolean
  typed: DashboardServerSendingTyped
  problem: string
  refusals: number
  blocked: DashboardServerSendingBlocked
  listsWarning: string | null
  idle: boolean
  saving: boolean
  choose: (way: string) => void
  type: (part: Partial<DashboardServerSendingTyped>) => void
  save: () => void
}

export interface DashboardServerSendingAccessProps {
  typed: DashboardServerSendingTyped
  disabled: boolean
  invalid: boolean
  onType: (part: Partial<DashboardServerSendingTyped>) => void
}

export interface DashboardServerSmtpProps {
  smtp: DashboardApiServerSending['smtp'] | undefined
}

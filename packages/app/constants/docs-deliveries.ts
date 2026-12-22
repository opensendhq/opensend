import {
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_TIMEOUT_MS,
} from '@repo/api/constants/dashboard-webhooks'

const MS_PER_MINUTE: number = 60_000

const MS_PER_HOUR: number = 3_600_000

const MS_PER_SECOND: number = 1_000

const spanOf = (ms: number): string =>
  ms % MS_PER_HOUR === 0 ? `${ms / MS_PER_HOUR} h` : `${ms / MS_PER_MINUTE} min`

export const DOCS_RETRY_WAITS: string = DASHBOARD_WEBHOOK_BACKOFF_MS.map(spanOf).join(', ')

export const DOCS_RETRY_TRIES: number = DASHBOARD_WEBHOOK_BACKOFF_MS.length + 1

export const DOCS_HOOK_TIMEOUT_SECONDS: number = DASHBOARD_WEBHOOK_TIMEOUT_MS / MS_PER_SECOND

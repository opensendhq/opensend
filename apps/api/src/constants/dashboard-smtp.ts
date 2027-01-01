import { DASHBOARD_BODY_MAX, DASHBOARD_RECIPIENTS_MAX } from '#api/constants/dashboard'
import { DASHBOARD_ATTACHMENTS_MAX_BYTES } from '#api/constants/dashboard-emails'
import { PRODUCT_CLASS, PRODUCT_SLUG } from '#api/constants/product-config'

export const DASHBOARD_SMTP_USER: string = PRODUCT_SLUG

export const DASHBOARD_SMTP_AGENT: string = 'smtp-relay/'

export const DASHBOARD_SMTP_IDEMPOTENCY_HEADER: string = `${PRODUCT_CLASS}-Idempotency-Key`

export const DASHBOARD_SMTP_TOPIC_HEADER: string = `${PRODUCT_CLASS}-Topic-Id`

export const DASHBOARD_SMTP_HOST: string = '0.0.0.0'

export const DASHBOARD_SMTP_PLAIN_HOST: string = '127.0.0.1'

export const DASHBOARD_SMTP_PORT: number = 465

export const DASHBOARD_SMTP_PLAIN_PORT: number = 2525

export const DASHBOARD_SMTP_LINE_BYTES: number = 1000

export const DASHBOARD_SMTP_BASE64_GROWTH: number = (4 / 3) * (78 / 76)

export const DASHBOARD_SMTP_UTF8_BYTES: number = 3

export const DASHBOARD_SMTP_BODY_PARTS: number = 2

export const DASHBOARD_SMTP_HEADER_ROOM: number = 65_536

export const DASHBOARD_SMTP_MESSAGE_BYTES: number =
  Math.ceil(
    (DASHBOARD_ATTACHMENTS_MAX_BYTES +
      DASHBOARD_SMTP_BODY_PARTS * DASHBOARD_SMTP_UTF8_BYTES * DASHBOARD_BODY_MAX) *
      DASHBOARD_SMTP_BASE64_GROWTH,
  ) + DASHBOARD_SMTP_HEADER_ROOM

export const DASHBOARD_SMTP_RECIPIENTS: number = DASHBOARD_RECIPIENTS_MAX

export const DASHBOARD_SMTP_COMMANDS: number = 1000

export const DASHBOARD_SMTP_AUTH_FAILURES: number = 3

export const DASHBOARD_SMTP_IDLE_MS: number = 300_000

export const DASHBOARD_SMTP_CONNECTIONS: number = 50

export const DASHBOARD_SMTP_DELIVERIES: number = 4

export const DASHBOARD_SMTP_BYTES_PER_MEGABYTE: number = 1_000_000

export const DASHBOARD_SMTP_MS_PER_MINUTE: number = 60_000

export const dashboardSmtpMegabytes = (bytes: number): number =>
  Math.round(bytes / DASHBOARD_SMTP_BYTES_PER_MEGABYTE)

export const dashboardSmtpMinutes = (ms: number): number => Math.round(ms / DASHBOARD_SMTP_MS_PER_MINUTE)

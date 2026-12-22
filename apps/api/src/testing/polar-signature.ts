import { createHmac } from 'node:crypto'
import { DASHBOARD_WEBHOOK_SECRET_PREFIX } from '#api/constants/dashboard'
import { DASHBOARD_BILLING_SIGNATURE_VERSION } from '#api/constants/dashboard-plans'

const signed = (key: Buffer, id: string, seconds: string, raw: string): string =>
  `${DASHBOARD_BILLING_SIGNATURE_VERSION},${createHmac('sha256', key).update(`${id}.${seconds}.${raw}`).digest('base64')}`

export const polarSignature = (secret: string, id: string, seconds: string, raw: string): string =>
  signed(Buffer.from(secret.slice(DASHBOARD_WEBHOOK_SECRET_PREFIX.length), 'base64'), id, seconds, raw)

export const polarSignatureBefore = (
  secret: string,
  id: string,
  seconds: string,
  raw: string,
): string => signed(Buffer.from(secret), id, seconds, raw)

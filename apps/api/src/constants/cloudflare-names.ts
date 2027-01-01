import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { CloudflareEmailPermissions } from '#api/types/interfaces/cloudflare-email'

export const CLOUDFLARE_NAME: string = 'Cloudflare'

export const CLOUDFLARE_EMAIL_NAME: string = 'Cloudflare Email'

export const CLOUDFLARE_QUEUES_NAME: string = 'Queues'

export const CLOUDFLARE_API_ORIGIN: string = 'https://api.cloudflare.com'

export const CLOUDFLARE_RELAY_NAME: string = `${PRODUCT_SLUG}-mail-`

export const CLOUDFLARE_TOKENS_URL: string =
  'https://dash.cloudflare.com/?to=/:account/settings/profile/api-tokens'

export const CLOUDFLARE_EMAIL_PERMISSIONS: CloudflareEmailPermissions = {
  ZONE: 'Zone: Read',
  ZONE_SETTINGS: 'Zone Settings: Edit',
  ROUTING_RULES: 'Email Routing Rules: Edit',
  SENDING: 'Email Sending: Edit',
  WORKERS: 'Workers Scripts: Edit',
}

export const CLOUDFLARE_EMAIL_ZONE_PERMISSIONS: readonly string[] = [
  CLOUDFLARE_EMAIL_PERMISSIONS.ZONE,
  CLOUDFLARE_EMAIL_PERMISSIONS.ZONE_SETTINGS,
  CLOUDFLARE_EMAIL_PERMISSIONS.ROUTING_RULES,
]

export const CLOUDFLARE_EMAIL_ACCOUNT_PERMISSIONS: readonly string[] = [
  CLOUDFLARE_EMAIL_PERMISSIONS.SENDING,
  CLOUDFLARE_EMAIL_PERMISSIONS.WORKERS,
]

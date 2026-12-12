import type { AppConfig } from '#api/types/interfaces/app-config'
import type { AppCopyValues } from '#api/types/types/app-config'

export const APP_CONFIG: AppConfig = {
  NAME: 'Nextmail',
  SDK_NAME: 'Nextmail',
  DOMAIN: 'nextmail.sh',
  MAIL_DOMAIN: 'nextmail.sh',
  KEY_PREFIX: 'nm_live_',
}

export const APP_NAME: string = APP_CONFIG.NAME

export const APP_KEY_PREFIX: string = APP_CONFIG.KEY_PREFIX

export const APP_SLUG_UNSAFE: RegExp = /[^a-z0-9]/g

const slugOf = (name: string): string => name.toLowerCase().replace(APP_SLUG_UNSAFE, '')

export const APP_SLUG: string = slugOf(APP_NAME)

export const APP_DOMAIN: string = APP_CONFIG.DOMAIN

export const APP_MAIL_DOMAIN: string = APP_CONFIG.MAIL_DOMAIN

export const webOriginOf = (domain: string): string => `https://${domain}`

export const apiHostOf = (domain: string): string => `api.${domain}`

export const APP_ORIGIN: string = webOriginOf(APP_DOMAIN)

export const APP_API_HOST: string = apiHostOf(APP_DOMAIN)

export const APP_API_ORIGIN: string = webOriginOf(APP_API_HOST)

export const APP_COPY_VALUES: AppCopyValues = {
  product: APP_NAME,
  productSlug: APP_SLUG,
  appDomain: APP_DOMAIN,
  mailDomain: APP_MAIL_DOMAIN,
}

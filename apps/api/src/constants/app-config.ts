import type { AppConfig } from '#api/types/interfaces/app-config'
import type { AppCopyValues } from '#api/types/types/app-config'

export const APP_CONFIG: AppConfig = {
  NAME: 'Nextmail',
  LEGAL_NAME: 'Nextmail',
  SDK_NAME: 'Nextmail',
  DOMAIN: 'nextmail.sh',
  MAIL_DOMAIN: 'nextmail.sh',
  BUNDLE_ID: 'com.nextmail.com',
  MOBILE_SCHEME: 'nextmail',
  SOCIAL: {
    X: 'https://x.com/nextmailhq',
    INSTAGRAM: 'https://www.instagram.com/nextmailhq',
    THREADS: 'https://www.threads.com/@nextmailhq',
    LINKEDIN: 'https://www.linkedin.com/company/nextmail',
    FACEBOOK: 'https://www.facebook.com/nextmailhq',
    GITHUB: 'https://github.com/nextmailhq',
  },
}

export const APP_NAME: string = APP_CONFIG.NAME

export const APP_SLUG_UNSAFE: RegExp = /[^a-z0-9]/g

export const APP_URL_TRAILING_SLASH: RegExp = /\/$/

const slugOf = (name: string): string => name.toLowerCase().replace(APP_SLUG_UNSAFE, '')

export const APP_SLUG: string = slugOf(APP_NAME)

export const APP_DOMAIN: string = APP_CONFIG.DOMAIN

export const APP_MAIL_DOMAIN: string = APP_CONFIG.MAIL_DOMAIN

export const APP_WEB_DOMAINS: string[] = [APP_DOMAIN]

export const onAppDomain = (hostname: string, domain: string): boolean =>
  hostname === domain || hostname.endsWith(`.${domain}`)

export const appDomainOf = (hostname: string, domains: readonly string[]): string | null => {
  const host = hostname.trim().toLowerCase()
  return domains.find((domain) => onAppDomain(host, domain)) ?? null
}

export const hostOnDomain = (host: string, domain: string, domains: readonly string[]): string => {
  const lower = host.trim().toLowerCase()
  const from = appDomainOf(lower, domains)
  return from && from !== domain ? `${lower.slice(0, -from.length)}${domain}` : host
}

export const onDomain = (url: string, domain: string, domains: readonly string[]): string => {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return url
  }
  const moved = hostOnDomain(parsed.hostname, domain, domains)
  if (moved === parsed.hostname) return url
  parsed.hostname = moved
  const text = parsed.toString()
  return url.endsWith('/') ? text : text.replace(APP_URL_TRAILING_SLASH, '')
}

export const webOriginOf = (domain: string): string => `https://${domain}`

export const apiHostOf = (domain: string): string => `api.${domain}`

export const APP_ORIGIN: string = webOriginOf(APP_DOMAIN)

export const APP_API_HOST: string = apiHostOf(APP_DOMAIN)

export const APP_API_ORIGIN: string = webOriginOf(APP_API_HOST)

export const mailboxHostOf = (domain: string): string => `mailbox.${domain}`

export const APP_MAILBOX_HOST: string = mailboxHostOf(APP_DOMAIN)

export const APP_MAILBOX_ORIGIN: string = webOriginOf(APP_MAILBOX_HOST)

export const mailboxApiHostOf = (domain: string): string => `api-${mailboxHostOf(domain)}`

export const APP_STATUS_HOST: string = `status.${APP_MAIL_DOMAIN}`

export const APP_STATUS_ORIGIN: string = `https://${APP_STATUS_HOST}`

export const APP_COPY_VALUES: AppCopyValues = {
  product: APP_NAME,
  productSlug: APP_SLUG,
  appDomain: APP_DOMAIN,
  mailDomain: APP_MAIL_DOMAIN,
}

import { APP_PATHS } from '#api/constants/app-paths'
import { PRODUCT_SITE_URL, PRODUCT_SUPPORT_EMAIL } from '#api/constants/product-config'

export const SECURITY_TXT_EXPIRES: string = '2027-12-06T00:00:00.000Z'

export const SECURITY_TXT_TYPE: string = 'text/plain; charset=utf-8'

export const SECURITY_TXT_RENEW_DAYS: number = 60

export const SECURITY_TXT_LANGUAGES: string = 'en'

export const securityTxt = (canonical: string | null): string =>
  [
    `Contact: mailto:${PRODUCT_SUPPORT_EMAIL}`,
    `Expires: ${SECURITY_TXT_EXPIRES}`,
    `Preferred-Languages: ${SECURITY_TXT_LANGUAGES}`,
    ...(canonical ? [`Canonical: ${canonical}`] : []),
    `Policy: ${PRODUCT_SITE_URL}${APP_PATHS.SECURITY}`,
    '',
  ].join('\n')

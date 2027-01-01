import { siteServerHas, siteServerOut } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import type { SiteService } from '@/types/interfaces/site-sending'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_IMAGE_VERSION } from '@repo/api/constants/server-package'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_SERVICES_LOCALE: string = 'en-GB'

export const SITE_SERVICES_ANY: Intl.ListFormatOptions = { style: 'long', type: 'disjunction' }

export const SITE_SERVICES_ORDER: Intl.CollatorOptions = { numeric: true }

export const SITE_SERVICES_ALL: Intl.ListFormatOptions = { style: 'long', type: 'conjunction' }

export const SITE_SERVICES: SiteService[] = [
  { name: APP_NAME, since: SITE_SERVER_FIRST_VERSION },
  { name: OPEN_EMAIL_NAME, since: SITE_SERVER_OPEN_EMAIL_VERSION },
  { name: CLOUDFLARE_EMAIL_NAME, since: SITE_SERVER_CLOUDFLARE_VERSION },
  { name: AMAZON_SES_NAME, since: SITE_SERVER_AMAZON_SES_VERSION },
]

const isOut = ({ since }: SiteService): boolean => siteServerHas(since)

const isReached = (since: string, version: string): boolean =>
  new Intl.Collator(SITE_SERVICES_LOCALE, SITE_SERVICES_ORDER).compare(since, version) <= 0

export const siteImageBehind = (version: string): boolean =>
  siteServerHas(version) && !isReached(version, PRODUCT_IMAGE_VERSION)

export const siteImageNoted = (text: string, version: string): string =>
  siteImageBehind(version) ? `${text} ${m['site.selfHost.imageBehind']()}` : text

const named = (services: SiteService[], format: Intl.ListFormatOptions): string =>
  new Intl.ListFormat(SITE_SERVICES_LOCALE, format).format(services.map(({ name }) => name))

export const siteServices = (): string => named(SITE_SERVICES.filter(isOut), SITE_SERVICES_ANY)

export const siteServerWhen = (version: string): FaqEntry[] => {
  const q = m['site.cloudflare.questionWhen']()
  if (!siteServerHas(version)) {
    return [{ q, a: m['site.cloudflare.answerWhen']({ version }) }]
  }
  return siteImageBehind(version)
    ? [{ q, a: m['site.cloudflare.answerImage']({ version, image: PRODUCT_IMAGE_VERSION }) }]
    : []
}

export const siteServicesIn = (version: string): string =>
  named(
    SITE_SERVICES.filter(({ since }) => isReached(since, version)),
    SITE_SERVICES_ANY,
  )

export const siteInstallNote = (): string => {
  const note = m['site.selfHost.installNoteOut']({
    version: PRODUCT_IMAGE_VERSION,
    services: siteServicesIn(PRODUCT_IMAGE_VERSION),
  })
  const version = siteServerOut()
  return siteImageBehind(version) ? `${note} ${m['site.selfHost.imageNext']({ version })}` : note
}

export const siteOtherServices = (): string =>
  named(
    SITE_SERVICES.filter((service) => isOut(service) && service.name !== APP_NAME),
    SITE_SERVICES_ANY,
  )

export const siteServicesNext = (): string =>
  named(
    SITE_SERVICES.filter((service) => !isOut(service)),
    SITE_SERVICES_ALL,
  )

export const siteServicesNoted = (text: string): string => {
  const names = siteServicesNext()
  return names ? `${text} ${m['site.selfHost.servicesNext']({ names })}` : text
}

export const SITE_PROVIDER_ANSWER = (): string =>
  siteServicesNoted(
    m['homepage.questions.providerAEngine']({ platform: APP_NAME, services: siteServices() }),
  )

export const SITE_SOON_ANSWER = (): string => {
  const names = siteServicesNext()
  const rest = m['site.features.soonA']()
  return names ? `${m['site.features.soonServices']({ names })} ${rest}` : rest
}

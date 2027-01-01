import {
  BLOG_COVER_HEIGHT,
  BLOG_COVER_WIDTH,
  BLOG_LANGUAGE,
  BLOG_SCHEMA_CONTEXT,
} from '@/constants/blog'
import { HOMEPAGE_CENTS_PER_UNIT, HOMEPAGE_PRICE_FORMAT } from '@/constants/homepage'
import {
  SITE_META_AUTHORED_KINDS,
  SITE_META_CODE_LANGUAGE,
  SITE_META_CODE_RUNTIMES,
  SITE_META_LICENSE_FILE,
  SITE_META_LOGO_PIXELS,
  SITE_META_PRICE_DIGITS,
  SITE_META_SOFTWARE_CATEGORY,
  SITE_META_SOFTWARE_SYSTEM,
  SITE_META_SUPPORT_KIND,
  SITE_META_TOOL_KIND,
  SITE_META_TOOL_NEEDS,
  SITE_META_TOOL_SYSTEM,
} from '@/constants/site-meta'
import type { BlogStructuredData } from '@/types/interfaces/blog'
import type { SiteCrumb, SitePageEntry, SiteSoftwareEntry } from '@/types/interfaces/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '@repo/api/constants/dashboard-plans'
import {
  PRODUCT_DOMAIN,
  PRODUCT_LINKEDIN_URL,
  PRODUCT_NAME,
  PRODUCT_NAME_APART,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_X_URL,
} from '@repo/api/constants/product-config'
import { fillPath } from '@repo/api/constants/paths'
import { GITHUB_WEB_PATHS } from '@repo/api/constants/vendor-paths'
import { SITE_URL } from '@repo/ui/constants/urls'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const siteAbsolute = (path: string | null): string | null =>
  path && SITE_URL ? `${SITE_URL}${path}` : null

export const siteNamed = (path: string, name: string): string => `${SITE_URL}${path}#${name}`

export const siteFilled = (entry: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(entry).filter(
      ([, value]) => value !== null && value !== '' && !(Array.isArray(value) && value.length === 0),
    ),
  )

export const siteGraph = (...entries: Record<string, unknown>[]): BlogStructuredData => ({
  '@context': BLOG_SCHEMA_CONTEXT,
  '@graph': entries,
})

export const siteOrganization = (): Record<string, unknown> =>
  siteFilled({
    '@type': 'Organization',
    '@id': siteNamed(APP_PATHS.HOME, 'organization'),
    name: PRODUCT_NAME,
    url: siteAbsolute(APP_PATHS.HOME),
    logo: SITE_URL
      ? {
          '@type': 'ImageObject',
          url: siteAbsolute(APP_PATHS.BRAND_ICON),
          width: SITE_META_LOGO_PIXELS,
          height: SITE_META_LOGO_PIXELS,
        }
      : null,
    contactPoint: SITE_URL
      ? {
          '@type': 'ContactPoint',
          contactType: SITE_META_SUPPORT_KIND,
          url: siteAbsolute(APP_PATHS.SUPPORT),
        }
      : null,
    sameAs: [PRODUCT_REPOSITORY_URL, PRODUCT_X_URL, PRODUCT_LINKEDIN_URL],
  })

export const siteWebsite = (): Record<string, unknown> =>
  siteFilled({
    '@type': 'WebSite',
    '@id': siteNamed(APP_PATHS.HOME, 'website'),
    name: PRODUCT_NAME,
    alternateName: [PRODUCT_NAME_APART, PRODUCT_DOMAIN],
    url: siteAbsolute(APP_PATHS.HOME),
    inLanguage: BLOG_LANGUAGE,
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
  })

export const siteCrumbs = (path: string, trail: SiteCrumb[]): Record<string, unknown> => ({
  '@type': 'BreadcrumbList',
  '@id': siteNamed(path, 'crumbs'),
  itemListElement: trail.map((crumb, index) =>
    siteFilled({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: siteAbsolute(crumb.path),
    }),
  ),
})

export const sitePage = (page: SitePageEntry): Record<string, unknown> =>
  siteFilled({
    '@type': page.kind,
    '@id': siteNamed(page.path, 'page'),
    url: siteAbsolute(page.path),
    name: page.title,
    headline: page.title,
    description: page.description,
    inLanguage: BLOG_LANGUAGE,
    isPartOf: { '@id': siteNamed(APP_PATHS.HOME, 'website') },
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
    author: SITE_META_AUTHORED_KINDS.includes(page.kind)
      ? { '@id': siteNamed(APP_PATHS.HOME, 'organization') }
      : null,
    primaryImageOfPage: page.image
      ? {
          '@type': 'ImageObject',
          url: page.image,
          width: BLOG_COVER_WIDTH,
          height: BLOG_COVER_HEIGHT,
        }
      : null,
    image: page.image,
    breadcrumb: page.crumbed ? { '@id': siteNamed(page.path, 'crumbs') } : null,
    mainEntity: page.entity ? { '@id': siteNamed(page.path, page.entity) } : null,
    dateModified: page.modified ?? null,
  })

export const siteSourceCode = (entry: SiteSoftwareEntry): Record<string, unknown> =>
  siteFilled({
    '@type': 'SoftwareSourceCode',
    '@id': siteNamed(entry.path, 'software'),
    name: entry.name,
    version: entry.version,
    description: entry.description,
    programmingLanguage: entry.language ?? SITE_META_CODE_LANGUAGE,
    runtimePlatform: entry.runtimes ?? SITE_META_CODE_RUNTIMES,
    url: siteAbsolute(entry.path),
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
  })

export const siteCommandLine = (entry: SiteSoftwareEntry): Record<string, unknown> =>
  siteFilled({
    '@type': 'SoftwareApplication',
    '@id': siteNamed(entry.path, 'software'),
    name: entry.name,
    softwareVersion: entry.version,
    description: entry.description,
    applicationCategory: SITE_META_SOFTWARE_CATEGORY,
    url: siteAbsolute(entry.path),
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
  })

export const siteSoftware = (description: string): Record<string, unknown> =>
  siteFilled({
    '@type': 'SoftwareApplication',
    '@id': siteNamed(APP_PATHS.HOME, 'software'),
    name: PRODUCT_NAME,
    description,
    url: siteAbsolute(APP_PATHS.HOME),
    applicationCategory: SITE_META_SOFTWARE_CATEGORY,
    operatingSystem: SITE_META_SOFTWARE_SYSTEM,
    sameAs: PRODUCT_REPOSITORY_URL,
    license: `${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.FILE, { file: SITE_META_LICENSE_FILE })}`,
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
    offers: DASHBOARD_PLAN_ORDER.map((id) =>
      siteFilled({
        '@type': 'Offer',
        name: DASHBOARD_PLANS[id].name,
        price: (DASHBOARD_PLANS[id].priceCents / HOMEPAGE_CENTS_PER_UNIT).toFixed(
          SITE_META_PRICE_DIGITS,
        ),
        priceCurrency: HOMEPAGE_PRICE_FORMAT.currency ?? null,
        url: siteAbsolute(APP_PATHS.PRICING),
      }),
    ),
  })

export const siteFreeTool = (
  path: string,
  name: string,
  description: string,
): Record<string, unknown> =>
  siteFilled({
    '@type': SITE_META_TOOL_KIND,
    '@id': siteNamed(path, 'tool'),
    name,
    description,
    url: siteAbsolute(path),
    applicationCategory: SITE_META_SOFTWARE_CATEGORY,
    operatingSystem: SITE_META_TOOL_SYSTEM,
    browserRequirements: SITE_META_TOOL_NEEDS,
    isAccessibleForFree: true,
    inLanguage: BLOG_LANGUAGE,
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
    offers: {
      '@type': 'Offer',
      price: (0).toFixed(SITE_META_PRICE_DIGITS),
      priceCurrency: HOMEPAGE_PRICE_FORMAT.currency,
    },
  })

export const siteQuestions = (path: string, entries: FaqEntry[]): Record<string, unknown> => ({
  '@type': 'FAQPage',
  '@id': siteNamed(path, 'questions'),
  mainEntity: entries.map((entry) => ({
    '@type': 'Question',
    name: entry.q,
    acceptedAnswer: { '@type': 'Answer', text: entry.a },
  })),
})

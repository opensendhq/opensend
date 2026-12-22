import {
  SITE_ALTERNATE_REL,
  SITE_API_CATALOG_REL,
  SITE_API_CATALOG_TYPE,
  SITE_CANONICAL_REL,
  SITE_CHARSET,
  SITE_HEADERS_ANY_ORIGIN,
  SITE_HEADERS_CONTENT_TYPE,
  SITE_HEADERS_INDENT,
  SITE_HEADERS_LINK,
  SITE_HEADERS_LINK_CLEARED,
  SITE_HEADERS_LIST_JOIN,
  SITE_HTML_TYPE,
  SITE_JSON_TYPE,
  SITE_LLMS_REL,
  SITE_MARKDOWN_TYPE,
  SITE_TEXT_TYPE,
} from '@/constants/site-headers'
import type {
  SiteApiCatalog,
  SiteHeaderLink,
  SiteHeaderRule,
} from '@/types/interfaces/site-headers'
import { PRODUCT_STATUS_URL } from '@repo/api/constants/product-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { mcpAddressOf, resourceMetadataAddressOf } from '@repo/api/constants/mcp-address'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { m } from '@repo/messages/paraglide/messages'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { docsPagePath } from '@/constants/docs-nav'

const typeHeader = (type: string): string => `${SITE_HEADERS_CONTENT_TYPE}: ${type}`

const linkHeader = (...links: SiteHeaderLink[]): string =>
  `${SITE_HEADERS_LINK}: ${links
    .map(({ target, rel, type }) => `<${target}>; rel="${rel}"${type ? `; type="${type}"` : ''}`)
    .join(SITE_HEADERS_LIST_JOIN)}`

export const siteHeaderRules = (origin: string): SiteHeaderRule[] => [
  {
    path: APP_PATHS.HOME,
    headers: [
      linkHeader(
        { target: APP_PATHS.LLMS, rel: SITE_LLMS_REL, type: SITE_TEXT_TYPE },
        { target: APP_PATHS.HOME_MARKDOWN, rel: SITE_ALTERNATE_REL, type: SITE_MARKDOWN_TYPE },
        { target: APP_PATHS.API_CATALOG, rel: SITE_API_CATALOG_REL },
      ),
    ],
  },
  {
    path: SYSTEM_PATHS.HEADERS_TWINS,
    headers: [
      typeHeader(`${SITE_MARKDOWN_TYPE}${SITE_CHARSET}`),
      linkHeader({ target: `${origin}${SYSTEM_PATHS.HEADERS_TWIN_PAGE}`, rel: SITE_CANONICAL_REL }),
    ],
  },
  {
    path: APP_PATHS.HOME_MARKDOWN,
    headers: [
      SITE_HEADERS_LINK_CLEARED,
      linkHeader({ target: `${origin}${APP_PATHS.HOME}`, rel: SITE_CANONICAL_REL }),
    ],
  },
  ...[APP_PATHS.LLMS, APP_PATHS.LLMS_FULL].map((path) => ({
    path,
    headers: [typeHeader(`${SITE_TEXT_TYPE}${SITE_CHARSET}`)],
  })),
  {
    path: APP_PATHS.API_CATALOG,
    headers: [
      typeHeader(SITE_API_CATALOG_TYPE),
      linkHeader({ target: APP_PATHS.API_CATALOG, rel: SITE_API_CATALOG_REL }),
      SITE_HEADERS_ANY_ORIGIN,
    ],
  },
]

export const siteHeaderLines = (origin: string): string[] =>
  siteHeaderRules(origin).flatMap((rule) => [
    '',
    rule.path,
    ...rule.headers.map((header) => `${SITE_HEADERS_INDENT}${header}`),
  ])

export const siteApiCatalog = (origin: string, backend: string): SiteApiCatalog => ({
  linkset: [
    {
      anchor: `${backend}${API_PATHS.DASHBOARD}`,
      'service-desc': [
        {
          href: `${backend}${API_PATHS.DASHBOARD_OPENAPI}`,
          type: SITE_JSON_TYPE,
          title: m['site.llms.openapi'](),
        },
      ],
      'service-doc': [
        {
          href: `${origin}${docsPagePath(DOCS_HEADS.API.slug)}`,
          type: SITE_HTML_TYPE,
          title: m['site.llms.reference'](),
        },
        {
          href: `${origin}${APP_PATHS.LLMS_FULL}`,
          type: SITE_TEXT_TYPE,
          title: m['site.llms.full'](),
        },
      ],
      status: [
        {
          href: PRODUCT_STATUS_URL,
          type: SITE_HTML_TYPE,
          title: m['homepage.pages.statusTitle'](),
        },
      ],
    },
    {
      anchor: mcpAddressOf(backend),
      'service-doc': [
        {
          href: `${origin}${docsPagePath(DOCS_HEADS.MCP.slug)}`,
          type: SITE_HTML_TYPE,
          title: m['site.llms.mcp'](),
        },
      ],
      'service-meta': [
        {
          href: resourceMetadataAddressOf(mcpAddressOf(backend)),
          type: SITE_JSON_TYPE,
        },
      ],
    },
  ],
})

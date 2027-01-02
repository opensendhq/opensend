import {
  SITE_ALTERNATE_REL,
  SITE_API_CATALOG_REL,
  SITE_API_CATALOG_TYPE,
  SITE_CANONICAL_REL,
  SITE_CHARSET,
  SITE_FEED_TYPE,
  SITE_HEADERS_ANY_ORIGIN,
  SITE_HEADERS_CONTENT_TYPE,
  SITE_HEADERS_FRAME_ONLY,
  SITE_HEADERS_INDENT,
  SITE_HEADERS_KEPT_DAY,
  SITE_HEADERS_KEPT_HOUR,
  SITE_HEADERS_LINK,
  SITE_HEADERS_LINK_CLEARED,
  SITE_HEADERS_LIST_JOIN,
  SITE_HTML_TYPE,
  SITE_JSON_TYPE,
  SITE_LLMS_REL,
  SITE_MARKDOWN_TYPE,
  SITE_PICTURE_PATHS,
  SITE_TEXT_TYPE,
} from '@/constants/site-headers'
import {
  SITE_AI_CATALOG_REL,
  SITE_AI_CATALOG_TYPE,
  SITE_SERVER_CARD_TYPE,
} from '@/constants/site-agent-files'
import {
  SITE_FILES_ROBOTS_AGENTS,
  SITE_FILES_ROBOTS_ALLOW,
  SITE_FILES_ROBOTS_HEAD,
  SITE_FILES_ROBOTS_SIGNAL,
} from '@/constants/scripts'
import type {
  SiteApiCatalog,
  SiteHeaderLink,
  SiteHeaderRule,
} from '@/types/interfaces/site-headers'
import { PRODUCT_STATUS_URL } from '@repo/api/constants/product-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { mcpAddressOf, resourceMetadataAddressOf } from '@repo/api/constants/mcp-address'
import { SITE_REFERENCE_AREA, SITE_REFERENCE_FACE_AREAS } from '@/constants/site-canonical'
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
        { target: APP_PATHS.AI_CATALOG, rel: SITE_AI_CATALOG_REL, type: SITE_AI_CATALOG_TYPE },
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
  ...SITE_REFERENCE_FACE_AREAS.map((area) => ({
    path: `${area}${SYSTEM_PATHS.HEADERS_TWINS.slice(1)}`,
    headers: [
      SITE_HEADERS_LINK_CLEARED,
      linkHeader({
        target: `${origin}${SITE_REFERENCE_AREA}${SYSTEM_PATHS.HEADERS_TWIN_PAGE.slice(1)}`,
        rel: SITE_CANONICAL_REL,
      }),
    ],
  })),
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
  {
    path: APP_PATHS.AI_CATALOG,
    headers: [typeHeader(SITE_AI_CATALOG_TYPE), SITE_HEADERS_KEPT_HOUR, SITE_HEADERS_ANY_ORIGIN],
  },
  {
    path: APP_PATHS.MCP_SERVER_CARD,
    headers: [typeHeader(SITE_SERVER_CARD_TYPE), SITE_HEADERS_KEPT_HOUR, SITE_HEADERS_ANY_ORIGIN],
  },
  {
    path: SYSTEM_PATHS.HEADERS_SKILLS,
    headers: [SITE_HEADERS_LINK_CLEARED, SITE_HEADERS_ANY_ORIGIN],
  },
  ...[APP_PATHS.BLOG_FEED, APP_PATHS.CHANGELOG_FEED, APP_PATHS.CHANGELOG_TRACK_FEED].map((path) => ({
    path,
    headers: [typeHeader(`${SITE_FEED_TYPE}${SITE_CHARSET}`)],
  })),
  ...SITE_PICTURE_PATHS.map((path) => ({ path, headers: [SITE_HEADERS_KEPT_DAY] })),
  { path: SYSTEM_PATHS.HEADERS_TEMPLATE_PREVIEWS, headers: [SITE_HEADERS_FRAME_ONLY] },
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
      'service-desc': [
        {
          href: `${origin}${APP_PATHS.MCP_SERVER_CARD}`,
          type: SITE_SERVER_CARD_TYPE,
          title: m['site.llms.mcpCard'](),
        },
      ],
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

export const siteRobotsLines = (origin: string): string[] => [
  ...SITE_FILES_ROBOTS_HEAD,
  '',
  ...SITE_FILES_ROBOTS_AGENTS.map((agent) => `User-agent: ${agent}`),
  SITE_FILES_ROBOTS_SIGNAL,
  SITE_FILES_ROBOTS_ALLOW,
  ...(origin ? ['', `Sitemap: ${origin}${APP_PATHS.SITEMAP}`] : []),
]

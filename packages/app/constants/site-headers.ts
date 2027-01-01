import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { LinkDescriptor } from 'react-router'

export const SITE_HEADERS_INDENT: string = '  '

export const SITE_HEADERS_CONTENT_TYPE: string = 'Content-Type'

export const SITE_HEADERS_LINK: string = 'Link'

export const SITE_HEADERS_LINK_CLEARED: string = '! Link'

export const SITE_HEADERS_ANY_ORIGIN: string = 'Access-Control-Allow-Origin: *'

export const SITE_HEADERS_FRAME_ONLY: string = 'X-Robots-Tag: noindex, indexifembedded'

export const SITE_HEADERS_LIST_JOIN: string = ', '

export const SITE_HTML_TYPE: string = 'text/html'

export const SITE_JSON_TYPE: string = 'application/json'

export const SITE_MARKDOWN_TYPE: string = 'text/markdown'

export const SITE_TEXT_TYPE: string = 'text/plain'

export const SITE_CHARSET: string = '; charset=utf-8'

export const SITE_FEED_TYPE: string = 'application/rss+xml'

export const SITE_HEADERS_KEPT_HOUR: string = 'Cache-Control: public, max-age=3600'

export const SITE_HEADERS_KEPT_DAY: string =
  'Cache-Control: public, max-age=86400, stale-while-revalidate=604800'

export const SITE_API_CATALOG_TYPE: string =
  'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'

export const SITE_API_CATALOG_REL: string = 'api-catalog'

export const SITE_CANONICAL_REL: string = 'canonical'

export const SITE_ALTERNATE_REL: string = 'alternate'

export const SITE_LLMS_REL: string = 'describedby'

export const SITE_LLMS_LINK: LinkDescriptor = {
  rel: SITE_LLMS_REL,
  type: SITE_TEXT_TYPE,
  href: APP_PATHS.LLMS,
}

export const SITE_PICTURE_PATHS: string[] = [
  APP_PATHS.SHARE_PICTURE,
  APP_PATHS.BLOG_COVER,
  APP_PATHS.BLOG_COVER_LARGE,
  APP_PATHS.BLOG_AUTHOR_PHOTO,
  APP_PATHS.TEMPLATE_THUMB,
  APP_PATHS.TEMPLATE_CARD,
]

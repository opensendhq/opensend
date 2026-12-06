import { APP_PATHS } from '@repo/api/constants/app-paths'
import designSystemFontsHref from '@repo/ui/styles/design-system-fonts.css?url'
import fontsHref from '@repo/ui/styles/fonts.css?url'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { LinkDescriptor, MetaDescriptor } from 'react-router'

export const DASHBOARD_ROOT_LINKS: LinkDescriptor[] = [
  { rel: 'icon', href: APP_PATHS.FAVICON, sizes: '48x48' },
  { rel: 'icon', href: APP_PATHS.FAVICON_VECTOR, type: 'image/svg+xml' },
  { rel: 'apple-touch-icon', href: APP_PATHS.TOUCH_ICON },
  { rel: 'manifest', href: APP_PATHS.WEB_MANIFEST },
  { rel: 'stylesheet', href: fontsHref },
  { rel: 'stylesheet', href: designSystemFontsHref },
]

export const DASHBOARD_ROOT_META: MetaDescriptor[] = [
  { title: PRODUCT_NAME },
  { name: 'robots', content: 'noindex, nofollow' },
]

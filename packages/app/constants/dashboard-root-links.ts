import {
  PRODUCT_MARK_COLOR,
  PRODUCT_MARK_PATH,
  PRODUCT_MARK_VIEWBOX,
} from '@repo/ui/constants/product-logo'
import designSystemFontsHref from '@repo/ui/styles/design-system-fonts.css?url'
import fontsHref from '@repo/ui/styles/fonts.css?url'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { LinkDescriptor, MetaDescriptor } from 'react-router'

const DASHBOARD_FAVICON_MARKUP: string = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${PRODUCT_MARK_VIEWBOX}">`,
  `<path fill="${PRODUCT_MARK_COLOR}" d="${PRODUCT_MARK_PATH}"/></svg>`,
].join('')

export const DASHBOARD_FAVICON: string = `data:image/svg+xml,${encodeURIComponent(DASHBOARD_FAVICON_MARKUP)}`

export const DASHBOARD_ROOT_LINKS: LinkDescriptor[] = [
  { rel: 'icon', href: DASHBOARD_FAVICON, type: 'image/svg+xml' },
  { rel: 'stylesheet', href: fontsHref },
  { rel: 'stylesheet', href: designSystemFontsHref },
]

export const DASHBOARD_ROOT_META: MetaDescriptor[] = [
  { title: PRODUCT_NAME },
  { name: 'robots', content: 'noindex, nofollow' },
]

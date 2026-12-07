import designSystemFontsHref from '@repo/ui/styles/design-system-fonts.css?url'
import fontsHref from '@repo/ui/styles/fonts.css?url'
import type { LinkDescriptor } from 'react-router'

export const ADMIN_ROOT_LINKS: LinkDescriptor[] = [
  { rel: 'stylesheet', href: fontsHref },
  { rel: 'stylesheet', href: designSystemFontsHref },
]

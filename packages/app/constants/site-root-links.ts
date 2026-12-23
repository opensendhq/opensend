import { DASHBOARD_ROOT_LINKS } from '@/constants/dashboard-root-links'
import { SITE_LLMS_LINK } from '@/constants/site-headers'
import { TYPEFACE_FILE } from '@repo/ui/constants/typeface-file'
import type { LinkDescriptor } from 'react-router'

export const SITE_TYPEFACE_LINK: LinkDescriptor = {
  rel: 'preload',
  as: 'font',
  type: 'font/woff2',
  href: TYPEFACE_FILE,
  crossOrigin: 'anonymous',
}

export const SITE_ROOT_LINKS: LinkDescriptor[] = [
  SITE_TYPEFACE_LINK,
  ...DASHBOARD_ROOT_LINKS,
  SITE_LLMS_LINK,
]

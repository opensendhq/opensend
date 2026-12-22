import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'

export const templatePathOf = (id: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE, { template: id })}`

export const templateThumbPathOf = (id: string): string =>
  `${SITE_SURFACE_ORIGIN}${fillPath(APP_PATHS.TEMPLATE_THUMB, { template: id })}`

import { lazyPart } from '@repo/ui/lib/lazy-chunk'
import type { ComponentType, LazyExoticComponent } from 'react'

export const SITE_ERROR_LATE: LazyExoticComponent<ComponentType> = lazyPart(() =>
  import('@/components/site/site-error').then((module) => ({ default: module.SiteError })),
)

export const SITE_NOT_FOUND_LATE: LazyExoticComponent<ComponentType> = lazyPart(() =>
  import('@/components/site/site-not-found').then((module) => ({ default: module.SiteNotFound })),
)

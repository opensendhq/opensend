import { BLOG_POST_LOADERS } from '@/constants/blog-post-loaders'
import type { BlogPost } from '@/types/interfaces/blog'
import { keptPromise } from '@repo/ui/lib/kept-promise'
import { unlessReloading } from '@repo/ui/lib/lazy-chunk'

const loading = new Map<string, Promise<BlogPost>>()

export const blogPostLoads = (slug: string | undefined): slug is string =>
  slug !== undefined && Object.hasOwn(BLOG_POST_LOADERS, slug)

export const blogPostLoading = (slug: string): Promise<BlogPost> =>
  keptPromise(
    loading,
    slug,
    unlessReloading(BLOG_POST_LOADERS[slug] ?? (() => Promise.reject(new Error(slug)))),
  )

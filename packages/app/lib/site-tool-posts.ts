import { BLOG_HEADS } from '@/constants/blog-heads.generated'
import type { SiteLinkCell } from '@/types/interfaces/site'
import { Article } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'

export const siteToolPostCells = (...slugs: string[]): SiteLinkCell[] =>
  slugs.flatMap((slug) =>
    BLOG_HEADS.filter((post) => post.slug === slug).map(({ title, description }) => ({
      id: `post-${slug}`,
      to: fillPath(APP_PATHS.BLOG_POST, { post: slug }),
      title,
      lede: description,
      icon: Article,
    })),
  )

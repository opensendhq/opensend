import { BLOG_CARD, BLOG_COVER_HEIGHT, BLOG_COVER_WIDTH, BLOG_WEBSITE } from '@/constants/blog'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { SITE_META_DESCRIPTION } from '@/constants/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_NAME, PRODUCT_SOCIAL_HANDLE } from '@repo/api/constants/product-config'
import { SITE_URL } from '@repo/ui/constants/urls'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import type { MetaDescriptor } from 'react-router'

const titleOf = (tags: MetaDescriptor[]): string =>
  tags.flatMap((tag) => ('title' in tag && typeof tag.title === 'string' ? [tag.title] : []))[0] ??
  PRODUCT_NAME

const descriptionOf = (tags: MetaDescriptor[]): string =>
  tags.flatMap((tag) =>
    'name' in tag && tag.name === SITE_META_DESCRIPTION && typeof tag.content === 'string'
      ? [tag.content]
      : [],
  )[0] ?? ''

export const withShareMeta = (
  pathname: string,
  tags: MetaDescriptor[],
  picture?: string,
): MetaDescriptor[] => {
  if (!SITE_URL) return tags
  const url = `${SITE_URL}${canonicalPath(pathname)}`
  const image = `${SITE_URL}${picture ?? fillPath(APP_PATHS.BLOG_COVER, { post: BLOG_SLUGS.WHAT_IT_IS })}`
  const title = titleOf(tags)
  const description = descriptionOf(tags)

  return [
    ...tags,
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: BLOG_WEBSITE },
    { property: 'og:site_name', content: PRODUCT_NAME },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(BLOG_COVER_WIDTH) },
    { property: 'og:image:height', content: String(BLOG_COVER_HEIGHT) },
    { name: 'twitter:card', content: BLOG_CARD },
    { name: 'twitter:site', content: `@${PRODUCT_SOCIAL_HANDLE}` },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
  ]
}

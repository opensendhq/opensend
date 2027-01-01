import {
  BLOG_CARD,
  BLOG_COVER_HEIGHT,
  BLOG_COVER_WIDTH,
  BLOG_ROBOTS,
  BLOG_WEBSITE,
} from '@/constants/blog'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { MARKDOWN_MIME } from '@/constants/markdown'
import {
  SITE_META_DESCRIPTION,
  SITE_META_LOCALE,
  SITE_META_PAGE_KIND,
  SITE_META_ROBOTS,
} from '@/constants/site-meta'
import { markdownAlternate } from '@/lib/markdown'
import { siteCanonicalOf } from '@/lib/site-canonical'
import { siteCrumbs, siteGraph, siteOrganization, sitePage, siteWebsite } from '@/lib/site-data'
import { sharePicturePath } from '@/lib/site-share-picture'
import type { SiteShareOptions } from '@/types/interfaces/site-meta'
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

const named = (tags: MetaDescriptor[], name: string): boolean =>
  tags.some((tag) => 'name' in tag && tag.name === name)

const twinned = (tags: MetaDescriptor[]): boolean =>
  tags.some((tag) => 'type' in tag && tag.type === MARKDOWN_MIME)

export const withShareMeta = (
  pathname: string,
  tags: MetaDescriptor[],
  options: SiteShareOptions = {},
): MetaDescriptor[] => {
  if (!SITE_URL) return tags
  const path = canonicalPath(pathname)
  const url = `${SITE_URL}${siteCanonicalOf(path)}`
  const image = `${SITE_URL}${options.picture ?? sharePicturePath(path) ?? fillPath(APP_PATHS.BLOG_COVER, { post: BLOG_SLUGS.WHAT_IT_IS })}`
  const title = titleOf(tags)
  const description = descriptionOf(tags)
  const given = options.trail ?? []
  const trail = given.length > 1 ? given : []

  return [
    ...tags,
    ...(named(tags, SITE_META_ROBOTS) ? [] : [{ name: SITE_META_ROBOTS, content: BLOG_ROBOTS }]),
    ...(twinned(tags) ? [] : [markdownAlternate(path)]),
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: BLOG_WEBSITE },
    { property: 'og:site_name', content: PRODUCT_NAME },
    { property: 'og:locale', content: SITE_META_LOCALE },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: String(BLOG_COVER_WIDTH) },
    { property: 'og:image:height', content: String(BLOG_COVER_HEIGHT) },
    { property: 'og:image:alt', content: title },
    { name: 'twitter:card', content: BLOG_CARD },
    { name: 'twitter:site', content: `@${PRODUCT_SOCIAL_HANDLE}` },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    {
      'script:ld+json': siteGraph(
        siteOrganization(),
        siteWebsite(),
        sitePage({
          kind: options.kind ?? SITE_META_PAGE_KIND,
          path,
          title,
          description,
          image,
          crumbed: trail.length > 0,
          modified: options.modified,
          entity: options.entity,
        }),
        ...(trail.length > 0 ? [siteCrumbs(path, trail)] : []),
        ...(options.data ?? []),
      ),
    },
  ]
}

import {
  BLOG_ARTICLE,
  BLOG_CARD,
  BLOG_CARD_PLAIN,
  BLOG_COVER_HEIGHT,
  BLOG_COVER_WIDTH,
  BLOG_DAY_START,
  BLOG_DURATION_PREFIX,
  BLOG_FEED_TYPE,
  BLOG_HIDDEN,
  BLOG_LANGUAGE,
  BLOG_MINUTES_UNIT,
  BLOG_PROFILE,
  BLOG_ROBOTS,
  BLOG_SCHEMA_CONTEXT,
  BLOG_WEBSITE,
} from '@/constants/blog'
import { SITE_META_LOCALE } from '@/constants/site-meta'
import {
  blogAuthorFor,
  blogAuthorPath,
  blogAuthorPhoto,
  blogChanged,
  blogCoverPath,
  blogMinutes,
  blogPostPath,
  blogPosts,
  blogPostsBy,
  blogPostsIn,
  blogPostsTagged,
  blogTagPath,
  blogTagsFor,
  blogTopicFor,
  blogTopicPath,
  blogWords,
} from '@/lib/blog'
import type {
  BlogAuthor,
  BlogGroup,
  BlogMetaInput,
  BlogPost,
  BlogStructuredData,
  BlogTag,
  BlogTopic,
} from '@/types/interfaces/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  PRODUCT_LINKEDIN_URL,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SOCIAL_HANDLE,
  PRODUCT_X_URL,
} from '@repo/api/constants/product-config'
import { markdownAlternate } from '@/lib/markdown'
import { sharePicturePath } from '@/lib/site-share'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_FEEDS, SITE_URL } from '@repo/ui/constants/urls'
import type { MetaDescriptor } from 'react-router'

const absolute = (path: string | null): string | null =>
  path && SITE_URL ? `${SITE_URL}${path}` : null

const named = (path: string, name: string): string => `${SITE_URL}${path}#${name}`

const filled = (entry: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(entry).filter(
      ([, value]) => value !== null && value !== '' && !(Array.isArray(value) && value.length === 0),
    ),
  )

const organization = (): Record<string, unknown> =>
  filled({
    '@type': 'Organization',
    '@id': named(APP_PATHS.HOME, 'organization'),
    name: PRODUCT_NAME,
    url: absolute(APP_PATHS.HOME),
    sameAs: [PRODUCT_REPOSITORY_URL, PRODUCT_X_URL, PRODUCT_LINKEDIN_URL],
  })

const person = (author: BlogAuthor): Record<string, unknown> =>
  filled({
    '@type': 'Person',
    '@id': named(blogAuthorPath(author), 'person'),
    name: author.name,
    url: absolute(blogAuthorPath(author)),
    image: absolute(blogAuthorPhoto(author)),
    jobTitle: author.role?.() ?? null,
    description: author.bio().join(' '),
    worksFor: author.team ? { '@id': named(APP_PATHS.HOME, 'organization') } : null,
    sameAs: author.profiles.map((profile) => profile.href),
  })

const posting = (post: BlogPost): Record<string, unknown> =>
  filled({
    '@type': 'BlogPosting',
    '@id': named(blogPostPath(post), 'post'),
    headline: post.title(),
    description: post.description(),
    datePublished: post.published,
    dateModified: blogChanged(post),
    inLanguage: BLOG_LANGUAGE,
    author: { '@id': named(blogAuthorPath(blogAuthorFor(post)), 'person') },
    publisher: { '@id': named(APP_PATHS.HOME, 'organization') },
    mainEntityOfPage: absolute(blogPostPath(post)),
    url: absolute(blogPostPath(post)),
    image: absolute(blogCoverPath(post)),
    wordCount: blogWords(post),
    timeRequired: `${BLOG_DURATION_PREFIX}${blogMinutes(post)}${BLOG_MINUTES_UNIT}`,
    articleSection: blogTopicFor(post).label(),
    keywords: blogTagsFor(post).map((tag) => tag.label()),
    citation: post.references.map((reference) => reference.url),
  })

const crumbs = (trail: Array<[name: string, path: string]>): Record<string, unknown> => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) =>
    filled({ '@type': 'ListItem', position: index + 1, name, item: absolute(path) }),
  ),
})

const graph = (...entries: Record<string, unknown>[]): BlogStructuredData => ({
  '@context': BLOG_SCHEMA_CONTEXT,
  '@graph': entries,
})

const shared = (given: BlogMetaInput): MetaDescriptor[] => {
  const url = absolute(given.path)
  const image = absolute(given.image)

  return [
    { title: m['homepage.meta.page']({ page: given.title, product: PRODUCT_NAME }) },
    { name: 'description', content: given.description },
    { name: 'robots', content: BLOG_ROBOTS },
    ...(url ? [{ tagName: 'link', rel: 'canonical', href: url }, markdownAlternate(given.path)] : []),
    ...(SITE_FEEDS
      ? [
          {
            tagName: 'link',
            rel: 'alternate',
            type: BLOG_FEED_TYPE,
            title: m['blog.feedTitle']({ product: PRODUCT_NAME }),
            href: APP_PATHS.BLOG_FEED,
          },
        ]
      : []),
    { property: 'og:type', content: given.kind },
    { property: 'og:site_name', content: PRODUCT_NAME },
    { property: 'og:locale', content: SITE_META_LOCALE },
    { property: 'og:title', content: given.title },
    { property: 'og:description', content: given.description },
    ...(url ? [{ property: 'og:url', content: url }] : []),
    ...(image
      ? [
          { property: 'og:image', content: image },
          { property: 'og:image:width', content: String(BLOG_COVER_WIDTH) },
          { property: 'og:image:height', content: String(BLOG_COVER_HEIGHT) },
          { property: 'og:image:alt', content: given.title },
          { name: 'twitter:image', content: image },
        ]
      : []),
    { name: 'twitter:card', content: image ? BLOG_CARD : BLOG_CARD_PLAIN },
    { name: 'twitter:site', content: `@${PRODUCT_SOCIAL_HANDLE}` },
    { name: 'twitter:title', content: given.title },
    { name: 'twitter:description', content: given.description },
    { 'script:ld+json': given.data },
  ]
}

export const blogMissingMeta = (): MetaDescriptor[] => [{ title: PRODUCT_NAME }, BLOG_HIDDEN]

export const blogCoverSheetMeta = (): MetaDescriptor[] => [
  { title: m['homepage.meta.page']({ page: m['blog.covers.sheetTitle'](), product: PRODUCT_NAME }) },
  BLOG_HIDDEN,
]

export const blogIndexMeta = (): MetaDescriptor[] =>
  shared({
    title: m['blog.label'](),
    description: m['blog.metaLine']({ product: PRODUCT_NAME }),
    path: APP_PATHS.BLOG,
    kind: BLOG_WEBSITE,
    image: sharePicturePath(APP_PATHS.BLOG),
    data: graph(
      organization(),
      filled({
        '@type': 'Blog',
        '@id': named(APP_PATHS.BLOG, 'blog'),
        name: m['blog.feedTitle']({ product: PRODUCT_NAME }),
        description: m['blog.metaLine']({ product: PRODUCT_NAME }),
        url: absolute(APP_PATHS.BLOG),
        inLanguage: BLOG_LANGUAGE,
        publisher: { '@id': named(APP_PATHS.HOME, 'organization') },
        blogPost: blogPosts().map((post) => ({ '@id': named(blogPostPath(post), 'post') })),
      }),
      ...blogPosts().map(posting),
    ),
  })

const groupMeta = (group: BlogGroup, path: string, posts: BlogPost[]): MetaDescriptor[] =>
  shared({
    title: group.title(),
    description: group.line(),
    path,
    kind: BLOG_WEBSITE,
    image: sharePicturePath(path),
    data: graph(
      organization(),
      filled({
        '@type': 'CollectionPage',
        '@id': named(path, 'posts'),
        name: group.title(),
        description: group.line(),
        url: absolute(path),
        inLanguage: BLOG_LANGUAGE,
        isPartOf: { '@id': named(APP_PATHS.BLOG, 'blog') },
        publisher: { '@id': named(APP_PATHS.HOME, 'organization') },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.length,
          itemListElement: posts.map((post, index) =>
            filled({
              '@type': 'ListItem',
              position: index + 1,
              name: post.title(),
              url: absolute(blogPostPath(post)),
            }),
          ),
        },
      }),
      crumbs([
        [m['blog.label'](), APP_PATHS.BLOG],
        [group.label(), path],
      ]),
    ),
  })

export const blogTopicMeta = (topic: BlogTopic | null): MetaDescriptor[] =>
  topic ? groupMeta(topic, blogTopicPath(topic), blogPostsIn(topic)) : blogMissingMeta()

export const blogTagMeta = (tag: BlogTag | null): MetaDescriptor[] =>
  tag ? groupMeta(tag, blogTagPath(tag), blogPostsTagged(tag)) : blogMissingMeta()

export const blogPostMeta = (post: BlogPost | null): MetaDescriptor[] => {
  if (!post) return blogMissingMeta()
  const author = blogAuthorFor(post)
  const topic = blogTopicFor(post)

  return [
    ...shared({
      title: post.title(),
      description: post.description(),
      path: blogPostPath(post),
      kind: BLOG_ARTICLE,
      image: blogCoverPath(post),
      data: graph(
        organization(),
        person(author),
        posting(post),
        crumbs([
          [m['blog.label'](), APP_PATHS.BLOG],
          [topic.label(), blogTopicPath(topic)],
          [post.title(), blogPostPath(post)],
        ]),
      ),
    }),
    { property: 'article:published_time', content: `${post.published}${BLOG_DAY_START}` },
    { property: 'article:modified_time', content: `${blogChanged(post)}${BLOG_DAY_START}` },
    { property: 'article:author', content: author.name },
    { property: 'article:section', content: topic.label() },
    ...blogTagsFor(post).map((tag) => ({ property: 'article:tag', content: tag.label() })),
  ]
}

export const blogAuthorMeta = (author: BlogAuthor | null): MetaDescriptor[] => {
  if (!author) return blogMissingMeta()

  return shared({
    title: m['blog.authorTitle']({ name: author.name }),
    description: author.bio().join(' '),
    path: blogAuthorPath(author),
    kind: BLOG_PROFILE,
    image: null,
    data: graph(
      organization(),
      filled({
        '@type': 'ProfilePage',
        '@id': named(blogAuthorPath(author), 'profile'),
        url: absolute(blogAuthorPath(author)),
        mainEntity: { '@id': named(blogAuthorPath(author), 'person') },
        hasPart: blogPostsBy(author).map((post) => ({ '@id': named(blogPostPath(post), 'post') })),
      }),
      person(author),
      ...blogPostsBy(author).map(posting),
      crumbs([
        [m['blog.label'](), APP_PATHS.BLOG],
        [author.name, blogAuthorPath(author)],
      ]),
    ),
  })
}

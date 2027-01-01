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
  BLOG_WEBSITE,
} from '@/constants/blog'
import { SITE_META_LOCALE } from '@/constants/site-meta'
import {
  blogAuthorFor,
  blogAuthorPath,
  blogAuthorPhoto,
  blogAuthors,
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
} from '@/lib/blog'
import type {
  BlogAuthor,
  BlogGroup,
  BlogMetaInput,
  BlogPostHead,
  BlogTag,
  BlogTopic,
} from '@/types/interfaces/blog'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME, PRODUCT_SOCIAL_HANDLE } from '@repo/api/constants/product-config'
import { markdownAlternate } from '@/lib/markdown'
import {
  siteAbsolute,
  siteCrumbs,
  siteFilled,
  siteGraph,
  siteNamed,
  siteOrganization,
  siteWebsite,
} from '@/lib/site-data'
import { siteDescriptionWithin } from '@/lib/site-description'
import { sharePicturePath } from '@/lib/site-share-picture'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_FEEDS } from '@repo/ui/constants/urls'
import type { MetaDescriptor } from 'react-router'

const blog = (): Record<string, unknown> =>
  siteFilled({
    '@type': 'Blog',
    '@id': siteNamed(APP_PATHS.BLOG, 'blog'),
    name: m['blog.feedTitle']({ product: PRODUCT_NAME }),
    description: m['blog.metaLine']({ product: PRODUCT_NAME }),
    url: siteAbsolute(APP_PATHS.BLOG),
    inLanguage: BLOG_LANGUAGE,
    isPartOf: { '@id': siteNamed(APP_PATHS.HOME, 'website') },
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
  })

const person = (author: BlogAuthor): Record<string, unknown> =>
  siteFilled({
    '@type': 'Person',
    '@id': siteNamed(blogAuthorPath(author), 'person'),
    name: author.name,
    url: siteAbsolute(blogAuthorPath(author)),
    image: siteAbsolute(blogAuthorPhoto(author)),
    jobTitle: author.role?.() ?? null,
    description: author.bio().join(' '),
    worksFor: author.team ? { '@id': siteNamed(APP_PATHS.HOME, 'organization') } : null,
    sameAs: author.profiles.map((profile) => profile.href),
  })

const posting = (post: BlogPostHead): Record<string, unknown> =>
  siteFilled({
    '@type': 'BlogPosting',
    '@id': siteNamed(blogPostPath(post), 'post'),
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: blogChanged(post),
    inLanguage: BLOG_LANGUAGE,
    author: { '@id': siteNamed(blogAuthorPath(blogAuthorFor(post)), 'person') },
    publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
    mainEntityOfPage: siteAbsolute(blogPostPath(post)),
    isPartOf: { '@id': siteNamed(APP_PATHS.BLOG, 'blog') },
    isAccessibleForFree: true,
    url: siteAbsolute(blogPostPath(post)),
    image: siteAbsolute(blogCoverPath(post)),
    wordCount: post.words,
    timeRequired: `${BLOG_DURATION_PREFIX}${blogMinutes(post)}${BLOG_MINUTES_UNIT}`,
    articleSection: blogTopicFor(post).label(),
    keywords: blogTagsFor(post).map((tag) => tag.label()),
    citation: post.sources,
  })

const shared = (given: BlogMetaInput): MetaDescriptor[] => {
  const url = siteAbsolute(given.path)
  const image = siteAbsolute(given.image)

  return [
    {
      title: m['homepage.meta.page']({
        page: given.searchTitle ?? given.title,
        product: PRODUCT_NAME,
      }),
    },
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
    title: m['blog.metaTitle'](),
    description: m['blog.metaLine']({ product: PRODUCT_NAME }),
    path: APP_PATHS.BLOG,
    kind: BLOG_WEBSITE,
    image: sharePicturePath(APP_PATHS.BLOG),
    data: siteGraph(
      siteOrganization(),
      siteWebsite(),
      {
        ...blog(),
        blogPost: blogPosts().map((post) => ({ '@id': siteNamed(blogPostPath(post), 'post') })),
      },
      ...blogAuthors().map(person),
      ...blogPosts().map(posting),
    ),
  })

const groupMeta = (group: BlogGroup, path: string, posts: BlogPostHead[]): MetaDescriptor[] =>
  shared({
    title: group.title(),
    description: group.line(),
    path,
    kind: BLOG_WEBSITE,
    image: sharePicturePath(path),
    data: siteGraph(
      siteOrganization(),
      siteWebsite(),
      blog(),
      siteFilled({
        '@type': 'CollectionPage',
        '@id': siteNamed(path, 'posts'),
        name: group.title(),
        description: group.line(),
        url: siteAbsolute(path),
        inLanguage: BLOG_LANGUAGE,
        isPartOf: { '@id': siteNamed(APP_PATHS.BLOG, 'blog') },
        publisher: { '@id': siteNamed(APP_PATHS.HOME, 'organization') },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.length,
          itemListElement: posts.map((post, index) =>
            siteFilled({
              '@type': 'ListItem',
              position: index + 1,
              name: post.title,
              url: siteAbsolute(blogPostPath(post)),
            }),
          ),
        },
      }),
      siteCrumbs(path, [
        { name: m['blog.label'](), path: APP_PATHS.BLOG },
        { name: group.label(), path },
      ]),
    ),
  })

export const blogTopicMeta = (topic: BlogTopic | null): MetaDescriptor[] =>
  topic ? groupMeta(topic, blogTopicPath(topic), blogPostsIn(topic)) : blogMissingMeta()

export const blogTagMeta = (tag: BlogTag | null): MetaDescriptor[] =>
  tag ? groupMeta(tag, blogTagPath(tag), blogPostsTagged(tag)) : blogMissingMeta()

export const blogPostMeta = (post: BlogPostHead | null): MetaDescriptor[] => {
  if (!post) return blogMissingMeta()
  const author = blogAuthorFor(post)
  const topic = blogTopicFor(post)

  return [
    ...shared({
      title: post.title,
      searchTitle: post.searchTitle,
      description: post.description,
      path: blogPostPath(post),
      kind: BLOG_ARTICLE,
      image: blogCoverPath(post),
      data: siteGraph(
        siteOrganization(),
        siteWebsite(),
        blog(),
        person(author),
        posting(post),
        siteCrumbs(blogPostPath(post), [
          { name: m['blog.label'](), path: APP_PATHS.BLOG },
          { name: topic.label(), path: blogTopicPath(topic) },
          { name: post.title, path: blogPostPath(post) },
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
    description: siteDescriptionWithin(
      [
        ...author.bio(),
        m['blog.authorLine']({ name: author.name, count: blogPostsBy(author).length }),
      ].join(' '),
    ),
    path: blogAuthorPath(author),
    kind: BLOG_PROFILE,
    image: sharePicturePath(blogAuthorPath(author)),
    data: siteGraph(
      siteOrganization(),
      siteWebsite(),
      blog(),
      siteFilled({
        '@type': 'ProfilePage',
        '@id': siteNamed(blogAuthorPath(author), 'profile'),
        name: author.name,
        url: siteAbsolute(blogAuthorPath(author)),
        mainEntity: { '@id': siteNamed(blogAuthorPath(author), 'person') },
        hasPart: blogPostsBy(author).map((post) => ({ '@id': siteNamed(blogPostPath(post), 'post') })),
      }),
      person(author),
      ...blogPostsBy(author).map(posting),
      siteCrumbs(blogAuthorPath(author), [
        { name: m['blog.label'](), path: APP_PATHS.BLOG },
        { name: author.name, path: blogAuthorPath(author) },
      ]),
    ),
  })
}

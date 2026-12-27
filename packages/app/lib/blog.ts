import {
  BLOG_COVER_LARGE_SCALE,
  BLOG_COVER_WIDTH,
  BLOG_DATE_FORMAT,
  BLOG_DAY_START,
  BLOG_NEAR_POSTS,
  BLOG_WORDS_PER_MINUTE,
} from '@/constants/blog'
import { BLOG_AUTHORS } from '@/constants/blog-authors'
import {
  BLOG_COVER_SEED_SPAN,
  BLOG_COVER_SEED_STEP,
  BLOG_COVER_WIDTH_UNIT,
} from '@/constants/blog-covers'
import { BLOG_HEADS } from '@/constants/blog-heads.generated'
import { BLOG_TAGS } from '@/constants/blog-tags'
import { BLOG_TOPICS } from '@/constants/blog-topics'
import type {
  BlogAuthor,
  BlogPost,
  BlogPostFacts,
  BlogPostHead,
  BlogTag,
  BlogTopic,
} from '@/types/interfaces/blog'
import type { DocsAnchor } from '@/types/interfaces/docs'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { getLocale } from '@repo/messages/paraglide/runtime'
import type { ChoiceLink } from '@repo/ui/types/interfaces/ui'

export const blogPosts = (): BlogPostHead[] => BLOG_HEADS

export const blogPostOf = (slug: string | undefined): BlogPostHead | null =>
  BLOG_HEADS.find((post) => post.slug === slug) ?? null

export const blogAuthors = (): BlogAuthor[] => Object.values(BLOG_AUTHORS)

export const blogAuthorOf = (id: string | undefined): BlogAuthor | null =>
  blogAuthors().find((author) => author.id === id) ?? null

export const blogAuthorFor = (post: BlogPostFacts): BlogAuthor => BLOG_AUTHORS[post.author]

export const blogPostsBy = (author: BlogAuthor): BlogPostHead[] =>
  blogPosts().filter((post) => post.author === author.id)

export const blogTopics = (): BlogTopic[] => Object.values(BLOG_TOPICS)

export const blogTopicOf = (id: string | undefined): BlogTopic | null =>
  blogTopics().find((topic) => topic.id === id) ?? null

export const blogTopicFor = (post: BlogPostFacts): BlogTopic => BLOG_TOPICS[post.topics[0]]

export const blogTopicsFor = (post: BlogPostFacts): BlogTopic[] =>
  post.topics.map((topic) => BLOG_TOPICS[topic])

export const blogPostsIn = (topic: BlogTopic): BlogPostHead[] =>
  blogPosts().filter((post) => post.topics.includes(topic.id))

export const blogTopicPath = (topic: BlogTopic): string =>
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: topic.id })

export const blogTags = (): BlogTag[] => Object.values(BLOG_TAGS)

export const blogTagOf = (id: string | undefined): BlogTag | null =>
  blogTags().find((tag) => tag.id === id) ?? null

export const blogTagsFor = (post: BlogPostFacts): BlogTag[] => post.tags.map((tag) => BLOG_TAGS[tag])

export const blogPostsTagged = (tag: BlogTag): BlogPostHead[] =>
  blogPosts().filter((post) => post.tags.includes(tag.id))

export const blogTagPath = (tag: BlogTag): string => fillPath(APP_PATHS.BLOG_TAG, { tag: tag.id })

export const blogTopicLinks = (topics: BlogTopic[]): ChoiceLink[] =>
  topics.map((topic) => ({
    value: topic.id,
    label: topic.label(),
    href: blogTopicPath(topic),
    icon: topic.icon,
  }))

export const blogTagLinks = (tags: BlogTag[]): ChoiceLink[] =>
  tags.map((tag) => ({ value: tag.id, label: tag.label(), href: blogTagPath(tag) }))

const blogCloseness = (post: BlogPostFacts, other: BlogPostFacts): number =>
  blogTagsFor(other).filter((tag) => post.tags.includes(tag.id)).length +
  blogTopicsFor(other).filter((topic) => post.topics.includes(topic.id)).length

export const blogPostsNear = (post: BlogPostFacts): BlogPostHead[] =>
  blogPosts()
    .filter((other) => other.slug !== post.slug)
    .sort((first, second) => blogCloseness(post, second) - blogCloseness(post, first))
    .slice(0, BLOG_NEAR_POSTS)

export const blogPostPath = (post: BlogPostFacts): string =>
  fillPath(APP_PATHS.BLOG_POST, { post: post.slug })

export const blogAuthorPath = (author: BlogAuthor): string =>
  fillPath(APP_PATHS.BLOG_AUTHOR, { author: author.id })

export const blogAuthorPhoto = (author: BlogAuthor): string | null =>
  author.photo ? fillPath(APP_PATHS.BLOG_AUTHOR_PHOTO, { author: author.id }) : null

export const blogCoverPath = (post: BlogPostFacts): string =>
  fillPath(APP_PATHS.BLOG_COVER, { post: post.slug })

export const blogCoverLargePath = (post: BlogPostFacts): string =>
  fillPath(APP_PATHS.BLOG_COVER_LARGE, { post: post.slug })

export const blogCoverSources = (post: BlogPostFacts): string =>
  [
    `${blogCoverPath(post)} ${BLOG_COVER_WIDTH}${BLOG_COVER_WIDTH_UNIT}`,
    `${blogCoverLargePath(post)} ${BLOG_COVER_WIDTH * BLOG_COVER_LARGE_SCALE}${BLOG_COVER_WIDTH_UNIT}`,
  ].join(', ')

export const blogCoverSeed = (post: BlogPostFacts): number =>
  [...post.slug].reduce(
    (seed, letter) => (seed * BLOG_COVER_SEED_STEP + letter.charCodeAt(0)) % BLOG_COVER_SEED_SPAN,
    post.slug.length,
  )

export const blogChanged = (post: BlogPostFacts): string => post.updated ?? post.published

export const blogDate = (day: string): string =>
  new Intl.DateTimeFormat(getLocale(), BLOG_DATE_FORMAT).format(new Date(`${day}${BLOG_DAY_START}`))

export const blogMinutes = (post: BlogPostHead): number =>
  Math.max(1, Math.ceil(post.words / BLOG_WORDS_PER_MINUTE))

export const blogAnchors = (post: BlogPost): DocsAnchor[] =>
  post.sections().map((section) => ({ id: section.id, label: section.title }))

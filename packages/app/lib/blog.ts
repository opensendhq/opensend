import {
  BLOG_COVER_LARGE_SCALE,
  BLOG_COVER_WIDTH,
  BLOG_DATE_FORMAT,
  BLOG_DAY_START,
  BLOG_NEAR_POSTS,
  BLOG_TEXT_TAGS,
  BLOG_WORD_SPLIT,
  BLOG_WORDS_PER_MINUTE,
} from '@/constants/blog'
import { BLOG_AUTHORS } from '@/constants/blog-authors'
import {
  BLOG_COVER_SEED_SPAN,
  BLOG_COVER_SEED_STEP,
  BLOG_COVER_WIDTH_UNIT,
} from '@/constants/blog-covers'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { BLOG_TAGS } from '@/constants/blog-tags'
import { BLOG_TOPICS } from '@/constants/blog-topics'
import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { docsTallyText } from '@/lib/docs-tally'
import type { BlogAuthor, BlogPost, BlogTag, BlogTopic } from '@/types/interfaces/blog'
import type { DocsAnchor } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { getLocale } from '@repo/messages/paraglide/runtime'
import type { ChoiceLink } from '@repo/ui/types/interfaces/ui'

export const blogPosts = (): BlogPost[] =>
  [...BLOG_POSTS].sort((first, second) => second.published.localeCompare(first.published))

export const blogPostOf = (slug: string | undefined): BlogPost | null =>
  BLOG_POSTS.find((post) => post.slug === slug) ?? null

export const blogAuthors = (): BlogAuthor[] => Object.values(BLOG_AUTHORS)

export const blogAuthorOf = (id: string | undefined): BlogAuthor | null =>
  blogAuthors().find((author) => author.id === id) ?? null

export const blogAuthorFor = (post: BlogPost): BlogAuthor => BLOG_AUTHORS[post.author]

export const blogPostsBy = (author: BlogAuthor): BlogPost[] =>
  blogPosts().filter((post) => post.author === author.id)

export const blogTopics = (): BlogTopic[] => Object.values(BLOG_TOPICS)

export const blogTopicOf = (id: string | undefined): BlogTopic | null =>
  blogTopics().find((topic) => topic.id === id) ?? null

export const blogTopicFor = (post: BlogPost): BlogTopic => BLOG_TOPICS[post.topics[0]]

export const blogTopicsFor = (post: BlogPost): BlogTopic[] =>
  post.topics.map((topic) => BLOG_TOPICS[topic])

export const blogPostsIn = (topic: BlogTopic): BlogPost[] =>
  blogPosts().filter((post) => post.topics.includes(topic.id))

export const blogTopicPath = (topic: BlogTopic): string =>
  fillPath(APP_PATHS.BLOG_TOPIC, { topic: topic.id })

export const blogTags = (): BlogTag[] => Object.values(BLOG_TAGS)

export const blogTagOf = (id: string | undefined): BlogTag | null =>
  blogTags().find((tag) => tag.id === id) ?? null

export const blogTagsFor = (post: BlogPost): BlogTag[] => post.tags.map((tag) => BLOG_TAGS[tag])

export const blogPostsTagged = (tag: BlogTag): BlogPost[] =>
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

const blogCloseness = (post: BlogPost, other: BlogPost): number =>
  blogTagsFor(other).filter((tag) => post.tags.includes(tag.id)).length +
  blogTopicsFor(other).filter((topic) => post.topics.includes(topic.id)).length

export const blogPostsNear = (post: BlogPost): BlogPost[] =>
  blogPosts()
    .filter((other) => other.slug !== post.slug)
    .sort((first, second) => blogCloseness(post, second) - blogCloseness(post, first))
    .slice(0, BLOG_NEAR_POSTS)

export const blogPostPath = (post: BlogPost): string =>
  fillPath(APP_PATHS.BLOG_POST, { post: post.slug })

export const blogAuthorPath = (author: BlogAuthor): string =>
  fillPath(APP_PATHS.BLOG_AUTHOR, { author: author.id })

export const blogAuthorPhoto = (author: BlogAuthor): string | null =>
  author.photo ? fillPath(APP_PATHS.BLOG_AUTHOR_PHOTO, { author: author.id }) : null

export const blogCoverPath = (post: BlogPost): string =>
  fillPath(APP_PATHS.BLOG_COVER, { post: post.slug })

export const blogCoverLargePath = (post: BlogPost): string =>
  fillPath(APP_PATHS.BLOG_COVER_LARGE, { post: post.slug })

export const blogCoverSources = (post: BlogPost): string =>
  [
    `${blogCoverPath(post)} ${BLOG_COVER_WIDTH}${BLOG_COVER_WIDTH_UNIT}`,
    `${blogCoverLargePath(post)} ${BLOG_COVER_WIDTH * BLOG_COVER_LARGE_SCALE}${BLOG_COVER_WIDTH_UNIT}`,
  ].join(', ')

export const blogCoverSeed = (post: BlogPost): number =>
  [...post.slug].reduce(
    (seed, letter) => (seed * BLOG_COVER_SEED_STEP + letter.charCodeAt(0)) % BLOG_COVER_SEED_SPAN,
    post.slug.length,
  )

export const blogChanged = (post: BlogPost): string => post.updated ?? post.published

export const blogDate = (day: string): string =>
  new Intl.DateTimeFormat(getLocale(), BLOG_DATE_FORMAT).format(new Date(`${day}${BLOG_DAY_START}`))

const textOf = (block: DocsBlock): string[] => {
  if (block.kind === DOCS_BLOCK_KINDS.TEXT || block.kind === DOCS_BLOCK_KINDS.NOTE) {
    return [block.text]
  }
  if (block.kind === DOCS_BLOCK_KINDS.LIST || block.kind === DOCS_BLOCK_KINDS.STEPS) {
    return block.items
  }
  if (block.kind === DOCS_BLOCK_KINDS.TABLE) return [...block.head, ...block.rows.flat()]
  if (block.kind === DOCS_BLOCK_KINDS.TALLY) return docsTallyText(block)
  if (block.kind === DOCS_BLOCK_KINDS.WALKTHROUGH) {
    return block.steps.flatMap((step) => [step.title, step.text])
  }
  return []
}

export const blogCopy = (post: BlogPost): string[] => [
  post.title(),
  post.description(),
  blogTopicFor(post).label(),
  ...post.tldr(),
  ...post.sections().flatMap((section) => [section.title, ...section.blocks.flatMap(textOf)]),
]

export const blogWords = (post: BlogPost): number =>
  blogCopy(post)
    .join(' ')
    .replace(BLOG_TEXT_TAGS, '')
    .split(BLOG_WORD_SPLIT)
    .filter(Boolean).length

export const blogMinutes = (post: BlogPost): number =>
  Math.max(1, Math.ceil(blogWords(post) / BLOG_WORDS_PER_MINUTE))

export const blogAnchors = (post: BlogPost): DocsAnchor[] =>
  post.sections().map((section) => ({ id: section.id, label: section.title }))

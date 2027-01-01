import { BLOG_TEXT_TAGS, BLOG_WORD_SPLIT } from '@/constants/blog'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { BLOG_TOPICS } from '@/constants/blog-topics'
import { DOCS_BLOCK_KINDS } from '@/constants/docs'
import { BLOG_HEADS_HEAD } from '@/constants/scripts'
import { docsTallyText } from '@/lib/docs-tally'
import type { BlogPost, BlogPostHead } from '@/types/interfaces/blog'
import type { DocsBlock } from '@/types/types/docs'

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
  BLOG_TOPICS[post.topics[0]].label(),
  ...post.tldr(),
  ...post.sections().flatMap((section) => [section.title, ...section.blocks.flatMap(textOf)]),
]

const wordsOf = (post: BlogPost): number =>
  blogCopy(post)
    .join(' ')
    .replace(BLOG_TEXT_TAGS, '')
    .split(BLOG_WORD_SPLIT)
    .filter(Boolean).length

export const blogHeadOf = (post: BlogPost): BlogPostHead => ({
  slug: post.slug,
  title: post.title(),
  searchTitle: post.searchTitle?.(),
  description: post.description(),
  published: post.published,
  updated: post.updated,
  author: post.author,
  topics: post.topics,
  tags: post.tags,
  words: wordsOf(post),
  sources: post.references.map((reference) => reference.url),
})

export const blogHeadsSource = (): string => {
  const heads = BLOG_POSTS.map(blogHeadOf).sort((first, second) =>
    second.published.localeCompare(first.published),
  )
  return `${BLOG_HEADS_HEAD}${JSON.stringify(heads, null, 2)}\n`
}

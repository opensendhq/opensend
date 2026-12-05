import { DOCS_MARKDOWN_GAP } from '@/constants/docs'
import { DOCS_LINKS } from '@/constants/docs-nav'
import { blogAuthorFor, blogDate } from '@/lib/blog'
import { docsLinked, docsSectionsMarkdown } from '@/lib/docs-markdown'
import type { BlogPost } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'

export const blogPostMarkdown = (post: BlogPost, origin: string): string => {
  const links = { ...DOCS_LINKS, ...post.links }
  const author = blogAuthorFor(post)

  return [
    `# ${post.title()}`,
    post.description(),
    `${m['blog.writtenBy']()} ${author.name}. ${m['blog.published']({ date: blogDate(post.published) })}.`,
    `## ${m['blog.tldr']()}`,
    post
      .tldr()
      .map((point) => `- ${docsLinked(point, origin, links)}`)
      .join('\n'),
    docsSectionsMarkdown(post.sections(), origin, links),
    ...(post.references.length > 0
      ? [
          `## ${m['blog.references']()}`,
          post.references
            .map((reference) => `- [${reference.title}](${reference.url}), ${reference.publisher}`)
            .join('\n'),
        ]
      : []),
  ]
    .filter((part) => part !== '')
    .join(DOCS_MARKDOWN_GAP)
}

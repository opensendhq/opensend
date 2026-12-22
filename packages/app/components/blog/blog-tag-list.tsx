import { blogTagLinks, blogTagsFor } from '@/lib/blog'
import type { BlogTagListProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceLinks } from '@repo/ui/components/choice-links'

export function BlogTagList({ post }: BlogTagListProps) {
  return (
    <ChoiceLinks
      aria-label={m['blog.tagsLabel']()}
      rel="tag"
      items={blogTagLinks(blogTagsFor(post))}
    />
  )
}

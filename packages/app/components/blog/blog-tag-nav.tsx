import { ChoiceLinks } from '@repo/ui/components/choice-links'
import type { BlogTagNavProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { blogTagLinks, blogTags } from '@/lib/blog'

export function BlogTagNav({ className }: BlogTagNavProps) {
  return (
    <ChoiceLinks
      title={m['blog.tagsLabel']()}
      items={blogTagLinks(blogTags())}
      className={className}
    />
  )
}

import { BLOG_ALL_TOPICS } from '@/constants/blog'
import { blogTopicLinks, blogTopics } from '@/lib/blog'
import type { BlogTopicNavProps } from '@/types/interfaces/blog'
import { Newspaper } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceLinks } from '@repo/ui/components/choice-links'

export function BlogTopicNav({ topic }: BlogTopicNavProps) {
  return (
    <ChoiceLinks
      title={m['blog.topicsLabel']()}
      items={[
        {
          value: BLOG_ALL_TOPICS,
          label: m['blog.posts'](),
          href: APP_PATHS.BLOG,
          icon: Newspaper,
        },
        ...blogTopicLinks(blogTopics()),
      ]}
      value={topic?.id ?? BLOG_ALL_TOPICS}
      listClassName="gap-2 lg:flex-col lg:items-start"
    />
  )
}

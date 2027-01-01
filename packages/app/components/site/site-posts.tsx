import { SiteLinkCells } from '@/components/site/site-link-cells'
import { BLOG_TAGS } from '@/constants/blog-tags'
import { blogPostPath, blogPostsTagged, blogTagPath, blogTopicFor } from '@/lib/blog'
import type { SitePostsProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { MoreLink } from '@repo/ui/components/more-link'

export function SitePosts({ tag }: SitePostsProps) {
  const group = BLOG_TAGS[tag]

  return (
    <SiteLinkCells
      heading={m['blog.from']()}
      cells={blogPostsTagged(group).map((post) => ({
        id: post.slug,
        to: blogPostPath(post),
        title: post.title,
        lede: post.description,
        icon: blogTopicFor(post).icon,
      }))}
    >
      <MoreLink to={blogTagPath(group)}>{m['blog.allOn']({ name: group.label() })}</MoreLink>
    </SiteLinkCells>
  )
}

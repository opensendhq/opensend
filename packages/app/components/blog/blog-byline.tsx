import { BlogAuthorLinks } from '@/components/blog/blog-author-links'
import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BlogMeta } from '@/components/blog/blog-meta'
import { BLOG_AUTHOR_NAME_CLASS } from '@/constants/blog'
import { blogAuthorFor, blogAuthorPath, blogDate, blogMinutes } from '@/lib/blog'
import type { BlogBylineProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function BlogByline({ post, className }: BlogBylineProps) {
  const author = blogAuthorFor(post)

  return (
    <div className={cn('flex flex-wrap items-center gap-x-6 gap-y-4', className)}>
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to={blogAuthorPath(author)}
          rel="author"
          className="group focus-visible:ring-ring flex min-w-0 items-center gap-3 rounded-sm no-underline outline-none focus-visible:ring-2"
        >
          <BlogAuthorPhoto author={author} className="size-10" />
          <span className="min-w-0">
            <span className={BLOG_AUTHOR_NAME_CLASS}>{author.name}</span>
            {author.role ? (
              <span className="text-muted-foreground block text-[13px] leading-5">
                {author.role()}
              </span>
            ) : null}
          </span>
        </Link>
        <BlogAuthorLinks author={author} />
      </div>
      <BlogMeta>
        <time dateTime={post.published}>
          {m['blog.published']({ date: blogDate(post.published) })}
        </time>
        {m['blog.minutes']({ count: blogMinutes(post) })}
      </BlogMeta>
    </div>
  )
}

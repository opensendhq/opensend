import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BLOG_AUTHOR_NAME_CLASS } from '@/constants/blog'
import { blogAuthorFor, blogAuthorPath, blogDate, blogMinutes, blogUpdated } from '@/lib/blog'
import type { BlogPostAuthorProps } from '@/types/interfaces/blog'
import { ArrowsClockwise, Clock } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function BlogPostAuthor({ post }: BlogPostAuthorProps) {
  const author = blogAuthorFor(post)
  const updated = blogUpdated(post)

  return (
    <div className="text-muted-foreground grid gap-3 text-[13px] leading-5">
      <div className="group relative flex items-center gap-3">
        <BlogAuthorPhoto author={author} className="size-10" />
        <div className="min-w-0">
          <Link
            to={blogAuthorPath(author)}
            rel="author"
            className={cn(
              BLOG_AUTHOR_NAME_CLASS,
              'focus-visible:after:ring-ring outline-none after:absolute after:inset-0 after:rounded-sm focus-visible:after:ring-2',
            )}
          >
            {author.name}
          </Link>
          {author.role ? <p>{author.role()}</p> : null}
          <time dateTime={post.published} className="mt-0.5 block">
            {m['blog.published']({ date: blogDate(post.published) })}
          </time>
        </div>
      </div>
      <p className="flex items-center gap-2.5">
        <Clock aria-hidden className="size-4 shrink-0" />
        {m['blog.minutes']({ count: blogMinutes(post) })}
      </p>
      {updated ? (
        <p className="flex items-center gap-2.5">
          <ArrowsClockwise aria-hidden className="size-4 shrink-0" />
          <time dateTime={updated}>{m['blog.updated']({ date: blogDate(updated) })}</time>
        </p>
      ) : null}
    </div>
  )
}

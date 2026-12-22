import { BlogAuthorLinks } from '@/components/blog/blog-author-links'
import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BLOG_AUTHOR_NAME_CLASS } from '@/constants/blog'
import { blogAuthorFor, blogAuthorPath, blogDate, blogMinutes } from '@/lib/blog'
import type { BlogPostAuthorProps } from '@/types/interfaces/blog'
import { CalendarBlank, Clock } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Link } from 'react-router'

export function BlogPostAuthor({ post }: BlogPostAuthorProps) {
  const author = blogAuthorFor(post)

  return (
    <div className="text-muted-foreground grid gap-5 text-[13px] leading-5">
      <div className="flex items-start gap-3">
        <BlogAuthorPhoto author={author} className="size-10" />
        <div className="min-w-0">
          <Link
            to={blogAuthorPath(author)}
            rel="author"
            className="group focus-visible:ring-ring block rounded-sm no-underline outline-none focus-visible:ring-2"
          >
            <span className={BLOG_AUTHOR_NAME_CLASS}>{author.name}</span>
          </Link>
          {author.role ? <p>{author.role()}</p> : null}
          <BlogAuthorLinks author={author} className="-ml-2" />
        </div>
      </div>
      <div className="grid gap-2.5">
        <p className="flex items-center gap-2.5">
          <CalendarBlank aria-hidden className="size-4 shrink-0" />
          <time dateTime={post.published}>
            {m['blog.published']({ date: blogDate(post.published) })}
          </time>
        </p>
        <p className="flex items-center gap-2.5">
          <Clock aria-hidden className="size-4 shrink-0" />
          {m['blog.minutes']({ count: blogMinutes(post) })}
        </p>
      </div>
    </div>
  )
}

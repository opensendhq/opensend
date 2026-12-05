import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BLOG_META_CLASS } from '@/constants/blog'
import { blogAuthorFor, blogAuthorPath, blogDate, blogMinutes } from '@/lib/blog'
import type { BlogBylineProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function BlogByline({ post, className }: BlogBylineProps) {
  const author = blogAuthorFor(post)

  return (
    <div className={cn('flex flex-wrap items-center gap-x-6 gap-y-4', className)}>
      <Link
        to={blogAuthorPath(author)}
        rel="author"
        className="group focus-visible:ring-ring flex min-w-0 items-center gap-3 rounded-sm no-underline outline-none focus-visible:ring-2"
      >
        <BlogAuthorPhoto author={author} className="size-10" />
        <span className="min-w-0">
          <span className="text-foreground decoration-border group-hover:decoration-foreground block text-sm font-medium underline underline-offset-4 transition-hover">
            {author.name}
          </span>
          {author.role ? (
            <span className="text-muted-foreground block text-[13px] leading-5">
              {author.role()}
            </span>
          ) : null}
        </span>
      </Link>
      <p className={BLOG_META_CLASS}>
        <time dateTime={post.published}>
          {m['blog.published']({ date: blogDate(post.published) })}
        </time>
        {post.updated && post.updated !== post.published ? (
          <>
            <span aria-hidden>·</span>
            <time dateTime={post.updated}>{m['blog.updated']({ date: blogDate(post.updated) })}</time>
          </>
        ) : null}
        <span aria-hidden>·</span>
        <span>{m['blog.minutes']({ count: blogMinutes(post) })}</span>
      </p>
    </div>
  )
}

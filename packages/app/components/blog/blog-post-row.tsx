import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BlogCover } from '@/components/blog/blog-cover'
import { BLOG_META_CLASS, BLOG_ROW_CLASS, BLOG_ROW_COVER_CLASS } from '@/constants/blog'
import { blogAuthorFor, blogDate, blogMinutes, blogPostPath } from '@/lib/blog'
import type { BlogPostRowProps } from '@/types/interfaces/blog'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Link } from 'react-router'

export function BlogPostRow({ post }: BlogPostRowProps) {
  const author = blogAuthorFor(post)

  return (
    <Link to={blogPostPath(post)} className={BLOG_ROW_CLASS}>
      <BlogCover post={post} className={BLOG_ROW_COVER_CLASS} />
      <div className="min-w-0">
        <p className={BLOG_META_CLASS}>
          <time dateTime={post.published} className="text-foreground">
            {blogDate(post.published)}
          </time>
          <span aria-hidden>·</span>
          <span>{post.topic()}</span>
          <span aria-hidden>·</span>
          <span>{m['blog.minutes']({ count: blogMinutes(post) })}</span>
        </p>
        <h3 className="text-foreground mt-3 text-[1.375rem] font-medium leading-7 tracking-[-0.02em] text-balance">
          {post.title()}
        </h3>
        <p className="text-muted-foreground mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-pretty">
          {post.description()}
        </p>
        <p className="text-muted-foreground mt-5 flex items-center gap-2.5 text-[13px]">
          <BlogAuthorPhoto author={author} className="size-6" />
          <span className="text-foreground font-medium">{author.name}</span>
          {author.role ? (
            <>
              <span aria-hidden>·</span>
              <span className="min-w-0 truncate">{author.role()}</span>
            </>
          ) : null}
        </p>
      </div>
      <span className="text-foreground flex items-center gap-1.5 text-sm font-medium max-lg:mt-1">
        {m['blog.read']()}
        <ArrowRight
          aria-hidden
          className="size-4 transition-hover motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  )
}

import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { BlogCover } from '@/components/blog/blog-cover'
import { BlogMeta } from '@/components/blog/blog-meta'
import {
  BLOG_ROW_CLASS,
  BLOG_ROW_COVER_CLASS,
  BLOG_ROW_TITLE_CLASS,
  BLOG_ROW_TOPIC_CLASS,
} from '@/constants/blog'
import {
  blogAuthorFor,
  blogDate,
  blogMinutes,
  blogPostPath,
  blogTopicFor,
  blogTopicPath,
} from '@/lib/blog'
import type { BlogPostRowProps } from '@/types/interfaces/blog'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '@repo/ui/components/page-link'
import { Link } from 'react-router'

export function BlogPostRow({ post, early }: BlogPostRowProps) {
  const author = blogAuthorFor(post)
  const topic = blogTopicFor(post)

  return (
    <div className={BLOG_ROW_CLASS}>
      <BlogCover post={post} early={early} className={BLOG_ROW_COVER_CLASS} />
      <div className="min-w-0">
        <BlogMeta>
          <time dateTime={post.published} className="text-foreground">
            {blogDate(post.published)}
          </time>
          <PageLink to={blogTopicPath(topic)} className={BLOG_ROW_TOPIC_CLASS}>
            {topic.label()}
          </PageLink>
          {m['blog.minutes']({ count: blogMinutes(post) })}
        </BlogMeta>
        <h3 className="text-foreground mt-3 text-[1.375rem] font-medium leading-7 tracking-[-0.02em] text-balance">
          <Link to={blogPostPath(post)} className={BLOG_ROW_TITLE_CLASS}>
            {post.title}
          </Link>
        </h3>
        <p className="text-muted-foreground mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-pretty">
          {post.description}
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
      <span
        aria-hidden
        className="text-foreground flex items-center gap-1.5 text-sm font-medium @2xl:@max-5xl:hidden"
      >
        {m['blog.read']()}
        <ArrowRight className="size-4 transition-hover motion-safe:group-hover:translate-x-0.5" />
      </span>
    </div>
  )
}

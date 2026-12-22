import { BlogAuthorLinks } from '@/components/blog/blog-author-links'
import { BlogAuthorPhoto } from '@/components/blog/blog-author-photo'
import { blogAuthorPath } from '@/lib/blog'
import type { BlogAuthorCardProps } from '@/types/interfaces/blog'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function BlogAuthorCard({ author }: BlogAuthorCardProps) {
  const [about = ''] = author.bio()

  return (
    <aside
      aria-label={m['blog.writtenBy']()}
      className="bg-card rounded-surface flex flex-col gap-5 border p-5 sm:flex-row sm:p-6"
    >
      <BlogAuthorPhoto author={author} className="size-14" />
      <div className="min-w-0 flex-1">
        <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>{m['blog.writtenBy']()}</p>
        <p className="text-foreground mt-2 text-base font-medium">{author.name}</p>
        {author.role ? (
          <p className="text-muted-foreground text-[13px] leading-5">{author.role()}</p>
        ) : null}
        <p className="text-muted-foreground mt-3 text-[15px] leading-[1.6] text-pretty">{about}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            to={blogAuthorPath(author)}
            className="group text-foreground focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm text-sm font-medium no-underline outline-none focus-visible:ring-2"
          >
            {m['blog.authorMore']({ name: author.name })}
            <ArrowRight
              aria-hidden
              className="size-4 transition-hover motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
          <BlogAuthorLinks author={author} className="-ml-2" />
        </div>
      </div>
    </aside>
  )
}

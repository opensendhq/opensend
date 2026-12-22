import { blogShareLinks, blogShareUrl } from '@/lib/blog-share'
import type { BlogShareProps } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CopyButton } from '@repo/ui/components/copy-button'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { useId } from 'react'

export function BlogShare({ post, stacked = false, className }: BlogShareProps) {
  const title = useId()
  const url = blogShareUrl(post)

  if (!url) return null

  return (
    <div
      className={cn(
        'flex',
        stacked ? 'flex-col gap-2' : 'flex-wrap items-center gap-x-4 gap-y-1',
        className,
      )}
    >
      <p
        id={title}
        className={cn(
          'text-muted-foreground',
          stacked ? STRIP_LABEL_CLASS : 'text-[13px] leading-5',
        )}
      >
        {m['blog.share.label']()}
      </p>
      <ul aria-labelledby={title} className="-ml-2 flex items-center gap-0.5">
        {blogShareLinks(post, url).map((link) => (
          <li key={link.id}>
            <Button asChild size="iconSmall" variant="quiet">
              <a
                href={link.href}
                target="_blank"
                rel="nofollow noopener noreferrer"
                aria-label={link.label}
                title={link.label}
                className="no-underline"
              >
                <link.icon />
              </a>
            </Button>
          </li>
        ))}
        <li className="flex">
          <CopyButton
            value={url}
            label={m['blog.share.copy']()}
            reveal={false}
            className="hover:bg-accent rounded-control size-8 [&_svg]:size-4"
          />
        </li>
      </ul>
    </div>
  )
}

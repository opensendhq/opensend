import { ArrowUpRight } from '@phosphor-icons/react'
import { Link } from 'react-router'
import type { DocsLinkProps } from '#ui/types/interfaces/settings'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'
import { docsPagePath } from '@repo/api/constants/docs-paths'

export function DocsLink({ slug, label, className, to }: DocsLinkProps) {
  return (
    <Link
      to={to ?? docsPagePath(slug)}
      className={cn(
        'text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[12.5px] transition-hover',
        className,
      )}
    >
      {m['app.docsLink.learnAbout']({ label })}
      <ArrowUpRight aria-hidden className="size-3" />
    </Link>
  )
}

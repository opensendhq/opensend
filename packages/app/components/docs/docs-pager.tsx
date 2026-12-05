import { DOCS_CELL_CLASS, DOCS_CELLS_CLASS } from '@/constants/docs'
import { docsNeighbours } from '@/lib/docs'
import type { DocsPagerProps } from '@/types/interfaces/docs'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsPager({ path }: DocsPagerProps) {
  const [previous, next] = docsNeighbours(path)
  if (!previous && !next) return null

  return (
    <nav
      aria-label={m['docs.pager.label']()}
      className={cn(DOCS_CELLS_CLASS, 'mt-20 grid-cols-1 sm:grid-cols-2')}
    >
      {previous ? (
        <Link to={previous.to} className={cn(DOCS_CELL_CLASS, 'flex-col gap-1 px-5 py-4')}>
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <ArrowLeft aria-hidden />
            {m['docs.pager.previous']()}
          </span>
          <span className="text-foreground truncate text-sm font-medium">{previous.label}</span>
        </Link>
      ) : (
        <span className="bg-background max-sm:hidden" />
      )}
      {next ? (
        <Link
          to={next.to}
          className={cn(DOCS_CELL_CLASS, 'flex-col items-end gap-1 px-5 py-4 text-right')}
        >
          <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
            {m['docs.pager.next']()}
            <ArrowRight aria-hidden />
          </span>
          <span className="text-foreground max-w-full truncate text-sm font-medium">
            {next.label}
          </span>
        </Link>
      ) : (
        <span className="bg-background max-sm:hidden" />
      )}
    </nav>
  )
}

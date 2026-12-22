import { SITE_MOVES_WAY_FACES, SITE_MOVES_WAYS } from '@/constants/site-moves'
import type { SiteMovesWayProps } from '@/types/interfaces/site-moves'
import { valuesOf } from '@repo/api/constants/sets'
import { cn } from '@repo/ui/lib/utils'

export function SiteMovesWay({ way }: SiteMovesWayProps) {
  const known = valuesOf(SITE_MOVES_WAYS).find((each) => each === way)
  if (!known) return way

  const { icon: Mark, label } = SITE_MOVES_WAY_FACES[known]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2',
        Mark ? 'text-foreground font-medium' : 'text-muted-foreground',
      )}
    >
      {Mark ? <Mark aria-hidden className="size-4 shrink-0" /> : null}
      {label()}
    </span>
  )
}

import { HOMEPAGE_PRICE_BAR_CLASS } from '@/constants/homepage-price'
import type { HomepagePriceBarProps } from '@/types/interfaces/homepage-compare'
import { cn } from '@repo/ui/lib/utils'
import type { CSSProperties } from 'react'

export function HomepagePriceBar({ name, amount, share, ours = false }: HomepagePriceBarProps) {
  return (
    <div
      style={{ '--share': `${share}%` } as CSSProperties}
      className={cn(
        HOMEPAGE_PRICE_BAR_CLASS,
        ours
          ? 'text-foreground after:bg-foreground font-medium'
          : 'text-muted-foreground after:bg-foreground/35',
      )}
    >
      <dt>{name}</dt>
      <dd>{amount}</dd>
    </div>
  )
}

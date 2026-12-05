import type { HomepagePriceBarProps } from '@/types/interfaces/homepage-compare'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePriceBar({ name, amount, share, ours = false }: HomepagePriceBarProps) {
  return (
    <div>
      <div
        className={cn(
          'flex items-baseline justify-between gap-3',
          ours ? 'text-foreground font-medium' : 'text-muted-foreground',
        )}
      >
        <dt>{name}</dt>
        <dd>{amount}</dd>
      </div>
      <div aria-hidden className="bg-foreground/10 mt-2 h-1.5">
        <div
          className={cn('h-full', ours ? 'bg-foreground' : 'bg-foreground/35')}
          style={{ width: `${share}%` }}
        />
      </div>
    </div>
  )
}

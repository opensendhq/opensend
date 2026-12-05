import type { HomepageFactsProps } from '@/types/interfaces/homepage'
import { Reveal } from '@repo/ui/components/reveal'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageFactList({ facts, className }: HomepageFactsProps) {
  return (
    <Reveal
      as="ul"
      data-cascade="deep"
      className={cn('bg-border flex min-w-0 flex-col gap-px', className)}
    >
      {facts.map((fact) => (
        <li
          key={fact.id}
          className={cn(
            TONE_TILE_GROUP_CLASS,
            'bg-background flex min-w-0 flex-1 items-center gap-5 px-6 py-7 sm:px-10 lg:px-12',
          )}
        >
          <ToneTile icon={fact.icon} lively className="size-9 rounded-lg [&_svg]:size-[18px]" />
          <div className="min-w-0">
            <p className="text-foreground text-[19px] font-medium leading-6 tracking-[-0.02em]">
              {fact.title()}
            </p>
            <p className="text-muted-foreground mt-1.5 text-[15px] leading-6">{fact.line()}</p>
          </div>
        </li>
      ))}
    </Reveal>
  )
}

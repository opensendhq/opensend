import {
  HOMEPAGE_AI_BLOCK_CLASS,
  HOMEPAGE_AI_BLOCK_IDS,
  HOMEPAGE_AI_BLOCK_STAGGER_MS,
  HOMEPAGE_AI_BLOCKS,
  HOMEPAGE_AI_CREATE_TOOL,
  HOMEPAGE_AI_GHOST_CLASS,
  HOMEPAGE_AI_VARIABLE,
} from '@/constants/homepage-ai'
import type { HomepageAiCanvasProps } from '@/types/interfaces/homepage-ai'
import type { HomepageAiBlockId } from '@/types/types/homepage-ai'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { DOT_GROUND_CLASS } from '@repo/ui/constants/tones'
import { Skeleton } from '@repo/ui/components/skeleton'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { cn } from '@repo/ui/lib/utils'
import type { ReactNode } from 'react'

const blockOf = (id: HomepageAiBlockId): ReactNode => {
  if (id === HOMEPAGE_AI_BLOCK_IDS.BRAND) {
    return (
      <p className="text-foreground flex items-center gap-2 text-[13px] font-semibold">
        <span aria-hidden className="bg-tone size-5 rounded-[5px]" />
        {m['homepage.ai.mailBrand']()}
      </p>
    )
  }
  if (id === HOMEPAGE_AI_BLOCK_IDS.HEADING) {
    return (
      <p className="text-foreground text-[21px] font-semibold leading-7 tracking-[-0.02em]">
        {m['homepage.ai.mailHeading']({ name: HOMEPAGE_AI_VARIABLE })}
      </p>
    )
  }
  if (id === HOMEPAGE_AI_BLOCK_IDS.TEXT) {
    return (
      <p className="text-muted-foreground text-[13.5px] leading-[1.55]">
        {m['homepage.ai.mailText']()}
      </p>
    )
  }
  if (id === HOMEPAGE_AI_BLOCK_IDS.BUTTON) {
    return (
      <p>
        <span className="bg-tone text-tone-on inline-flex h-9 items-center rounded-md px-4 text-[13px] font-medium">
          {m['homepage.ai.mailButton']()}
        </span>
      </p>
    )
  }
  return (
    <p className="text-muted-foreground border-t pt-4 text-[11.5px] leading-4">
      {m['homepage.ai.mailFoot']()}
    </p>
  )
}

export function HomepageAiCanvas({ shown, created }: HomepageAiCanvasProps) {
  return (
    <div
      role="img"
      aria-label={m['homepage.ai.canvasLabel']()}
      className={cn(
        DOT_GROUND_CLASS,
        'bg-background flex min-w-0 flex-col gap-4 rounded-lg border p-4 sm:p-5',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <code className={HOMEPAGE_CODE_CHIP_CLASS}>{HOMEPAGE_AI_CREATE_TOOL}</code>
        <Badge variant={created ? 'outlineGood' : 'outlineMuted'}>
          {created ? m['homepage.ai.created']() : m['homepage.ai.proposed']()}
        </Badge>
      </div>
      <div className="bg-card mx-auto my-auto grid w-full max-w-[22rem] gap-4 rounded-md border p-6">
        {HOMEPAGE_AI_BLOCKS.map((id, index) => (
          <div key={id} className="relative">
            <div
              data-shown={shown}
              style={{ transitionDelay: `${index * HOMEPAGE_AI_BLOCK_STAGGER_MS}ms` }}
              className={HOMEPAGE_AI_BLOCK_CLASS}
            >
              {blockOf(id)}
            </div>
            <Skeleton
              data-shown={shown}
              style={{ transitionDelay: `${index * HOMEPAGE_AI_BLOCK_STAGGER_MS}ms` }}
              className={HOMEPAGE_AI_GHOST_CLASS}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

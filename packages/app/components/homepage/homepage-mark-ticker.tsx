import {
  HOMEPAGE_TICKER_MS,
  HOMEPAGE_TICKER_SLOTS,
  HOMEPAGE_TICKER_TILE_CLASS,
} from '@/constants/homepage-marks'
import type { HomepageMarkTickerProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { HOMEPAGE_STACK_BRANDS } from '@/constants/homepage-brands'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { AnimatePresence, motion } from 'motion/react'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'

export function HomepageMarkTicker({ marks, tileClassName }: HomepageMarkTickerProps) {
  const still = useStillMotion()
  const turn = useCycle(marks.length, HOMEPAGE_TICKER_MS, !still)
  const shown = HOMEPAGE_TICKER_SLOTS.map((slot) => marks[(turn + slot) % marks.length])

  return (
    <span aria-hidden className="flex items-center -space-x-1">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((mark) =>
          mark ? (
            <motion.span
              key={mark}
              layout
              initial={{ opacity: 0, x: 10, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: 0.6 }}
              transition={{ duration: 0.4, ease: REVEAL_EASE }}
              className={cn(HOMEPAGE_TICKER_TILE_CLASS, tileClassName)}
            >
              <LanguageMark language={mark} brands={HOMEPAGE_STACK_BRANDS} className="size-3" />
            </motion.span>
          ) : null,
        )}
      </AnimatePresence>
    </span>
  )
}

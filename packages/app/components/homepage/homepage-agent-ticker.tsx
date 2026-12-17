import {
  HOMEPAGE_TICKER_AGENTS,
  HOMEPAGE_TICKER_MS,
  HOMEPAGE_TICKER_SLOTS,
  HOMEPAGE_TICKER_TILE_CLASS,
} from '@/constants/homepage-agents'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { AnimatePresence, motion } from 'motion/react'

export function HomepageAgentTicker() {
  const still = useStillMotion()
  const turn = useCycle(HOMEPAGE_TICKER_AGENTS.length, HOMEPAGE_TICKER_MS, !still)
  const shown = HOMEPAGE_TICKER_SLOTS.map(
    (slot) => HOMEPAGE_TICKER_AGENTS[(turn + slot) % HOMEPAGE_TICKER_AGENTS.length],
  )

  return (
    <span aria-hidden className="flex items-center -space-x-1">
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map((agent) =>
          agent ? (
            <motion.span
              key={agent.id}
              layout
              initial={{ opacity: 0, x: 10, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -10, scale: 0.6 }}
              transition={{ duration: 0.4, ease: REVEAL_EASE }}
              className={HOMEPAGE_TICKER_TILE_CLASS}
            >
              <LanguageMark language={agent.mark ?? agent.id} className="size-3" />
            </motion.span>
          ) : null,
        )}
      </AnimatePresence>
    </span>
  )
}

import {
  HOMEPAGE_HERO_ROW_MS,
  HOMEPAGE_HERO_ROWS,
  HOMEPAGE_HERO_SETTLE_MS,
  HOMEPAGE_LIVE_STATUS,
} from '@/constants/homepage'
import { HOMEPAGE_EMAIL_ROWS, HOMEPAGE_HERO_SPAN } from '@/constants/homepage-console'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { StatusDot } from '@repo/ui/components/status-dot'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export function HomepageHeroCard() {
  const card = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(card)
  const tick = useCycle(HOMEPAGE_HERO_SPAN, HOMEPAGE_HERO_ROW_MS, alive)
  const [settled, setSettled] = useState(0)
  const rows = Array.from({ length: HOMEPAGE_HERO_ROWS }, (_, offset) => {
    const position = tick + HOMEPAGE_HERO_ROWS - 1 - offset
    return {
      key: position % HOMEPAGE_HERO_SPAN,
      fresh: alive && offset === 0 && settled !== tick,
      row: HOMEPAGE_EMAIL_ROWS[position % HOMEPAGE_EMAIL_ROWS.length],
    }
  })

  useEffect(() => {
    const timer = setTimeout(() => setSettled(tick), HOMEPAGE_HERO_SETTLE_MS)
    return () => clearTimeout(timer)
  }, [tick])

  return (
    <div
      ref={card}
      aria-hidden
      className="bg-card shadow-overlay mx-auto w-full max-w-[25rem] select-none rounded-2xl border p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-foreground text-[15px] font-medium">{m['homepage.hero.card']()}</p>
        <p className="text-muted-foreground flex items-center gap-2 text-xs">
          <StatusDot status={HOMEPAGE_LIVE_STATUS} />
          {m['homepage.hero.live']()}
        </p>
      </div>
      <ul className="relative mt-4 grid h-[21.5rem] grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map(({ key, fresh, row }) =>
            row ? (
              <motion.li
                key={key}
                layout
                initial={{ opacity: 0, y: -18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14 }}
                transition={{ duration: 0.45, ease: REVEAL_EASE }}
                className="bg-background flex h-[3.9rem] items-center gap-3 rounded-xl border px-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-[13.5px] font-medium">
                    {row.subject}
                  </p>
                  <p className="text-muted-foreground mt-0.5 truncate font-mono text-xs">
                    {row.to}
                  </p>
                </div>
                <Badge variant={fresh ? TIMELINE_TONES.NEUTRAL : row.tone}>
                  {fresh ? m['homepage.console.statusQueued']() : row.status()}
                </Badge>
              </motion.li>
            ) : null,
          )}
        </AnimatePresence>
      </ul>
    </div>
  )
}

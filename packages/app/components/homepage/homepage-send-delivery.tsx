import { HomepageSendEmail } from '@/components/homepage/homepage-send-email'
import {
  HOMEPAGE_DELIVERY_MARKS,
  HOMEPAGE_DELIVERY_STATES,
  HOMEPAGE_HERO_ACCEPT_MS,
  HOMEPAGE_HERO_DELIVER_MS,
  HOMEPAGE_HERO_EMAIL_SPRING,
  HOMEPAGE_LIVE_STATUS,
  HOMEPAGE_RESPONSE_STATUS,
  HOMEPAGE_SEND_RECIPIENT,
} from '@/constants/homepage'
import { HOMEPAGE_SEND_KIND_ENTRIES, HOMEPAGE_SEND_KINDS } from '@/constants/homepage-send'
import { homepageDeliveryState, homepageSendRun } from '@/lib/homepage-doors'
import type { HomepageDeliveryRun, HomepageSendDeliveryProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { Badge } from '@repo/ui/components/badge'
import { MethodTag } from '@repo/ui/components/method-tag'
import { StatusDot } from '@repo/ui/components/status-dot'
import { HTTP_METHODS } from '@repo/ui/constants/docs'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { cn } from '@repo/ui/lib/utils'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

export function HomepageSendDelivery({
  door,
  sent,
  kind = HOMEPAGE_SEND_KIND_ENTRIES[HOMEPAGE_SEND_KINDS.TRANSACTIONAL],
}: HomepageSendDeliveryProps) {
  const still = useStillMotion()
  const [reached, setReached] = useState<HomepageDeliveryRun | null>(null)
  const run = homepageSendRun(door, kind)
  const end = kind.end
  const state = homepageDeliveryState(sent, still, end, reached, run)
  const mark = HOMEPAGE_DELIVERY_MARKS[state]
  const accepted = state !== HOMEPAGE_DELIVERY_STATES.WAITING
  const landed = state === end

  useEffect(() => {
    if (!sent || still) return
    const first =
      end === HOMEPAGE_DELIVERY_STATES.SCHEDULED ? end : HOMEPAGE_DELIVERY_STATES.QUEUED
    const accept = setTimeout(() => setReached({ run, state: first }), HOMEPAGE_HERO_ACCEPT_MS)
    const deliver = setTimeout(
      () => setReached({ run, state: end }),
      HOMEPAGE_HERO_ACCEPT_MS + HOMEPAGE_HERO_DELIVER_MS,
    )
    return () => {
      clearTimeout(accept)
      clearTimeout(deliver)
    }
  }, [sent, still, run, end])

  return (
    <div
      aria-hidden
      className="bg-card rounded-surface shadow-raised flex min-h-[16.5rem] select-none flex-col overflow-hidden border"
    >
      <div className="flex min-h-10 items-center gap-2.5 border-b py-1.5 pl-4 pr-3">
        <StatusDot status={HOMEPAGE_LIVE_STATUS} />
        <p className="text-muted-foreground shrink-0 text-xs">{m['homepage.send.inbox']()}</p>
        <p className="text-muted-foreground min-w-0 flex-1 truncate font-mono text-xs">
          {HOMEPAGE_SEND_RECIPIENT}
        </p>
        <motion.div
          key={state}
          initial={still ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: REVEAL_EASE }}
          className="flex shrink-0"
        >
          <Badge variant={mark.tone}>{mark.label()}</Badge>
        </motion.div>
      </div>
      <div className="bg-background grid flex-1 place-items-center overflow-hidden p-5">
        <AnimatePresence initial={false}>
          {landed ? (
            <motion.div
              key={run}
              initial={still ? false : { opacity: 0, y: 34, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98, transition: { duration: 0.2 } }}
              transition={still ? { duration: 0 } : HOMEPAGE_HERO_EMAIL_SPRING}
              className="w-full max-w-[22rem] [grid-area:1/1]"
            >
              <HomepageSendEmail letter={kind.letter} />
            </motion.div>
          ) : (
            <motion.div
              key="slot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: still ? 0 : 0.25 }}
              className={cn(
                'h-32 w-full max-w-[22rem] rounded-xl border border-dashed p-4 [grid-area:1/1]',
                accepted && 'animate-pulse',
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className="bg-gray-a3 size-8 shrink-0 rounded-lg" />
                <div className="grid flex-1 gap-2 pt-1">
                  <span className="bg-gray-a3 h-2.5 w-14 rounded-full" />
                  <span className="bg-gray-a3 h-2 w-28 rounded-full" />
                </div>
              </div>
              <span className="bg-gray-a3 mt-5 block h-3 w-44 max-w-full rounded-full" />
              <span className="bg-gray-a3 mt-2.5 block h-2 w-32 rounded-full" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex min-h-10 items-center gap-3 border-t px-4 py-1.5 font-mono text-xs">
        <MethodTag method={HTTP_METHODS.POST} size="bar" />
        <span className="text-muted-foreground min-w-0 flex-1 truncate">
          {kind.path}
        </span>
        {accepted ? (
          <motion.span
            key={run}
            initial={still ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: REVEAL_EASE }}
            className="flex shrink-0 items-center gap-2.5"
          >
            <Badge variant="success" className="font-mono">
              {HOMEPAGE_RESPONSE_STATUS}
            </Badge>
            <span className="text-foreground">{kind.answer ?? door.email}</span>
          </motion.span>
        ) : (
          <PixelLoader className="text-muted-foreground size-3" />
        )}
      </div>
    </div>
  )
}

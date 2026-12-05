import {
  HOMEPAGE_BROADCAST_COPIES,
  HOMEPAGE_BROADCAST_STAGES,
  HOMEPAGE_CONTACTS,
} from '@/constants/homepage'
import type { HomepageBroadcastCopiesProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { AnimatePresence, motion } from 'motion/react'

export function HomepageBroadcastCopies({ run }: HomepageBroadcastCopiesProps) {
  const waiting = run.stage === HOMEPAGE_BROADCAST_STAGES.SCHEDULED
  const rows = Array.from({ length: HOMEPAGE_BROADCAST_COPIES }, (_, offset) => {
    const position = run.batches + HOMEPAGE_BROADCAST_COPIES - 1 - offset
    return { key: position, contact: HOMEPAGE_CONTACTS[position % HOMEPAGE_CONTACTS.length] }
  })

  return (
    <ul aria-hidden className="grid h-[14.2rem] select-none grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        {rows.map(({ key, contact }) =>
          contact ? (
            <motion.li
              key={key}
              layout
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.3, ease: REVEAL_EASE }}
              className="bg-card shadow-raised flex h-[4.4rem] items-center gap-3 rounded-xl border px-4"
            >
              <span className="bg-background text-foreground flex size-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium">
                {contact.name.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-foreground truncate text-[13.5px] font-medium">
                  {m['homepage.broadcasts.greeting']({ name: contact.name })}
                </p>
                <p className="text-muted-foreground mt-0.5 flex min-w-0 gap-1.5 text-xs">
                  <span className="truncate">{m['homepage.broadcasts.body']()}</span>
                  <span className="shrink-0 underline underline-offset-2">
                    {m['homepage.broadcasts.unsubscribe']()}
                  </span>
                </p>
              </div>
              <Badge variant={waiting ? TIMELINE_TONES.NEUTRAL : TIMELINE_TONES.SUCCESS}>
                {waiting
                  ? m['homepage.broadcasts.statusQueued']()
                  : m['homepage.broadcasts.delivered']()}
              </Badge>
            </motion.li>
          ) : null,
        )}
      </AnimatePresence>
    </ul>
  )
}

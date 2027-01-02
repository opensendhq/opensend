import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  HOMEPAGE_AGENT_LAST_STEP,
  HOMEPAGE_AGENT_STEP_MS,
  HOMEPAGE_AGENT_STEPS,
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_TOOL_CHIP_CLASS,
} from '@/constants/homepage'
import { CheckCircle, Megaphone } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { AskComposer } from '@repo/ui/components/ask-panel/ask-composer'
import { AskMessage } from '@repo/ui/components/ask-panel/ask-message'
import { PropertyList } from '@repo/ui/components/property-list'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

export function HomepageAskPreview() {
  const thread = useRef<HTMLDivElement>(null)
  const seen = useInView(thread, { once: true, amount: 0.45 })
  const still = useStillMotion()
  const [reached, setReached] = useState(0)
  const [done, setDone] = useState(false)
  const step = still ? HOMEPAGE_AGENT_LAST_STEP : reached

  useEffect(() => {
    if (!seen || still || reached >= HOMEPAGE_AGENT_LAST_STEP) return
    const timer = setTimeout(() => setReached((current) => current + 1), HOMEPAGE_AGENT_STEP_MS)
    return () => clearTimeout(timer)
  }, [seen, still, reached])

  return (
    <div
      ref={thread}
      className="bg-sidebar flex h-full min-h-[466px] max-sm:min-h-[586px] flex-col gap-4 rounded-lg border p-3 pb-0"
    >
      <AskMessage
        pendingLabel=""
        message={{
          id: 'prompt',
          role: ASK_ROLES.USER,
          content: m['homepage.agents.runPrompt'](),
        }}
      />
      {step > 0 ? (
        <AskMessage
          pendingLabel=""
          message={{
            id: 'run',
            role: ASK_ROLES.ASSISTANT,
            content: (
              <>
                <ul className="grid gap-2">
                  {HOMEPAGE_AGENT_STEPS.slice(0, step).map((entry, index) => (
                    <motion.li
                      key={entry.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, ease: REVEAL_EASE }}
                      className="flex min-w-0 items-center gap-2"
                    >
                      {index < step - 1 ? (
                        <CheckCircle className="text-success-text size-4 shrink-0" />
                      ) : (
                        <PixelLoader className="text-muted-foreground size-3.5" />
                      )}
                      <code className={HOMEPAGE_TOOL_CHIP_CLASS}>{entry.tool}</code>
                      <span className="text-muted-foreground min-w-0 truncate text-[13px]">
                        {entry.detail()}
                      </span>
                    </motion.li>
                  ))}
                </ul>
                {step >= HOMEPAGE_AGENT_LAST_STEP ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: REVEAL_EASE }}
                    className="space-y-3"
                  >
                    <p>{m['homepage.agents.runAnswer']()}</p>
                    <AskActionCard
                      icon={Megaphone}
                      title={m['homepage.agents.runAction']()}
                      description={m['homepage.agents.runActionNote']()}
                      confirmLabel={m['homepage.agents.runConfirm']()}
                      doneLabel={m['homepage.agents.runDone']()}
                      done={done}
                      onConfirm={() => setDone(true)}
                    >
                      <PropertyList
                        columns={2}
                        className="gap-y-3"
                        items={[
                          {
                            id: 'audience',
                            label: m['homepage.agents.runAudience'](),
                            value: m['homepage.agents.runAudienceValue'](),
                          },
                          {
                            id: 'contacts',
                            label: m['homepage.agents.runContacts'](),
                            value: HOMEPAGE_BROADCAST_RECIPIENTS.toLocaleString(getLocale()),
                          },
                        ]}
                      />
                    </AskActionCard>
                  </motion.div>
                ) : null}
              </>
            ),
          }}
        />
      ) : null}
      <div inert data-figure="" aria-hidden className="-mx-3 mt-auto select-none">
        <AskComposer
          placeholder={m['homepage.agents.askPlaceholder']()}
          sendLabel={m['homepage.agents.askPlaceholder']()}
          suggestions={[]}
          autoFocus={false}
          onAsk={() => undefined}
          onPick={() => undefined}
        />
      </div>
    </div>
  )
}

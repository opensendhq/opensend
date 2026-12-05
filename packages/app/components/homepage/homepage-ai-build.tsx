import {
  HOMEPAGE_AI_BLOCKS,
  HOMEPAGE_AI_LAST_STEP,
  HOMEPAGE_AI_STEPS,
  HOMEPAGE_AI_VARIABLE,
} from '@/constants/homepage-ai'
import { HOMEPAGE_AGENT_STEP_MS, HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { HomepageAiCanvas } from '@/components/homepage/homepage-ai-canvas'
import { AskComposer } from '@repo/ui/components/ask-panel/ask-composer'
import { AskMessage } from '@repo/ui/components/ask-panel/ask-message'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { PropertyList } from '@repo/ui/components/property-list'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { CheckCircle, Layout } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useEffect, useRef, useState } from 'react'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import { motion, useInView } from 'motion/react'
import { cn } from '@repo/ui/lib/utils'

export function HomepageAiBuild() {
  const figure = useRef<HTMLDivElement>(null)
  const seen = useInView(figure, { once: true, amount: 0.4 })
  const still = useStillMotion()
  const [reached, setReached] = useState(0)
  const [created, setCreated] = useState(false)
  const step = still ? HOMEPAGE_AI_LAST_STEP : reached
  const proposed = step >= HOMEPAGE_AI_LAST_STEP

  useEffect(() => {
    if (!seen || still || reached >= HOMEPAGE_AI_LAST_STEP) return
    const timer = setTimeout(() => setReached((current) => current + 1), HOMEPAGE_AGENT_STEP_MS)
    return () => clearTimeout(timer)
  }, [seen, still, reached])

  return (
    <div
      ref={figure}
      role="group"
      aria-label={m['homepage.ai.figureLabel']()}
      className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
    >
      <div className="bg-sidebar flex min-h-[460px] min-w-0 flex-col gap-4 rounded-lg border p-3 pb-0">
        <AskMessage
          pendingLabel=""
          message={{ id: 'prompt', role: ASK_ROLES.USER, content: m['homepage.ai.prompt']() }}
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
                    {HOMEPAGE_AI_STEPS.slice(0, step).map((entry, index) => (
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
                        <code
                          className={cn(HOMEPAGE_CODE_CHIP_CLASS, 'shrink-0 whitespace-nowrap')}
                        >
                          {entry.tool}
                        </code>
                        <span className="text-muted-foreground min-w-0 truncate text-[13px]">
                          {entry.detail()}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                  {proposed ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: REVEAL_EASE }}
                      className="space-y-3"
                    >
                      <p>{m['homepage.ai.answer']({ count: HOMEPAGE_AI_BLOCKS.length })}</p>
                      <AskActionCard
                        icon={Layout}
                        title={m['homepage.ai.action']()}
                        description={m['homepage.ai.actionNote']()}
                        confirmLabel={m['homepage.ai.confirm']()}
                        doneLabel={m['homepage.ai.done']()}
                        done={created}
                        onConfirm={() => setCreated(true)}
                      >
                        <PropertyList
                          columns={2}
                          className="gap-y-3"
                          items={[
                            {
                              id: 'blocks',
                              label: m['homepage.ai.blocks'](),
                              value: HOMEPAGE_AI_BLOCKS.length,
                            },
                            {
                              id: 'variables',
                              label: m['homepage.ai.variables'](),
                              value: HOMEPAGE_AI_VARIABLE,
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
        <div inert aria-hidden className="-mx-3 mt-auto select-none">
          <AskComposer
            placeholder={m['homepage.agents.askPlaceholder']()}
            sendLabel={m['homepage.agents.askPlaceholder']()}
            suggestions={[]}
            autoFocus={false}
            context={{ label: m['homepage.ai.context']() }}
            contextOn
            contextLabel={m['homepage.ai.contextLabel']()}
            onContextChange={() => undefined}
            onAsk={() => undefined}
            onPick={() => undefined}
          />
        </div>
      </div>
      <HomepageAiCanvas shown={proposed} created={created} />
    </div>
  )
}

import { SiteWindow } from '@/components/site/site-window'
import {
  HOMEPAGE_CODE_CHIP_CLASS,
  HOMEPAGE_LIVE_STATUS,
  HOMEPAGE_TERMINAL_CARET,
} from '@/constants/homepage'
import {
  HOMEPAGE_MCP_BODY_CLASS,
  HOMEPAGE_MCP_CHARS_PER_SECOND,
  HOMEPAGE_MCP_MOMENTS,
} from '@/constants/homepage-agents'
import { homepageTyped } from '@/lib/homepage-typed'
import type { HomepageMcpAgentProps } from '@/types/interfaces/homepage-agents'
import { CheckCircle, Robot } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { StatusDot } from '@repo/ui/components/status-dot'
import { REVEAL_EASE } from '@repo/ui/constants/ui'
import { useTypedCount } from '@repo/ui/hooks/use-typed-count'
import { cn } from '@repo/ui/lib/utils'
import { motion } from 'motion/react'

export function HomepageMcpAgent({ script, step, playing }: HomepageMcpAgentProps) {
  const prompt = script.prompt()
  const typed = useTypedCount(prompt.length, playing, HOMEPAGE_MCP_CHARS_PER_SECOND)
  const called = step >= HOMEPAGE_MCP_MOMENTS.CALL
  const done = step >= HOMEPAGE_MCP_MOMENTS.RESULT
  const answered = step >= HOMEPAGE_MCP_MOMENTS.ANSWER

  return (
    <SiteWindow
      label={m['homepage.agents.agentLabel']()}
      title={
        <>
          <Robot aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['homepage.agents.agentWindow']()}</span>
          <span className="text-muted-foreground flex shrink-0 items-center gap-2 text-xs font-normal">
            <StatusDot status={HOMEPAGE_LIVE_STATUS} />
            {m['homepage.agents.connected']()}
          </span>
        </>
      }
    >
      <div className={cn(HOMEPAGE_MCP_BODY_CLASS, 'grid content-start gap-3.5 p-4 text-[13px] leading-6')}>
        <p className="flex min-w-0 gap-2.5 font-mono">
          <span aria-hidden className="text-muted-foreground shrink-0">
            {'>'}
          </span>
          <span className="text-foreground min-w-0 whitespace-pre-wrap break-words">
            {homepageTyped(prompt, typed, HOMEPAGE_TERMINAL_CARET)}
          </span>
        </p>
        {called ? (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, ease: REVEAL_EASE }}
            className="flex min-w-0 items-center gap-2"
          >
            {done ? (
              <CheckCircle className="text-success-text size-4 shrink-0" />
            ) : (
              <PixelLoader className="text-muted-foreground size-3.5" />
            )}
            <code className={HOMEPAGE_CODE_CHIP_CLASS}>{script.tool}</code>
            <span className="text-muted-foreground min-w-0 truncate font-mono text-xs">
              {script.detail}
            </span>
          </motion.p>
        ) : null}
        {answered ? (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: REVEAL_EASE }}
            className="text-foreground text-[14px] leading-6"
          >
            {script.answer()}
          </motion.p>
        ) : null}
      </div>
    </SiteWindow>
  )
}

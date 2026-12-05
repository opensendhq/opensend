import {
  HOMEPAGE_PROMPT_AGENTS,
  HOMEPAGE_PROMPT_BUTTON_CLASS,
  HOMEPAGE_PROMPT_CARD_CLASS,
  HOMEPAGE_PROMPT_MORE,
  homepageAgentPrompt,
} from '@/constants/homepage-agents'
import { useHomepagePrompt } from '@/hooks/use-homepage-prompt'
import type { HomepageAgentPromptProps } from '@/types/interfaces/homepage-agents'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { MoreLink } from '@repo/ui/components/more-link'
import { Popover, PopoverAnchor, PopoverContent } from '@repo/ui/components/popover'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { POPOVER_ALIGNS, POPOVER_SURFACES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { useRef } from 'react'

export function HomepageAgentPrompt({ tone, className }: HomepageAgentPromptProps) {
  const prompt = useHomepagePrompt()
  const row = useRef<HTMLDivElement>(null)
  const last = useRef<HTMLButtonElement | null>(null)
  const text = homepageAgentPrompt()
  const agent = HOMEPAGE_PROMPT_AGENTS.find((link) => link.id === prompt.open)

  return (
    <Popover
      open={Boolean(agent)}
      onOpenChange={(next) => {
        if (!next) prompt.close()
      }}
    >
      <PopoverAnchor asChild>
        <div
          ref={row}
          onPointerLeave={prompt.leave}
          className={cn('flex w-fit max-w-full flex-wrap items-center gap-2', className)}
        >
          <p className="text-muted-foreground mr-1 text-[13.5px] leading-5">
            {m['homepage.hero.agentOr']()}
          </p>
          {HOMEPAGE_PROMPT_AGENTS.map((link) => (
            <button
              key={link.id}
              type="button"
              aria-label={m['homepage.hero.agentOpen']({ agent: link.title() })}
              aria-haspopup="dialog"
              aria-expanded={prompt.open === link.id}
              onPointerEnter={(event) => prompt.hover(link.id, event)}
              onClick={(event) => {
                last.current = event.currentTarget
                prompt.toggle(link.id)
              }}
              className={HOMEPAGE_PROMPT_BUTTON_CLASS}
            >
              <LanguageMark language={link.id} className="size-[18px]" />
            </button>
          ))}
          <MoreLink to={APP_PATHS.AGENTS} className="ml-1">
            {m['homepage.hero.agentMore']({ count: HOMEPAGE_PROMPT_MORE })}
          </MoreLink>
        </div>
      </PopoverAnchor>
      <PopoverContent
        surface={POPOVER_SURFACES.EDGE}
        data-tone={tone}
        align={POPOVER_ALIGNS.START}
        sideOffset={10}
        onPointerEnter={prompt.hold}
        onPointerLeave={prompt.leave}
        onOpenAutoFocus={(event) => {
          if (!prompt.pinned) event.preventDefault()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (prompt.pinned) last.current?.focus()
        }}
        onInteractOutside={(event) => {
          if (event.target instanceof Node && row.current?.contains(event.target)) {
            event.preventDefault()
          }
        }}
        className={HOMEPAGE_PROMPT_CARD_CLASS}
      >
        {agent ? (
          <>
            <div className="flex min-h-11 items-stretch border-b">
              <p
                className={cn(
                  STRIP_LABEL_CLASS,
                  'flex min-w-0 flex-1 items-center gap-2.5 px-4',
                )}
              >
                <LanguageMark language={agent.id} className="size-4 shrink-0" />
                <span className="truncate">
                  {m['homepage.hero.agentPaste']({ agent: agent.title() })}
                </span>
              </p>
              <div className="flex items-center border-l px-1.5">
                <CopyButton value={text}>{m['common.actions.copy']()}</CopyButton>
              </div>
            </div>
            <p className="text-foreground select-all break-words px-4 py-3.5 text-[13.5px] leading-[1.6]">
              {text}
            </p>
            {agent.to ? (
              <div className="flex min-h-10 items-center border-t px-4">
                <MoreLink to={agent.to}>
                  {m['homepage.hero.agentSteps']({ agent: agent.title() })}
                </MoreLink>
              </div>
            ) : null}
          </>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

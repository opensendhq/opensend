import { HomepageMarkTicker } from '@/components/homepage/homepage-mark-ticker'
import { DOCS_COPIED_MS } from '@/constants/docs'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import {
  HOMEPAGE_PROMPT_AGENTS,
  HOMEPAGE_PROMPT_MORE,
  HOMEPAGE_START_HALF_CLASS,
  HOMEPAGE_START_ICON_CLASS,
  HOMEPAGE_START_ITEM_CLASS,
  HOMEPAGE_START_MARKS,
  HOMEPAGE_START_MENU_CLASS,
  HOMEPAGE_START_PROMPT_CLASS,
  HOMEPAGE_START_SPLIT_CLASS,
  HOMEPAGE_START_STAMP_CLASS,
  HOMEPAGE_START_TILE_CLASS,
  homepageAgentPrompt,
} from '@/constants/homepage-agents'
import type { HomepageGetStartedProps } from '@/types/interfaces/homepage-agents'
import { ArrowRight, CaretDown, Check, Copy, Robot } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { EDGE_MENU_CLASS, EDGE_MENU_ITEM_CLASS, STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { useMenuBelow } from '@repo/ui/hooks/use-menu-below'
import { cn } from '@repo/ui/lib/utils'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

export function HomepageGetStarted({ tone, className }: HomepageGetStartedProps) {
  const [copied, setCopied] = useState(false)
  const [shift, setShift] = useState(0)
  const main = useRef<HTMLAnchorElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const below = useMenuBelow<HTMLDivElement>(more)
  const text = homepageAgentPrompt()

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), DOCS_COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = () => {
    navigator.clipboard
      .writeText(text)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  return (
    <div className={cn(HOMEPAGE_START_SPLIT_CLASS, className)}>
      <Button asChild size="lg" className={cn(HOMEPAGE_START_HALF_CLASS, 'rounded-r-none pr-2')}>
        <Link ref={main} to={HOMEPAGE_SIGN_IN_PATH} className="group no-underline">
          {m['homepage.nav.getStarted']()}
          <ArrowRight className="transition-hover motion-safe:group-hover:translate-x-0.5" />
        </Link>
      </Button>
      <DropdownMenu
        onOpenChange={(open) => {
          if (open) setShift(main.current?.offsetWidth ?? 0)
        }}
      >
        <DropdownMenuTrigger asChild>
          <Button
            ref={more}
            type="button"
            size="lg"
            aria-label={m['homepage.hero.startMore']()}
            className={cn(HOMEPAGE_START_HALF_CLASS, 'group/more gap-2.5 rounded-l-none pl-2 pr-3.5')}
          >
            <HomepageMarkTicker
              marks={HOMEPAGE_START_MARKS}
              tileClassName={HOMEPAGE_START_TILE_CLASS}
            />
            <CaretDown className="transition-hover group-data-[state=open]/more:rotate-180 motion-safe:group-hover/more:translate-y-0.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          {...below}
          align="start"
          alignOffset={-shift}
          data-tone={tone}
          className={cn(EDGE_MENU_CLASS, HOMEPAGE_START_MENU_CLASS)}
        >
          <p className={cn(STRIP_LABEL_CLASS, HOMEPAGE_START_STAMP_CLASS)}>
            {m['homepage.hero.startAgents']()}
          </p>
          <p className={HOMEPAGE_START_PROMPT_CLASS}>{text}</p>
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault()
              copy()
            }}
            className={cn(EDGE_MENU_ITEM_CLASS, HOMEPAGE_START_ITEM_CLASS)}
          >
            {copied ? (
              <Check className={HOMEPAGE_START_ICON_CLASS} />
            ) : (
              <Copy className={HOMEPAGE_START_ICON_CLASS} />
            )}
            <span aria-live="polite" className="text-foreground font-medium">
              {copied ? m['homepage.hero.startCopied']() : m['homepage.hero.startCopy']()}
            </span>
            <span className="text-muted-foreground ml-auto text-xs">
              {m['homepage.hero.startCopyLine']()}
            </span>
          </DropdownMenuItem>
          {HOMEPAGE_PROMPT_AGENTS.map((agent) =>
            agent.to ? (
              <DropdownMenuItem
                key={agent.id}
                asChild
                className={cn(EDGE_MENU_ITEM_CLASS, HOMEPAGE_START_ITEM_CLASS)}
              >
                <Link to={agent.to} className="group/agent no-underline">
                  <LanguageMark language={agent.mark ?? agent.id} className={HOMEPAGE_START_ICON_CLASS} />
                  <span className="text-foreground font-medium">{agent.title()}</span>
                  <ArrowRight className="text-muted-foreground ml-auto size-3.5 transition-hover motion-safe:group-hover/agent:translate-x-0.5" />
                </Link>
              </DropdownMenuItem>
            ) : null,
          )}
          <DropdownMenuItem asChild className={cn(EDGE_MENU_ITEM_CLASS, HOMEPAGE_START_ITEM_CLASS)}>
            <Link to={APP_PATHS.AGENTS} className="group/agent no-underline">
              <Robot className={HOMEPAGE_START_ICON_CLASS} />
              <span className="text-foreground font-medium">
                {m['homepage.hero.startAll']({ count: HOMEPAGE_PROMPT_MORE })}
              </span>
              <ArrowRight className="text-muted-foreground ml-auto size-3.5 transition-hover motion-safe:group-hover/agent:translate-x-0.5" />
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

import { DOCS_FACES } from '@/constants/docs'
import { docsFaceMethodPath } from '@/constants/docs-faces'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import {
  SITE_AGENT_ASKS_EVEN_CLASS,
  SITE_AGENT_ASKS_ODD_CLASS,
  SITE_AGENT_EFFECTS,
  siteAgentTool,
} from '@/constants/site-agent-clients'
import type { SiteAgentClientAsksProps } from '@/types/interfaces/site-agent-clients'
import { ArrowRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { StripCard } from '@repo/ui/components/strip-card'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteAgentClientAsks({ items }: SiteAgentClientAsksProps) {
  return (
    <ul
      className={cn(
        HOMEPAGE_INSET_CLASS,
        'bg-background grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-6 lg:py-12',
        items.length % 2 ? SITE_AGENT_ASKS_ODD_CLASS : SITE_AGENT_ASKS_EVEN_CLASS,
      )}
    >
      {items.map((item) => {
        const tool = siteAgentTool(item.method)
        const effect = tool ? SITE_AGENT_EFFECTS[tool.effect] : undefined

        if (!tool) return null

        return (
          <li key={item.id} className="grid min-w-0">
            <StripCard
              ticks
              label={<span className="font-mono normal-case tracking-normal">{tool.tool}</span>}
              mark={
                effect ? (
                  <span role="img" aria-label={effect.label()} title={effect.label()}>
                    <effect.icon aria-hidden />
                  </span>
                ) : null
              }
              title={<q>{item.prompt()}</q>}
            >
              <p>{item.line()}</p>
              <Link
                to={docsFaceMethodPath(DOCS_FACES.MCP, tool.resource, tool.call)}
                aria-label={m['site.agentClient.promptReference']({ title: tool.title })}
                className={cn(
                  'text-foreground group mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium',
                  EASED_UNDERLINE_CLASS,
                )}
              >
                {tool.title}
                <ArrowRight
                  aria-hidden
                  className="size-3.5 transition-hover motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
            </StripCard>
          </li>
        )
      })}
    </ul>
  )
}

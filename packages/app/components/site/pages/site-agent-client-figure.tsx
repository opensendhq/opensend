import { SiteAgentClientSteps } from '@/components/site/pages/site-agent-client-steps'
import { SiteSnippet } from '@/components/site/site-snippet'
import { SiteTextCard } from '@/components/site/site-text-card'
import { HomepageInvertedContext } from '@/lib/homepage-inverted-context'
import type { SiteAgentClientFigureProps } from '@/types/interfaces/site-agent-clients'
import { ChatCircleText } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFileCaption } from '@repo/ui/components/code-file-caption'
import { cn } from '@repo/ui/lib/utils'
import { use } from 'react'

export function SiteAgentClientFigure({ figure, name }: SiteAgentClientFigureProps) {
  const banded = use(HomepageInvertedContext)

  return (
    <div className="grid min-w-0 gap-3">
      {figure.code ? (
        <SiteSnippet
          code={figure.code}
          language={figure.language}
          caption={
            figure.file ? (
              <CodeFileCaption name={figure.file} />
            ) : (
              (figure.caption?.() ?? m['site.agentClient.terminal']())
            )
          }
          copyLabel={m['site.agentClient.copy']()}
          className={banded ? 'text-foreground shadow-overlay' : undefined}
        />
      ) : null}
      {figure.prompt ? (
        <SiteTextCard
          icon={ChatCircleText}
          title={m['site.agentClient.askTitle']()}
          text={figure.prompt()}
          copy={m['site.agentClient.copyPrompt']()}
        />
      ) : null}
      {figure.steps ? (
        <SiteAgentClientSteps
          steps={figure.steps}
          label={m['site.agentClient.stepsLabel']({ client: name })}
        />
      ) : null}
      {figure.note ? (
        <p
          className={cn(
            'text-[13.5px] leading-6 wrap-anywhere',
            banded ? 'text-current opacity-80' : 'text-muted-foreground',
          )}
        >
          {figure.note()}
        </p>
      ) : null}
    </div>
  )
}

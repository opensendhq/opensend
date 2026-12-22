import { SiteCardHead } from '@/components/site/site-card-head'
import { siteMovePromptText } from '@/lib/site-move'
import type { SiteMovePromptProps } from '@/types/interfaces/site-move'
import { Robot } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CopyButton } from '@repo/ui/components/copy-button'
import { cn } from '@repo/ui/lib/utils'

export function SiteMovePrompt({ lead, steps, className }: SiteMovePromptProps) {
  return (
    <div
      className={cn(
        'bg-card rounded-surface shadow-raised text-foreground min-w-0 overflow-hidden border',
        className,
      )}
    >
      <SiteCardHead icon={Robot}>{m['site.move.promptHead']()}</SiteCardHead>
      <div className="grid gap-5 p-5 sm:p-6">
        <p className="text-[15px] font-medium leading-6">{lead}</p>
        <ol className="grid gap-3.5">
          {steps.map((step, index) => (
            <li key={step} className="flex min-w-0 gap-3 text-[14px] leading-6">
              <span aria-hidden className="text-muted-foreground w-4 shrink-0 font-mono text-xs leading-6">
                {index + 1}
              </span>
              <span className="min-w-0 break-words">{step}</span>
            </li>
          ))}
        </ol>
        <CopyButton
          value={siteMovePromptText(lead, steps)}
          face="outline"
          className="justify-self-start"
        >
          {m['site.move.promptCopy']()}
        </CopyButton>
      </div>
    </div>
  )
}

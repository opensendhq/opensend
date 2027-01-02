import { HOMEPAGE_TOOL_CHIP_CLASS } from '@/constants/homepage'
import { SITE_SUPPORT_ASK_TOOL, siteSupportAskAnswer } from '@/constants/site-support'
import { CheckCircle } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { AskComposer } from '@repo/ui/components/ask-panel/ask-composer'
import { AskMessage } from '@repo/ui/components/ask-panel/ask-message'
import { ASK_ROLES } from '@repo/ui/constants/ask'

export function SiteSupportAsk() {
  return (
    <div
      aria-label={m['site.support.askFigureLabel']()}
      role="group"
      className="bg-sidebar rounded-surface shadow-raised flex min-w-0 flex-col gap-4 overflow-hidden border p-3 pb-0"
    >
      <AskMessage
        pendingLabel=""
        message={{
          id: 'prompt',
          role: ASK_ROLES.USER,
          content: m['site.support.askPrompt'](),
        }}
      />
      <AskMessage
        pendingLabel=""
        message={{
          id: 'answer',
          role: ASK_ROLES.ASSISTANT,
          content: (
            <div className="space-y-3">
              <p className="flex min-w-0 items-center gap-2">
                <CheckCircle aria-hidden className="text-success-text size-4 shrink-0" />
                <code className={HOMEPAGE_TOOL_CHIP_CLASS}>{SITE_SUPPORT_ASK_TOOL}</code>
                <span className="text-muted-foreground min-w-0 truncate text-[13px]">
                  {m['site.support.askLooked']()}
                </span>
              </p>
              <p>{siteSupportAskAnswer()}</p>
            </div>
          ),
        }}
      />
      <div inert data-figure="" aria-hidden className="-mx-3 select-none">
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

import { AskAttachments } from '#ui/components/ask-panel/ask-attachments'
import { TextShimmer } from '#ui/components/text-shimmer'
import { ASK_ASSISTANT_BODY_CLASS, ASK_ROLES, ASK_USER_BUBBLE_CLASS } from '#ui/constants/ask'
import type { AskMessageProps } from '#ui/types/interfaces/ask'
import { Sparkle } from '@phosphor-icons/react'

export function AskMessage({ message, pendingLabel }: AskMessageProps) {
  if (message.role === ASK_ROLES.USER) {
    return (
      <div className="flex flex-col items-end gap-1.5">
        <div className={ASK_USER_BUBBLE_CLASS}>{message.content}</div>
        {message.attachments?.length ? (
          <AskAttachments
            attachments={message.attachments}
            className="max-w-[85%] justify-end p-0"
          />
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2.5">
      <span className="bg-foreground text-background flex size-6 shrink-0 items-center justify-center rounded-md">
        <Sparkle weight="fill" className="size-3.5" />
      </span>
      <div className={ASK_ASSISTANT_BODY_CLASS}>
        {message.pending ? (
          <TextShimmer className="text-sm">{pendingLabel}</TextShimmer>
        ) : (
          message.content
        )}
      </div>
    </div>
  )
}

import { ASK_CHIP_CLASS } from '#ui/constants/ask'
import type { AskAttachmentsProps } from '#ui/types/interfaces/ask'
import { Paperclip, X } from '@phosphor-icons/react'

export function AskAttachments({ attachments, detachLabel, onDetach }: AskAttachmentsProps) {
  return (
    <ul className="flex flex-wrap gap-1.5 px-2 pt-2">
      {attachments.map((attachment) => (
        <li key={attachment.id} className={ASK_CHIP_CLASS}>
          <Paperclip aria-hidden className="size-3 shrink-0" />
          <span className="min-w-0 truncate">{attachment.name}</span>
          {onDetach ? (
            <button
              type="button"
              aria-label={detachLabel ? `${detachLabel}: ${attachment.name}` : attachment.name}
              onClick={() => onDetach(attachment)}
              className="hover:bg-gray-a4 hover:text-foreground focus-visible:ring-ring flex size-4 shrink-0 cursor-pointer items-center justify-center rounded outline-none focus-visible:ring-2"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

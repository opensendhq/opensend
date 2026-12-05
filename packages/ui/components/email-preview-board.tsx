import { EmailPreviewBoardLabel } from '#ui/components/email-preview-board-label'
import { EmailPreviewBoardSheet } from '#ui/components/email-preview-board-sheet'
import { EmptySlot } from '#ui/components/empty-slot'
import { ScrollFade } from '#ui/components/scroll-fade'
import {
  EMAIL_PREVIEW_BOARD_CLASS,
  EMAIL_PREVIEW_BOARD_FRAMES_CLASS,
  EMAIL_PREVIEW_BOARD_LABELS_CLASS,
  EMAIL_PREVIEW_BOARD_NOTE_CLASS,
  EMAIL_PREVIEW_BOARD_ROW_CLASS,
  EMAIL_PREVIEW_BOARD_SHEETS_CLASS,
  EMAIL_PREVIEW_BOARD_TRACK_CLASS,
} from '#ui/constants/mail'
import { EMPTY_SLOT_SIZES } from '#ui/constants/ui'
import { useEmailPreviewBoard } from '#ui/hooks/use-email-preview-board'
import { cn } from '#ui/lib/utils'
import type { EmailPreviewBoardProps } from '#ui/types/interfaces/mail'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { useRef } from 'react'

export function EmailPreviewBoard({
  subject,
  from,
  html,
  text,
  title,
  subjectFallback,
  emptyLabel,
  devices,
  schemes,
  view,
  onViewChange,
  note,
  className,
}: EmailPreviewBoardProps) {
  const views = devices.flatMap((device) => schemes.map((scheme) => ({ device, scheme })))
  const active = views.findIndex(
    (item) => item.device.value === view.device && item.scheme.value === view.scheme,
  )
  const row = useEmailPreviewBoard(active, (index) => {
    const next = views[index]
    if (next) onViewChange({ device: next.device.value, scheme: next.scheme.value })
  })
  const frames = useRef<HTMLDivElement>(null)
  const written = Boolean(html?.trim() || text?.trim())

  return (
    <div className={cn(EMAIL_PREVIEW_BOARD_CLASS, className)}>
      {written ? (
        <ScrollFade horizontal ref={row} className={EMAIL_PREVIEW_BOARD_ROW_CLASS}>
          <div className={EMAIL_PREVIEW_BOARD_TRACK_CLASS}>
            <div
              aria-hidden
              onWheel={(event) => frames.current?.scrollBy({ top: event.deltaY })}
              className={EMAIL_PREVIEW_BOARD_LABELS_CLASS}
            >
              {views.map((item, index) => (
                <EmailPreviewBoardLabel
                  key={`${item.device.value}-${item.scheme.value}`}
                  device={item.device}
                  scheme={item.scheme}
                  active={index === active}
                />
              ))}
            </div>
            <ScrollFade
              ref={frames}
              tabIndex={0}
              role="group"
              aria-label={title}
              data-board-frames=""
              className={EMAIL_PREVIEW_BOARD_FRAMES_CLASS}
            >
              <div className={EMAIL_PREVIEW_BOARD_SHEETS_CLASS}>
                {views.map((item) => (
                  <EmailPreviewBoardSheet
                    key={`${item.device.value}-${item.scheme.value}`}
                    device={item.device.value}
                    scheme={item.scheme.value}
                    subject={subject}
                    from={from}
                    html={html}
                    text={text}
                    title={`${title}, ${item.device.label}, ${item.scheme.label}`}
                    subjectFallback={subjectFallback}
                  />
                ))}
              </div>
            </ScrollFade>
          </div>
        </ScrollFade>
      ) : (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={EnvelopeSimple}
          title={emptyLabel}
          className="flex-1"
        />
      )}
      {written && note ? <p className={EMAIL_PREVIEW_BOARD_NOTE_CLASS}>{note}</p> : null}
    </div>
  )
}

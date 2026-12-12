import { AskAttachments } from '#ui/components/ask-panel/ask-attachments'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { Input } from '#ui/components/input'
import {
  ASK_COLUMN_CLASS,
  ASK_COMPOSER_CLASS,
  ASK_CONTEXT_CLASS,
  ASK_SHORTCUT_KEY_PATTERN,
} from '#ui/constants/ask'
import { cn } from '#ui/lib/utils'
import type { AskComposerProps } from '#ui/types/interfaces/ask'
import { ArrowUp, CaretRight, Paperclip, Scan } from '@phosphor-icons/react'
import { useRef, useState } from 'react'

export function AskComposer({
  placeholder,
  sendLabel,
  busy = false,
  hint,
  suggestions,
  autoFocus = true,
  context,
  contextOn = false,
  contextLabel,
  onContextChange,
  attachments,
  attachLabel,
  attachAccept,
  detachLabel,
  onAttach,
  onDetach,
  onAsk,
  onPick,
}: AskComposerProps) {
  const [value, setValue] = useState('')
  const picker = useRef<HTMLInputElement>(null)
  const prompt = value.trim()
  const blocked = busy || prompt.length === 0
  const ContextIcon = context?.icon ?? Scan

  return (
    <form
      className="shrink-0 p-3 pt-1"
      onSubmit={(event) => {
        event.preventDefault()
        if (blocked) return
        onAsk(prompt)
        setValue('')
      }}
    >
      <div className={cn(ASK_COMPOSER_CLASS, ASK_COLUMN_CLASS)}>
        {attachments?.length ? (
          <AskAttachments attachments={attachments} detachLabel={detachLabel} onDetach={onDetach} />
        ) : null}
        <div className="flex items-center gap-1 py-1 pl-3 pr-1">
          <CaretRight weight="bold" className="text-muted-foreground size-3 shrink-0" />
          <Input
            data-ask-prompt=""
            autoFocus={autoFocus}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (value !== '' || busy || !ASK_SHORTCUT_KEY_PATTERN.test(event.key)) return
              const suggestion = suggestions[Number(event.key) - 1]
              if (!suggestion) return
              event.preventDefault()
              onPick(suggestion)
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            autoComplete="off"
            className="h-8 min-w-0 flex-1 border-0 bg-transparent px-1.5 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          {context && onContextChange ? (
            <Hint label={contextLabel}>
              <button
                type="button"
                aria-pressed={contextOn}
                aria-label={contextLabel ? `${contextLabel}: ${context.label}` : context.label}
                onClick={() => onContextChange(!contextOn)}
                className={ASK_CONTEXT_CLASS}
              >
                <ContextIcon aria-hidden />
                <span className="min-w-0 truncate">{context.label}</span>
              </button>
            </Hint>
          ) : null}
          {onAttach && attachLabel ? (
            <>
              <input
                ref={picker}
                type="file"
                multiple
                accept={attachAccept}
                hidden
                tabIndex={-1}
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? [])
                  if (files.length) onAttach(files)
                  event.target.value = ''
                }}
              />
              <Hint label={attachLabel}>
                <Button
                  type="button"
                  variant="quiet"
                  size="iconCompact"
                  aria-label={attachLabel}
                  onClick={() => picker.current?.click()}
                  className="shrink-0"
                >
                  <Paperclip />
                </Button>
              </Hint>
            </>
          ) : null}
          <Button
            type="submit"
            size="iconCompact"
            disabled={blocked}
            isLoading={busy}
            aria-label={sendLabel}
            className="shrink-0"
          >
            <ArrowUp weight="bold" />
          </Button>
        </div>
      </div>
      {hint ? (
        <p className={cn('text-muted-foreground mt-2 px-1 text-xs leading-4', ASK_COLUMN_CLASS)}>
          {hint}
        </p>
      ) : null}
    </form>
  )
}

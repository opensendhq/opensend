import { ScrollFade } from '#ui/components/scroll-fade'
import { AskComposer } from '#ui/components/ask-panel/ask-composer'
import { AskHeader } from '#ui/components/ask-panel/ask-header'
import { AskHistory } from '#ui/components/ask-panel/ask-history'
import { AskMessage } from '#ui/components/ask-panel/ask-message'
import { AskSuggestions } from '#ui/components/ask-panel/ask-suggestions'
import { ASK_COLUMN_CLASS, ASK_PANEL_CLASS, ASK_PROMPT_SELECTOR } from '#ui/constants/ask'
import { cn } from '#ui/lib/utils'
import type { AskPanelProps, AskSuggestionData } from '#ui/types/interfaces/ask'
import { useEffect, useRef, useState } from 'react'

export function AskPanel({
  title,
  intro,
  placeholder,
  suggestions = [],
  suggestionsLabel,
  messages,
  busy = false,
  pendingLabel,
  sendLabel,
  hint,
  closeLabel,
  resetLabel,
  onAsk,
  onSuggestion,
  onClose,
  onReset,
  history,
  historyLabel,
  historyEmptyLabel,
  onHistory,
  historyForgetLabel,
  onHistoryForget,
  context,
  contextOn,
  contextLabel,
  onContextChange,
  attachments,
  attachLabel,
  attachAccept,
  detachLabel,
  onAttach,
  onDetach,
  autoFocus,
  className,
}: AskPanelProps) {
  const root = useRef<HTMLElement>(null)
  const thread = useRef<HTMLDivElement>(null)
  const [browsing, setBrowsing] = useState(false)
  const focusPrompt = () => root.current?.querySelector<HTMLElement>(ASK_PROMPT_SELECTOR)?.focus()
  const count = messages.length
  const started = count > 0
  const pick = (suggestion: AskSuggestionData) =>
    onSuggestion ? onSuggestion(suggestion) : onAsk(suggestion.label)

  useEffect(() => {
    const node = thread.current
    if (node) node.scrollTop = node.scrollHeight
  }, [count, busy, browsing])

  return (
    <section
      ref={root}
      aria-label={title}
      className={cn(ASK_PANEL_CLASS, className)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || !onClose) return
        event.preventDefault()
        onClose()
      }}
    >
      <AskHeader
        title={title}
        started={started}
        browsing={browsing}
        closeLabel={closeLabel}
        resetLabel={resetLabel}
        historyLabel={historyLabel}
        onReset={
          onReset
            ? () => {
                setBrowsing(false)
                onReset()
                focusPrompt()
              }
            : undefined
        }
        onBrowse={history && onHistory ? () => setBrowsing((open) => !open) : undefined}
        onClose={onClose}
      />
      <ScrollFade ref={thread} className="flex-1">
        {browsing && history && onHistory ? (
          <div className={cn('p-2', ASK_COLUMN_CLASS)}>
            <AskHistory
              entries={history}
              emptyLabel={historyEmptyLabel}
              forgetLabel={historyForgetLabel}
              onForget={onHistoryForget}
              onPick={(entry) => {
                setBrowsing(false)
                onHistory(entry)
                focusPrompt()
              }}
            />
          </div>
        ) : (
          <div
            className={cn(
              'flex min-h-full flex-col gap-5 p-4',
              ASK_COLUMN_CLASS,
              started && 'justify-end',
            )}
          >
            {started
              ? messages.map((message) => (
                  <AskMessage key={message.id} message={message} pendingLabel={pendingLabel} />
                ))
              : intro}
          </div>
        )}
      </ScrollFade>
      {suggestions.length > 0 && !started && !browsing ? (
        <AskSuggestions
          label={suggestionsLabel}
          suggestions={suggestions}
          disabled={busy}
          onPick={pick}
        />
      ) : null}
      <AskComposer
        placeholder={placeholder}
        sendLabel={sendLabel}
        busy={busy}
        hint={hint}
        suggestions={started || browsing ? [] : suggestions}
        autoFocus={autoFocus}
        context={context}
        contextOn={contextOn}
        contextLabel={contextLabel}
        onContextChange={onContextChange}
        attachments={attachments}
        attachLabel={attachLabel}
        attachAccept={attachAccept}
        detachLabel={detachLabel}
        onAttach={onAttach}
        onDetach={onDetach}
        onAsk={(prompt) => {
          setBrowsing(false)
          onAsk(prompt)
        }}
        onPick={pick}
      />
    </section>
  )
}

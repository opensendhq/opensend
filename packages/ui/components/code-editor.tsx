import { CODE_EDITOR_HIGHLIGHT_LIMIT, MIGRATION_CODE_TEXT_CLASS } from '#ui/constants/migrate-converter'
import type { CodeEditorProps } from '#ui/types/interfaces/migrate'
import { tokenize } from '#ui/components/docs/highlight'
import { Textarea } from '#ui/components/textarea'
import { TOKEN_CLASS, TOKEN_KINDS } from '#ui/constants/docs'
import { useMemo } from 'react'
import { cn } from '#ui/lib/utils'

export function CodeEditor({
  value,
  onValueChange,
  language,
  label,
  placeholder,
  disabled = false,
  readOnly = false,
  textareaRef,
  onFocus,
  onBlur,
  className,
}: CodeEditorProps) {
  const lines = useMemo(
    () =>
      value.length > CODE_EDITOR_HIGHLIGHT_LIMIT
        ? value.split('\n').map((line) => (line ? [{ text: line, kind: TOKEN_KINDS.PLAIN }] : []))
        : tokenize(value, language),
    [value, language],
  )

  return (
    <div dir="ltr" className={cn('relative overflow-auto', className)}>
      <div className="flex min-h-full min-w-max">
        <div
          aria-hidden
          className={cn(
            'text-muted-foreground/60 font-code sticky inset-s-0 z-10 select-none border-e bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] px-3 py-4 text-end tabular-nums',
            MIGRATION_CODE_TEXT_CLASS,
          )}
        >
          {lines.map((_, row) => (
            // eslint-disable-next-line no-array-index-key
            <div key={row}>{row + 1}</div>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <pre
            aria-hidden
            className={cn('font-code pointer-events-none m-0 whitespace-pre px-4 py-4', MIGRATION_CODE_TEXT_CLASS)}
          >
            {lines.map((tokens, row) => (
              // eslint-disable-next-line no-array-index-key
              <span key={row} className="block">
                {tokens.length
                  ? tokens.map((token, column) => (
                      // eslint-disable-next-line no-array-index-key
                      <span key={column} className={TOKEN_CLASS[token.kind]}>
                        {token.text}
                      </span>
                    ))
                  : ' '}
              </span>
            ))}
          </pre>
          <Textarea
            ref={textareaRef}
            variant="ghost"
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            aria-label={label}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            className={cn(
              'font-code caret-foreground absolute inset-0 size-full min-h-0 overflow-hidden whitespace-pre px-4 py-4 text-transparent selection:bg-sky-500/25 selection:text-transparent',
              MIGRATION_CODE_TEXT_CLASS,
            )}
          />
        </div>
      </div>
    </div>
  )
}

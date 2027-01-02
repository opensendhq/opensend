import { CodeScroll } from '#ui/components/code-scroll'
import { CodeTokens } from '#ui/components/code-tokens'
import { CopyButton } from '#ui/components/copy-button'
import { tokenize, tokenizeLine } from '#ui/components/docs/highlight'
import { CODE_LANGUAGES } from '#ui/constants/docs'
import { FRAME_RADIUS, TERMINAL_LINES_CLASS, TERMINAL_PROMPT } from '#ui/constants/ui'
import { terminalLanguage } from '#ui/lib/terminal-language'
import { cn } from '#ui/lib/utils'
import type { TerminalFigureProps } from '#ui/types/interfaces/ui'
import { TerminalWindow } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function TerminalFigure({
  sessions,
  label,
  compact = false,
  className,
}: TerminalFigureProps) {
  return (
    <figure
      className={cn(
        'bg-card text-foreground min-w-0 overflow-hidden border',
        FRAME_RADIUS,
        className,
      )}
    >
      <figcaption className="text-muted-foreground flex items-center gap-2 border-b px-4 py-2.5 text-xs">
        <TerminalWindow aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </figcaption>
      <ul className="divide-y">
        {sessions.map(({ typed, printed }) => (
          <li key={typed} className={cn('min-w-0', compact ? 'text-xs' : 'text-support')}>
            <div className="flex items-start gap-2 pr-2">
              <CodeScroll className={cn(TERMINAL_LINES_CLASS, 'flex-1 pt-3.5')}>
                <code className="font-code">
                  {tokenize(typed, CODE_LANGUAGES.BASH).map((tokens, index) => (
                    // eslint-disable-next-line no-array-index-key
                    <span key={index} className="block">
                      {index === 0 ? (
                        <span aria-hidden className="text-muted-foreground select-none">
                          {TERMINAL_PROMPT}
                        </span>
                      ) : null}
                      <CodeTokens tokens={tokens} />
                    </span>
                  ))}
                </code>
              </CodeScroll>
              <CopyButton
                value={typed}
                label={m['app.codeFigure.copyCommand']()}
                reveal={false}
                className="mt-2.5 shrink-0"
              />
            </div>
            <CodeScroll className={cn(TERMINAL_LINES_CLASS, 'pb-3.5')}>
              <code className="font-code">
                {printed.split('\n').map((line, index) => (
                  // eslint-disable-next-line no-array-index-key
                  <span key={index} className="block">
                    {line ? (
                      <CodeTokens tokens={tokenizeLine(line, terminalLanguage(line))} />
                    ) : (
                      <>&nbsp;</>
                    )}
                  </span>
                ))}
              </code>
            </CodeScroll>
          </li>
        ))}
      </ul>
    </figure>
  )
}

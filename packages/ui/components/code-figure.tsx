import { CodeScroll } from '#ui/components/code-scroll'
import { CodeTokens } from '#ui/components/code-tokens'
import { tokenize } from '#ui/components/docs/highlight'
import {
  CODE_FOLD_CLASS,
  CODE_FOLD_FROM_LINES,
  COPY_REVEAL_GROUP_CLASS,
  FRAME_RADIUS,
} from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { CodeFigureProps } from '#ui/types/interfaces/ui'
import { CaretDown } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'

export function CodeFigure({
  code,
  language,
  caption,
  actions,
  plain,
  tabbed = false,
  fold = false,
  className,
}: CodeFigureProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const lines = plain || !language ? undefined : tokenize(code, language)
  const count = code.split('\n').length
  const folds = fold && count > CODE_FOLD_FROM_LINES

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const figure = event.currentTarget.closest('figure')
    flushSync(() => setOpen(!open))
    if (open) figure?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <figure
      className={cn(
        COPY_REVEAL_GROUP_CLASS,
        'bg-muted/70 ds:bg-card ds:overflow-hidden border p-1.5 dark:bg-white/[0.06] ds:p-0',
        FRAME_RADIUS,
        folds && 'scroll-mt-24',
        className,
      )}
    >
      {(caption || actions) && (
        <figcaption
          className={cn(
            'flex gap-2 px-2.5 ds:border-b ds:pr-2',
            tabbed ? 'items-stretch ds:pl-1.5' : 'items-center pb-1.5 pt-1 ds:py-1.5 ds:pl-4',
          )}
        >
          <span
            className={cn(
              'text-muted-foreground min-w-0 flex-1 text-[11.5px] ds:text-xs',
              tabbed ? 'flex' : 'truncate',
            )}
          >
            {caption}
          </span>
          {actions ? <span className="flex shrink-0 items-center">{actions}</span> : null}
        </figcaption>
      )}

      <div
        id={id}
        className={cn(
          'bg-panelLight dark:bg-panelDark ds:rounded-none ds:bg-transparent overflow-hidden rounded-xl',
          folds && !open && CODE_FOLD_CLASS,
        )}
      >
        <CodeScroll className="px-4 py-3.5 text-[12.5px] leading-[1.7] ds:text-support">
          <code className="font-code">
            {lines
              ? lines.map((tokens, i) => (
                  // eslint-disable-next-line no-array-index-key
                  <span key={i} className="block">
                    {tokens.length ? <CodeTokens tokens={tokens} /> : <>&nbsp;</>}
                  </span>
                ))
              : code}
          </code>
        </CodeScroll>
      </div>
      {folds ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-full items-center justify-center gap-1.5 px-4 py-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset ds:border-t"
        >
          {open ? m['app.codeFigure.fewer']() : m['app.codeFigure.all']({ count })}
          <CaretDown
            aria-hidden
            className={cn('size-3.5 shrink-0 transition-transform duration-150', open && 'rotate-180')}
          />
        </button>
      ) : null}
    </figure>
  )
}

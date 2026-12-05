import { tokenize } from '#ui/components/docs/highlight'
import type { CodeFigureProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'
import { TOKEN_CLASS } from '#ui/constants/docs'
import { COPY_REVEAL_GROUP_CLASS, FRAME_RADIUS } from '#ui/constants/ui'

export function CodeFigure({
  code,
  language,
  caption,
  actions,
  plain,
  tabbed = false,
  className,
}: CodeFigureProps) {
  const lines = plain || !language ? undefined : tokenize(code, language)

  return (
    <figure
      className={cn(
        COPY_REVEAL_GROUP_CLASS,
        'bg-muted/70 ds:bg-card ds:overflow-hidden border p-1.5 dark:bg-white/[0.06] ds:p-0',
        FRAME_RADIUS,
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

      <div className="bg-panelLight dark:bg-panelDark ds:rounded-none ds:bg-transparent overflow-hidden rounded-xl">
        <pre dir="ltr" className="overflow-x-auto px-4 py-3.5 text-[12.5px] leading-[1.7] ds:text-support">
          <code className="font-code">
            {lines
              ? lines.map((tokens, i) => (
                  // eslint-disable-next-line no-array-index-key
                  <span key={i} className="block">
                    {tokens.length ? (
                      tokens.map((token, j) => (
                        // eslint-disable-next-line no-array-index-key
                        <span key={j} className={TOKEN_CLASS[token.kind]}>
                          {token.text}
                        </span>
                      ))
                    ) : (
                      <>&nbsp;</>
                    )}
                  </span>
                ))
              : code}
          </code>
        </pre>
      </div>
    </figure>
  )
}

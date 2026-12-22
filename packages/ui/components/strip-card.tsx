import { DOT_GROUND_CLASS, STRIP_LABEL_CLASS, TICK_GROUND_CLASS } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { StripCardProps } from '#ui/types/interfaces/tones'

export function StripCard({
  label,
  mark,
  figure,
  title,
  tone,
  ticks = false,
  className,
  figureClassName,
  children,
}: StripCardProps) {
  return (
    <div
      data-tone={tone}
      className={cn(
        'bg-card rounded-surface flex min-w-0 flex-col overflow-hidden border',
        className,
      )}
    >
      <div className="flex min-h-11 items-stretch border-b">
        <p
          className={cn(
            STRIP_LABEL_CLASS,
            'text-foreground flex min-w-0 flex-1 items-center px-5 py-2.5 break-words',
          )}
        >
          {label}
        </p>
        {mark ? (
          <span className="text-muted-foreground flex w-11 shrink-0 items-center justify-center border-l [&_svg]:size-4">
            {mark}
          </span>
        ) : null}
      </div>
      {figure ? (
        <div className={cn(DOT_GROUND_CLASS, 'min-w-0 border-b p-5', figureClassName)}>
          {figure}
        </div>
      ) : null}
      {title || children ? (
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-5 sm:p-6">
          {title ? (
            <p className="text-foreground text-[19px] font-medium leading-6 tracking-[-0.02em] break-words">
              {title}
            </p>
          ) : null}
          {children ? (
            <div className="text-muted-foreground text-[15px] leading-6">{children}</div>
          ) : null}
        </div>
      ) : null}
      {ticks ? <div aria-hidden className={cn(TICK_GROUND_CLASS, 'h-5 shrink-0 border-t')} /> : null}
    </div>
  )
}

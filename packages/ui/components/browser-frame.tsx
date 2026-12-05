import { cn } from '#ui/lib/utils'
import type { BrowserFrameProps } from '#ui/types/interfaces/browser-frame'
import { LockSimple } from '@phosphor-icons/react'

export function BrowserFrame({
  address,
  caption,
  children,
  className,
  bodyClassName,
}: BrowserFrameProps) {
  return (
    <figure className={cn('grid gap-2', className)}>
      <div className="rounded-surface shadow-raised overflow-hidden border">
        <div aria-hidden className="bg-secondary flex items-center gap-2 border-b px-3 py-2">
          <span className="bg-gray-a6 size-2.5 rounded-full" />
          <span className="bg-gray-a6 size-2.5 rounded-full" />
          <span className="bg-gray-a6 size-2.5 rounded-full" />
          <span className="bg-background text-muted-foreground ml-2 flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-md border px-2 font-mono text-xs">
            <LockSimple className="size-3 shrink-0" />
            <span className="truncate">{address}</span>
          </span>
        </div>
        <div className={bodyClassName}>{children}</div>
      </div>
      {caption ? (
        <figcaption className="text-muted-foreground px-1 text-xs">{caption}</figcaption>
      ) : null}
    </figure>
  )
}

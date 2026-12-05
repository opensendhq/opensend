import { Button } from '#ui/components/button'
import { IconTile } from '#ui/components/icon-tile'
import { cn } from '#ui/lib/utils'
import type { AskActionCardProps } from '#ui/types/interfaces/ask'
import { CheckCircle } from '@phosphor-icons/react'

export function AskActionCard({
  icon,
  title,
  description,
  children,
  confirmLabel,
  onConfirm,
  dismissLabel,
  onDismiss,
  busy = false,
  done = false,
  doneLabel,
  destructive = false,
  className,
}: AskActionCardProps) {
  return (
    <div className={cn('bg-card rounded-surface border', className)}>
      <div className="flex items-start gap-3 p-3">
        <IconTile icon={icon} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-foreground text-sm font-medium leading-5">{title}</p>
          {description ? (
            <p className="text-muted-foreground text-support leading-5">{description}</p>
          ) : null}
        </div>
      </div>
      {children ? <div className="border-t px-3 py-2.5">{children}</div> : null}
      <div className="flex items-center justify-end gap-2 border-t px-3 py-2">
        {done ? (
          <span className="text-success-text mr-auto flex items-center gap-1.5 text-support leading-5 font-medium">
            <CheckCircle weight="fill" className="size-4" />
            {doneLabel}
          </span>
        ) : (
          <>
            {onDismiss && dismissLabel ? (
              <Button type="button" variant="ghost" size="tiny" disabled={busy} onClick={onDismiss}>
                {dismissLabel}
              </Button>
            ) : null}
            <Button
              type="button"
              size="tiny"
              variant={destructive ? 'destructive' : 'default'}
              isLoading={busy}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

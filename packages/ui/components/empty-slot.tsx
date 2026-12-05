import { EMPTY_SLOT_SIZE_CLASSES, EMPTY_SLOT_SIZES, TONE_VALUES, TONES } from '#ui/constants/ui'
import type { EmptySlotProps, SlotButtonProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { useRetry } from '#ui/hooks/use-retry'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'

export function EmptySlot({
  tone = TONE_VALUES.EMPTY,
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  framed = false,
  size = EMPTY_SLOT_SIZES.DEFAULT,
  page = false,
  children,
}: EmptySlotProps) {
  const { icon: toneIcon, className: iconClass } = TONES[tone]
  const Icon = icon ?? toneIcon
  const sizing = EMPTY_SLOT_SIZE_CLASSES[size]
  const Title = page ? 'h1' : 'h3'

  return (
    <div
      className={cn(
        'flex min-h-full w-full items-center justify-center',
        sizing.root,
        framed && 'bg-card ds:rounded-surface rounded-2xl border',
        className,
      )}
    >
      <div className={cn('flex flex-col items-center text-center', sizing.body)}>
        <span className={cn('bg-muted flex items-center justify-center', sizing.tile)}>
          <Icon className={cn(sizing.icon, iconClass)} />
        </span>

        <Title
          className={cn(
            'text-foreground text-balance font-medium tracking-[-0.01em]',
            sizing.title,
          )}
        >
          {title}
        </Title>

        {description && (
          <p className={cn('text-muted-foreground line-clamp-3 text-balance', sizing.description)}>
            {description}
          </p>
        )}

        {(action || secondaryAction) && (
          <div className={cn('flex flex-wrap items-center justify-center gap-2', sizing.actions)}>
            {action && <SlotButton action={action} />}
            {secondaryAction && <SlotButton action={secondaryAction} variant="outline" />}
          </div>
        )}

        {children && <div className={cn('w-full text-left', sizing.content)}>{children}</div>}
      </div>
    </div>
  )
}

function SlotButton({ action, variant }: SlotButtonProps) {
  const { label, href, onClick, icon: Icon, retry: retries } = action
  const { busy, retry } = useRetry(onClick)
  const content = (
    <>
      {Icon && <Icon className="size-4" />}
      {label}
    </>
  )

  return (
    <Button
      type={href ? undefined : 'button'}
      asChild={!!href}
      variant={variant}
      isLoading={busy}
      onClick={href ? undefined : retries ? () => void retry() : onClick}
      className="ds:h-8"
    >
      {href ? <Link to={href}>{content}</Link> : content}
    </Button>
  )
}

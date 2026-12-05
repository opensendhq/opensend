import type { EscapeCloseButtonProps } from '#ui/types/interfaces/ui'
import { ESCAPE_CLOSE_KEYS, ESCAPE_CLOSE_SHORTCUT } from '#ui/constants/kbd'
import { Button } from '#ui/components/button'
import { X } from '@phosphor-icons/react'
import { Kbd } from '#ui/components/kbd'
import { forwardRef } from 'react'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'

export const EscapeCloseButton = forwardRef<HTMLButtonElement, EscapeCloseButtonProps>(
  ({ label = m['common.actions.close'](), className, ...props }, ref) => (
    <Button
      ref={ref}
      type="button"
      variant="frame"
      size="sm"
      aria-label={label}
      aria-keyshortcuts={ESCAPE_CLOSE_SHORTCUT}
      className={cn(
        'ds:hover:bg-accent ds:hover:text-foreground ds:size-7 ds:border-transparent ds:bg-transparent ds:px-0 ds:shadow-none gap-1.5 px-2 [&_svg]:size-3 ds:[&_svg]:size-4',
        className,
      )}
      {...props}
    >
      <X weight="bold" className="ds:hidden" />
      <X className="ds:block hidden" />
      <Kbd keys={ESCAPE_CLOSE_KEYS} size="sm" tone="ghost" className="ds:hidden" />
    </Button>
  ),
)

EscapeCloseButton.displayName = 'EscapeCloseButton'

import { cva } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import * as React from 'react'

import {
  BUTTON_KEY_HINTS,
  BUTTON_KEY_HINT_TONES,
  DIALOG_DEFAULT_ACTION_KEYS,
  DIALOG_DEFAULT_ACTION_SHORTCUT,
  EASED_UNDERLINE_CLASS,
} from '#ui/constants/ui'
import { DialogDefaultActionScope } from '#ui/components/dialog-default-action'
import type { ButtonProps } from '#ui/types/interfaces/ui'
import { Kbd } from '#ui/components/kbd'
import { PixelLoader } from '#ui/components/pixel-loader'
import { cn } from '#ui/lib/utils'

const buttonVariants = cva(
  'touch-target inline-flex items-center justify-center cursor-pointer gap-2 whitespace-nowrap rounded-control text-sm font-medium ring-offset-background transition-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-default ds:disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 aria-busy:cursor-progress',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 ds:shadow-[0_1px_2px_rgb(0_0_0/0.28),inset_0_1px_0_rgb(255_255_255/0.14)]',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline:
          'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground ds:bg-card ds:shadow-[0_1px_2px_rgb(0_0_0/0.06)]',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        quiet: 'text-muted-foreground hover:bg-accent hover:text-foreground',
        frame:
          'border border-border bg-panelLight text-muted-foreground shadow-[0_1px_0_0_var(--border)] hover:bg-muted hover:text-foreground dark:border-white/10 dark:bg-white/10 dark:shadow-none dark:hover:bg-white/15',
        link: cn('text-primary', EASED_UNDERLINE_CLASS),
        main: 'bg-muted text-primary',
        brand: 'bg-[#141210] text-[#F7F4EC] hover:bg-[#141210]/90',
        auth: 'bg-[#141210] text-[#F7F4EC] hover:bg-[#141210]/90 dark:bg-[#F7F4EC] dark:text-[#141210] dark:hover:bg-[#F7F4EC]/90',
        brandOutline:
          'border border-[#141210]/20 bg-transparent text-[#141210] hover:bg-[#141210]/5',
        authOutline:
          'border border-black/10 bg-white/70 text-[#141210] ring-offset-white hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-[#F7F4EC] dark:ring-offset-[#151517] dark:hover:bg-white/[0.08]',
        brandLight: 'bg-white text-[#141210] shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-white/90',
        destructiveOutline:
          'border border-destructive/40 bg-transparent text-destructive hover:border-destructive hover:bg-destructive/10',
        cloudflare:
          'border border-[#F38020]/40 bg-transparent text-[#C25A11] hover:border-[#F38020] hover:bg-[#F38020]/10 dark:text-[#F6A15C] dark:border-[#F6A15C]/40 dark:hover:border-[#F6A15C] dark:hover:bg-[#F6A15C]/10',
        dropdownItem:
          'select-none gap-2 rounded-sm text-sm outline-none transition-hover focus:bg-accent focus:text-accent-foreground hover:bg-accent',
        rowAction:
          'text-muted-foreground hover:bg-accent hover:text-foreground data-[state=open]:text-foreground',
      },
      size: {
        sm: 'h-[calc(2rem+var(--control-grow))] px-3',
        md: 'h-[calc(2.25rem+var(--control-grow))] px-3',
        lg: 'h-11 px-6',
        tiny: 'h-6 gap-1.5 px-2 text-caption',
        icon: 'size-[calc(2.25rem+var(--control-grow))]',
        iconSmall: 'size-[calc(2rem+var(--control-grow))]',
        iconCompact: 'size-7',
        iconTiny: 'size-6',
        dropdownItem: 'px-2 py-1.5',
        inline: 'h-auto p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
)
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isLoading = false,
      defaultAction = false,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot.Slot : 'button'
    const spinnerMatchesGlyph =
      size === 'lg' || size === 'icon' || size === 'iconCompact' || size === 'iconTiny'
    const insideDialog = React.useContext(DialogDefaultActionScope)
    const actsOnEnter = defaultAction && insideDialog
    const keyHint = actsOnEnter ? BUTTON_KEY_HINTS[size ?? 'md'] : undefined
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size }),
          keyHint?.className,
          isLoading && '[&>svg:not([data-button-spinner])]:hidden',
          className,
        )}
        ref={ref}
        {...props}
        data-dialog-default-action={actsOnEnter ? '' : undefined}
        aria-keyshortcuts={
          actsOnEnter ? DIALOG_DEFAULT_ACTION_SHORTCUT : props['aria-keyshortcuts']
        }
        disabled={isLoading || props.disabled}
        aria-busy={isLoading || props['aria-busy'] || undefined}
      >
        {isLoading ? (
          <PixelLoader
            data-button-spinner=""
            className={spinnerMatchesGlyph ? undefined : 'size-3.5'}
          />
        ) : null}

        <Slot.Slottable>{children}</Slot.Slottable>

        {keyHint ? (
          <Kbd
            aria-hidden
            keys={DIALOG_DEFAULT_ACTION_KEYS}
            size={keyHint.size}
            tone={BUTTON_KEY_HINT_TONES[variant ?? 'default']}
            className="hidden sm:inline-flex"
          />
        ) : null}
      </Comp>
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }

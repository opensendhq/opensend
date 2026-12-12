import type { PasswordInputProps } from '#ui/types/interfaces/ui'
import { Eye, EyeSlash } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'
import { Input } from '#ui/components/input'
import { forwardRef, useState } from 'react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

const passwordToggleVariants = cva(
  'absolute inset-y-0 inset-e-0 flex w-11 items-center justify-center transition-hover',
  {
    variants: {
      variant: {
        default: 'text-muted-foreground hover:text-foreground',
        auth: 'text-black/35 dark:text-white/35 hover:text-black/60 dark:hover:text-white/60',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ className, variant, shown, onShownChange, ...props }, ref) {
    const [ownShown, setOwnShown] = useState(false)
    const show = shown ?? ownShown

    const toggle = () => {
      setOwnShown(!show)
      onShownChange?.(!show)
    }

    return (
      <div className={cn('relative w-full', className)}>
        <Input
          {...props}
          ref={ref}
          variant={variant}
          type={show ? 'text' : 'password'}
          className="pe-11"
        />
        <button
          type="button"
          onClick={toggle}
          aria-pressed={show}
          aria-label={show ? m['app.passwordInput.hide']() : m['app.passwordInput.show']()}
          className={passwordToggleVariants({ variant })}
        >
          {show ? <EyeSlash className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    )
  },
)

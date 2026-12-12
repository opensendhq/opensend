import type { InputOTPProps } from '#ui/types/types/ui'
import type { InputOTPSeparatorProps, InputOTPSlotProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'
import * as React from 'react'
import { OtpContext } from '#ui/components/input-otp/otp-context'
import { useOtp } from '#ui/hooks/use-otp'
import { digitsOnly, isOtpComplete, withDigitsFrom } from '#ui/lib/input-otp'

export const inputOtpSlotVariants = cva(
  'aspect-square w-full min-w-0 rounded-lg border text-center text-[17px] font-medium tabular-nums transition-hover focus-visible:outline-none focus-visible:ring-4 disabled:pointer-events-none disabled:cursor-default',
  {
    variants: {
      variant: {
        default:
          'border-input bg-card focus-visible:border-foreground/40 focus-visible:ring-foreground/10',
        auth: 'border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-[#141210] dark:text-[#F7F4EC] focus-visible:border-black/25 dark:focus-visible:border-white/25 focus-visible:bg-white dark:focus-visible:bg-white/[0.07] focus-visible:ring-black/[0.06] dark:focus-visible:ring-white/[0.06]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

const inputOtpSeparatorVariants = cva('h-0.5 w-3 shrink-0 rounded-full', {
  variants: {
    variant: {
      default: 'bg-muted-foreground/60',
      auth: 'bg-[#141210]/35 dark:bg-[#F7F4EC]/35',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function InputOTP({
  maxLength,
  value,
  onChange,
  onComplete,
  disabled,
  autoFocus,
  variant,
  label,
  containerClassName,
  children,
}: InputOTPProps) {
  const slots = React.useRef<(HTMLInputElement | null)[]>([])
  const announced = React.useRef<string | null>(null)

  const register = React.useCallback((index: number, element: HTMLInputElement | null) => {
    slots.current[index] = element
  }, [])

  const focusSlot = React.useCallback((index: number, select = true) => {
    const target = slots.current[Math.max(0, Math.min(index, slots.current.length - 1))]
    if (!target) return
    target.focus()
    if (select) target.select()
  }, [])

  const commit = React.useCallback(
    (next: string) => {
      onChange(next)
      if (isOtpComplete(next, maxLength) && announced.current !== next) {
        announced.current = next
        onComplete?.(next)
        return
      }
      if (!isOtpComplete(next, maxLength)) announced.current = null
    },
    [maxLength, onChange, onComplete],
  )

  const writeDigits = React.useCallback(
    (from: number, digits: string) => {
      if (!digits) return
      commit(withDigitsFrom(value, from, digits, maxLength))
      focusSlot(Math.min(from + digits.length, maxLength - 1))
    },
    [commit, focusSlot, maxLength, value],
  )

  const clearSlot = React.useCallback(
    (index: number) => {
      if (index >= value.length) return
      const slots = value.split('')
      slots[index] = ' '
      commit(slots.join('').trimEnd())
    },
    [commit, value],
  )

  React.useEffect(() => {
    if (autoFocus) focusSlot(0)
  }, [autoFocus, focusSlot])

  React.useEffect(() => {
    if (value !== '') return
    announced.current = null
    if (slots.current.some((slot) => slot === document.activeElement)) focusSlot(0)
  }, [value, focusSlot])

  const context = React.useMemo(
    () => ({ value, maxLength, disabled, variant, register, focusSlot, writeDigits, clearSlot }),
    [value, maxLength, disabled, variant, register, focusSlot, writeDigits, clearSlot],
  )

  return (
    <OtpContext.Provider value={context}>
      <div
        role="group"
        aria-label={label}
        className={cn('flex w-full items-center gap-2', containerClassName)}
      >
        {children}
      </div>
    </OtpContext.Provider>
  )
}

export function InputOTPGroup({ className, ...props }: React.ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('flex min-w-0 flex-1 items-center gap-2', className)} {...props} />
}

export function InputOTPSeparator({ className }: InputOTPSeparatorProps) {
  const { variant } = useOtp()
  return <span aria-hidden className={cn(inputOtpSeparatorVariants({ variant }), className)} />
}

export function InputOTPSlot({ index, className }: InputOTPSlotProps) {
  const { value, maxLength, disabled, variant, register, focusSlot, writeDigits, clearSlot } =
    useOtp()
  const char = (value[index] ?? '').trim()

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (char) {
        clearSlot(index)
        return
      }
      clearSlot(index - 1)
      focusSlot(index - 1)
      return
    }
    if (event.key === 'Delete') {
      event.preventDefault()
      clearSlot(index)
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusSlot(index - 1)
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusSlot(index + 1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      focusSlot(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      focusSlot(maxLength - 1)
    }
  }

  return (
    <input
      ref={(element) => register(index, element)}
      value={char}
      disabled={disabled}
      inputMode="numeric"
      placeholder="0"
      autoComplete={index === 0 ? 'one-time-code' : 'off'}
      aria-label={`Digit ${index + 1} of ${maxLength}`}
      maxLength={1}
      onChange={(event) => writeDigits(index, digitsOnly(event.target.value).slice(-1))}
      onKeyDown={onKeyDown}
      onPaste={(event) => {
        event.preventDefault()
        writeDigits(
          index,
          digitsOnly(event.clipboardData.getData('text')).slice(0, maxLength - index),
        )
      }}
      onFocus={(event) => event.target.select()}
      className={cn(inputOtpSlotVariants({ variant }), className)}
    />
  )
}

import {
  FIELD_ERROR_CLASS,
  FIELD_ERROR_COLLAPSE_CLASS,
  FIELD_ERROR_MOTION_CLASS,
} from '#ui/constants/ui'
import type { FieldErrorProps, FieldProps } from '#ui/types/interfaces/ui'
import { useState, type ReactNode } from 'react'

import { cn } from '#ui/lib/utils'

export function FieldError({ id, message, className, collapse }: FieldErrorProps) {
  const visible = !!message
  const [shown, setShown] = useState<ReactNode>(message)

  if (message && message !== shown) setShown(message)

  const line = (
    <p
      id={id}
      aria-live="polite"
      aria-hidden={!visible}
      data-visible={visible}
      className={cn(FIELD_ERROR_CLASS, FIELD_ERROR_MOTION_CLASS, className)}
    >
      {shown || '\u00A0'}
    </p>
  )

  if (!collapse) return line

  return (
    <div data-visible={visible} className={FIELD_ERROR_COLLAPSE_CLASS}>
      <div className="min-h-0 overflow-hidden">{line}</div>
    </div>
  )
}

export function Field({
  label,
  hint,
  htmlFor,
  error,
  errorId,
  collapseError,
  children,
  className,
  labelClassName,
}: FieldProps) {
  return (
    <div className={className}>
      {(label || hint) && (
        <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
          {label && (
            <label
              htmlFor={htmlFor}
              className={cn(
                'ds:text-foreground text-support font-medium text-[#141210] dark:text-[#F7F4EC] ds:text-sm',
                labelClassName,
              )}
            >
              {label}
            </label>
          )}
          {hint}
        </div>
      )}
      {children}
      <FieldError id={errorId} message={error} collapse={collapseError} />
    </div>
  )
}

import {
  TOKEN_INPUT_CLASS,
  TOKEN_INPUT_COMMIT_KEYS,
  TOKEN_INPUT_FIELD_CLASS,
  TOKEN_INPUT_SEPARATOR,
  TOKEN_INPUT_TOKEN_CLASS,
} from '#ui/constants/token-input'
import type { TokenInputProps } from '#ui/types/interfaces/token-input'
import { X } from '@phosphor-icons/react'
import { cn } from '#ui/lib/utils'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { useEffect, useRef } from 'react'

export function TokenInput({
  id,
  values,
  text,
  onChange,
  read,
  label,
  placeholder,
  removeLabel,
  invalid = false,
  describedBy,
  disabled = false,
  autoFocus,
  className,
}: TokenInputProps) {
  const field = useRef<HTMLInputElement>(null)
  const startsHere = useRef(autoFocus)

  useEffect(() => {
    if (startsHere.current) field.current?.focus()
  }, [])

  const commit = (typed: string): boolean => {
    const reading = read(typed)
    if (reading.values.length === 0) return false
    onChange([...new Set([...values, ...reading.values])], reading.rest)
    return true
  }

  const type = (typed: string) => {
    if (TOKEN_INPUT_SEPARATOR.test(typed) && commit(typed)) return
    onChange([...values], typed)
  }

  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text')
    if (!pasted.trim() || !commit(`${text}${pasted}`)) return
    event.preventDefault()
  }

  const press = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey) return
    if (event.key === 'Backspace' && text === '' && values.length > 0) {
      event.preventDefault()
      onChange(values.slice(0, -1), '')
      return
    }
    if (!TOKEN_INPUT_COMMIT_KEYS.includes(event.key)) return
    if (event.key === 'Enter') event.preventDefault()
    if (text.trim() && commit(text)) event.preventDefault()
  }

  return (
    <div
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(TOKEN_INPUT_CLASS, className)}
      onPointerDown={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        field.current?.focus()
      }}
    >
      {values.map((value) => (
        <span key={value} className={TOKEN_INPUT_TOKEN_CLASS}>
          <span className="truncate">{value}</span>
          <button
            type="button"
            aria-label={removeLabel(value)}
            disabled={disabled}
            onClick={() => {
              onChange(
                values.filter((other) => other !== value),
                text,
              )
              field.current?.focus()
            }}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring -mr-1 shrink-0 cursor-pointer rounded-full p-0.5 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-default"
          >
            <X aria-hidden className="size-3" />
          </button>
        </span>
      ))}
      <input
        ref={field}
        id={id}
        value={text}
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        placeholder={values.length === 0 ? placeholder : undefined}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => type(event.target.value)}
        onPaste={paste}
        onKeyDown={press}
        onBlur={() => {
          if (text.trim()) commit(text)
        }}
        className={TOKEN_INPUT_FIELD_CLASS}
      />
    </div>
  )
}

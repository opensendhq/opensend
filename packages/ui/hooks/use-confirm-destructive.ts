import { useEffect, useRef, useState } from 'react'
import { COPY_RESET_DELAY_MS } from '#ui/constants/hooks'
import type { UseConfirmDestructiveOptions } from '#ui/types/interfaces/ui'
import { useResetOnOpen } from '#ui/hooks/use-reset-on-open'

export function useConfirmDestructive({ open, confirmWord }: UseConfirmDestructiveOptions) {
  const [typed, setTyped] = useState('')
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useResetOnOpen(open, () => {
    setTyped('')
    setCopied(false)
  })

  const armed = !confirmWord || typed.trim().toLowerCase() === confirmWord.trim().toLowerCase()
  const mismatch = Boolean(confirmWord) && typed.length > 0 && !armed

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPY_RESET_DELAY_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = () => {
    if (!confirmWord) return
    void navigator.clipboard?.writeText(confirmWord).then(
      () => setCopied(true),
      () => undefined,
    )
  }

  const focusInput = (event: Event) => {
    if (!confirmWord) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  return { typed, setTyped, copied, inputRef, armed, mismatch, copy, focusInput }
}

import { INVALID_FIELD_SELECTOR } from '#ui/constants/focus'
import { useEffect } from 'react'
import type { RefObject } from 'react'

export function useInvalidFocus(form: RefObject<HTMLElement | null>, refusals: number): void {
  useEffect(() => {
    if (refusals > 0) form.current?.querySelector<HTMLElement>(INVALID_FIELD_SELECTOR)?.focus()
  }, [form, refusals])
}

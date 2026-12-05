import { useCallback, useEffect, useId, useSyncExternalStore } from 'react'
import { SEARCH_FOCUS_KEY } from '#ui/constants/ui'
import { useHotkeys } from 'react-hotkeys-hook'
import type { RefObject } from 'react'
import { announce, subscribe, noHolder } from '#ui/lib/focus-shortcut'

let claims: string[] = []

const holder = () => claims[claims.length - 1] ?? null

export function useFocusShortcut(ref: RefObject<HTMLInputElement | null>, enabled: boolean) {
  const id = useId()

  useEffect(() => {
    if (!enabled) return
    claims = [...claims.filter((one) => one !== id), id]
    announce()
    return () => {
      claims = claims.filter((one) => one !== id)
      announce()
    }
  }, [enabled, id])

  const held = useSyncExternalStore(subscribe, holder, noHolder)
  const owns = enabled && held === id

  const focus = useCallback(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [ref])

  useHotkeys(SEARCH_FOCUS_KEY, focus, { enabled: owns, useKey: true, preventDefault: true }, [
    focus,
  ])

  return owns
}

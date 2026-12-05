import * as React from 'react'
import { MOBILE_BREAKPOINT } from '#ui/constants/hooks'
import { subscribe } from '#ui/lib/is-mobile'

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.innerWidth < MOBILE_BREAKPOINT,
    () => false,
  )
}

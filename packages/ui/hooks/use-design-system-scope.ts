import {
  DESIGN_SYSTEM_ATTRIBUTE,
  DESIGN_SYSTEM_SURFACE_ATTRIBUTE,
  DESIGN_SYSTEM_SURFACES,
} from '#ui/constants/design-system'
import type { DesignSystemSurface } from '#ui/types/types/design-system'
import { useLayoutEffect } from 'react'

export function useDesignSystemScope(surface: DesignSystemSurface = DESIGN_SYSTEM_SURFACES.SITE) {
  useLayoutEffect(() => {
    const root = document.documentElement
    if (root.hasAttribute(DESIGN_SYSTEM_ATTRIBUTE)) return
    root.setAttribute(DESIGN_SYSTEM_ATTRIBUTE, '')
    return () => {
      root.removeAttribute(DESIGN_SYSTEM_ATTRIBUTE)
    }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    const held = root.getAttribute(DESIGN_SYSTEM_SURFACE_ATTRIBUTE)
    root.setAttribute(DESIGN_SYSTEM_SURFACE_ATTRIBUTE, surface)
    return () => {
      if (held === null) root.removeAttribute(DESIGN_SYSTEM_SURFACE_ATTRIBUTE)
      else root.setAttribute(DESIGN_SYSTEM_SURFACE_ATTRIBUTE, held)
    }
  }, [surface])
}

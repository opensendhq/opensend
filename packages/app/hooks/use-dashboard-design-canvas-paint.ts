import {
  designCanvasMarkSelected,
  designCanvasReveal,
  designCanvasSyncText,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import { designCanvasFonts, designCanvasPaint } from '@/lib/dashboard-design-canvas-paint'
import type { DashboardDesignCanvasPaintOptions } from '@/types/interfaces/dashboard-design-canvas'
import { EMAIL_FRAME_SCHEMES } from '@repo/ui/constants/mail'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import { useEffect, useRef, useState } from 'react'

export function useDashboardDesignCanvasPaint({
  canvas,
  html,
  revision,
  body,
  selectedId,
  scheme,
  drawn,
}: DashboardDesignCanvasPaintOptions): EmailFrameScheme {
  const { hostRef, rootRef, editingRef, quietRef, paintedRef, view } = canvas
  const awaited = useRef(false)
  const [shown, setShown] = useState<EmailFrameScheme>(EMAIL_FRAME_SCHEMES.LIGHT)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const root = rootRef.current ?? host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    rootRef.current = root
    if (editingRef.current) return
    setShown(designCanvasPaint(root, html, { ...view.current, scheme, drawn }))
    paintedRef.current = html
    const wanted = view.current.selectedId
    if (!awaited.current || !wanted || !designCanvasVisibleElement(root, wanted)) return
    awaited.current = false
    designCanvasReveal(root, wanted)
  }, [html, revision, scheme])

  useEffect(() => () => designCanvasFonts(null), [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || editingRef.current) return
    designCanvasSyncText(root, body)
  }, [body])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    designCanvasMarkSelected(root, selectedId)
    const quiet = quietRef.current
    quietRef.current = false
    awaited.current = Boolean(selectedId) && !designCanvasVisibleElement(root, selectedId ?? '')
    if (selectedId && !quiet && !awaited.current) designCanvasReveal(root, selectedId)
  }, [selectedId])

  return shown
}

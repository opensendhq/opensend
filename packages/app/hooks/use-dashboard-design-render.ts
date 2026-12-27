import {
  DASHBOARD_DESIGN_RENDER_DELAY_MS,
  DASHBOARD_DESIGN_RENDER_IDLE,
} from '@/constants/dashboard-design-render'
import type {
  DashboardDesignRender,
  DashboardDesignRenderShown,
} from '@/types/interfaces/dashboard-design'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { designRefusal } from '@/lib/dashboard-design-code'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

export function useDashboardDesignRender(
  design: DashboardDesign | null,
  variables?: Record<string, string>,
): DashboardDesignRender {
  const api = useDashboard()
  const { mutateAsync } = useMutation(api.templates.render.mutationOptions())
  const [shown, setShown] = useState<DashboardDesignRenderShown | null>(null)
  const [failed, setFailed] = useState(false)
  const [reason, setReason] = useState<string | null>(null)
  const values = JSON.stringify(variables ?? {})
  const typing = useRef(false)

  useEffect(() => {
    if (!design) return
    let live = true
    const pause = typing.current ? DASHBOARD_DESIGN_RENDER_DELAY_MS : 0
    typing.current = true
    const timer = setTimeout(() => {
      mutateAsync({ design, marks: true, variables: JSON.parse(values) as Record<string, string> })
        .then((made) => {
          if (!live) return
          setShown({ design, values, html: made.html, text: made.text })
          setFailed(false)
          setReason(null)
        })
        .catch((error: unknown) => {
          if (!live) return
          setFailed(true)
          setReason(designRefusal(error))
        })
    }, pause)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [design, mutateAsync, values])

  if (!design) return DASHBOARD_DESIGN_RENDER_IDLE
  return {
    html: shown?.html ?? null,
    text: shown?.text ?? null,
    body: shown?.design.body ?? null,
    stale: shown?.design !== design || shown.values !== values,
    failed,
    reason,
  }
}

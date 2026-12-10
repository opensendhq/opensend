import { DASHBOARD_WORKSPACE_STEP_ORDER, DASHBOARD_WORKSPACE_STEPS } from '@/constants/dashboard-workspace-copy'
import { dashboardBase64 } from '@/lib/dashboard-files'
import type {
  DashboardWorkspaceStepsState,
  UseDashboardWorkspaceStepsOptions,
} from '@/types/interfaces/dashboard-workspace'
import { DASHBOARD_BILLING_INTERVALS } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '@repo/api/types/types/dashboard-sets'
import { useObjectUrl } from '@repo/ui/hooks/use-object-url'
import { useState } from 'react'

export function useDashboardWorkspaceSteps({
  initialName = '',
  steps = DASHBOARD_WORKSPACE_STEP_ORDER,
  onDone,
}: UseDashboardWorkspaceStepsOptions): DashboardWorkspaceStepsState {
  const [at, setAt] = useState(0)
  const [name, setName] = useState(initialName)
  const [file, setFile] = useState<File | null>(null)
  const [planId, setPlan] = useState<DashboardPlanId | null>(null)
  const [interval, setInterval] = useState<DashboardBillingInterval>(
    DASHBOARD_BILLING_INTERVALS.MONTH,
  )
  const [busy, setBusy] = useState(false)
  const picture = useObjectUrl(file)

  const index = Math.min(at, steps.length - 1)
  const step = steps[index] ?? DASHBOARD_WORKSPACE_STEPS.NAME
  const last = index >= steps.length - 1
  const paid = steps.includes(DASHBOARD_WORKSPACE_STEPS.PLAN)
  const ready =
    step === DASHBOARD_WORKSPACE_STEPS.PLAN ? planId !== null : name.trim() !== ''

  const finish = async () => {
    setBusy(true)
    try {
      const image = file ? dashboardBase64(new Uint8Array(await file.arrayBuffer())) : undefined
      await onDone({
        name: name.trim(),
        ...(image === undefined ? {} : { image }),
        ...(paid && planId ? { planId, interval } : {}),
      })
    } finally {
      setBusy(false)
    }
  }

  return {
    step,
    at: index + 1,
    of: steps.length,
    last,
    name,
    picture,
    planId,
    interval,
    busy,
    ready,
    setName,
    setPicture: setFile,
    setPlan,
    setInterval,
    back: () => setAt(Math.max(0, index - 1)),
    submit: () => {
      if (!ready || busy) return
      if (!last) {
        setAt(index + 1)
        return
      }
      void finish()
    },
    reset: () => {
      setAt(0)
      setName(initialName)
      setFile(null)
      setPlan(null)
      setInterval(DASHBOARD_BILLING_INTERVALS.MONTH)
      setBusy(false)
    },
  }
}

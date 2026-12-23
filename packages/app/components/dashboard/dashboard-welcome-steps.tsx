import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import { DashboardWorkspaceSteps } from '@/components/dashboard/dashboard-workspace-steps'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import {
  DASHBOARD_WORKSPACE_BACK,
  DASHBOARD_WORKSPACE_CONTINUE,
  DASHBOARD_WORKSPACE_NOT_SAVED,
  DASHBOARD_WORKSPACE_STEP_COPY,
  DASHBOARD_WORKSPACE_WELCOME_ACTION,
  dashboardWorkspaceStepLabel,
} from '@/constants/dashboard-workspace-copy'
import { useDashboardWorkspaceSteps } from '@/hooks/use-dashboard-workspace-steps'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardWelcomeStepsProps } from '@/types/interfaces/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

export function DashboardWelcomeSteps({ workspace }: DashboardWelcomeStepsProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const save = useMutation(api.workspace.update.mutationOptions())
  const state = useDashboardWorkspaceSteps({
    onDone: async (draft) => {
      try {
        const next = await save.mutateAsync(draft)
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        void queryClient.invalidateQueries(api.account.get.pathFilter())
      } catch (error) {
        dashboardFailed(DASHBOARD_WORKSPACE_NOT_SAVED())(error)
      }
    },
  })
  const copy = DASHBOARD_WORKSPACE_STEP_COPY[state.step]
  const submit = useRef<HTMLButtonElement>(null)
  const { at } = state

  useEffect(() => {
    if (at > 1) submit.current?.focus()
  }, [at])

  return (
    <DashboardSignInFrame title={copy.title()} description={copy.description()}>
      <form
        noValidate
        className="flex flex-col gap-4"
        data-demo="welcome"
        onSubmit={(event) => {
          event.preventDefault()
          state.submit()
        }}
      >
        <p className="text-muted-foreground -mt-4 text-xs">
          {dashboardWorkspaceStepLabel(state.at, state.of)}
        </p>
        <DashboardWorkspaceSteps state={state} seed={workspace.id} autoFocus />
        <div className="flex gap-2">
          {state.at > 1 ? (
            <Button type="button" variant="outline" disabled={state.busy} onClick={state.back}>
              {DASHBOARD_WORKSPACE_BACK()}
            </Button>
          ) : null}
          <Button
            ref={submit}
            type="submit"
            className="flex-1"
            data-demo="welcome-submit"
            disabled={!state.ready}
            isLoading={state.busy}
          >
            {state.last ? DASHBOARD_WORKSPACE_WELCOME_ACTION() : DASHBOARD_WORKSPACE_CONTINUE()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
        </div>
      </form>
    </DashboardSignInFrame>
  )
}

import {
  DASHBOARD_WORKSPACE_BACK,
  DASHBOARD_WORKSPACE_CONTINUE,
  DASHBOARD_WORKSPACE_CREATE_FRAME,
  DASHBOARD_WORKSPACE_NOT_CREATED,
  DASHBOARD_WORKSPACE_PAID_STEPS,
  DASHBOARD_WORKSPACE_PAY_ACTION,
  DASHBOARD_WORKSPACE_STEP_COPY,
  DASHBOARD_WORKSPACE_STEP_ORDER,
  dashboardWorkspaceStepLabel,
} from '@/constants/dashboard-workspace-copy'
import {
  DASHBOARD_WORKSPACE_CREATE_ACTION,
  DASHBOARD_WORKSPACE_CREATED_TITLE,
  dashboardWorkspaceCreatedLine,
} from '@/constants/dashboard-workspace-switch'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardWorkspaceCreateDialogProps } from '@/types/interfaces/dashboard-workspace'
import { DashboardWorkspaceSteps } from '@/components/dashboard/dashboard-workspace-steps'
import { useDashboardWorkspaceSteps } from '@/hooks/use-dashboard-workspace-steps'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_FREE_PLAN } from '@repo/api/constants/dashboard-defaults'
import { DASHBOARD_MEMBER_ROLES } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { askForNewWorkspace } from '@/lib/dashboard-workspace-change'
import { DASHBOARD_CREATE_CANCEL } from '@/constants/dashboard-lists'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'

export function DashboardWorkspaceCreateDialog({
  open,
  onOpenChange,
}: DashboardWorkspaceCreateDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const create = useMutation(api.workspace.create.mutationOptions())
  const account = useQuery(api.account.get.queryOptions({})).data
  const paid =
    account?.workspaces.some(
      (entry) =>
        entry.role === DASHBOARD_MEMBER_ROLES.OWNER && entry.plan === DASHBOARD_FREE_PLAN.id,
    ) ?? false
  const state = useDashboardWorkspaceSteps({
    steps: paid ? DASHBOARD_WORKSPACE_PAID_STEPS : DASHBOARD_WORKSPACE_STEP_ORDER,
    onDone: async (draft) => {
      try {
        const made = await create.mutateAsync(draft)
        if (made.checkout) {
          window.location.assign(made.checkout)
          return
        }
        chooseWorkspace(made.id)
        onOpenChange(false)
        void navigate(DASHBOARD_HOME_PATH)
        askForNewWorkspace(queryClient)
        toast.success(DASHBOARD_WORKSPACE_CREATED_TITLE(), {
          description: dashboardWorkspaceCreatedLine(made.workspace?.name ?? draft.name),
        })
      } catch (error) {
        dashboardFailed(DASHBOARD_WORKSPACE_NOT_CREATED())(error)
      }
    },
  })
  const copy = DASHBOARD_WORKSPACE_STEP_COPY[state.step]

  useResetOnOpen(open, state.reset)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_WORKSPACE_CREATE_FRAME()}
        onFormSubmit={state.submit}
        frameActions={
          <>
            {state.at > 1 ? (
              <Button type="button" variant="ghost" disabled={state.busy} onClick={state.back}>
                {DASHBOARD_WORKSPACE_BACK()}
              </Button>
            ) : (
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {DASHBOARD_CREATE_CANCEL()}
                </Button>
              </DialogClose>
            )}
            <Button
              type="submit"
              defaultAction
              data-demo="workspace-submit"
              disabled={!state.ready || state.busy}
              isLoading={state.busy}
            >
              {state.last
                ? paid
                  ? DASHBOARD_WORKSPACE_PAY_ACTION()
                  : DASHBOARD_WORKSPACE_CREATE_ACTION()
                : DASHBOARD_WORKSPACE_CONTINUE()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <p className="text-muted-foreground text-xs">
            {dashboardWorkspaceStepLabel(state.at, state.of)}
          </p>
          <DialogTitle>{copy.title()}</DialogTitle>
          <DialogDescription>{copy.description()}</DialogDescription>
        </DialogHeader>
        <DashboardWorkspaceSteps state={state} seed={state.name} autoFocus />
      </DialogContent>
    </Dialog>
  )
}

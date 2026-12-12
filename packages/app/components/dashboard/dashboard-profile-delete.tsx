import {
  DASHBOARD_PROFILE_DANGER_TITLE,
  DASHBOARD_PROFILE_DELETE_ACTION,
  DASHBOARD_PROFILE_DELETE_DESCRIPTION,
  DASHBOARD_PROFILE_DELETE_DONE_LINE,
  DASHBOARD_PROFILE_DELETE_DONE_TITLE,
  DASHBOARD_PROFILE_DELETE_FAILED,
  DASHBOARD_PROFILE_DELETE_HINT,
  DASHBOARD_PROFILE_DELETE_LABEL,
  DASHBOARD_PROFILE_DELETE_SECOND_STEP_MISSING,
  DASHBOARD_PROFILE_DELETE_TITLE,
  DASHBOARD_PROFILE_EMAIL_SECOND_STEP,
} from '@/constants/dashboard-profile'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import { DASHBOARD_ACTOR_KINDS } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDashboardTwoFactor } from '@/hooks/use-dashboard-two-factor'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { shownMessage } from '@repo/client/lib/shown-error'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Field } from '@repo/ui/components/field'
import { Trash } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useId, useState } from 'react'
import { DASHBOARD_SECOND_STEP_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardProfileDelete() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const viewer = useDashboardWorkspace().data?.viewer
  const secondStep = useDashboardTwoFactor().data?.enabled === true
  const person = viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION
  const email = viewer?.email ?? ''
  const codeId = useId()
  const problemId = useId()
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')

  useResetOnOpen(open, () => {
    setCode('')
    setProblem('')
  })

  const leave = useMutation(
    api.account.remove.mutationOptions({
      onSuccess: () => {
        setOpen(false)
        toast.success(DASHBOARD_PROFILE_DELETE_DONE_TITLE(), {
          description: DASHBOARD_PROFILE_DELETE_DONE_LINE(),
        })
        void dashboardAuth.signOut().finally(() => {
          chooseWorkspace(null)
          queryClient.clear()
          void navigate(dashboardSignInPath(), { replace: true })
        })
      },
      onError: (error) => {
        const shown = shownMessage(error, () => DASHBOARD_PROFILE_DELETE_FAILED())
        if (secondStep) setProblem(shown)
        else toast.error(DASHBOARD_PROFILE_DELETE_FAILED(), { description: shown })
      },
    }),
  )

  const confirm = () => {
    if (leave.isPending) return
    if (secondStep && code.trim() === '') {
      setProblem(DASHBOARD_PROFILE_DELETE_SECOND_STEP_MISSING())
      return
    }
    leave.mutate({ confirm: email, ...(secondStep ? { twoFactorCode: code.trim() } : {}) })
  }

  return (
    <>
      <SettingsSection title={DASHBOARD_PROFILE_DANGER_TITLE()}>
        <SettingsRow
          label={DASHBOARD_PROFILE_DELETE_LABEL()}
          hint={DASHBOARD_PROFILE_DELETE_HINT()}
          action={
            <Button
              type="button"
              size="sm"
              variant="destructiveOutline"
              data-demo="delete-account"
              disabled={!person || leave.isPending}
              onClick={() => setOpen(true)}
            >
              <Trash />
              {DASHBOARD_PROFILE_DELETE_ACTION()}
            </Button>
          }
        />
      </SettingsSection>
      <ConfirmDestructive
        open={open}
        onOpenChange={setOpen}
        title={DASHBOARD_PROFILE_DELETE_TITLE()}
        description={DASHBOARD_PROFILE_DELETE_DESCRIPTION()}
        actionLabel={DASHBOARD_PROFILE_DELETE_ACTION()}
        confirmWord={email}
        busy={leave.isPending}
        onConfirm={confirm}
      >
        {secondStep ? (
          <Field
            label={DASHBOARD_PROFILE_EMAIL_SECOND_STEP()}
            htmlFor={codeId}
            error={problem}
            errorId={problemId}
            collapseError
          >
            <Input
              placeholder={DASHBOARD_SECOND_STEP_PLACEHOLDER()}
              id={codeId}
              value={code}
              autoComplete="one-time-code"
              aria-invalid={problem ? true : undefined}
              aria-describedby={problemId}
              onChange={(event) => {
                setCode(event.target.value)
                setProblem('')
              }}
            />
          </Field>
        ) : null}
      </ConfirmDestructive>
    </>
  )
}

import {
  DASHBOARD_PROFILE_EMAIL_CHANGED_TITLE,
  DASHBOARD_PROFILE_EMAIL_CODE,
  DASHBOARD_PROFILE_EMAIL_CODE_MISSING,
  DASHBOARD_PROFILE_EMAIL_CONFIRM,
  DASHBOARD_PROFILE_EMAIL_DESCRIPTION,
  DASHBOARD_PROFILE_EMAIL_FAILED,
  DASHBOARD_PROFILE_EMAIL_FRAME,
  DASHBOARD_PROFILE_EMAIL_LINKED,
  DASHBOARD_PROFILE_EMAIL_MISSING,
  DASHBOARD_PROFILE_EMAIL_NEW,
  DASHBOARD_PROFILE_EMAIL_OTHER,
  DASHBOARD_PROFILE_EMAIL_SECOND_STEP,
  DASHBOARD_PROFILE_EMAIL_SECOND_STEP_HINT,
  DASHBOARD_PROFILE_EMAIL_SEND,
  DASHBOARD_PROFILE_EMAIL_STALE_DESCRIPTION,
  DASHBOARD_PROFILE_EMAIL_STALE_KEY,
  DASHBOARD_PROFILE_EMAIL_TITLE,
  DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
  dashboardProfileEmailChanged,
  dashboardProfileEmailSent,
} from '@/constants/dashboard-profile'
import {
  DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN,
  DASHBOARD_TWO_FACTOR_STALE_TITLE,
} from '@/constants/dashboard-two-factor'
import { useDashboardProviderLinked } from '@/hooks/use-dashboard-provider-linked'
import { useDashboardSignInAgain } from '@/hooks/use-dashboard-sign-in-again'
import { m } from '@repo/messages/paraglide/messages'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import type { DashboardProfileEmailDialogProps } from '@/types/interfaces/dashboard-live'
import { DASHBOARD_EMAIL_CODE_DIGITS } from '@repo/api/constants/dashboard-account'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { errorData } from '@repo/client/lib/query-errors'
import { shownMessage } from '@repo/client/lib/shown-error'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Field } from '@repo/ui/components/field'
import { toast } from '@repo/ui/lib/toast'
import { useId, useState } from 'react'
import { DASHBOARD_EMAIL_CODE_PLACEHOLDER, DASHBOARD_SECOND_STEP_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardProfileEmailDialog({
  open,
  onOpenChange,
  current,
  secondStep,
  fresh,
}: DashboardProfileEmailDialogProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const signInAgain = useDashboardSignInAgain()
  const linked = useDashboardProviderLinked()
  const addressId = useId()
  const secondId = useId()
  const codeId = useId()
  const problemId = useId()
  const [address, setAddress] = useState('')
  const [second, setSecond] = useState('')
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [problem, setProblem] = useState('')
  const [refused, setRefused] = useState(false)
  const stale = !secondStep && sentTo === '' && (!fresh || refused)

  useResetOnOpen(open, () => {
    setAddress('')
    setSecond('')
    setCode('')
    setSentTo('')
    setProblem('')
    setRefused(false)
  })

  const failed = (error: unknown) => {
    setRefused(errorData(error)?.messageKey === DASHBOARD_PROFILE_EMAIL_STALE_KEY)
    setProblem(shownMessage(error, () => DASHBOARD_PROFILE_EMAIL_FAILED()))
  }

  const ask = useMutation(
    api.account.edit.mutationOptions({
      onSuccess: (answer) => {
        setSentTo(answer.email)
        setProblem('')
      },
      onError: failed,
    }),
  )

  const confirm = useMutation(
    api.account.verify.mutationOptions({
      onSuccess: (account) => {
        queryClient.setQueryData(api.account.get.queryKey({}), account)
        void queryClient.invalidateQueries(api.workspace.get.pathFilter())
        void queryClient.invalidateQueries(api.members.list.pathFilter())
        void queryClient.invalidateQueries({ queryKey: DASHBOARD_SIGN_IN_PROVIDERS_QUERY })
        onOpenChange(false)
        toast.success(DASHBOARD_PROFILE_EMAIL_CHANGED_TITLE(), {
          description: dashboardProfileEmailChanged(account.user?.email ?? sentTo),
        })
      },
      onError: failed,
    }),
  )

  const busy = ask.isPending || confirm.isPending

  const submit = () => {
    if (busy) return
    if (sentTo) {
      if (code.trim() === '') return setProblem(DASHBOARD_PROFILE_EMAIL_CODE_MISSING())
      confirm.mutate({ email: sentTo, code: code.trim() })
      return
    }
    if (address.trim() === '') return setProblem(DASHBOARD_PROFILE_EMAIL_MISSING())
    ask.mutate({
      email: address.trim(),
      ...(secondStep ? { twoFactorCode: second.trim() } : {}),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_PROFILE_EMAIL_FRAME()}
        onFormSubmit={stale ? signInAgain : submit}
        frameActions={
          <>
            {sentTo ? (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setSentTo('')
                  setCode('')
                  setProblem('')
                }}
              >
                {DASHBOARD_PROFILE_EMAIL_OTHER()}
              </Button>
            ) : (
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {m['common.actions.cancel']()}
                </Button>
              </DialogClose>
            )}
            <Button type="submit" defaultAction isLoading={busy} data-demo="email-change-submit">
              {stale
                ? DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN()
                : sentTo
                  ? DASHBOARD_PROFILE_EMAIL_CONFIRM()
                  : DASHBOARD_PROFILE_EMAIL_SEND()}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>
            {stale ? DASHBOARD_TWO_FACTOR_STALE_TITLE() : DASHBOARD_PROFILE_EMAIL_TITLE()}
          </DialogTitle>
          <DialogDescription>
            {stale
              ? DASHBOARD_PROFILE_EMAIL_STALE_DESCRIPTION()
              : sentTo
                ? dashboardProfileEmailSent(sentTo)
                : linked
                  ? DASHBOARD_PROFILE_EMAIL_LINKED()
                  : DASHBOARD_PROFILE_EMAIL_DESCRIPTION()}
          </DialogDescription>
        </DialogHeader>
        {stale ? null : sentTo ? (
          <Field
            label={DASHBOARD_PROFILE_EMAIL_CODE()}
            htmlFor={codeId}
            error={problem}
            errorId={problemId}
            collapseError
          >
            <Input
              placeholder={DASHBOARD_EMAIL_CODE_PLACEHOLDER()}
              id={codeId}
              value={code}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={DASHBOARD_EMAIL_CODE_DIGITS}
              autoFocus
              aria-invalid={problem ? true : undefined}
              aria-describedby={problemId}
              onChange={(event) => {
                setCode(event.target.value)
                setProblem('')
              }}
            />
          </Field>
        ) : (
          <div className="flex flex-col gap-3">
            <Field
              label={DASHBOARD_PROFILE_EMAIL_NEW()}
              htmlFor={addressId}
              error={secondStep ? '' : problem}
              errorId={problemId}
              collapseError
            >
              <Input
                id={addressId}
                type="email"
                value={address}
                placeholder={current}
                autoComplete="email"
                autoFocus
                aria-invalid={!secondStep && problem ? true : undefined}
                aria-describedby={problemId}
                onChange={(event) => {
                  setAddress(event.target.value)
                  setProblem('')
                }}
              />
            </Field>
            {secondStep ? (
              <Field
                label={DASHBOARD_PROFILE_EMAIL_SECOND_STEP()}
                hint={DASHBOARD_PROFILE_EMAIL_SECOND_STEP_HINT()}
                htmlFor={secondId}
                error={problem}
                errorId={problemId}
                collapseError
              >
                <Input
                  placeholder={DASHBOARD_SECOND_STEP_PLACEHOLDER()}
                  id={secondId}
                  value={second}
                  autoComplete="one-time-code"
                  aria-invalid={problem ? true : undefined}
                  aria-describedby={problemId}
                  onChange={(event) => {
                    setSecond(event.target.value)
                    setProblem('')
                  }}
                />
              </Field>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

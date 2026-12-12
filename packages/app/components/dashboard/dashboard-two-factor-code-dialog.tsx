import { DashboardTwoFactorCodes } from '@/components/dashboard/dashboard-two-factor-codes'
import {
  DASHBOARD_TWO_FACTOR_CODE_COPY,
  DASHBOARD_TWO_FACTOR_CODE_MODES,
  DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_CODES_TITLE,
  DASHBOARD_TWO_FACTOR_DONE,
  DASHBOARD_TWO_FACTOR_FAILED,
  DASHBOARD_TWO_FACTOR_PROOF_LABEL,
  DASHBOARD_TWO_FACTOR_PROOF_MISSING,
  DASHBOARD_TWO_FACTOR_PROOF_PLACEHOLDER,
  DASHBOARD_TWO_FACTOR_TITLE,
  dashboardTwoFactorOffWarning,
  dashboardTwoFactorProblem,
} from '@/constants/dashboard-two-factor'
import type { DashboardTwoFactorCodeDialogProps } from '@/types/interfaces/dashboard-two-factor'
import { Warning } from '@phosphor-icons/react'
import {
  twoFactorBackupCodes,
  twoFactorDisable,
  twoFactorPrograms,
} from '@repo/client/lib/dashboard-two-factor'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Notice } from '@repo/ui/components/notice'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'

export function DashboardTwoFactorCodeDialog({
  open,
  onOpenChange,
  mode,
  account,
  required,
}: DashboardTwoFactorCodeDialogProps) {
  const codeId = useId()
  const problemId = useId()
  const queryClient = useQueryClient()
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [made, setMade] = useState<string[]>([])
  const copy = DASHBOARD_TWO_FACTOR_CODE_COPY[mode]
  const disabling = mode === DASHBOARD_TWO_FACTOR_CODE_MODES.DISABLE
  const saving = made.length > 0

  useResetOnOpen(open, () => {
    setCode('')
    setProblem('')
    setBusy(false)
    setMade([])
  })

  const refused = (refusal: string) => setProblem(dashboardTwoFactorProblem(refusal))

  const settled = (refusal: string) => {
    if (refusal) return refused(refusal)
    onOpenChange(false)
    toast.success(copy.doneTitle(), { description: copy.doneDescription() })
    void queryClient.invalidateQueries()
  }

  const changed = (): Promise<void> => {
    if (disabling) return twoFactorDisable(code).then(({ refusal }) => settled(refusal))
    const on = mode === DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_ON
    return twoFactorPrograms(on, code).then(({ refusal }) => settled(refusal))
  }

  const renew = () =>
    twoFactorBackupCodes(code).then(({ data, refusal }) => {
      if (!data) return refused(refusal)
      setMade(data.backupCodes)
      void queryClient.invalidateQueries()
    })

  const submit = () => {
    if (busy || saving) return
    if (code.trim() === '') {
      setProblem(DASHBOARD_TWO_FACTOR_PROOF_MISSING())
      return
    }
    setBusy(true)
    setProblem('')
    void (mode === DASHBOARD_TWO_FACTOR_CODE_MODES.CODES ? renew() : changed())
      .catch(() => setProblem(DASHBOARD_TWO_FACTOR_FAILED()))
      .finally(() => setBusy(false))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_TWO_FACTOR_TITLE()}
        hideClose={saving}
        onFormSubmit={saving ? undefined : submit}
        onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault()
        }}
        onInteractOutside={(event) => {
          if (saving) event.preventDefault()
        }}
        onCloseAutoFocus={() => {
          setMade([])
          setCode('')
        }}
        frameActions={
          saving ? (
            <DialogClose asChild>
              <Button type="button" defaultAction>
                {DASHBOARD_TWO_FACTOR_DONE()}
              </Button>
            </DialogClose>
          ) : (
            <>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {m['common.actions.cancel']()}
                </Button>
              </DialogClose>
              <Button
                type="submit"
                defaultAction
                variant={disabling ? 'destructive' : 'default'}
                isLoading={busy}
              >
                {copy.action()}
              </Button>
            </>
          )
        }
      >
        <DialogHeader>
          <DialogTitle>{saving ? DASHBOARD_TWO_FACTOR_CODES_TITLE() : copy.title()}</DialogTitle>
          <DialogDescription>
            {saving ? DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION() : copy.description()}
          </DialogDescription>
        </DialogHeader>
        {saving ? (
          <DashboardTwoFactorCodes codes={made} account={account} />
        ) : (
          <div className="grid gap-3">
            {disabling && required.length > 0 ? (
              <Notice tone="warn" icon={Warning}>
                {dashboardTwoFactorOffWarning(required)}
              </Notice>
            ) : null}
            <Field
              label={DASHBOARD_TWO_FACTOR_PROOF_LABEL()}
              htmlFor={codeId}
              error={problem}
              errorId={problemId}
              collapseError
            >
              <Input
                id={codeId}
                autoFocus
                autoComplete="one-time-code"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={DASHBOARD_TWO_FACTOR_PROOF_PLACEHOLDER()}
                value={code}
                aria-invalid={problem ? true : undefined}
                aria-describedby={problemId}
                onChange={(event) => {
                  setCode(event.target.value)
                  setProblem('')
                }}
              />
            </Field>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

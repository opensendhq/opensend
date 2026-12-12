import { DashboardTwoFactorCodes } from '@/components/dashboard/dashboard-two-factor-codes'
import { DashboardTwoFactorSetupFields } from '@/components/dashboard/dashboard-two-factor-setup-fields'
import {
  DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_CODES_TITLE,
  DASHBOARD_TWO_FACTOR_DONE,
  DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_SETUP_STEPS,
  DASHBOARD_TWO_FACTOR_SETUP_TITLE,
  DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN,
  DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_STALE_TITLE,
  DASHBOARD_TWO_FACTOR_STARTING_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_TITLE,
  DASHBOARD_TWO_FACTOR_TURN_ON,
} from '@/constants/dashboard-two-factor'
import type { DashboardTwoFactorSetupDialogProps } from '@/types/interfaces/dashboard-two-factor'
import { Warning } from '@phosphor-icons/react'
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
import { Notice } from '@repo/ui/components/notice'
import { Spinner } from '@repo/ui/components/spinner'

export function DashboardTwoFactorSetupDialog({
  open,
  onOpenChange,
  state,
  account,
}: DashboardTwoFactorSetupDialogProps) {
  const saving = state.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.CODES
  const scanning = state.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.SCAN
  const stale = state.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.STALE
  const starting = state.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.STARTING

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={DASHBOARD_TWO_FACTOR_TITLE()}
        hideClose={saving}
        onFormSubmit={scanning ? () => state.confirm() : undefined}
        onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault()
        }}
        onInteractOutside={(event) => {
          if (saving) event.preventDefault()
        }}
        onCloseAutoFocus={() => state.reset()}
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
              {scanning ? (
                <Button
                  type="submit"
                  defaultAction
                  data-demo="two-factor-confirm"
                  isLoading={state.busy}
                >
                  {DASHBOARD_TWO_FACTOR_TURN_ON()}
                </Button>
              ) : null}
              {stale ? (
                <Button type="button" defaultAction onClick={state.signInAgain}>
                  {DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN()}
                </Button>
              ) : null}
              {!scanning && !stale && !starting ? (
                <Button type="button" defaultAction onClick={state.start}>
                  {m['dashboard.twoFactorSetupDialog.tryAgain']()}
                </Button>
              ) : null}
            </>
          )
        }
      >
        <DialogHeader>
          <DialogTitle>
            {saving
              ? DASHBOARD_TWO_FACTOR_CODES_TITLE()
              : stale
                ? DASHBOARD_TWO_FACTOR_STALE_TITLE()
                : DASHBOARD_TWO_FACTOR_SETUP_TITLE()}
          </DialogTitle>
          <DialogDescription>
            {saving
              ? DASHBOARD_TWO_FACTOR_CODES_DESCRIPTION()
              : stale
                ? DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION()
                : scanning
                  ? DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION()
                  : DASHBOARD_TWO_FACTOR_STARTING_DESCRIPTION()}
          </DialogDescription>
        </DialogHeader>
        {saving ? <DashboardTwoFactorCodes codes={state.backupCodes} account={account} /> : null}
        {scanning ? <DashboardTwoFactorSetupFields state={state} /> : null}
        {starting ? <Spinner /> : null}
        {!saving && !scanning && !stale && !starting && state.problem ? (
          <Notice tone="bad" icon={Warning}>
            {state.problem}
          </Notice>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

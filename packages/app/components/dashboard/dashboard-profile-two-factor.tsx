import { DashboardTwoFactorCodeDialog } from '@/components/dashboard/dashboard-two-factor-code-dialog'
import { DashboardTwoFactorSetupDialog } from '@/components/dashboard/dashboard-two-factor-setup-dialog'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import {
  DASHBOARD_BACKUP_CODES_LABEL,
  DASHBOARD_BACKUP_CODES_NEW,
  DASHBOARD_PROGRAMS_HINT,
  DASHBOARD_PROGRAMS_LABEL,
  DASHBOARD_PROGRAMS_OFF_VALUE,
  DASHBOARD_PROGRAMS_ON_VALUE,
  DASHBOARD_TWO_FACTOR_APP_LABEL,
  DASHBOARD_TWO_FACTOR_CODE_MODES,
  DASHBOARD_TWO_FACTOR_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_ENABLED_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_ENABLED_TITLE,
  DASHBOARD_TWO_FACTOR_OFF,
  DASHBOARD_TWO_FACTOR_OFF_VALUE,
  DASHBOARD_TWO_FACTOR_ON,
  DASHBOARD_TWO_FACTOR_SET_UP,
  DASHBOARD_TWO_FACTOR_SETUP_STEPS,
  DASHBOARD_TWO_FACTOR_TITLE,
  DASHBOARD_TWO_FACTOR_TURN_OFF,
  DASHBOARD_TWO_FACTOR_TURN_ON,
  DASHBOARD_TWO_FACTOR_UNREACHABLE,
  dashboardBackupCodesValue,
  dashboardTwoFactorOnValue,
  dashboardTwoFactorRequiredBy,
} from '@/constants/dashboard-two-factor'
import { useDashboardTwoFactor } from '@/hooks/use-dashboard-two-factor'
import { useDashboardTwoFactorSetup } from '@/hooks/use-dashboard-two-factor-setup'
import { dashboardDay } from '@/lib/dashboard-format'
import type { DashboardTwoFactorCodeMode } from '@/types/types/dashboard-two-factor'
import { Info, Password, ShieldCheck, TerminalWindow } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { Notice } from '@repo/ui/components/notice'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardProfileTwoFactor() {
  const queryClient = useQueryClient()
  const status = useDashboardTwoFactor()
  const setup = useDashboardTwoFactorSetup()
  const [settingUp, setSettingUp] = useState(false)
  const [asking, setAsking] = useState(false)
  const [mode, setMode] = useState<DashboardTwoFactorCodeMode>(
    DASHBOARD_TWO_FACTOR_CODE_MODES.DISABLE,
  )
  const held = status.data

  if (!held) {
    return (
      <SettingsSection title={DASHBOARD_TWO_FACTOR_TITLE()} description={DASHBOARD_TWO_FACTOR_DESCRIPTION()}>
        <SettingsRow
          label={DASHBOARD_TWO_FACTOR_APP_LABEL()}
          icon={ShieldCheck}
          value={status.isError ? DASHBOARD_TWO_FACTOR_UNREACHABLE() : DASHBOARD_LOADING_TITLE()}
          action={
            status.isError ? (
              <Button type="button" size="sm" variant="outline" onClick={() => void status.refetch()}>
                {m['dashboard.profileTwoFactor.tryAgain']()}
              </Button>
            ) : undefined
          }
        />
      </SettingsSection>
    )
  }

  const ask = (next: DashboardTwoFactorCodeMode) => {
    setMode(next)
    setAsking(true)
  }

  const closeSetup = (open: boolean) => {
    setSettingUp(open)
    if (open || setup.step !== DASHBOARD_TWO_FACTOR_SETUP_STEPS.CODES) return
    toast.success(DASHBOARD_TWO_FACTOR_ENABLED_TITLE(), {
      description: DASHBOARD_TWO_FACTOR_ENABLED_DESCRIPTION(),
    })
    void queryClient.invalidateQueries()
  }

  return (
    <SettingsSection title={DASHBOARD_TWO_FACTOR_TITLE()} description={DASHBOARD_TWO_FACTOR_DESCRIPTION()}>
      <SettingsRow
        label={DASHBOARD_TWO_FACTOR_APP_LABEL()}
        icon={ShieldCheck}
        badge={
          <Badge variant={held.enabled ? 'outlineGood' : 'outlineMuted'}>
            {held.enabled ? DASHBOARD_TWO_FACTOR_ON() : DASHBOARD_TWO_FACTOR_OFF()}
          </Badge>
        }
        value={
          held.enabled && held.enabledAt
            ? dashboardTwoFactorOnValue(dashboardDay(held.enabledAt))
            : DASHBOARD_TWO_FACTOR_OFF_VALUE()
        }
        action={
          held.enabled ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo="two-factor-off"
              onClick={() => ask(DASHBOARD_TWO_FACTOR_CODE_MODES.DISABLE)}
            >
              {DASHBOARD_TWO_FACTOR_TURN_OFF()}
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              data-demo="two-factor-on"
              onClick={() => {
                setup.start()
                setSettingUp(true)
              }}
            >
              {DASHBOARD_TWO_FACTOR_SET_UP()}
            </Button>
          )
        }
      >
        {held.required.length > 0 ? (
          <Notice tone={held.enabled ? 'muted' : 'warn'} icon={Info}>
            {dashboardTwoFactorRequiredBy(held.required)}
          </Notice>
        ) : null}
      </SettingsRow>
      {held.enabled ? (
        <SettingsRow
          label={DASHBOARD_BACKUP_CODES_LABEL()}
          icon={Password}
          value={dashboardBackupCodesValue(held.backupCodes)}
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo="backup-codes"
              onClick={() => ask(DASHBOARD_TWO_FACTOR_CODE_MODES.CODES)}
            >
              {DASHBOARD_BACKUP_CODES_NEW()}
            </Button>
          }
        />
      ) : null}
      {held.enabled ? (
        <SettingsRow
          label={DASHBOARD_PROGRAMS_LABEL()}
          icon={TerminalWindow}
          badge={
            <Badge variant={held.programs ? 'outlineGood' : 'outlineMuted'}>
              {held.programs ? DASHBOARD_TWO_FACTOR_ON() : DASHBOARD_TWO_FACTOR_OFF()}
            </Badge>
          }
          value={held.programs ? DASHBOARD_PROGRAMS_ON_VALUE() : DASHBOARD_PROGRAMS_OFF_VALUE()}
          hint={DASHBOARD_PROGRAMS_HINT()}
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo="two-factor-programs"
              onClick={() =>
                ask(
                  held.programs
                    ? DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_OFF
                    : DASHBOARD_TWO_FACTOR_CODE_MODES.PROGRAMS_ON,
                )
              }
            >
              {held.programs ? DASHBOARD_TWO_FACTOR_TURN_OFF() : DASHBOARD_TWO_FACTOR_TURN_ON()}
            </Button>
          }
        />
      ) : null}
      <DashboardTwoFactorSetupDialog
        open={settingUp}
        onOpenChange={closeSetup}
        state={setup}
        account={held.email}
      />
      <DashboardTwoFactorCodeDialog
        open={asking}
        onOpenChange={setAsking}
        mode={mode}
        account={held.email}
        required={held.required}
      />
    </SettingsSection>
  )
}

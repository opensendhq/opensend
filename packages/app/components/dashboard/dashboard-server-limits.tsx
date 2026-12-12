import { DASHBOARD_LIMIT_LABELS } from '@/constants/dashboard-live'
import {
  DASHBOARD_SERVER_LIMIT_DIGITS,
  DASHBOARD_SERVER_LIMIT_HINTS,
  DASHBOARD_SERVER_LIMIT_PLACEHOLDER,
  DASHBOARD_SERVER_LIMITS_DESCRIPTION,
  DASHBOARD_SERVER_LIMITS_SAVE,
  DASHBOARD_SERVER_LIMITS_TITLE,
  DASHBOARD_SERVER_NOT_DIGIT,
  dashboardServerLimitLabel,
} from '@/constants/dashboard-server'
import type { DashboardServerLimitsProps } from '@/types/interfaces/dashboard-server'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'

export function DashboardServerLimits({
  entries,
  valueOf,
  disabled,
  idle,
  busy,
  onChange,
  onSubmit,
}: DashboardServerLimitsProps) {
  return (
    <form noValidate onSubmit={onSubmit} data-demo="server-limits">
      <SettingsSection
        title={DASHBOARD_SERVER_LIMITS_TITLE()}
        description={DASHBOARD_SERVER_LIMITS_DESCRIPTION()}
        className="mb-0"
        footer={
          <Button type="submit" variant="outline" disabled={idle} isLoading={busy}>
            {DASHBOARD_SERVER_LIMITS_SAVE()}
          </Button>
        }
      >
        {entries.map((entry) => {
          const label = DASHBOARD_LIMIT_LABELS[entry.id]?.() ?? entry.id
          return (
            <SettingsRow
              key={entry.id}
              label={label}
              hint={DASHBOARD_SERVER_LIMIT_HINTS[entry.id]?.()}
              action={
                <Input
                  inputMode="numeric"
                  autoComplete="off"
                  data-demo={`server-limit-${entry.id}`}
                  aria-label={dashboardServerLimitLabel(label)}
                  placeholder={DASHBOARD_SERVER_LIMIT_PLACEHOLDER()}
                  className="w-36"
                  disabled={disabled}
                  value={valueOf(entry)}
                  onChange={(event) =>
                    onChange(
                      entry.id,
                      event.target.value
                        .replace(DASHBOARD_SERVER_NOT_DIGIT, '')
                        .slice(0, DASHBOARD_SERVER_LIMIT_DIGITS),
                    )
                  }
                />
              }
            />
          )
        })}
      </SettingsSection>
    </form>
  )
}

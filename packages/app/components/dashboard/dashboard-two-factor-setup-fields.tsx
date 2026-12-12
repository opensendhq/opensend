import {
  DASHBOARD_TWO_FACTOR_CODE_LABEL,
  DASHBOARD_TWO_FACTOR_KEY_LABEL,
  DASHBOARD_TWO_FACTOR_KEY_NAME,
  DASHBOARD_TWO_FACTOR_QR_LABEL,
} from '@/constants/dashboard-two-factor'
import type { DashboardTwoFactorSetupFieldsProps } from '@/types/interfaces/dashboard-two-factor'
import { CopyField } from '@repo/ui/components/copy-field'
import { OtpCodeInput } from '@repo/ui/components/otp-code-input'
import { QrCode } from '@repo/ui/components/qr-code'
import { cn } from '@repo/ui/lib/utils'

export function DashboardTwoFactorSetupFields({
  state,
  stacked = false,
}: DashboardTwoFactorSetupFieldsProps) {
  if (!state.setup) return null

  return (
    <div className="grid gap-5" data-demo="two-factor-setup">
      <div
        className={cn(
          'flex flex-col items-center gap-4',
          !stacked && 'sm:flex-row sm:items-start',
        )}
      >
        <QrCode value={state.setup.uri} label={DASHBOARD_TWO_FACTOR_QR_LABEL()} />
        <div className="grid w-full min-w-0 flex-1 gap-1.5">
          <span className="text-muted-foreground text-support">
            {DASHBOARD_TWO_FACTOR_KEY_LABEL()}
          </span>
          <CopyField name={DASHBOARD_TWO_FACTOR_KEY_NAME()} value={state.setup.secret} />
        </div>
      </div>
      <div className="grid gap-2">
        <span className="text-foreground text-support font-medium">
          {DASHBOARD_TWO_FACTOR_CODE_LABEL()}
        </span>
        <OtpCodeInput
          key={state.attempt}
          value={state.code}
          onChange={state.setCode}
          onComplete={(code) => state.confirm(code)}
          disabled={state.busy}
          autoFocus
          label={DASHBOARD_TWO_FACTOR_CODE_LABEL()}
        />
        {state.problem ? (
          <p role="alert" className="text-destructive text-support leading-5">
            {state.problem}
          </p>
        ) : null}
      </div>
    </div>
  )
}

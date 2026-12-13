import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import {
  DASHBOARD_SERVER_ERROR_DESCRIPTION,
  DASHBOARD_SERVER_RETRY,
  DASHBOARD_SERVER_SENDING_ERROR_TITLE,
  DASHBOARD_SERVER_SENDING_FORM_CLASS,
  DASHBOARD_SERVER_SENDING_FROM_FILE,
  DASHBOARD_SERVER_SENDING_KEY_LABEL,
  DASHBOARD_SERVER_SENDING_KEY_NEW,
  DASHBOARD_SERVER_SENDING_KEY_SAVED,
  DASHBOARD_SERVER_SENDING_OFF,
  DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_LABEL,
  DASHBOARD_SERVER_SENDING_RUNNING,
  DASHBOARD_SERVER_SENDING_SAVE,
  DASHBOARD_SERVER_SENDING_SAVE_CLASS,
} from '@/constants/dashboard-server'
import { useDashboardServerSending } from '@/hooks/use-dashboard-server-sending'
import type { DashboardServerSendingProps } from '@/types/interfaces/dashboard-server'
import { CheckCircle, Info, Warning } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Field } from '@repo/ui/components/field'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { Spinner } from '@repo/ui/components/spinner'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useId } from 'react'
import {
  DASHBOARD_OPEN_EMAIL_KEY_PLACEHOLDER,
  DASHBOARD_PLATFORM_KEY_PLACEHOLDER,
} from '@/constants/dashboard-placeholders'

export function DashboardServerSending({ initial, wide, onSaved }: DashboardServerSendingProps) {
  const keyId = useId()
  const state = useDashboardServerSending({ initial, onSaved })
  const { data } = state

  if (state.failed) {
    return (
      <EmptySlot
        icon={Warning}
        title={DASHBOARD_SERVER_SENDING_ERROR_TITLE()}
        description={DASHBOARD_SERVER_ERROR_DESCRIPTION()}
        action={{ label: DASHBOARD_SERVER_RETRY(), onClick: state.retry, retry: true }}
      />
    )
  }

  if (state.loading || !data) return <Spinner />

  return (
    <form
      noValidate
      className={DASHBOARD_SERVER_SENDING_FORM_CLASS}
      onSubmit={(event) => {
        event.preventDefault()
        state.save()
      }}
    >
      {data.running ? (
        <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
          {DASHBOARD_SERVER_SENDING_RUNNING[data.running]?.()}
        </Notice>
      ) : (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_SERVER_SENDING_OFF()}
        </Notice>
      )}
      <DashboardServerSendingChoices
        value={state.way}
        blocked={state.blocked}
        disabled={!state.owner}
        onValueChange={state.choose}
      />
      {state.keyed ? (
        <Field
          label={
            state.viaOpenEmail
              ? DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_LABEL()
              : DASHBOARD_SERVER_SENDING_KEY_LABEL()
          }
          hint={
            state.saved ? DASHBOARD_SERVER_SENDING_KEY_SAVED() : DASHBOARD_SERVER_SENDING_KEY_NEW()
          }
          htmlFor={keyId}
          error={state.problem}
          collapseError
        >
          <PasswordInput
            placeholder={
              state.viaOpenEmail
                ? DASHBOARD_OPEN_EMAIL_KEY_PLACEHOLDER()
                : DASHBOARD_PLATFORM_KEY_PLACEHOLDER()
            }
            id={keyId}
            name={state.viaOpenEmail ? 'open-email-key' : 'platform-key'}
            autoComplete="off"
            data-demo="server-sending-key"
            disabled={!state.owner}
            value={state.key}
            aria-invalid={state.problem ? true : undefined}
            onChange={(event) => state.setKey(event.target.value)}
          />
        </Field>
      ) : null}
      {data.way === null && data.running ? (
        <Notice icon={Info}>{DASHBOARD_SERVER_SENDING_FROM_FILE()}</Notice>
      ) : null}
      <Button
        type="submit"
        variant={wide ? 'default' : 'outline'}
        className={wide ? undefined : DASHBOARD_SERVER_SENDING_SAVE_CLASS}
        disabled={state.idle}
        isLoading={state.saving}
      >
        {DASHBOARD_SERVER_SENDING_SAVE()}
      </Button>
    </form>
  )
}

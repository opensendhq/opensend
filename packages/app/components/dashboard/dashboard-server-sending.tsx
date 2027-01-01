import { DashboardServerSendingAccess } from '@/components/dashboard/dashboard-server-sending-access'
import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import { DashboardServerSendingPolicy } from '@/components/dashboard/dashboard-server-sending-policy'
import { DashboardServerSendingToken } from '@/components/dashboard/dashboard-server-sending-token'
import {
  DASHBOARD_SERVER_ERROR_DESCRIPTION,
  DASHBOARD_SERVER_RETRY,
  DASHBOARD_SERVER_SENDING_BY_DEFAULT,
  DASHBOARD_SERVER_SENDING_ERROR_TITLE,
  DASHBOARD_SERVER_SENDING_FORM_CLASS,
  DASHBOARD_SERVER_SENDING_FROM_FILE,
  DASHBOARD_SERVER_SENDING_KEY_NEW,
  DASHBOARD_SERVER_SENDING_KEY_SAVED,
  DASHBOARD_SERVER_SENDING_OFF,
  DASHBOARD_SERVER_SENDING_RUNNING,
  DASHBOARD_SERVER_SENDING_SAVE,
  DASHBOARD_SERVER_SENDING_SAVE_CLASS,
  dashboardServerSendingUnread,
} from '@/constants/dashboard-server'
import { useDashboardServerSending } from '@/hooks/use-dashboard-server-sending'
import type { DashboardServerSendingProps } from '@/types/interfaces/dashboard-server'
import { CheckCircle, Info, Warning } from '@phosphor-icons/react'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Field } from '@repo/ui/components/field'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { Spinner } from '@repo/ui/components/spinner'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useInvalidFocus } from '@repo/ui/hooks/use-invalid-focus'
import { useId, useRef } from 'react'

export function DashboardServerSending({ wide, onSaved }: DashboardServerSendingProps) {
  const keyId = useId()
  const form = useRef<HTMLFormElement>(null)
  const state = useDashboardServerSending({ onSaved })
  const { data, secret } = state
  useInvalidFocus(form, state.refusals)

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
      ref={form}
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
      ) : state.isUnread ? null : (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_SERVER_SENDING_OFF()}
        </Notice>
      )}
      {state.isUnread && data.way ? (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {dashboardServerSendingUnread(data.way)}
        </Notice>
      ) : null}
      <DashboardServerSendingChoices
        value={state.way}
        blocked={state.blocked}
        disabled={!state.owner}
        onValueChange={state.choose}
      />
      {state.way === DASHBOARD_SERVER_SENDINGS.SES ? (
        <DashboardServerSendingAccess
          typed={state.typed}
          disabled={!state.owner}
          invalid={state.problem !== ''}
          onType={state.type}
        />
      ) : null}
      {secret ? (
        <Field
          label={secret.label()}
          hint={
            state.saved ? DASHBOARD_SERVER_SENDING_KEY_SAVED() : DASHBOARD_SERVER_SENDING_KEY_NEW()
          }
          htmlFor={keyId}
          error={state.problem}
          collapseError
        >
          <PasswordInput
            placeholder={secret.placeholder()}
            id={keyId}
            name={secret.name}
            autoComplete="off"
            data-demo="server-sending-key"
            disabled={!state.owner}
            value={state.typed.key}
            aria-invalid={state.problem ? true : undefined}
            onChange={(event) => state.type({ key: event.target.value })}
          />
        </Field>
      ) : null}
      {state.way === DASHBOARD_SERVER_SENDINGS.CLOUDFLARE ? <DashboardServerSendingToken /> : null}
      {state.way === DASHBOARD_SERVER_SENDINGS.SES ? <DashboardServerSendingPolicy /> : null}
      {data.way === null && data.running ? (
        <Notice icon={Info}>
          {data.running === DASHBOARD_SERVER_SENDINGS.ENGINE
            ? DASHBOARD_SERVER_SENDING_BY_DEFAULT()
            : DASHBOARD_SERVER_SENDING_FROM_FILE()}
        </Notice>
      ) : null}
      {state.listsWarning ? (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {state.listsWarning}
        </Notice>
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

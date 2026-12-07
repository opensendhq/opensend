import {
  DASHBOARD_SERVER_ERROR_DESCRIPTION,
  DASHBOARD_SERVER_RETRY,
  DASHBOARD_SERVER_SENDING_CHOICES,
  DASHBOARD_SERVER_SENDING_ERROR_TITLE,
  DASHBOARD_SERVER_SENDING_FROM_FILE,
  DASHBOARD_SERVER_SENDING_KEY_LABEL,
  DASHBOARD_SERVER_SENDING_KEY_NEW,
  DASHBOARD_SERVER_SENDING_KEY_SAVED,
  DASHBOARD_SERVER_SENDING_OFF,
  DASHBOARD_SERVER_SENDING_RUNNING,
  DASHBOARD_SERVER_SENDING_SAVE,
  DASHBOARD_SERVER_SENDING_TITLE,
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
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import { Spinner } from '@repo/ui/components/spinner'
import { BLOCKED_CONTROL_CLASS, CHOICE_ROW_CLASS, STATUS_TONES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { useId } from 'react'

export function DashboardServerSending({ initial, wide, onSaved }: DashboardServerSendingProps) {
  const keyId = useId()
  const state = useDashboardServerSending({ initial, onSaved })
  const { data } = state

  if (state.failed) {
    return (
      <EmptySlot
        icon={Warning}
        title={DASHBOARD_SERVER_SENDING_ERROR_TITLE}
        description={DASHBOARD_SERVER_ERROR_DESCRIPTION}
        action={{ label: DASHBOARD_SERVER_RETRY, onClick: state.retry, retry: true }}
      />
    )
  }

  if (state.loading || !data) return <Spinner />

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        state.save()
      }}
    >
      {data.running ? (
        <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
          {DASHBOARD_SERVER_SENDING_RUNNING[data.running]}
        </Notice>
      ) : (
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_SERVER_SENDING_OFF}
        </Notice>
      )}
      <RadioGroup
        value={state.way}
        aria-label={DASHBOARD_SERVER_SENDING_TITLE}
        disabled={!state.owner}
        onValueChange={state.choose}
      >
        {DASHBOARD_SERVER_SENDING_CHOICES.map((choice) => {
          const blocked = state.blocked[choice.value]
          return (
            <label
              key={choice.value}
              className={cn(CHOICE_ROW_CLASS, blocked && BLOCKED_CONTROL_CLASS)}
            >
              <RadioGroupItem
                value={choice.value}
                disabled={Boolean(blocked)}
                data-demo={`server-sending-${choice.value}`}
                className="mt-0.5"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{choice.label}</span>
                <span className="text-muted-foreground block text-xs">
                  {blocked ?? choice.description}
                </span>
              </span>
            </label>
          )
        })}
      </RadioGroup>
      {state.way === DASHBOARD_SERVER_SENDINGS.PLATFORM ? (
        <Field
          label={DASHBOARD_SERVER_SENDING_KEY_LABEL}
          hint={data.key ? DASHBOARD_SERVER_SENDING_KEY_SAVED : DASHBOARD_SERVER_SENDING_KEY_NEW}
          htmlFor={keyId}
          error={state.problem}
          collapseError
        >
          <PasswordInput
            id={keyId}
            name="platform-key"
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
        <Notice icon={Info}>{DASHBOARD_SERVER_SENDING_FROM_FILE}</Notice>
      ) : null}
      <Button
        type="submit"
        variant={wide ? 'default' : 'outline'}
        className={wide ? undefined : 'self-start'}
        disabled={state.idle}
        isLoading={state.saving}
      >
        {DASHBOARD_SERVER_SENDING_SAVE}
      </Button>
    </form>
  )
}

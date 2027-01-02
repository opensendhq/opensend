import {
  DASHBOARD_EVENTS_CODE_CLASS,
  DASHBOARD_EVENTS_DATA_HINT,
  DASHBOARD_EVENTS_DATA_LABEL,
  DASHBOARD_EVENTS_DATA_PLACEHOLDER,
  DASHBOARD_EVENTS_DATA_ROWS,
  DASHBOARD_EVENTS_EMAIL_LABEL,
  DASHBOARD_EVENTS_EMAIL_PLACEHOLDER,
  DASHBOARD_EVENTS_KNOWN_LABEL,
  DASHBOARD_EVENTS_NAME_LABEL,
  DASHBOARD_EVENTS_NAME_PLACEHOLDER,
  DASHBOARD_EVENTS_NOTE_CLASS,
} from '@/constants/dashboard-events'
import type { DashboardEventSendFieldsProps } from '@/types/interfaces/dashboard-events'
import { Button } from '@repo/ui/components/button'
import { FieldError } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { Textarea } from '@repo/ui/components/textarea'
import { useId } from 'react'

export function DashboardEventSendFields({
  name,
  email,
  text,
  problem,
  known,
  onName,
  onEmail,
  onText,
}: DashboardEventSendFieldsProps) {
  const formId = useId()

  return (
    <div className="grid gap-4" data-demo="send-event-fields">
      <div className="grid gap-2">
        <Label htmlFor={`${formId}-name`}>{DASHBOARD_EVENTS_NAME_LABEL()}</Label>
        <Input
          id={`${formId}-name`}
          value={name}
          onChange={(event) => onName(event.target.value)}
          placeholder={DASHBOARD_EVENTS_NAME_PLACEHOLDER}
          className={DASHBOARD_EVENTS_CODE_CLASS}
          aria-required
          autoComplete="off"
        />
        {known.length > 0 ? (
          <div
            role="group"
            aria-label={DASHBOARD_EVENTS_KNOWN_LABEL()}
            className="flex flex-wrap gap-1.5"
          >
            {known.map((entry) => (
              <Button
                key={entry}
                type="button"
                variant="outline"
                size="tiny"
                className="font-mono pointer-coarse:h-9"
                onClick={() => onName(entry)}
              >
                {entry}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${formId}-email`}>{DASHBOARD_EVENTS_EMAIL_LABEL()}</Label>
        <Input
          id={`${formId}-email`}
          type="email"
          value={email}
          onChange={(event) => onEmail(event.target.value)}
          placeholder={DASHBOARD_EVENTS_EMAIL_PLACEHOLDER()}
          aria-required
          autoComplete="off"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${formId}-data`}>{DASHBOARD_EVENTS_DATA_LABEL()}</Label>
        <Textarea
          id={`${formId}-data`}
          value={text}
          onChange={(event) => onText(event.target.value)}
          placeholder={DASHBOARD_EVENTS_DATA_PLACEHOLDER}
          rows={DASHBOARD_EVENTS_DATA_ROWS}
          className={DASHBOARD_EVENTS_CODE_CLASS}
          aria-invalid={problem !== null}
          aria-describedby={`${formId}-data-note ${formId}-data-problem`}
        />
        <p id={`${formId}-data-note`} className={DASHBOARD_EVENTS_NOTE_CLASS}>
          {DASHBOARD_EVENTS_DATA_HINT()}
        </p>
        <FieldError id={`${formId}-data-problem`} message={problem ?? undefined} collapse />
      </div>
    </div>
  )
}

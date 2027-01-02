import {
  DASHBOARD_INBOX_FROM_NAME_MAX,
  DASHBOARD_INBOX_NAME_MAX,
} from '@repo/api/constants/dashboard-inboxes'
import type { DashboardInboxFieldsProps } from '@/types/interfaces/dashboard-inboxes'
import { DashboardInboxForwardField } from '@/components/dashboard/dashboard-inbox-forward-field'
import {
  inboxDomainOf,
  inboxForwards,
  inboxLocalFits,
  inboxStartTyped,
} from '@/lib/dashboard-inbox-address'
import { DASHBOARD_INBOX_AT } from '@/constants/dashboard-inbox-copy'
import { SearchSelect } from '@repo/ui/components/search-select'
import { FieldError } from '@repo/ui/components/field'
import { m } from '@repo/messages/paraglide/messages'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { useId } from 'react'

export function DashboardInboxFields({ values, domains, onChange }: DashboardInboxFieldsProps) {
  const formId = useId()
  const wrong = values.local.trim() !== '' && !inboxLocalFits(values.local)
  const errorId = `${formId}-error`
  const addressId = `${formId}-address`
  const nameId = `${formId}-name`
  const senderId = `${formId}-sender`
  const domain = inboxDomainOf(values, domains)

  return (
    <div className="grid gap-4" data-demo="create-fields">
      <div className="grid gap-2">
        <Label htmlFor={addressId}>{m['dashboard.inboxes.address']()}</Label>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id={addressId}
            value={values.local}
            onChange={(event) => onChange(inboxStartTyped(values, event.target.value, domains))}
            placeholder={m['dashboard.inboxes.addressPlaceholder']()}
            aria-required
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? errorId : undefined}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="min-w-0 flex-1 max-sm:basis-full"
          />
          <span aria-hidden className="text-muted-foreground text-sm">
            {DASHBOARD_INBOX_AT}
          </span>
          <SearchSelect
            value={domain?.name ?? ''}
            onChange={(name) => onChange({ ...values, domain: name })}
            options={domains.map(({ name }) => ({ value: name, label: name }))}
            ariaLabel={m['dashboard.inboxes.domain']()}
            placeholder={m['dashboard.inboxes.domainPlaceholder']()}
            disabled={domains.length === 0}
            className="min-w-0 flex-1"
          />
        </div>
        <FieldError
          id={errorId}
          collapse
          message={wrong ? m['dashboard.inboxes.addressWrong']() : undefined}
        />
      </div>
      {domain && !domain.receives ? (
        <DashboardInboxForwardField
          domain={domain}
          checked={inboxForwards(values, domain)}
          onChange={(forwarding) => onChange({ ...values, forwarding })}
        />
      ) : null}
      <div className="grid gap-2">
        <Label htmlFor={nameId}>{m['dashboard.inboxes.name']()}</Label>
        <Input
          id={nameId}
          value={values.name}
          onChange={(event) => onChange({ ...values, name: event.target.value })}
          placeholder={m['dashboard.inboxes.namePlaceholder']()}
          maxLength={DASHBOARD_INBOX_NAME_MAX}
          autoComplete="off"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={senderId}>{m['dashboard.inboxes.fromName']()}</Label>
        <Input
          id={senderId}
          value={values.fromName}
          onChange={(event) => onChange({ ...values, fromName: event.target.value })}
          placeholder={m['dashboard.inboxes.fromNamePlaceholder']()}
          maxLength={DASHBOARD_INBOX_FROM_NAME_MAX}
          autoComplete="off"
        />
      </div>
    </div>
  )
}

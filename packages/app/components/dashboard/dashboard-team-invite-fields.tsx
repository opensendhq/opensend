import {
  DASHBOARD_TEAM_INVITE_EMAIL_LABEL,
  DASHBOARD_TEAM_INVITE_EMAIL_PLACEHOLDER,
  DASHBOARD_TEAM_INVITE_ROLE_LABEL,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_SETTINGS_ASSIGNABLE_ROLES,
  DASHBOARD_SETTINGS_FIELD_LABEL_CLASS,
} from '@/constants/dashboard-settings'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import type { DashboardTeamInviteFieldsProps } from '@/types/interfaces/dashboard-settings'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-roles'
import { Input } from '@repo/ui/components/input'
import { Field } from '@repo/ui/components/field'
import { useId } from 'react'

export function DashboardTeamInviteFields({
  email,
  role,
  problem,
  autoFocus,
  onEmail,
  onRole,
}: DashboardTeamInviteFieldsProps) {
  const emailId = useId()
  const problemId = useId()
  const roleId = useId()

  return (
    <div className="grid gap-3" data-demo="invite-fields">
      <Field
        label={DASHBOARD_TEAM_INVITE_EMAIL_LABEL()}
        htmlFor={emailId}
        error={problem}
        errorId={problemId}
        collapseError
        labelClassName={DASHBOARD_SETTINGS_FIELD_LABEL_CLASS}
      >
        <Input
          id={emailId}
          type="email"
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder={DASHBOARD_TEAM_INVITE_EMAIL_PLACEHOLDER()}
          value={email}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problemId}
          onChange={(event) => onEmail(event.target.value)}
        />
      </Field>
      <Field
        label={DASHBOARD_TEAM_INVITE_ROLE_LABEL()}
        htmlFor={roleId}
        collapseError
        labelClassName={DASHBOARD_SETTINGS_FIELD_LABEL_CLASS}
      >
        <Select value={role} onValueChange={onRole}>
          <SelectTrigger id={roleId} aria-label={DASHBOARD_TEAM_INVITE_ROLE_LABEL()}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="w-(--radix-select-trigger-width)">
            {DASHBOARD_SETTINGS_ASSIGNABLE_ROLES.map((option) => (
              <SelectItem
                key={option}
                value={option}
                description={DASHBOARD_SETTINGS_ROLE_DETAILS[option].summary()}
              >
                {DASHBOARD_SETTINGS_ROLE_DETAILS[option].label()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}

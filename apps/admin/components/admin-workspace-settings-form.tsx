import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { useAdminEdit } from '@/hooks/use-admin-edit'
import { adminWorkspaceSettingsSend } from '@/lib/admin-api'
import { adminEditChanged, adminWorkspaceSettingsOf } from '@/lib/admin-edits'
import { adminPlanLabel } from '@/lib/admin-rows'
import type { AdminWorkspaceSettingsFormProps } from '@/types/interfaces/admin-data'
import { ADMIN_WORKSPACE_FIELDS } from '@repo/api/constants/admin-contract'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  AdminWorkspaceEdit,
  AdminWorkspaceSettings,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'
import { useId, useState } from 'react'

export function AdminWorkspaceSettingsForm({ workspace }: AdminWorkspaceSettingsFormProps) {
  const before = adminWorkspaceSettingsOf(workspace)
  const [draft, setDraft] = useState<AdminWorkspaceSettings>(before)
  const nameId = useId()
  const billingId = useId()
  const replyId = useId()
  const problemId = useId()
  const edit = useAdminEdit({
    send: (value: AdminWorkspaceEdit) => adminWorkspaceSettingsSend(workspace.id, value),
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.WORKSPACE, workspace.id],
    fields: valuesOf(ADMIN_WORKSPACE_FIELDS),
  })
  const changed = adminEditChanged(before, draft)
  const twoFactorLocked = !workspace.ownerTwoFactor && !draft.requireTwoFactor

  const set = <Name extends keyof AdminWorkspaceSettings>(
    field: Name,
    value: AdminWorkspaceSettings[Name],
  ): void => {
    setDraft((held) => ({ ...held, [field]: value }))
    edit.clear(field)
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (!changed || edit.saving) return
        edit.save({ before, after: draft })
      }}
    >
      <SettingsSection
        footer={
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!changed || edit.saving}
              onClick={() => setDraft(before)}
            >
              {m['admin.edit.discard']()}
            </Button>
            <Button type="submit" disabled={!changed} isLoading={edit.saving}>
              {m['admin.edit.save']()}
            </Button>
          </div>
        }
      >
        <SettingsRow label={m['admin.settings.nameLabel']()} hint={m['admin.settings.nameHint']()}>
          <Field
            htmlFor={nameId}
            error={edit.problems[ADMIN_WORKSPACE_FIELDS.NAME]}
            errorId={`${problemId}-name`}
            collapseError
            className="w-full max-w-md"
          >
            <Input
              placeholder={m['admin.settings.namePlaceholder']()}
              id={nameId}
              value={draft.name}
              aria-invalid={edit.problems[ADMIN_WORKSPACE_FIELDS.NAME] ? true : undefined}
              aria-describedby={`${problemId}-name`}
              onChange={(event) => set(ADMIN_WORKSPACE_FIELDS.NAME, event.target.value)}
            />
          </Field>
        </SettingsRow>
        <SettingsRow
          label={m['admin.settings.billingEmailLabel']()}
          hint={m['admin.settings.billingEmailHint']()}
        >
          <Field
            htmlFor={billingId}
            error={edit.problems[ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL]}
            errorId={`${problemId}-billing`}
            collapseError
            className="w-full max-w-md"
          >
            <Input
              placeholder={m['admin.settings.billingEmailPlaceholder']()}
              id={billingId}
              type="email"
              value={draft.billingEmail}
              aria-invalid={edit.problems[ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL] ? true : undefined}
              aria-describedby={`${problemId}-billing`}
              onChange={(event) => set(ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL, event.target.value)}
            />
          </Field>
        </SettingsRow>
        <SettingsRow
          label={m['admin.settings.replyToLabel']()}
          hint={m['admin.settings.replyToHint']()}
        >
          <Field
            htmlFor={replyId}
            error={edit.problems[ADMIN_WORKSPACE_FIELDS.REPLY_TO]}
            errorId={`${problemId}-reply`}
            collapseError
            className="w-full max-w-md"
          >
            <Input
              id={replyId}
              type="email"
              value={draft.replyTo}
              placeholder={m['admin.settings.replyToPlaceholder']()}
              aria-invalid={edit.problems[ADMIN_WORKSPACE_FIELDS.REPLY_TO] ? true : undefined}
              aria-describedby={`${problemId}-reply`}
              onChange={(event) => set(ADMIN_WORKSPACE_FIELDS.REPLY_TO, event.target.value)}
            />
          </Field>
        </SettingsRow>
        <SettingsRow
          label={m['admin.settings.twoFactorLabel']()}
          hint={
            edit.problems[ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR] ??
            (workspace.ownerTwoFactor
              ? m['admin.settings.twoFactorHint']()
              : m['admin.settings.twoFactorOwnerHint']())
          }
          action={
            <Switch
              aria-label={m['admin.settings.twoFactorLabel']()}
              checked={draft.requireTwoFactor}
              disabled={twoFactorLocked || edit.saving}
              onCheckedChange={(on) => set(ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR, on)}
            />
          }
        />
        <SettingsRow
          label={m['admin.settings.imagesLabel']()}
          hint={m['admin.settings.imagesHint']()}
          action={
            <Badge variant="neutral">
              {workspace.hostImages ? m['admin.settings.on']() : m['admin.settings.off']()}
            </Badge>
          }
        />
        <SettingsRow
          label={m['admin.settings.planLabel']()}
          hint={m['admin.settings.planHint']()}
          action={
            <Badge variant="neutral">{adminPlanLabel(workspace.plan.id, workspace.plan.name)}</Badge>
          }
        />
      </SettingsSection>
    </form>
  )
}

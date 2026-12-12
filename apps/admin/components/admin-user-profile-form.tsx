import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { useAdminEdit } from '@/hooks/use-admin-edit'
import { adminUserProfileSend } from '@/lib/admin-api'
import { adminEditChanged, adminUserProfileOf } from '@/lib/admin-edits'
import type { AdminUserProfileFormProps } from '@/types/interfaces/admin-data'
import { ADMIN_USER_FIELDS } from '@repo/api/constants/admin-contract'
import { valuesOf } from '@repo/api/constants/sets'
import type { AdminUserEdit, AdminUserProfile } from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useId, useState } from 'react'

export function AdminUserProfileForm({ user }: AdminUserProfileFormProps) {
  const before = adminUserProfileOf(user)
  const [draft, setDraft] = useState<AdminUserProfile>(before)
  const nameId = useId()
  const emailId = useId()
  const problemId = useId()
  const edit = useAdminEdit({
    send: (value: AdminUserEdit) => adminUserProfileSend(user.id, value),
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USER, user.id],
    fields: valuesOf(ADMIN_USER_FIELDS),
  })
  const changed = adminEditChanged(before, draft)
  const moving = draft.email.trim().toLowerCase() !== before.email

  const set = (field: keyof AdminUserProfile, value: string): void => {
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
        <SettingsRow label={m['admin.profile.nameLabel']()} hint={m['admin.profile.nameHint']()}>
          <Field
            htmlFor={nameId}
            error={edit.problems[ADMIN_USER_FIELDS.NAME]}
            errorId={`${problemId}-name`}
            collapseError
            className="w-full max-w-md"
          >
            <Input
              placeholder={m['admin.profile.namePlaceholder']()}
              id={nameId}
              value={draft.name}
              aria-invalid={edit.problems[ADMIN_USER_FIELDS.NAME] ? true : undefined}
              aria-describedby={`${problemId}-name`}
              onChange={(event) => set(ADMIN_USER_FIELDS.NAME, event.target.value)}
            />
          </Field>
        </SettingsRow>
        <SettingsRow
          label={m['admin.profile.emailLabel']()}
          hint={
            moving && draft.email.trim()
              ? m['admin.profile.emailWarning']({ email: draft.email.trim().toLowerCase() })
              : m['admin.profile.emailHint']()
          }
        >
          <Field
            htmlFor={emailId}
            error={edit.problems[ADMIN_USER_FIELDS.EMAIL]}
            errorId={`${problemId}-email`}
            collapseError
            className="w-full max-w-md"
          >
            <Input
              placeholder={m['admin.profile.emailPlaceholder']()}
              id={emailId}
              type="email"
              value={draft.email}
              aria-invalid={edit.problems[ADMIN_USER_FIELDS.EMAIL] ? true : undefined}
              aria-describedby={`${problemId}-email`}
              onChange={(event) => set(ADMIN_USER_FIELDS.EMAIL, event.target.value)}
            />
          </Field>
        </SettingsRow>
      </SettingsSection>
    </form>
  )
}

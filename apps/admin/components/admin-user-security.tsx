import { ADMIN_QUERY_KEYS, ADMIN_QUERY_SCOPE } from '@/constants/admin-data'
import { useAdminEdit } from '@/hooks/use-admin-edit'
import { adminUserTwoFactorOffSend } from '@/lib/admin-api'
import type { AdminUserSecurityProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useState } from 'react'

export function AdminUserSecurity({ user }: AdminUserSecurityProps) {
  const [confirming, setConfirming] = useState(false)
  const edit = useAdminEdit({
    send: () => adminUserTwoFactorOffSend(user.id, user.email),
    queryKey: [ADMIN_QUERY_SCOPE, ADMIN_QUERY_KEYS.USER, user.id],
    fields: [],
    savedTitle: () => m['admin.profile.doneTitle'](),
    savedDescription: () => m['admin.profile.doneDescription'](),
  })

  return (
    <>
      <SettingsSection
        title={m['admin.profile.securityTitle']()}
        description={m['admin.profile.securityDescription']()}
      >
        <SettingsRow
          label={m['admin.profile.twoFactorLabel']()}
          hint={
            user.twoFactor ? m['admin.profile.twoFactorOnHint']() : m['admin.profile.twoFactorOffHint']()
          }
          action={
            user.twoFactor ? (
              <Button
                type="button"
                size="sm"
                variant="destructiveOutline"
                disabled={edit.saving}
                onClick={() => setConfirming(true)}
              >
                {m['admin.profile.twoFactorOff']()}
              </Button>
            ) : (
              <Badge variant="neutral">{m['admin.settings.off']()}</Badge>
            )
          }
        />
      </SettingsSection>
      <ConfirmDestructive
        open={confirming}
        onOpenChange={setConfirming}
        title={m['admin.profile.confirmTitle']()}
        description={m['admin.profile.confirmDescription']()}
        actionLabel={m['admin.profile.twoFactorOff']()}
        confirmWord={user.email}
        busy={edit.saving}
        onConfirm={() => {
          if (edit.saving) return
          edit.save({})
          setConfirming(false)
        }}
      />
    </>
  )
}

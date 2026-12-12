import { AdminChanges } from '@/components/admin-changes'
import { AdminUserProfileForm } from '@/components/admin-user-profile-form'
import { AdminUserSecurity } from '@/components/admin-user-security'
import { ADMIN_FORM_WAIT_CLASS, ADMIN_STACK_CLASS } from '@/constants/admin-data'
import { adminEditKey, adminUserProfileOf } from '@/lib/admin-edits'
import type { AdminUserPartProps } from '@/types/interfaces/admin-data'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminUserProfile({ user, loading }: AdminUserPartProps) {
  if (loading || !user) return <Skeleton className={ADMIN_FORM_WAIT_CLASS} />

  return (
    <div className={ADMIN_STACK_CLASS}>
      <AdminUserProfileForm key={adminEditKey(adminUserProfileOf(user))} user={user} />
      <AdminUserSecurity user={user} />
      <AdminChanges changes={user.changes} />
    </div>
  )
}

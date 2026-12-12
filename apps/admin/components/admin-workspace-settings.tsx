import { AdminChanges } from '@/components/admin-changes'
import { AdminWorkspaceSettingsForm } from '@/components/admin-workspace-settings-form'
import { ADMIN_FORM_WAIT_CLASS, ADMIN_STACK_CLASS } from '@/constants/admin-data'
import { adminEditKey, adminWorkspaceSettingsOf } from '@/lib/admin-edits'
import type { AdminWorkspacePartProps } from '@/types/interfaces/admin-data'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminWorkspaceSettings({ workspace, loading }: AdminWorkspacePartProps) {
  if (loading || !workspace) return <Skeleton className={ADMIN_FORM_WAIT_CLASS} />

  return (
    <div className={ADMIN_STACK_CLASS}>
      <AdminWorkspaceSettingsForm
        key={adminEditKey(adminWorkspaceSettingsOf(workspace))}
        workspace={workspace}
      />
      <AdminChanges changes={workspace.changes} />
    </div>
  )
}

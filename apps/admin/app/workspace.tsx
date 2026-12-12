import { AdminWorkspace } from '@/components/admin-workspace'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.workspace']())

export default function AdminWorkspaceRoute() {
  return <AdminWorkspace />
}

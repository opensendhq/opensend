import { AdminWorkspaces } from '@/components/admin-workspaces'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.workspaces']())

export default function AdminWorkspacesRoute() {
  return <AdminWorkspaces />
}

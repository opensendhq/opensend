import { AdminUsers } from '@/components/admin-users'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.users']())

export default function AdminUsersRoute() {
  return <AdminUsers />
}

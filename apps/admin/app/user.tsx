import { AdminUser } from '@/components/admin-user'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.user']())

export default function AdminUserRoute() {
  return <AdminUser />
}

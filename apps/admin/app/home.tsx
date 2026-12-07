import { AdminHome } from '@/components/admin-home'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.home']())

export default function AdminHomeRoute() {
  return <AdminHome />
}

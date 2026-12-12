import { AdminSends } from '@/components/admin-sends'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.sends']())

export default function AdminSendsRoute() {
  return <AdminSends />
}

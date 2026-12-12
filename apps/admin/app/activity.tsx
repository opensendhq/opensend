import { AdminActivity } from '@/components/admin-activity'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.activity']())

export default function AdminActivityRoute() {
  return <AdminActivity />
}

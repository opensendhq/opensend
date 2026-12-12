import { AdminVisits } from '@/components/admin-visits'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.visits']())

export default function AdminVisitsRoute() {
  return <AdminVisits />
}

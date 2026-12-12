import { AdminVisit } from '@/components/admin-visit'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.visit']())

export default function AdminVisitRoute() {
  return <AdminVisit />
}

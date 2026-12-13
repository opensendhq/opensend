import { AdminSystemMail } from '@/components/admin-system-mail'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.systemMail.eyebrow']())

export default function AdminSystemMailRoute() {
  return <AdminSystemMail />
}

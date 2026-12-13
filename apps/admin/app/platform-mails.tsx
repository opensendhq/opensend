import { AdminSystemMails } from '@/components/admin-system-mails'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.nav.systemMails']())

export default function AdminSystemMailsRoute() {
  return <AdminSystemMails />
}

import { AdminSend } from '@/components/admin-send'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.send']())

export default function AdminSendRoute() {
  return <AdminSend />
}

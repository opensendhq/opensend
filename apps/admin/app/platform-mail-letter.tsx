import { AdminLetter } from '@/components/admin-letter'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.letter.eyebrow']())

export default function AdminLetterRoute() {
  return <AdminLetter />
}

import { AdminSignIn } from '@/components/admin-sign-in'
import { adminMeta } from '@/lib/admin-meta'
import { m } from '@repo/messages/paraglide/messages'

export const meta = () => adminMeta(m['admin.meta.signIn']())

export default function AdminSignInRoute() {
  return <AdminSignIn />
}

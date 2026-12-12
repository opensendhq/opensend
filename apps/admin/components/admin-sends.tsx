import { AdminEmailList } from '@/components/admin-email-list'
import { m } from '@repo/messages/paraglide/messages'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function AdminSends() {
  return (
    <ShellPage
      title={m['admin.sends.title']()}
      description={m['admin.sends.description']()}
      contentLabel={m['admin.sends.content']()}
    >
      <AdminEmailList />
    </ShellPage>
  )
}

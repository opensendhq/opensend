import { AdminSystemMailList } from '@/components/admin-system-mail-list'
import { m } from '@repo/messages/paraglide/messages'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function AdminSystemMails() {
  return (
    <ShellPage
      title={m['admin.nav.systemMails']()}
      description={m['admin.systemMails.description']()}
      contentLabel={m['admin.systemMails.content']()}
    >
      <AdminSystemMailList />
    </ShellPage>
  )
}

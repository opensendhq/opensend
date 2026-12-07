import { Wrench } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function AdminHome() {
  return (
    <ShellPage title={m['admin.home.title']()} description={m['admin.home.description']()}>
      <EmptySlot
        framed
        icon={Wrench}
        title={m['admin.home.emptyTitle']()}
        description={m['admin.home.emptyDescription']()}
      />
    </ShellPage>
  )
}

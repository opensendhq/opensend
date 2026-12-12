import { ADMIN_PART_WAIT_CLASS } from '@/constants/admin-data'
import type { AdminSendPartProps } from '@/types/interfaces/admin-data'
import { TextAlignLeft } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminSendText({ email, loading }: AdminSendPartProps) {
  if (loading || !email) return <Skeleton className={ADMIN_PART_WAIT_CLASS} />
  if (!email.text) {
    return (
      <EmptySlot
        framed
        icon={TextAlignLeft}
        title={m['admin.send.noTextTitle']()}
        description={m['admin.send.noTextDescription']()}
      />
    )
  }
  return <CodeFigure code={email.text} plain caption={m['admin.send.textCaption']()} />
}

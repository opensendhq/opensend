import { ADMIN_PART_WAIT_CLASS } from '@/constants/admin-data'
import type { AdminMailPartProps } from '@/types/interfaces/admin-data'
import { Eye } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminSendPreview({ email, loading }: AdminMailPartProps) {
  if (loading || !email) return <Skeleton className={ADMIN_PART_WAIT_CLASS} />
  if (!email.html) {
    return (
      <EmptySlot
        framed
        icon={Eye}
        title={m['admin.send.noHtmlTitle']()}
        description={m['admin.send.noHtmlDescription']()}
      />
    )
  }
  return (
    <EmailBodyFrame
      html={email.html}
      title={email.subject || m['admin.emails.noSubject']()}
      className="rounded-surface border bg-clip-padding"
    />
  )
}

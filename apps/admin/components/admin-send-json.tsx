import { ADMIN_JSON_INDENT, ADMIN_PART_WAIT_CLASS } from '@/constants/admin-data'
import type { AdminSendPartProps } from '@/types/interfaces/admin-data'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { Skeleton } from '@repo/ui/components/skeleton'

export function AdminSendJson({ email, loading }: AdminSendPartProps) {
  if (loading || !email) return <Skeleton className={ADMIN_PART_WAIT_CLASS} />
  return (
    <CodeFigure
      code={JSON.stringify(email, null, ADMIN_JSON_INDENT)}
      plain
      caption={m['admin.send.jsonCaption']()}
    />
  )
}

import { AdminFacts } from '@/components/admin-facts'
import { ADMIN_EMAIL_ATTACHMENT_COLUMNS } from '@/constants/admin-columns'
import { ADMIN_PART_WAIT_CLASS, ADMIN_STACK_CLASS } from '@/constants/admin-data'
import { adminEmailAttachmentItem } from '@/lib/admin-rows'
import type { AdminSendPartProps } from '@/types/interfaces/admin-data'
import { Paperclip, Tag, TextAa } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { Skeleton } from '@repo/ui/components/skeleton'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'

export function AdminSendDetails({ email, loading }: AdminSendPartProps) {
  if (loading || !email) return <Skeleton className={ADMIN_PART_WAIT_CLASS} />
  const headers = Object.entries(email.headers)
  const tags = Object.entries(email.tags)

  return (
    <div className={ADMIN_STACK_CLASS}>
      <div>
        <SectionHeading
          title={m['admin.send.headersTitle']()}
          description={m['admin.send.headersDescription']()}
        />
        {headers.length ? (
          <AdminFacts
            items={headers.map(([name, value]) => ({ id: name, label: name, value, copy: value }))}
          />
        ) : (
          <EmptySlot
            framed
            size={EMPTY_SLOT_SIZES.COMPACT}
            icon={TextAa}
            title={m['admin.send.headersEmpty']()}
          />
        )}
      </div>
      <div>
        <SectionHeading
          title={m['admin.send.tagsTitle']()}
          description={m['admin.send.tagsDescription']()}
        />
        {tags.length ? (
          <AdminFacts items={tags.map(([name, value]) => ({ id: name, label: name, value }))} />
        ) : (
          <EmptySlot
            framed
            size={EMPTY_SLOT_SIZES.COMPACT}
            icon={Tag}
            title={m['admin.send.tagsEmpty']()}
          />
        )}
      </div>
      <div>
        <SectionHeading
          title={m['admin.send.filesTitle']()}
          description={m['admin.send.filesDescription']()}
        />
        <DataTable
          items={email.attachments.map(adminEmailAttachmentItem)}
          columns={ADMIN_EMAIL_ATTACHMENT_COLUMNS()}
          itemKey={(row) => row.id}
          rowLabel={(row) => row.name}
          empty={{ icon: Paperclip, title: m['admin.send.filesEmpty']() }}
        />
      </div>
    </div>
  )
}

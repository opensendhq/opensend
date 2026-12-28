import type { DashboardThreadNoteProps } from '@/types/interfaces/dashboard-thread'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import { dashboardMoment } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { Hint } from '@repo/ui/components/hint'
import { Trash } from '@phosphor-icons/react'

export function DashboardThreadNote({ note, when, onDelete }: DashboardThreadNoteProps) {
  return (
    <li className="grid gap-1 py-3 first:pt-0" data-demo="thread-note">
      <div className="flex items-center gap-2">
        <span className="min-w-0 truncate text-sm font-medium">{note.author}</span>
        <Hint label={dashboardMoment(note.createdAt)}>
          <time
            dateTime={note.createdAt}
            className="text-muted-foreground text-caption shrink-0 tabular-nums"
          >
            {when}
          </time>
        </Hint>
        <span className="ml-auto">
          <DashboardRowMenu
            label={m['dashboard.thread.noteActions']({ name: note.author })}
            actions={[
              {
                id: 'delete',
                label: m['dashboard.thread.deleteNote'](),
                icon: Trash,
                destructive: true,
                onSelect: onDelete,
              },
            ]}
          />
        </span>
      </div>
      <p className="text-sm leading-6 [overflow-wrap:anywhere] whitespace-pre-wrap">{note.text}</p>
    </li>
  )
}

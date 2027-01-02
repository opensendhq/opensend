import type { DashboardThreadSideProps } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_FOLDER_LOOKS, DASHBOARD_THREAD_MENU_LOOKS } from '@/constants/dashboard-thread-copy'
import {
  threadAssignOptions,
  threadLabelOptions,
  threadMoveOptions,
} from '@/lib/dashboard-thread-bulk'
import { DashboardOptionsMenu } from '@/components/dashboard/dashboard-options-menu'
import { DashboardLabelChip } from '@/components/dashboard/dashboard-label-chip'
import { DashboardAssignee } from '@/components/dashboard/dashboard-assignee'
import { DASHBOARD_THREAD_MENUS } from '@/constants/dashboard-threads'
import type { DashboardThreadMenu } from '@/types/types/dashboard-threads'
import { CopyField } from '@repo/ui/components/copy-field'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardThreadSide({
  thread,
  labels,
  members,
  viewer,
  menu,
  onMenu,
  onEdit,
  onNewLabel,
  children,
}: DashboardThreadSideProps) {
  const { LABEL, MOVE, ASSIGN } = DASHBOARD_THREAD_MENUS
  const threads = [thread]
  const options = {
    [LABEL]: threadLabelOptions({ threads, labels, onEdit, onNewLabel }),
    [MOVE]: threadMoveOptions({ threads, labels, onEdit }),
    [ASSIGN]: threadAssignOptions({ threads, members, viewer, onEdit }),
  }
  const folder = DASHBOARD_FOLDER_LOOKS[thread.folder]
  const assignee = thread.assignee
    ? thread.assignee.name || thread.assignee.email
    : m['dashboard.threads.nobody']()
  const labelLook = DASHBOARD_THREAD_MENU_LOOKS[LABEL]
  const menuProps = (id: DashboardThreadMenu) => ({
    id,
    label: DASHBOARD_THREAD_MENU_LOOKS[id].label(),
    icon: DASHBOARD_THREAD_MENU_LOOKS[id].icon,
    keys: DASHBOARD_THREAD_MENU_LOOKS[id].keys,
    options: options[id],
    open: menu === id,
    onOpenChange: (open: boolean) => onMenu(open ? id : null),
  })

  return (
    <aside
      aria-label={m['dashboard.thread.details']()}
      className="grid content-start gap-6"
      data-demo="thread-side"
    >
      <dl className="grid gap-4">
        <div className="grid gap-1.5">
          <dt className="text-muted-foreground text-xs font-medium">
            {m['dashboard.threads.folder']()}
          </dt>
          <dd>
            <DashboardOptionsMenu {...menuProps(MOVE)} value={folder.label()}>
              <folder.icon />
              {folder.label()}
            </DashboardOptionsMenu>
          </dd>
        </div>
        <div className="grid gap-1.5">
          <dt className="text-muted-foreground text-xs font-medium">
            {m['dashboard.threads.assignee']()}
          </dt>
          <dd>
            <DashboardOptionsMenu {...menuProps(ASSIGN)} value={assignee}>
              {thread.assignee ? (
                <DashboardAssignee member={thread.assignee} named />
              ) : (
                assignee
              )}
            </DashboardOptionsMenu>
          </dd>
        </div>
        <div className="grid gap-1.5">
          <dt className="text-muted-foreground text-xs font-medium">
            {m['dashboard.thread.labels']()}
          </dt>
          <dd className="grid gap-2">
            {thread.labels.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {thread.labels.map((label) => (
                  <DashboardLabelChip
                    key={label.id}
                    label={label}
                    onRemove={() => onEdit({ removeLabels: [label.id] })}
                  />
                ))}
              </span>
            ) : null}
            <DashboardOptionsMenu {...menuProps(LABEL)} label={m['dashboard.thread.addLabel']()}>
              <labelLook.icon />
              {m['dashboard.thread.addLabel']()}
            </DashboardOptionsMenu>
          </dd>
        </div>
        <div className="grid gap-1.5">
          <dt className="text-muted-foreground text-xs font-medium">
            {m['dashboard.thread.threadId']()}
          </dt>
          <dd>
            <CopyField
              variant="field"
              value={thread.id}
              name={m['dashboard.thread.threadId']()}
            />
          </dd>
        </div>
      </dl>
      {children}
    </aside>
  )
}

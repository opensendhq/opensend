import {
  DASHBOARD_FOLDER_LOOKS,
  DASHBOARD_THREAD_ACT_LOOKS,
  DASHBOARD_THREAD_MENU_LOOKS,
} from '@/constants/dashboard-thread-copy'
import { DASHBOARD_THREAD_ACTS, DASHBOARD_THREAD_MENUS } from '@/constants/dashboard-threads'
import { labelsInOrder } from '@/lib/dashboard-labels'
import { threadActsFor, threadsNamed } from '@/lib/dashboard-threads'
import type { DashboardThreadBulk } from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadMenu, DashboardThreadState } from '@/types/types/dashboard-threads'
import { DASHBOARD_INBOX_MOVES } from '@repo/api/constants/dashboard-inboxes'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { BULK_ACTION_KINDS } from '@repo/ui/constants/ui'
import type { BulkAction, BulkActionOption } from '@repo/ui/types/interfaces/ui'
import { Plus } from '@phosphor-icons/react'

const everyHas = (threads: readonly DashboardThreadState[], labelId: string): boolean =>
  threads.length > 0 && threads.every(({ labels }) => labels.some(({ id }) => id === labelId))

export const threadLabelOptions = ({
  threads,
  labels,
  onEdit,
  onNewLabel,
}: Pick<
  DashboardThreadBulk,
  'threads' | 'labels' | 'onEdit' | 'onNewLabel'
>): BulkActionOption[] => [
  ...labelsInOrder(labels).map(({ id, name, color }) => {
    const checked = everyHas(threads, id)
    return {
      id,
      label: name,
      swatch: color,
      checked,
      onSelect: () => onEdit(checked ? { removeLabels: [id] } : { addLabels: [id] }),
    }
  }),
  { id: 'new', label: m['dashboard.inbox.newLabel'](), icon: Plus, onSelect: onNewLabel },
]

export const threadMoveOptions = ({
  threads,
  labels,
  onEdit,
}: Pick<DashboardThreadBulk, 'threads' | 'labels' | 'onEdit'>): BulkActionOption[] => {
  const { ARCHIVE } = DASHBOARD_INBOX_MOVES
  const allIn = (folder: string): boolean =>
    threads.length > 0 && threads.every((thread) => thread.folder === folder)
  return [
    ...valuesOf(DASHBOARD_INBOX_MOVES).map((folder) => ({
      id: folder,
      label: DASHBOARD_FOLDER_LOOKS[folder].label(),
      icon: DASHBOARD_FOLDER_LOOKS[folder].icon,
      disabled: allIn(folder),
      onSelect: () => onEdit({ folder }),
    })),
    ...labelsInOrder(labels).map(({ id, name, color }, index) => ({
      id,
      label: name,
      swatch: color,
      heading: index === 0 ? m['dashboard.threads.labelAndArchive']() : undefined,
      disabled: allIn(ARCHIVE) && everyHas(threads, id),
      onSelect: () => onEdit({ folder: ARCHIVE, addLabels: [id] }),
    })),
  ]
}

export const threadAssignOptions = ({
  threads,
  members,
  viewer,
  onEdit,
}: Pick<
  DashboardThreadBulk,
  'threads' | 'members' | 'viewer' | 'onEdit'
>): BulkActionOption[] => {
  const heldBy = (id: string | null): boolean =>
    threads.length > 0 && threads.every(({ assignee }) => (assignee?.id ?? null) === id)
  const ordered = [
    ...members.filter(({ email }) => email === viewer),
    ...members.filter(({ email }) => email !== viewer),
  ]
  return [
    {
      id: 'nobody',
      label: m['dashboard.threads.nobody'](),
      checked: heldBy(null),
      onSelect: () => onEdit({ assignee: null }),
    },
    ...ordered.map(({ id, name, email }) => ({
      id,
      label: email === viewer ? m['dashboard.threads.meNamed']({ name: name || email }) : name || email,
      checked: heldBy(id),
      onSelect: () => onEdit({ assignee: id }),
    })),
  ]
}

export const threadBulkActions = (bulk: DashboardThreadBulk): BulkAction[] => {
  const { threads, picker, onAct } = bulk
  const { TRASH, DELETE } = DASHBOARD_THREAD_ACTS
  const { LABEL, MOVE, ASSIGN } = DASHBOARD_THREAD_MENUS
  const acts = threadActsFor(threads)
  const buttons = acts
    .filter((act) => act !== TRASH && act !== DELETE)
    .map((act) => {
      const { icon, label, keys } = DASHBOARD_THREAD_ACT_LOOKS[act]
      return { id: act, icon, label: label(), keys, kind: BULK_ACTION_KINDS.BUTTON, onRun: () => onAct(act) }
    })
  const removal = acts.includes(TRASH) ? TRASH : DELETE
  const look = DASHBOARD_THREAD_ACT_LOOKS[removal]
  const menuOf = (id: DashboardThreadMenu, options: BulkActionOption[]): BulkAction => ({
    id,
    label: DASHBOARD_THREAD_MENU_LOOKS[id].label(),
    icon: DASHBOARD_THREAD_MENU_LOOKS[id].icon,
    keys: DASHBOARD_THREAD_MENU_LOOKS[id].keys,
    kind: BULK_ACTION_KINDS.MENU,
    keepSelection: id === LABEL,
    options,
    open: picker.menu === id,
    onOpenChange: (open) => picker.setMenu(open ? id : null),
    onCloseAutoFocus: picker.goBack,
  })
  return [
    ...buttons,
    menuOf(LABEL, threadLabelOptions(bulk)),
    menuOf(MOVE, threadMoveOptions(bulk)),
    menuOf(ASSIGN, threadAssignOptions(bulk)),
    removal === TRASH
      ? {
          id: removal,
          icon: look.icon,
          label: look.label(),
          keys: look.keys,
          kind: BULK_ACTION_KINDS.BUTTON,
          onRun: () => onAct(removal),
        }
      : {
          id: removal,
          icon: look.icon,
          label: look.label(),
          kind: BULK_ACTION_KINDS.DESTRUCTIVE,
          onRun: () => onAct(removal),
          confirm: {
            title: m['dashboard.threads.deleteTitle']({ value: threadsNamed(threads) }),
            description: m['dashboard.threads.deleteWarning'](),
            actionLabel: look.label(),
          },
        },
  ]
}

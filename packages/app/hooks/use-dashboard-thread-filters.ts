import { DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import {
  DASHBOARD_FOLDER_LOOKS,
  DASHBOARD_THREAD_STATUS_LABELS,
} from '@/constants/dashboard-thread-copy'
import { DASHBOARD_ASSIGNEE_ME } from '@/constants/dashboard-threads'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { useDashboardMembers } from '@/hooks/use-dashboard-members'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardChoice, dashboardFilterOf } from '@/lib/dashboard-filters'
import { labelsInOrder } from '@/lib/dashboard-labels'
import { threadSearchNeed } from '@/lib/dashboard-thread-search'
import { foldersShown } from '@/lib/dashboard-threads'
import type { DashboardThreadFilters } from '@/types/interfaces/dashboard-threads'
import type { DashboardApiInboxLabel } from '@/types/types/dashboard-api'
import {
  DASHBOARD_ASSIGNEE_NOBODY,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_THREAD_STATUSES,
} from '@repo/api/constants/dashboard-inboxes'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'

export function useDashboardThreadFilters(
  inboxId: string,
  labels: readonly DashboardApiInboxLabel[] | undefined,
): DashboardThreadFilters {
  const rows = useDashboardList()
  const workspace = useDashboardWorkspace()
  const members = useDashboardMembers()
  const folders = valuesOf(DASHBOARD_INBOX_FOLDERS)
  const statuses = valuesOf(DASHBOARD_THREAD_STATUSES)
  const viewer = workspace.data?.viewer.email
  const everyone = members.data?.data ?? []
  const own = everyone.find(({ email }) => email === viewer)?.id
  const others = everyone.filter(({ email }) => email !== viewer)

  const [folder, setFolder] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.FOLDER,
    DASHBOARD_FILTER_ALL,
    folders,
  )
  const [label, setLabel] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.LABEL,
    DASHBOARD_FILTER_ALL,
    labels?.map(({ id }) => id),
  )
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    statuses,
  )
  const [picks, setAssignee] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.ASSIGNEE,
    DASHBOARD_FILTER_ALL,
    members.data && [
      DASHBOARD_ASSIGNEE_ME,
      DASHBOARD_ASSIGNEE_NOBODY,
      ...everyone.map(({ id }) => id),
    ],
  )
  const assignee = picks === own ? DASHBOARD_ASSIGNEE_ME : picks

  const mine = assignee === DASHBOARD_ASSIGNEE_ME
  const filtered = label !== DASHBOARD_FILTER_ALL || assignee !== DASHBOARD_FILTER_ALL
  const need = threadSearchNeed(rows.search ?? '')
  const reached = foldersShown(rows.search ?? '', filtered)
  const picked = dashboardFilterOf(folder, folders)
  const [only] = reached
  const alone = reached.length === 1 ? (only ?? null) : null
  const folderOptions = folders.map((value) =>
    dashboardChoice(value, DASHBOARD_FOLDER_LOOKS[value].label()),
  )

  return {
    rows,
    folder: {
      value: picked ?? alone ?? DASHBOARD_FILTER_ALL,
      set: (value) => setFolder(value === alone ? DASHBOARD_FILTER_ALL : value),
      options: alone
        ? folderOptions
        : [
            dashboardChoice(DASHBOARD_FILTER_ALL, m['dashboard.threads.folders.all']()),
            ...folderOptions,
          ],
    },
    label: {
      value: label,
      set: setLabel,
      options: [
        dashboardChoice(DASHBOARD_FILTER_ALL, m['dashboard.threads.anyLabel']()),
        ...labelsInOrder(labels ?? []).map(({ id, name }) => dashboardChoice(id, name)),
      ],
    },
    status: {
      value: status,
      set: setStatus,
      options: [
        dashboardChoice(DASHBOARD_FILTER_ALL, m['dashboard.threads.anyStatus']()),
        ...statuses.map((value) => dashboardChoice(value, DASHBOARD_THREAD_STATUS_LABELS[value]())),
      ],
    },
    assignee: {
      value: assignee,
      set: setAssignee,
      options: [
        dashboardChoice(DASHBOARD_FILTER_ALL, m['dashboard.threads.anyone']()),
        dashboardChoice(DASHBOARD_ASSIGNEE_ME, m['dashboard.threads.me']()),
        dashboardChoice(DASHBOARD_ASSIGNEE_NOBODY, m['dashboard.threads.nobody']()),
        ...others.map(({ id, name, email }) => dashboardChoice(id, name || email)),
      ],
    },
    shown: picked ?? alone,
    need,
    narrowed: Boolean(rows.search) || filtered || status !== DASHBOARD_FILTER_ALL,
    ready: need === null && (!mine || viewer !== undefined),
    asked: {
      q: rows.search,
      inbox: inboxId,
      folder: picked,
      label: label === DASHBOARD_FILTER_ALL ? undefined : label,
      status: dashboardFilterOf(status, statuses),
      assignee: mine ? viewer : assignee === DASHBOARD_FILTER_ALL ? undefined : assignee,
      ...rows.window,
    },
  }
}

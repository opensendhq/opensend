import {
  DASHBOARD_TRACKED_AGAIN_MS,
  DASHBOARD_TRACKED_GIF,
  DASHBOARD_TRACKED_GIF_TYPE,
  DASHBOARD_TRACKED_GONE,
  DASHBOARD_TRACKED_GONE_TYPE,
  DASHBOARD_TRACKED_KINDS,
  DASHBOARD_TRACKED_NO_REFERRER,
  DASHBOARD_TRACKED_NO_STORE,
  DASHBOARD_TRACKED_UNCOUNTED_METHOD,
} from '#api/constants/dashboard-tracking'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardTrackedDeps,
  DashboardTrackedMark,
} from '#api/types/interfaces/dashboard-tracking'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { recipientAddressesOf } from '#api/lib/dashboard/recipient-outcomes'
import { DASHBOARD_CONTENT_TYPE_HEADER } from '#api/constants/dashboard'
import { trackedMarkOf } from '#api/lib/dashboard/own-tracking'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { textSettled } from '#api/lib/dashboard/text-room'

const hitNoted = async (
  { store, ports }: DashboardTrackedDeps,
  { workspaceId, emailId, url }: DashboardTrackedMark,
): Promise<void> => {
  const row = await store.get(DASHBOARD_COLLECTIONS.EMAILS, workspaceId, emailId)
  if (!row) return
  const at = ports.now()
  const status = url === null ? DASHBOARD_EMAIL_STATUSES.OPENED : DASHBOARD_EMAIL_STATUSES.CLICKED
  const last = row.events.findLast(({ type }) => type === status)
  if (last && at - last.at < DASHBOARD_TRACKED_AGAIN_MS) return
  const people = recipientAddressesOf(row)
  await emailMoved(store, ports, row, {
    id: ports.id(DASHBOARD_ID_PREFIXES.EVENT),
    type:
      url === null
        ? DASHBOARD_PLATFORM_EVENTS.EMAIL_OPENED
        : DASHBOARD_PLATFORM_EVENTS.EMAIL_CLICKED,
    status,
    at,
    detail: url ?? '',
    recipients: 1,
    people: people.length === 1 ? people : [],
  })
  await textSettled(store, ports.now())
}

const noted = async (
  deps: DashboardTrackedDeps,
  request: Request,
  mark: DashboardTrackedMark | null,
): Promise<void> => {
  if (!mark || request.method === DASHBOARD_TRACKED_UNCOUNTED_METHOD) return
  await afterwards(deps.defer, 'tracked_hit', () => hitNoted(deps, mark))
}

const headersOf = (more: Record<string, string>): Record<string, string> => ({
  'Cache-Control': DASHBOARD_TRACKED_NO_STORE,
  'Referrer-Policy': DASHBOARD_TRACKED_NO_REFERRER,
  ...more,
})

export const openedResponse = async (
  deps: DashboardTrackedDeps,
  request: Request,
  token: string,
): Promise<Response> => {
  await noted(deps, request, await trackedMarkOf(deps.ports, DASHBOARD_TRACKED_KINDS.OPEN, token))
  return new Response(
    Uint8Array.from(atob(DASHBOARD_TRACKED_GIF), (each) => each.charCodeAt(0)),
    { headers: headersOf({ [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_TRACKED_GIF_TYPE }) },
  )
}

export const clickedResponse = async (
  deps: DashboardTrackedDeps,
  request: Request,
  token: string,
): Promise<Response> => {
  const mark = await trackedMarkOf(deps.ports, DASHBOARD_TRACKED_KINDS.LINK, token)
  if (!mark?.url) {
    return new Response(DASHBOARD_TRACKED_GONE, {
      status: 410,
      headers: headersOf({ [DASHBOARD_CONTENT_TYPE_HEADER]: DASHBOARD_TRACKED_GONE_TYPE }),
    })
  }
  await noted(deps, request, mark)
  return new Response(null, {
    status: 302,
    headers: headersOf({ Location: new URL(mark.url).href }),
  })
}

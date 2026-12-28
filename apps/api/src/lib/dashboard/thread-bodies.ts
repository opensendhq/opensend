import {
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_THREAD_BODIES_MAX,
  DASHBOARD_THREAD_BODY_GONE,
  DASHBOARD_THREAD_BODY_LEFT_OUT,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { inboundBodyReasonOf } from '#api/lib/dashboard/inbound-body'
import {
  fileLinkOf,
  inboundDownloadLink,
  inboundFileMetaOf,
  inboundFileReasonOf,
  inboundFilesOf,
} from '#api/lib/dashboard/inbound-files'
import { linksFrom, storedKeysOf } from '#api/lib/dashboard/inbox-files'
import { threadFileOf } from '#api/lib/dashboard/inbox-views'
import { letterOpened } from '#api/lib/dashboard/secret-letters'
import type {
  DashboardContext,
  DashboardEmailRow,
  DashboardInboundRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardThreadBody,
  DashboardThreadFile,
  DashboardThreadRows,
} from '#api/types/interfaces/dashboard-inboxes'

const missingBody = (link: DashboardInboxEmailRow, reason: string): DashboardThreadBody => ({
  text: null,
  html: null,
  reason,
  status: null,
  files: link.files.map((file) => ({
    ...threadFileOf(file),
    downloadUrl: null,
    inlineUrl: null,
    reason: null,
  })),
})

const arrivedBody = async (
  ports: DashboardPorts,
  row: DashboardInboundRow,
  now: number,
): Promise<DashboardThreadBody> => ({
  text: row.text,
  html: row.html,
  reason: inboundBodyReasonOf(row),
  status: null,
  files: await Promise.all(
    inboundFilesOf(row).map(async (file) => {
      const link = await inboundDownloadLink(ports, row, file, now)
      const { id, filename, mimeType, size, contentId } = inboundFileMetaOf(file)
      return {
        id,
        filename,
        mimeType: mimeType || null,
        size,
        contentId,
        downloadUrl: link?.url ?? null,
        inlineUrl: link?.inlineUrl ?? null,
        reason: inboundFileReasonOf(file, now),
      }
    }),
  ),
})

const sentFile = async (
  ports: DashboardPorts,
  link: DashboardInboxEmailRow,
  file: DashboardInboxFile,
  stored: Set<string>,
  now: number,
): Promise<DashboardThreadFile> => {
  const at =
    file.key && stored.has(file.key)
      ? await fileLinkOf(ports, link, { id: file.id, type: file.contentType ?? '' }, now)
      : null
  return {
    ...threadFileOf(file),
    downloadUrl: at?.url ?? null,
    inlineUrl: at?.inlineUrl ?? null,
    reason: null,
  }
}

const sentBody = async (
  ports: DashboardPorts,
  link: DashboardInboxEmailRow,
  row: DashboardEmailRow,
  stored: Set<string>,
  now: number,
): Promise<DashboardThreadBody> => ({
  text: row.text,
  html: row.html,
  reason: null,
  status: row.status,
  files: await Promise.all(link.files.map((file) => sentFile(ports, link, file, stored, now))),
})

export const threadRows = async (
  store: DashboardStore,
  workspaceId: string,
  links: readonly DashboardInboxEmailRow[],
): Promise<DashboardThreadRows> => {
  const idsOf = (direction: string): string[] =>
    links.filter((link) => link.direction === direction).map((link) => link.id)
  const [arrived, sent] = await Promise.all([
    store.getMany(
      DASHBOARD_COLLECTIONS.INBOUND,
      workspaceId,
      idsOf(DASHBOARD_INBOX_DIRECTIONS.INBOUND),
    ),
    store.getMany(
      DASHBOARD_COLLECTIONS.EMAILS,
      workspaceId,
      idsOf(DASHBOARD_INBOX_DIRECTIONS.OUTBOUND),
    ),
  ])
  return {
    arrived: new Map(arrived.map((row) => [row.id, row])),
    sent: new Map(sent.map((row) => [row.id, row])),
  }
}

export const linksInRoom = (
  links: readonly DashboardInboxEmailRow[],
  newestFirst: boolean,
): DashboardInboxEmailRow[] => {
  const held: DashboardInboxEmailRow[] = []
  let room = DASHBOARD_THREAD_BODIES_MAX
  for (const link of newestFirst ? links.toReversed() : links) {
    room -= link.bodySize
    if (room < 0 && held.length > 0) break
    held.push(link)
  }
  return held
}

export const threadBodies = async (
  context: DashboardContext,
  links: readonly DashboardInboxEmailRow[],
): Promise<DashboardThreadBody[]> => {
  const { store, ports, actor } = context
  const held = linksInRoom(links, true)
  const [{ arrived, sent }, stored] = await Promise.all([
    threadRows(store, actor.workspaceId, held),
    storedKeysOf(store, actor.workspaceId, held),
  ])
  const now = linksFrom(ports.now())
  return Promise.all(
    links.map(async (link) => {
      if (!held.includes(link)) return missingBody(link, DASHBOARD_THREAD_BODY_LEFT_OUT)
      const inbound = arrived.get(link.id)
      const email = sent.get(link.id)
      if (inbound) return arrivedBody(ports, await letterOpened(context, inbound), now)
      return email
        ? sentBody(ports, link, email, stored, now)
        : missingBody(link, DASHBOARD_THREAD_BODY_GONE)
    }),
  )
}

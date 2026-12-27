import {
  DASHBOARD_ASK_FILE_KINDS,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import type { DashboardAskFileKind } from '@repo/api/types/types/dashboard-ask'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_ASK_FILE_REFUSED = (): string => m['dashboard.ask.fileRefused']()

export const DASHBOARD_ASK_FILE_KIND_NAMES: Record<DashboardAskFileKind, () => string> = {
  [DASHBOARD_ASK_FILE_KINDS.TEXT]: () => m['dashboard.ask.fileKindNames.text'](),
  [DASHBOARD_ASK_FILE_KINDS.IMAGE]: () => m['dashboard.ask.fileKindNames.image'](),
  [DASHBOARD_ASK_FILE_KINDS.DOCUMENT]: () => m['dashboard.ask.fileKindNames.document'](),
}

export const DASHBOARD_ASK_FILE_MEGABYTES: Record<DashboardAskFileKind, number> = {
  [DASHBOARD_ASK_FILE_KINDS.TEXT]: DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
  [DASHBOARD_ASK_FILE_KINDS.IMAGE]: DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  [DASHBOARD_ASK_FILE_KINDS.DOCUMENT]: DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
}

export const dashboardAskFileUnread = (name: string): string =>
  m['dashboard.ask.fileUnread']({ name })

export const dashboardAskFileOver = (name: string, kind: DashboardAskFileKind): string =>
  m['dashboard.ask.fileOver']({
    name,
    askFileMegabytes: DASHBOARD_ASK_FILE_MEGABYTES[kind],
    askFileKindNames: DASHBOARD_ASK_FILE_KIND_NAMES[kind]?.(),
  })

export const DASHBOARD_ASK_FILES_MANY = (): string =>
  m['dashboard.ask.filesMany']({ askFilesMax: DASHBOARD_ASK_FILES_MAX })

export const DASHBOARD_ASK_FILES_HEAVY = (): string =>
  m['dashboard.ask.filesHeavy']({ askFilesMegabytes: DASHBOARD_ASK_FILES_MEGABYTES })

export const dashboardAskFileUnopened = (name: string): string =>
  m['dashboard.ask.fileUnopened']({ name })

export const DASHBOARD_ASK_ACCEPT_JOIN: string = ','

import type {
  DashboardAskChangeStates,
  DashboardAskEffectLook,
} from '@/types/interfaces/design-system-ask'
import { PaperPlaneTilt, PencilSimple, Trash } from '@phosphor-icons/react'
import {
  DASHBOARD_ASK_FILE_KINDS,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import type { DashboardAskFileKind } from '@repo/api/types/types/dashboard-ask'
import type { DashboardEffect } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_ASK_CHANGE_STATES: DashboardAskChangeStates = {
  WAITING: 'waiting',
  BUSY: 'busy',
  DONE: 'done',
  DISMISSED: 'dismissed',
  FAILED: 'failed',
}

export const DASHBOARD_ASK_OFF_KEY: string = 'errors.dashboard.askOff'

export const DASHBOARD_ASK_SENT_MAX: number = 20

export const DASHBOARD_ASK_KEPT_MAX: number = 80

export const DASHBOARD_ASK_TEXT_MAX: number = 4_000

export const DASHBOARD_ASK_FAULT_MAX: number = 500

export const DASHBOARD_ASK_NOT_KEPT = (): string => m['dashboard.ask.notKept']()

export const DASHBOARD_ASK_NOT_OPENED = (): string => m['dashboard.ask.notOpened']()

export const DASHBOARD_ASK_NOT_FORGOTTEN = (): string => m['dashboard.ask.notForgotten']()

export const DASHBOARD_ASK_VALUE_MAX: number = 140

export const DASHBOARD_ASK_PARAGRAPH: RegExp = /\n{2,}/

export const DASHBOARD_ASK_KEY_HUMP: RegExp = /([a-z0-9])([A-Z])/g

export const DASHBOARD_ASK_SECRET_FIELDS: string[] = ['token', 'secret']

export const DASHBOARD_ASK_LINK_FIELD: string = 'url'

export const DASHBOARD_ASK_LINK_START: string = 'https://'

export const DASHBOARD_ASK_EFFECT_LOOKS: Record<DashboardEffect, DashboardAskEffectLook> = {
  [DASHBOARD_EFFECTS.READ]: {
    icon: PencilSimple,
    confirm: () => m['dashboard.ask.effectLooks.read.confirm'](),
    done: () => m['dashboard.ask.effectLooks.read.done'](),
    destructive: false,
  },
  [DASHBOARD_EFFECTS.WRITE]: {
    icon: PencilSimple,
    confirm: () => m['dashboard.ask.effectLooks.write.confirm'](),
    done: () => m['dashboard.ask.effectLooks.write.done'](),
    destructive: false,
  },
  [DASHBOARD_EFFECTS.SEND]: {
    icon: PaperPlaneTilt,
    confirm: () => m['dashboard.ask.effectLooks.send.confirm'](),
    done: () => m['dashboard.ask.effectLooks.send.done'](),
    destructive: false,
  },
  [DASHBOARD_EFFECTS.DESTROY]: {
    icon: Trash,
    confirm: () => m['dashboard.ask.effectLooks.destroy.confirm'](),
    done: () => m['dashboard.ask.effectLooks.destroy.done'](),
    destructive: true,
  },
}

export const DASHBOARD_ASK_WAITING_NOTE = (): string => m['dashboard.ask.waitingNote']()

export const DASHBOARD_ASK_DISMISS = (): string => m['dashboard.ask.dismiss']()

export const DASHBOARD_ASK_DISMISSED = (): string => m['dashboard.ask.dismissed']()

export const DASHBOARD_ASK_SECRET_NOTE = (): string => m['dashboard.ask.secretNote']()

export const DASHBOARD_ASK_OPEN = (): string => m['dashboard.ask.open']()

export const DASHBOARD_ASK_STEPS_LABEL = (): string => m['dashboard.ask.stepsLabel']()

export const DASHBOARD_ASK_TITLE = (): string => m['dashboard.ask.title']()

export const DASHBOARD_ASK_ANSWER_CLASS: string = 'space-y-3'

export const DASHBOARD_ASK_STEP_FAILED = (): string => m['dashboard.ask.stepFailed']()

export const dashboardAskConfirmed = (title: string): string =>
  `(The person confirmed this change and it was carried out: ${title}.)`

export const dashboardAskDeclined = (title: string): string =>
  `(The person did not confirm this change, so it was not made: ${title}.)`

export const dashboardAskWaiting = (title: string): string =>
  `(This change was proposed and is waiting for the person to confirm it: ${title}.)`

export const dashboardAskPage = (title: string | undefined, path: string): string =>
  title ? `${title} (${path})` : path

export const DASHBOARD_ASK_ATTACH_LABEL = (): string => m['dashboard.ask.attachLabel']()

export const DASHBOARD_ASK_DETACH_LABEL = (): string => m['dashboard.ask.detachLabel']()

export const DASHBOARD_ASK_FILES_HINT = (): string => m['dashboard.ask.filesHint']()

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

export const DASHBOARD_ASK_FILE_NAMES_JOIN: string = ', '

export const DASHBOARD_ASK_ACCEPT_JOIN: string = ','

export const dashboardAskFilesGone = (names: string): string =>
  `(The person attached ${names} to this question. The files are not here any more.)`

export const dashboardAskBatchTitle = (title: string, count: number): string =>
  m['dashboard.ask.batchTitle']({ title, count })

export const dashboardAskBatchRow = (row: number): string => m['dashboard.ask.batchRow']({ row })

export const dashboardAskBatchMore = (count: number): string =>
  m['dashboard.ask.batchMore']({ count })

export const dashboardAskBatchSummary = (done: number, all: number): string =>
  m['dashboard.ask.batchSummary']({ done, all })

export const DASHBOARD_ASK_BATCH_SHOWN: number = 5

export const DASHBOARD_ASK_BATCH_NOT_DONE = (): string => m['dashboard.ask.batchNotDone']()

export const DASHBOARD_ASK_VALUE_JOIN: string = ' · '

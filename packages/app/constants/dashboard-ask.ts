import type {
  DashboardAskChangeStates,
  DashboardAskEffectLook,
} from '@/types/interfaces/design-system-ask'
import { PaperPlaneTilt, PencilSimple, Trash } from '@phosphor-icons/react'
import {
  DASHBOARD_ASK_FILE_KINDS,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import type { DashboardAskFileKind } from '@repo/api/types/types/dashboard-ask'
import type { DashboardEffect } from '@repo/api/types/types/dashboard-sets'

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

export const DASHBOARD_ASK_NOT_KEPT: string = 'Chat not kept'

export const DASHBOARD_ASK_NOT_OPENED: string = 'Chat not opened'

export const DASHBOARD_ASK_NOT_FORGOTTEN: string = 'Chat not forgotten'

export const DASHBOARD_ASK_VALUE_MAX: number = 140

export const DASHBOARD_ASK_PARAGRAPH: RegExp = /\n{2,}/

export const DASHBOARD_ASK_KEY_HUMP: RegExp = /([a-z0-9])([A-Z])/g

export const DASHBOARD_ASK_SECRET_FIELDS: string[] = ['token', 'secret']

export const DASHBOARD_ASK_LINK_FIELD: string = 'url'

export const DASHBOARD_ASK_LINK_START: string = 'https://'

export const DASHBOARD_ASK_EFFECT_LOOKS: Record<DashboardEffect, DashboardAskEffectLook> = {
  [DASHBOARD_EFFECTS.READ]: {
    icon: PencilSimple,
    confirm: 'Confirm',
    done: 'Done',
    destructive: false,
  },
  [DASHBOARD_EFFECTS.WRITE]: {
    icon: PencilSimple,
    confirm: 'Confirm',
    done: 'Done',
    destructive: false,
  },
  [DASHBOARD_EFFECTS.SEND]: {
    icon: PaperPlaneTilt,
    confirm: 'Send',
    done: 'Sent',
    destructive: false,
  },
  [DASHBOARD_EFFECTS.DESTROY]: {
    icon: Trash,
    confirm: 'Delete',
    done: 'Deleted',
    destructive: true,
  },
}

export const DASHBOARD_ASK_WAITING_NOTE: string = 'Nothing happens until you confirm.'

export const DASHBOARD_ASK_DISMISS: string = 'Not now'

export const DASHBOARD_ASK_DISMISSED: string = 'Nothing was changed.'

export const DASHBOARD_ASK_SECRET_NOTE: string = 'Copy it now. It is shown only once.'

export const DASHBOARD_ASK_OPEN: string = 'Open the page'

export const DASHBOARD_ASK_STEPS_LABEL: string = 'Looked at'

export const DASHBOARD_ASK_TITLE: string = 'Ask anything'

export const DASHBOARD_ASK_ANSWER_CLASS: string = 'space-y-3'

export const DASHBOARD_ASK_STEP_FAILED: string = 'failed'

export const dashboardAskConfirmed = (title: string): string =>
  `(The person confirmed this change and it was carried out: ${title}.)`

export const dashboardAskDeclined = (title: string): string =>
  `(The person did not confirm this change, so it was not made: ${title}.)`

export const dashboardAskWaiting = (title: string): string =>
  `(This change was proposed and is waiting for the person to confirm it: ${title}.)`

export const dashboardAskPage = (title: string | undefined, path: string): string =>
  title ? `${title} (${path})` : path

export const DASHBOARD_ASK_ATTACH_LABEL: string = 'Attach a file'

export const DASHBOARD_ASK_DETACH_LABEL: string = 'Remove'

export const DASHBOARD_ASK_FILES_HINT: string =
  'Files go with this question only. A kept chat keeps their names, not what they hold.'

export const DASHBOARD_ASK_FILE_REFUSED: string = 'File not attached'

export const DASHBOARD_ASK_FILE_KIND_NAMES: Record<DashboardAskFileKind, string> = {
  [DASHBOARD_ASK_FILE_KINDS.TEXT]: 'a text file',
  [DASHBOARD_ASK_FILE_KINDS.IMAGE]: 'an image',
}

export const DASHBOARD_ASK_FILE_MEGABYTES: Record<DashboardAskFileKind, number> = {
  [DASHBOARD_ASK_FILE_KINDS.TEXT]: DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
  [DASHBOARD_ASK_FILE_KINDS.IMAGE]: DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
}

export const dashboardAskFileUnread = (name: string): string =>
  `${name} is not a text file or an image the assistant reads: plain text, CSV, JSON, Markdown, HTML or .eml, and PNG, JPEG, WebP or GIF.`

export const dashboardAskFileOver = (name: string, kind: DashboardAskFileKind): string =>
  `${name} is over ${DASHBOARD_ASK_FILE_MEGABYTES[kind]} MB, the most for ${DASHBOARD_ASK_FILE_KIND_NAMES[kind]}.`

export const DASHBOARD_ASK_FILES_MANY: string =
  `A question takes ${DASHBOARD_ASK_FILES_MAX} files at most.`

export const DASHBOARD_ASK_FILES_HEAVY: string =
  `The files of one question can be ${DASHBOARD_ASK_FILES_MEGABYTES} MB together at most.`

export const dashboardAskFileUnopened = (name: string): string => `${name} could not be opened.`

export const DASHBOARD_ASK_FILE_NAMES_JOIN: string = ', '

export const DASHBOARD_ASK_ACCEPT_JOIN: string = ','

export const dashboardAskFilesGone = (names: string): string =>
  `(The person attached ${names} to this question. The files are not here any more.)`

export const dashboardAskBatchTitle = (title: string, count: number): string =>
  `${title}, ${count} times`

export const dashboardAskBatchRow = (row: number): string => `Row ${row}`

export const dashboardAskBatchMore = (count: number): string => `And ${count} more.`

export const dashboardAskBatchSummary = (done: number, all: number): string =>
  `${done} of ${all} done.`

export const DASHBOARD_ASK_BATCH_SHOWN: number = 5

export const DASHBOARD_ASK_BATCH_NOT_DONE: string = 'Not done.'

export const DASHBOARD_ASK_VALUE_JOIN: string = ' · '

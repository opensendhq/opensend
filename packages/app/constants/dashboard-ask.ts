import type {
  DashboardAskChangeStates,
  DashboardAskEffectLook,
} from '@/types/interfaces/design-system-ask'
import { PaperPlaneTilt, PencilSimple, Trash } from '@phosphor-icons/react'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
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

export const DASHBOARD_ASK_STEP_FAILED: string = 'failed'

export const dashboardAskConfirmed = (title: string): string =>
  `(The person confirmed this change and it was carried out: ${title}.)`

export const dashboardAskDeclined = (title: string): string =>
  `(The person did not confirm this change, so it was not made: ${title}.)`

export const dashboardAskWaiting = (title: string): string =>
  `(This change was proposed and is waiting for the person to confirm it: ${title}.)`

export const dashboardAskPage = (title: string | undefined, path: string): string =>
  title ? `${title} (${path})` : path

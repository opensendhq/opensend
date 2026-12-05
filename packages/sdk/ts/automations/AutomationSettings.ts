import type { AutomationSendWindow } from '@/ts/automations/AutomationSendWindow'

export type AutomationSettings = {
    timezone: string
    sendWindow: AutomationSendWindow | null
    reentryDays: number | null
    exitOnLeave: boolean
    listAudienceId: string | null
}
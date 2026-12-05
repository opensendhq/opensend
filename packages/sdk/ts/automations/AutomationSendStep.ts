import type { AutomationStepKinds } from '@/data/constants/Automations'

import type { AutomationSender } from '@/ts/automations/AutomationSender'
import type { AutomationValue } from '@/ts/automations/AutomationValue'

export type AutomationSendStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['SEND_EMAIL']
    next: string | null
    templateId: string
    templateVersion: number | null
    from: AutomationSender
    replyTo: string | null
    subject: string | null
    props: Record<string, AutomationValue>
}
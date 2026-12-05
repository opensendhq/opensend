import type { AutomationStepKinds } from '@/data/constants/Automations'

import type { AutomationAiReply } from '@/ts/automations/AutomationAiReply'
import type { AutomationTextReply } from '@/ts/automations/AutomationTextReply'

export type AutomationReplyStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['REPLY']
    next: string | null
    reply: AutomationTextReply | AutomationAiReply
}
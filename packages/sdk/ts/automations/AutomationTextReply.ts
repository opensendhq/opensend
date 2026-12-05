import type { AutomationReplyModes } from '@/data/constants/Automations'

export type AutomationTextReply = {
    mode: AutomationReplyModes['TEXT']
    text: string
}
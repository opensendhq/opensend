import type { AutomationReplyModes } from '@/data/constants/Automations'

export type AutomationAiReply = {
    mode: AutomationReplyModes['AI']
    instructions: string
}
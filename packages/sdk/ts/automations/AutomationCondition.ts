import type { AutomationAddressCondition } from '@/ts/automations/AutomationAddressCondition'
import type { AutomationAiCondition } from '@/ts/automations/AutomationAiCondition'
import type { AutomationAudienceCondition } from '@/ts/automations/AutomationAudienceCondition'
import type { AutomationClickedCondition } from '@/ts/automations/AutomationClickedCondition'
import type { AutomationEmailCondition } from '@/ts/automations/AutomationEmailCondition'
import type { AutomationEventCondition } from '@/ts/automations/AutomationEventCondition'
import type { AutomationFieldCondition } from '@/ts/automations/AutomationFieldCondition'
import type { AutomationOpenedCondition } from '@/ts/automations/AutomationOpenedCondition'
import type { AutomationRepliedCondition } from '@/ts/automations/AutomationRepliedCondition'

export type AutomationCondition =
    | AutomationOpenedCondition
    | AutomationClickedCondition
    | AutomationAudienceCondition
    | AutomationFieldCondition
    | AutomationEventCondition
    | AutomationRepliedCondition
    | AutomationEmailCondition
    | AutomationAiCondition
    | AutomationAddressCondition
import type { AutomationConditionKinds } from '@/data/constants/Automations'

import type { AutomationAddressAccept } from '@/ts/automations/AutomationAddressAccept'

export type AutomationAddressCondition = {
    kind: AutomationConditionKinds['ADDRESS_CHECK']
    mailbox: boolean
    accept: AutomationAddressAccept
}
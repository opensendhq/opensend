import type { AutomationStepKinds } from '@/data/constants/Automations'

import type { AutomationCondition } from '@/ts/automations/AutomationCondition'

export type AutomationBranchStep = {
    key: string
    name?: string
    kind: AutomationStepKinds['BRANCH']
    condition: AutomationCondition
    yes: string | null
    no: string | null
}
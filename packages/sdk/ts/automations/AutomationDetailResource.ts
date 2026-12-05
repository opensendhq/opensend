import type { AutomationDefinition } from '@/ts/automations/AutomationDefinition'
import type { AutomationProblem } from '@/ts/automations/AutomationProblem'
import type { AutomationResource } from '@/ts/automations/AutomationResource'
import type { AutomationSettings } from '@/ts/automations/AutomationSettings'

export type AutomationDetailResource = AutomationResource & {
    definition: AutomationDefinition
    published: AutomationDefinition | null
    settings: AutomationSettings
    problems: Array<AutomationProblem>
}
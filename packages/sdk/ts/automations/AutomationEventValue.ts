import type { AutomationValueSources } from '@/data/constants/Automations'

export type AutomationEventValue = {
    source: AutomationValueSources['EVENT']
    path: string
}
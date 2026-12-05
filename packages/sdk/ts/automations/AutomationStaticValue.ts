import type { AutomationValueSources } from '@/data/constants/Automations'

export type AutomationStaticValue = {
    source: AutomationValueSources['STATIC']
    value: string
}
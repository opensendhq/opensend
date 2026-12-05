import type { AutomationValueSources } from '@/data/constants/Automations'

export type AutomationContactValue = {
    source: AutomationValueSources['CONTACT']
    field: string
}
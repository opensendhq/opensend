import type { FormDocument } from '@/ts/forms/FormDocument'
import type { FormSettingsInput } from '@/ts/forms/FormSettingsInput'
import type { FormStarterSlug } from '@/ts/forms/FormStarterSlug'

export type FormCreate = {
    name: string
    description?: string | null
    starter?: FormStarterSlug
    document?: FormDocument
    settings?: FormSettingsInput
    publish?: boolean
}
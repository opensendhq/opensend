import type { FormDocument } from '@/ts/forms/FormDocument'
import type { FormSettingsInput } from '@/ts/forms/FormSettingsInput'

export type FormPatch = {
    name?: string
    description?: string | null
    document?: FormDocument
    settings?: FormSettingsInput
    expectedUpdatedAt?: string
}
import type { FormDocument } from '@/ts/forms/FormDocument'
import type { FormStarterResource } from '@/ts/forms/FormStarterResource'

export type FormStarterDetailResource = FormStarterResource & {
    document: FormDocument
}
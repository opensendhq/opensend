import type { FormContactField } from '@/ts/forms/FormContactField'
import type { FormFieldOption } from '@/ts/forms/FormFieldOption'
import type { FormFieldType } from '@/ts/forms/FormFieldType'
import type { FormFieldWidth } from '@/ts/forms/FormFieldWidth'

export type FormField = {
    id: string
    type: FormFieldType
    key: string
    label: string
    placeholder: string | null
    help: string | null
    required: boolean
    defaultValue: string | null
    options: Array<FormFieldOption>
    mapsTo: FormContactField | null
    saveAs?: string | null
    width: FormFieldWidth
    minLength: number | null
    maxLength: number | null
    min: number | null
    max: number | null
}
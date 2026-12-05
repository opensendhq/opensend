import type { FormFieldType } from '@/ts/forms/FormFieldType'

export type FormAnswer = {
    fieldId: string
    key: string
    label: string
    type: FormFieldType
    value: string | Array<string> | boolean
    display: string
}
import type { FormFieldType } from '@/ts/forms/FormFieldType'

export type ContactSignUpAnswer = {
    key: string
    label: string
    type: FormFieldType
    value: string | Array<string> | boolean
    display: string
}
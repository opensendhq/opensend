import type { FormCopy } from '@/ts/forms/FormCopy'
import type { FormField } from '@/ts/forms/FormField'
import type { FormStyle } from '@/ts/forms/FormStyle'

export type FormDocument = {
    fields: Array<FormField>
    copy: FormCopy
    style: FormStyle
}
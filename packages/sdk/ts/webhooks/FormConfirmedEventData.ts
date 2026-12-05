import type { FormConfirmSource } from '@/ts/forms/FormConfirmSource'

export type FormConfirmedEventData = {
    formId: string
    formName: string
    submissionId: string
    email: string
    audienceIds: Array<string>
    via: FormConfirmSource
    confirmedAt: string
}
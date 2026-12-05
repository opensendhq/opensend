import type { FormAnswer } from '@/ts/forms/FormAnswer'
import type { FormSubmissionStatus } from '@/ts/forms/FormSubmissionStatus'

export type FormSubmissionResource = {
    object: 'form_submission'
    id: string
    formId: string
    email: string
    status: FormSubmissionStatus
    expired: boolean
    answers: Array<FormAnswer>
    audienceIds: Array<string>
    sourceUrl: string | null
    confirmedAt: string | null
    createdAt: string
}
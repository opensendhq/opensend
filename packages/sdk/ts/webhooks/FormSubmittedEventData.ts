import type { FormAnswer } from '@/ts/forms/FormAnswer'
import type { FormSubmissionStatus } from '@/ts/forms/FormSubmissionStatus'

export type FormSubmittedEventData = {
    formId: string
    formName: string
    submissionId: string
    email: string
    status: FormSubmissionStatus
    answers: Array<FormAnswer>
    audienceIds: Array<string>
    sourceUrl: string | null
    submittedAt: string
}
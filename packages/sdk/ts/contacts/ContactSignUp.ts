import type { ContactSignUpAnswer } from '@/ts/contacts/ContactSignUpAnswer'
import type { FormSubmissionStatus } from '@/ts/forms/FormSubmissionStatus'

export type ContactSignUp = {
    id: string
    formId: string
    formName: string
    status: FormSubmissionStatus
    answers: Array<ContactSignUpAnswer>
    sourceUrl: string | null
    createdAt: string
    confirmedAt: string | null
}
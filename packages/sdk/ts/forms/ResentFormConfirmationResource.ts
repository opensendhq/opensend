import type { FormSubmissionResource } from '@/ts/forms/FormSubmissionResource'

export type ResentFormConfirmationResource = FormSubmissionResource & {
    confirmationSent: boolean
}
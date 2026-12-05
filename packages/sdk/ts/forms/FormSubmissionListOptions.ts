import type { ListOptions } from '@/ts/core/ListOptions'
import type { FormSubmissionStatus } from '@/ts/forms/FormSubmissionStatus'

export type FormSubmissionListOptions = ListOptions & {
    q?: string
    status?: FormSubmissionStatus
}
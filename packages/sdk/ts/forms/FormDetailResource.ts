import type { FormAudience } from '@/ts/forms/FormAudience'
import type { FormDocument } from '@/ts/forms/FormDocument'
import type { FormResource } from '@/ts/forms/FormResource'
import type { FormSenderIssue } from '@/ts/forms/FormSenderIssue'
import type { FormSettings } from '@/ts/forms/FormSettings'

export type FormDetailResource = FormResource & {
    document: FormDocument
    publishedDocument: FormDocument | null
    settings: FormSettings
    audiences: Array<FormAudience>
    senderIssue: FormSenderIssue | null
    senderProblem: string | null
}
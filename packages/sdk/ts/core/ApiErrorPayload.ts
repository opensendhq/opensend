import type { FormFieldProblem } from '@/ts/forms/FormFieldProblem'

export type ApiErrorPayload = {
    type?: string
    code?: string
    message?: string
    param?: string
    docUrl?: string
    requestId?: string
    fields?: Array<FormFieldProblem>
}
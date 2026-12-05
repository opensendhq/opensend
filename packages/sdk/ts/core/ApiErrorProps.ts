import type { ErrorType } from '@/ts/core/ErrorType'
import type { FormFieldProblem } from '@/ts/forms/FormFieldProblem'

export type ApiErrorProps = {
    message: string
    status: number | null
    type: ErrorType
    code: string
    param?: string
    docUrl?: string
    requestId?: string
    retryAfterSeconds?: number
    fields?: Array<FormFieldProblem>
    body?: unknown
}
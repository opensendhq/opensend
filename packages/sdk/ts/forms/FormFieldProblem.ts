import type { FormFieldError } from '@/ts/forms/FormFieldError'

export type FormFieldProblem = {
    key: string
    error: FormFieldError
    suggestion?: string
}
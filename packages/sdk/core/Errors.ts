import type { ApiErrorProps, ErrorType, FormFieldProblem } from '@/ts'

import { ERROR_CODES, ERROR_NAMES, ERROR_TYPES, RETRY, STEP_UP_ERROR_CODES } from '@/data/runtime'

export class NextmailApiError extends Error {
    readonly status: number | null
    readonly type: ErrorType
    readonly code: string
    readonly param: string | undefined
    readonly docUrl: string | undefined
    readonly requestId: string | undefined
    readonly retryAfterSeconds: number | undefined
    readonly fields: Array<FormFieldProblem> | undefined
    readonly body: unknown

    constructor(props: ApiErrorProps) {
        const { message, status, type, code, param, docUrl, requestId, retryAfterSeconds, fields, body } = props

        super(message)

        this.name = ERROR_NAMES.API
        this.status = status
        this.type = type
        this.code = code
        this.param = param
        this.docUrl = docUrl
        this.requestId = requestId
        this.retryAfterSeconds = retryAfterSeconds
        this.fields = fields
        this.body = body
    }

    get isAuth(): boolean {
        return this.type === ERROR_TYPES.AUTHENTICATION_ERROR
    }

    get isPermission(): boolean {
        return this.type === ERROR_TYPES.PERMISSION_ERROR
    }

    get isScopeMissing(): boolean {
        return this.code === ERROR_CODES.INSUFFICIENT_SCOPE
    }

    get isStepUpRequired(): boolean {
        return this.code === STEP_UP_ERROR_CODES.STEP_UP_REQUIRED
    }

    get isInvalidRequest(): boolean {
        return this.type === ERROR_TYPES.INVALID_REQUEST_ERROR
    }

    get isValidation(): boolean {
        return this.type === ERROR_TYPES.VALIDATION_ERROR
    }

    get isNotFound(): boolean {
        return this.type === ERROR_TYPES.NOT_FOUND_ERROR
    }

    get isConflict(): boolean {
        return this.type === ERROR_TYPES.CONFLICT_ERROR
    }

    get isRateLimited(): boolean {
        return this.type === ERROR_TYPES.RATE_LIMIT_ERROR
    }

    get isServerError(): boolean {
        return this.status !== null && this.status >= 500
    }

    get isRetryable(): boolean {
        return this.status !== null && RETRY.STATUSES.includes(this.status)
    }
}

export class NextmailNetworkError extends Error {
    readonly cause: unknown
    readonly isTimeout: boolean

    constructor(message: string, cause?: unknown, isTimeout = false) {
        super(message)

        this.name = ERROR_NAMES.NETWORK
        this.cause = cause
        this.isTimeout = isTimeout
    }
}
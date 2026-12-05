import type { ApiErrorPayload, ApiErrorProps, ErrorBody, ErrorType, FieldProblemCandidate, FormFieldProblem } from '@/ts'

import { ERROR_CODES, ERROR_TYPE_BY_STATUS, ERROR_TYPES, HEADER_KEYS } from '@/data/runtime'

const errorTypes = new Set<string>(Object.values(ERROR_TYPES))

const IsErrorType = (value: unknown): value is ErrorType =>
    typeof value === 'string' && errorTypes.has(value)

const TypeForStatus = (status: number): ErrorType => {
    if (status >= 500) return ERROR_TYPES.API_ERROR

    const mapped = ERROR_TYPE_BY_STATUS[status]

    return IsErrorType(mapped) ? mapped : ERROR_TYPES.INVALID_REQUEST_ERROR
}

const ReadPayload = (body: unknown): ApiErrorPayload => {
    if (typeof body !== 'object' || body === null || !('error' in body)) return {}

    const error = (body as ErrorBody).error

    return typeof error === 'object' && error !== null ? error as ApiErrorPayload : {}
}

const Text = (value: unknown): string | undefined => typeof value === 'string' && value.length > 0 ? value : undefined

const IsFieldProblem = (value: unknown): value is FormFieldProblem =>
    typeof value === 'object'
    && value !== null
    && typeof (value as FieldProblemCandidate).key === 'string'
    && typeof (value as FieldProblemCandidate).error === 'string'

const Fields = (value: unknown): Array<FormFieldProblem> | undefined => Array.isArray(value) ? value.filter(IsFieldProblem) : undefined

const ToErrorProps = (response: Response, body: unknown, rawText: string, retryAfterSeconds: number | undefined): ApiErrorProps => {
    const payload = ReadPayload(body)

    return {
        message: Text(payload.message)
            ?? (rawText ? rawText.slice(0, 300) : `The API responded ${response.status} with a body this client did not recognise.`),
        status: response.status,
        type: IsErrorType(payload.type) ? payload.type : TypeForStatus(response.status),
        code: Text(payload.code) ?? ERROR_CODES.UNRECOGNISED_RESPONSE,
        param: Text(payload.param),
        docUrl: Text(payload.docUrl),
        requestId: Text(payload.requestId) ?? response.headers.get(HEADER_KEYS.REQUEST_ID) ?? undefined,
        retryAfterSeconds,
        fields: Fields(payload.fields),
        body
    }
}

export default ToErrorProps
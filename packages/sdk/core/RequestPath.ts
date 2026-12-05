import type { PathParams, PathParamTable, PathParamValue } from '@repo/api/types/types/paths'

import { fillPath, PATH_PARAM } from '@repo/api/constants/paths'

import { CLIENT_MESSAGES, DOT_ONLY_SEGMENT } from '@/data/runtime'

const AssertSegment = (value: PathParamValue | undefined): void => {
    if ((typeof value !== 'string' && typeof value !== 'number') || String(value).length === 0) throw new Error(CLIENT_MESSAGES.EMPTY_SEGMENT)

    if (DOT_ONLY_SEGMENT.test(String(value))) throw new Error(`${JSON.stringify(String(value))} ${CLIENT_MESSAGES.DOT_SEGMENT}`)
}

const RequestPath = <Pattern extends string>(pattern: Pattern, params: PathParams<Pattern>): string => {
    const values = params as PathParamTable

    for (const [, name] of pattern.matchAll(PATH_PARAM)) AssertSegment(values[name])

    return fillPath(pattern, params)
}

export default RequestPath
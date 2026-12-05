import type { QueryValues } from '@/ts'

import ApiUrl from '@/core/transport/ApiUrl'

const BuildUrl = (baseUrl: string, path: string, query?: QueryValues): string => {
    const url = ApiUrl(baseUrl, path)

    if (!query) return url

    const params = new URLSearchParams()

    for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null || value === '') continue
        params.append(key, String(value))
    }

    const serialized = params.toString()

    return serialized ? `${url}?${serialized}` : url
}

export default BuildUrl
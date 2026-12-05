import type { LanguageResource, RequestScope } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { FetchList } from '@/core'

const Languages = (transport: Transport) => ({
    list: (options: RequestScope = {}): Promise<Array<LanguageResource>> =>
        FetchList<LanguageResource>(transport, API_PATHS.LANGUAGES, options)
})

export default Languages
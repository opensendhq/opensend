import type { SearchOptions } from '@/ts'

import { QUERY_KEYS } from '@/data/runtime'

const SearchQuery = (options: SearchOptions) => ({
    [QUERY_KEYS.Q]: options.q
})

export default SearchQuery
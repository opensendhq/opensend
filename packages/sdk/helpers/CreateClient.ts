import type { ClientOptions } from '@/ts'

import { Nextmail } from '@/core/Client'

import FromEnvironment from '@/helpers/FromEnvironment'
import NormaliseEndpoint from '@/helpers/NormaliseEndpoint'

import { ENV_VARS } from '@/data/runtime'

const CreateClient = (configuration: ClientOptions | string = {}): Nextmail => {
    const options: ClientOptions = typeof configuration === 'string' ? { apiKey: configuration } : configuration
    const explicit = options.apiKey !== undefined || options.accessToken !== undefined
    const apiKey = explicit ? options.apiKey : FromEnvironment(ENV_VARS.API_KEY)
    const accessToken = explicit || apiKey !== undefined ? options.accessToken : FromEnvironment(ENV_VARS.ACCESS_TOKEN)

    return new Nextmail({
        ...options,
        apiKey,
        accessToken,
        baseUrl: NormaliseEndpoint(options.baseUrl ?? FromEnvironment(ENV_VARS.BASE_URL))
    })
}

export default CreateClient
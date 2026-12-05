import type { SignupsOptions } from '@/ts'

import { Transport } from '@/core/Transport'

import FromEnvironment from '@/helpers/FromEnvironment'
import NormaliseEndpoint from '@/helpers/NormaliseEndpoint'

import Signups from '@/resources/Signups'

import { ENV_VARS } from '@/data/runtime'

const CreateSignups = (options: SignupsOptions = {}): ReturnType<typeof Signups> => Signups(new Transport({
    ...options,
    apiKey: undefined,
    accessToken: undefined,
    baseUrl: NormaliseEndpoint(options.baseUrl ?? FromEnvironment(ENV_VARS.BASE_URL))
}))

export default CreateSignups
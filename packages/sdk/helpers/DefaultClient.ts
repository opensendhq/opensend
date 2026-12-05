import type { ClientOptions } from '@/ts'

import { Nextmail } from '@/core/Client'

import CreateClient from '@/helpers/CreateClient'

import { CLIENT_REGISTRY, CLIENT_REGISTRY_KEY } from '@/data/runtime'

const Init = (configuration: ClientOptions | string = {}): Nextmail => {
    const client = CreateClient(configuration)

    CLIENT_REGISTRY[CLIENT_REGISTRY_KEY] = client

    return client
}

const GetClient = (): Nextmail => {
    const existing = CLIENT_REGISTRY[CLIENT_REGISTRY_KEY]

    if (existing) return existing

    return Init()
}

const ResetClient = (): void => {
    CLIENT_REGISTRY[CLIENT_REGISTRY_KEY] = null
}

const DefaultClient = new Proxy({} as Nextmail, {
    get: (_target, property) => {
        if (typeof property === 'symbol' || property === 'then') return undefined

        return Reflect.get(GetClient(), property)
    },

    has: (_target, property) => Reflect.has(GetClient(), property)
})

export { DefaultClient, GetClient, Init, ResetClient }
import type { SettingsOptions, SettingsPatch, SettingsResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import { HTTP_METHODS, QUERY_KEYS } from '@/data/runtime'

const Settings = (transport: Transport) => ({
    get: (options: SettingsOptions = {}): Promise<SettingsResource> =>
        transport.request<SettingsResource>(API_PATHS.SETTINGS, {
            query: { [QUERY_KEYS.ADDRESS]: options.address },
            signal: options.signal,
            apiKey: options.apiKey
        }),

    update: (patch: SettingsPatch, options: SettingsOptions = {}): Promise<SettingsResource> =>
        transport.request<SettingsResource>(API_PATHS.SETTINGS, {
            method: HTTP_METHODS.PATCH,
            query: { [QUERY_KEYS.ADDRESS]: options.address },
            body: patch,
            repeatable: true,
            signal: options.signal,
            apiKey: options.apiKey
        })
})

export default Settings
import type { ApiKeyMode } from '@/ts'

import { ACCESS_TOKEN_RULES, API_KEY_MODES, API_KEY_PREFIXES, CLIENT_MESSAGES } from '@/data/runtime'

export const IsApiKey = (value: unknown): value is string =>
    typeof value === 'string' && (value.startsWith(API_KEY_PREFIXES.LIVE) || value.startsWith(API_KEY_PREFIXES.TEST))

export const IsAccessToken = (value: unknown): value is string =>
    typeof value === 'string'
    && value.length > 0
    && value.length <= ACCESS_TOKEN_RULES.MAX_LENGTH
    && !value.startsWith(ACCESS_TOKEN_RULES.RESERVED_PREFIX)

export const IsPresent = (value: unknown): boolean => value !== undefined && value !== null && value !== ''

export const ModeOf = (apiKey?: string): ApiKeyMode =>
    apiKey?.startsWith(API_KEY_PREFIXES.TEST) ? API_KEY_MODES.TEST : API_KEY_MODES.LIVE

export const AssertApiKey = (apiKey: unknown, where: string): void => {
    if (!apiKey) throw new Error(CLIENT_MESSAGES.API_KEY_REQUIRED)

    if (!IsApiKey(apiKey)) throw new Error(`${where} ${CLIENT_MESSAGES.API_KEY_SHAPE}`)
}

const AssertAccessToken = (accessToken: unknown, where: string): void => {
    if (typeof accessToken === 'function') return

    if (!IsAccessToken(accessToken)) throw new Error(`${where} ${CLIENT_MESSAGES.ACCESS_TOKEN_SHAPE}`)
}

export const AssertCredential = (apiKey: unknown, accessToken: unknown, required: boolean): void => {
    const withKey = IsPresent(apiKey)
    const withToken = IsPresent(accessToken)

    if (withKey && withToken) throw new Error(CLIENT_MESSAGES.CREDENTIAL_CONFLICT)

    if (withKey) AssertApiKey(apiKey, '{ apiKey }')
    else if (withToken) AssertAccessToken(accessToken, '{ accessToken }')
    else if (required) throw new Error(CLIENT_MESSAGES.CREDENTIAL_REQUIRED)
}
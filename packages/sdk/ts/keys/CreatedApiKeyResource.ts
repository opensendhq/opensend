import type { ApiKeyResource } from '@/ts/keys/ApiKeyResource'

export type CreatedApiKeyResource = ApiKeyResource & {
    token: string | null
    replayed: boolean
}
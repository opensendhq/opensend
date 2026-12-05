import type { ApiKeyResource } from '@/ts/keys/ApiKeyResource'

export type RotatedApiKeyResource = ApiKeyResource & {
    token: string
    rotationCount: number
    rotatedAt: string
}
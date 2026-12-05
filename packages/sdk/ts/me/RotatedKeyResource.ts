import type { ApiKeySelfResource } from '@/ts/me/ApiKeySelfResource'

export type RotatedKeyResource = Omit<ApiKeySelfResource, 'kind'> & {
    token: string
    rotationCount: number
    rotatedAt: string
}
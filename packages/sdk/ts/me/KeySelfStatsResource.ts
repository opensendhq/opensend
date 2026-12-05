import type { ApiKeyStatsResource } from '@/ts/keys/ApiKeyStatsResource'

export type KeySelfStatsResource = Omit<ApiKeyStatsResource, 'sends'> & {
    sends: ApiKeyStatsResource['sends'] | null
}
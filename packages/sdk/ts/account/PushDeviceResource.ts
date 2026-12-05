import type { PushPlatform } from '@/ts/account/PushPlatform'

export type PushDeviceResource = {
    object: 'push_device'
    id: string
    platform: PushPlatform
    deviceName: string | null
    appVersion: string | null
    createdAt: string
    lastSeenAt: string
}
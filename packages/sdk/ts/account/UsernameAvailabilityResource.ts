import type { UsernameStatus } from '@/ts/account/UsernameStatus'

export type UsernameAvailabilityResource = {
    object: 'username_availability'
    username: string
    status: UsernameStatus
    available: boolean
    message: string
}
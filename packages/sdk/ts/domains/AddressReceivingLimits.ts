import type { AddressHold } from '@/ts/domains/AddressHold'

export type AddressReceivingLimits = {
    hold: AddressHold | null
    perHour: number | null
    perDay: number | null
    perMonth: number | null
    storageBytes: number | null
    allowedSenders: string[] | null
}
import type { AddressHold } from '@/ts/domains/AddressHold'

export type AddressSendingLimits = {
    hold: AddressHold | null
    perHour: number | null
    perDay: number | null
    perMonth: number | null
    recipientsPerHour: number | null
    recipientsPerDay: number | null
    recipientsPerMonth: number | null
    recipientsPerMessage: number | null
    allowedRecipients: string[] | null
    blockedRecipients: string[] | null
}
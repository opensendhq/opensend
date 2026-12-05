export type OutOfOfficeSet = {
    enabled?: boolean
    startsAt?: Date | string | null
    endsAt?: Date | string | null
    subject?: string
    message: string
    contactsOnly?: boolean
}
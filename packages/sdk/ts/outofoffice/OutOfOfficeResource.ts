export type OutOfOfficeResource = {
    object: 'out_of_office'
    address: string
    enabled: boolean
    active: boolean
    startsAt: string | null
    endsAt: string | null
    subject: string
    message: string
    contactsOnly: boolean
    updatedAt: string | null
}
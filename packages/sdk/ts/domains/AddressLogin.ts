export type AddressLogin = {
    userId: string
    name: string
    createdAt: string
    createdBy: string | null
    passwordSetAt: string
    passwordSetBy: string | null
    lastSignedInAt: string | null
}
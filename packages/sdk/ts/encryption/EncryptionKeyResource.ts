export type EncryptionKeyResource = {
    object: 'encryption_key'
    id: string
    address: string
    fingerprint: string
    publicKey: string
    algorithm: string
    createdAt: string
    revokedAt: string | null
    revokedReason: string | null
}
import type { EncryptionPublicKey } from '@/ts/encryption/EncryptionPublicKey'

export type EncryptionKeyLookupResource = {
    object: 'address_keys'
    address: string
    keys: Array<EncryptionPublicKey>
}
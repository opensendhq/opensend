export interface MessageEncryptionFormats {
  PGP_MIME: 'pgp-mime'
  PGP_SIGNED: 'pgp-signed'
  PGP_INLINE: 'pgp-inline'
  SMIME_ENCRYPTED: 'smime-encrypted'
  SMIME_SIGNED: 'smime-signed'
}

export const MESSAGE_ENCRYPTION_FORMATS: MessageEncryptionFormats = {
    PGP_MIME: 'pgp-mime',
    PGP_SIGNED: 'pgp-signed',
    PGP_INLINE: 'pgp-inline',
    SMIME_ENCRYPTED: 'smime-encrypted',
    SMIME_SIGNED: 'smime-signed'
}

export interface MessageEncryptionPartRoles {
  VERSION: 'version'
  CIPHERTEXT: 'ciphertext'
  SIGNATURE: 'signature'
}

export const MESSAGE_ENCRYPTION_PART_ROLES: MessageEncryptionPartRoles = {
    VERSION: 'version',
    CIPHERTEXT: 'ciphertext',
    SIGNATURE: 'signature'
}

export const SEALED_ENCRYPTION_FORMATS: ReadonlyArray<string> = [
    MESSAGE_ENCRYPTION_FORMATS.PGP_MIME,
    MESSAGE_ENCRYPTION_FORMATS.PGP_INLINE,
    MESSAGE_ENCRYPTION_FORMATS.SMIME_ENCRYPTED
]

export const BASE64_CHUNK_SIZE: number = 0x8000
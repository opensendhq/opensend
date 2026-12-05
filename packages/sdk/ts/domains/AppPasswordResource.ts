import type { AppPasswordOrigin } from '@/ts/domains/AppPasswordOrigin'
import type { AppPasswordOwner } from '@/ts/domains/AppPasswordOwner'
import type { MailAppProtocol } from '@/ts/domains/MailAppProtocol'

export type AppPasswordResource = {
    object: 'app_password'
    id: string
    name: string
    last4: string
    origin: AppPasswordOrigin
    owner: AppPasswordOwner
    createdAt: string
    lastUsedAt: string | null
    lastUsedProtocol: MailAppProtocol | null
    lastUsedClient: string | null
}
import type { SignInProvider } from '@/ts/account/SignInProvider'

export type SignInMethodResource = {
    object: 'sign_in_method'
    provider: SignInProvider
    configured: boolean
    connected: boolean
    connectedAt: string | null
    canDisconnect: boolean
}
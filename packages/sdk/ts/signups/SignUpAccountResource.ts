import type { SignUpApiKey } from '@/ts/signups/SignUpApiKey'

export type SignUpAccountResource = {
    object: 'sign_up_account'
    id: string
    userId: string
    email: string
    name: string
    workspaceId: string
    apiKey: SignUpApiKey
}
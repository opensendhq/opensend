import type { SignInProvider } from '@/ts/account/SignInProvider'

export type RemovedSignInMethodResource = {
    object: 'sign_in_method'
    provider: SignInProvider
    removed: true
}
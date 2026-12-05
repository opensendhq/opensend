import type { SignInProvider } from '@/ts/account/SignInProvider'

export type SignInMethodLinkResource = {
    object: 'sign_in_method_link'
    provider: SignInProvider
    url: string
}
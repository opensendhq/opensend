import type { SignInMethodResource } from '@/ts/account/SignInMethodResource'

export type SignInMethodsResource = {
    object: 'sign_in_methods'
    methods: Array<SignInMethodResource>
    passwordSet: boolean
    passkeys: number
}
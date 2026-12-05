import type { RequestScope, SignUpAccountResource, SignUpCreate, SignUpResource } from '@/ts'

import type { Transport } from '@/core'

import { API_PATHS } from '@repo/api/constants/api-paths'

import RequestPath from '@/core/RequestPath'

import { HTTP_METHODS } from '@/data/runtime'

const Signups = (transport: Transport) => ({
    create: (body: SignUpCreate, options: RequestScope = {}): Promise<SignUpResource> =>
        transport.request<SignUpResource>(API_PATHS.SIGNUPS, {
            method: HTTP_METHODS.POST,
            body,
            anonymous: true,
            signal: options.signal
        }),

    verify: (signUpId: string, code: string, options: RequestScope = {}): Promise<SignUpAccountResource> =>
        transport.request<SignUpAccountResource>(RequestPath(API_PATHS.SIGNUP_VERIFY, { id: signUpId }), {
            method: HTTP_METHODS.POST,
            body: { code },
            anonymous: true,
            signal: options.signal
        })
})

export default Signups
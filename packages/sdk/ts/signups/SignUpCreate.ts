import type { ApiScope } from '@/ts/common/ApiScope'

export type SignUpCreate = {
    email: string
    name?: string
    agent?: string
    scopes?: Array<ApiScope>
}
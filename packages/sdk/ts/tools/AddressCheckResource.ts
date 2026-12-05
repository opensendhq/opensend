import type { AddressCheckFindings } from '@/ts/tools/AddressCheckFindings'
import type { AddressCheckHistory } from '@/ts/tools/AddressCheckHistory'
import type { AddressCheckReason } from '@/ts/tools/AddressCheckReason'
import type { AddressCheckResult } from '@/ts/tools/AddressCheckResult'

export type AddressCheckResource = {
    object: 'address_check'
    email: string
    normalized: string | null
    result: AddressCheckResult
    reasons: Array<AddressCheckReason>
    suggestion: string | null
    checks: AddressCheckFindings
    workspace: AddressCheckHistory | null
    checkedAt: string
}
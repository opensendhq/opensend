import type { FormSuccessAction } from '@/ts/forms/FormSuccessAction'

export type FormSettings = {
    audienceIds: Array<string>
    doubleOptIn: boolean
    senderAddress: string | null
    confirmSubject: string
    confirmMessage: string
    confirmButton: string
    successAction: FormSuccessAction
    redirectUrl: string | null
    notifyAddresses: Array<string>
    allowedSites: Array<string>
    refuseDisposable: boolean
    checkMailbox: boolean
}
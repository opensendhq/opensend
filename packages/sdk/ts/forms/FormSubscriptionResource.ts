import type { FormSubscribeOutcome } from '@/ts/forms/FormSubscribeOutcome'

export type FormSubscriptionResource = {
    object: 'form_subscription'
    formId: string
    outcome: FormSubscribeOutcome
    redirectUrl: string | null
}
import type { StepUpMethod } from '@/ts/security/StepUpMethod'

export type StepUpChallengeResource = {
    object: 'step_up_challenge'
    method: StepUpMethod
    sentTo?: string
    reused: boolean
}
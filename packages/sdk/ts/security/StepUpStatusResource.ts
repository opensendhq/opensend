import type { StepUpMethod } from '@/ts/security/StepUpMethod'

export type StepUpStatusResource = {
    object: 'step_up'
    elevated: boolean
    elevatedUntil: string | null
    method: StepUpMethod
    minutes: number
}
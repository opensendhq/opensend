import type { StepUpMethod } from '@/ts/security/StepUpMethod'

export type StepUpBegin = {
    resend?: boolean
    method?: StepUpMethod
}
import type { EmailFailureStage } from '@/ts/webhooks/EmailFailureStage'

export type EmailFailedEventData = {
    emailId: string
    from?: string
    tags: Record<string, string>
    error: string
    stage?: EmailFailureStage
    partial?: boolean
    recipients?: Array<string>
    updated?: Array<string>
}
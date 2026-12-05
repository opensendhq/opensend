import type { EmailFailureStages } from '@/data/constants/Webhooks'

export type EmailFailureStage = EmailFailureStages[keyof EmailFailureStages]
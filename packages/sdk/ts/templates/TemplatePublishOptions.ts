import type { RequestScope } from '@/ts/core/RequestScope'

export type TemplatePublishOptions = RequestScope & {
    expectedVersion?: number
    expectedUpdatedAt?: string
}
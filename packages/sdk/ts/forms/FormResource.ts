import type { FormStats } from '@/ts/forms/FormStats'
import type { FormStatus } from '@/ts/forms/FormStatus'

export type FormResource = {
    object: 'form'
    id: string
    name: string
    description: string | null
    status: FormStatus
    url: string
    subscribeUrl: string
    audienceIds: Array<string>
    doubleOptIn: boolean
    hasUnpublishedChanges: boolean
    stats: FormStats
    publishedAt: string | null
    createdAt: string
    updatedAt: string
}
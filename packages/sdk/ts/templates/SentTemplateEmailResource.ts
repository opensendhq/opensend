import type { SentEmailResource } from '@/ts/emails/SentEmailResource'

export type SentTemplateEmailResource = SentEmailResource & {
    template: { id: string, version: number | null }
}
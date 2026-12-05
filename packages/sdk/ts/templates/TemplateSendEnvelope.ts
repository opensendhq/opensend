import type { TemplateSendResource } from '@/ts/templates/TemplateSendResource'

export type TemplateSendEnvelope = { data?: Array<TemplateSendResource>, total?: number, page?: number, pageSize?: number }
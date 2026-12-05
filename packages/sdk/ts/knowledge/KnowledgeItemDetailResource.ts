import type { KnowledgeItemResource } from '@/ts/knowledge/KnowledgeItemResource'

export type KnowledgeItemDetailResource = KnowledgeItemResource & {
    body: string | null
    preview: string | null
    previewTruncated: boolean
}
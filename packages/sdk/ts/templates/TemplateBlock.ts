import type { TemplateBlockKind } from '@/ts/templates/TemplateBlockKind'

export type TemplateBlock = {
    kind: TemplateBlockKind
    children?: Array<TemplateBlock>
    [field: string]: unknown
}
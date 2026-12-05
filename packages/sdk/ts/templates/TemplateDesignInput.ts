import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateDesignInput = {
    name: string
    brief: string
    description?: string
    starter?: string
    style?: TemplateStyle
    imageFileIds?: Array<string>
    publish?: boolean
}
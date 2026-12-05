import type { RequestScope } from '@/ts/core/RequestScope'
import type { TemplateStyle } from '@/ts/templates/TemplateStyle'

export type TemplateStarterOptions = RequestScope & {
    style?: TemplateStyle
}
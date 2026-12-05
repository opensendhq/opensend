import type { TemplateDesignResult } from '@/ts/templates/TemplateDesignResult'
import type { TemplateResource } from '@/ts/templates/TemplateResource'

export type DesignedTemplateResource = TemplateResource & {
    design: TemplateDesignResult
}
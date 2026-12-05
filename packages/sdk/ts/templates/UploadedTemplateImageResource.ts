import type { TemplateImageResource } from '@/ts/templates/TemplateImageResource'

export type UploadedTemplateImageResource = TemplateImageResource & {
    width: number
    height: number
}
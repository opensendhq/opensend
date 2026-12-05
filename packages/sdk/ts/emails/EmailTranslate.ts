import type { TranslateOptions } from '@/ts/common/TranslateOptions'

export type EmailTranslate = TranslateOptions & {
    html?: string
    text?: string
    subject?: string
    skipQuoted?: boolean
}
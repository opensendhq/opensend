import type { LanguageResource } from '@/ts/languages/LanguageResource'

export type TranslationResource = {
    object: 'translation'
    language: LanguageResource
    detectedSourceLanguage: LanguageResource | null
    subject: string | null
    html: string | null
    text: string | null
    includeOriginal: boolean
    quotedHistoryKept: boolean
}